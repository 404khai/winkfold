import assert from "node:assert/strict";
import test from "node:test";
import { prepareDraft } from "./loops.mjs";

const api = "https://app.loops.so/api/v1";
const name = "Winkfold Post 42";
const url = "https://app.loops.so/campaigns/c42";
const previewEmail = "review+post@example.invalid";
const options = {
  name, listId: "post-list", apiKey: "fixture-key", previewEmail,
  banner: Buffer.from("89504e470d0a1a0a", "hex"),
  makeEmail: image => ({ subject: "New pack", previewText: "Meet the pack", lmx: `<img src="${image}" />` }),
};
const draft = {
  id: "c42", url, status: "Draft", mailingListId: "post-list",
  emailMessageId: "m42", emailMessageContentRevisionId: "rev1",
};
const page = (data = [], nextCursor = null) => ({ data, pagination: { nextCursor } });

function fixture(...responses) {
  const calls = [];
  async function request(target, init) {
    calls.push({ ...init, url: String(target), headers: new Headers(init.headers) });
    const response = responses.shift();
    if (response instanceof Error) throw response;
    if (response instanceof Response) return response;
    return Response.json(response);
  }
  return { calls, run: overrides => prepareDraft({ ...options, ...overrides, request }) };
}

const presignedUrl = "https://upload.example.invalid/image?sig=private";
const upload = { emailAssetId: "asset42", presignedUrl };
const completed = { finalUrl: "https://cdn.example.invalid/pack.png" };
const beforeCreate = [page(), upload, new Response(null, { status: 204 }), completed];

test("uploads just the PNG, targets the list, writes the initial revision and previews once", async () => {
  const { calls, run } = fixture(...beforeCreate, draft, new Response(null, { status: 204 }), {});
  assert.deepEqual(await run(), { url, created: true });
  assert.deepEqual(calls.map(call => [call.method, call.url]), [
    ["GET", `${api}/campaigns`],
    ["POST", `${api}/uploads`],
    ["PUT", presignedUrl],
    ["POST", `${api}/uploads/asset42/complete`],
    ["POST", `${api}/campaigns`],
    ["POST", `${api}/email-messages/m42`],
    ["POST", `${api}/email-messages/m42/preview`],
  ]);
  for (const call of calls) {
    assert.equal(call.redirect, "error");
    assert.ok(call.signal instanceof AbortSignal);
    assert.equal(call.signal.aborted, false);
    if (call.method !== "PUT") assert.equal(call.headers.get("Authorization"), "Bearer fixture-key");
    if (call.method === "POST" && call.body) assert.equal(call.headers.get("Content-Type"), "application/json");
  }
  assert.deepEqual(JSON.parse(calls[1].body), { contentType: "image/png", contentLength: 8 });
  assert.deepEqual(Object.fromEntries(calls[2].headers), { "content-type": "image/png", "content-length": "8" });
  assert.deepEqual(calls[2].body, options.banner);
  assert.deepEqual(JSON.parse(calls[4].body), { name, mailingListId: "post-list" });
  assert.deepEqual(JSON.parse(calls[5].body), {
    subject: "New pack", previewText: "Meet the pack", lmx: '<img src="https://cdn.example.invalid/pack.png" />',
    expectedRevisionId: "rev1", fromName: "Aditya from Winkfold", fromEmail: "hello",
  });
  assert.deepEqual(JSON.parse(calls[6].body), { emails: [previewEmail] });
});

test("without an address, stops after writing the message", async () => {
  const { calls, run } = fixture(...beforeCreate, draft, {});
  assert.deepEqual(await run({ previewEmail: undefined }), { url, created: true });
  assert.equal(calls.length, 6);
  assert.equal(calls.at(-1).url, `${api}/email-messages/m42`);
});

test("rejects missing configuration and recipient lists before making any request", async () => {
  for (const invalid of [
    { apiKey: "" }, { listId: " " }, { name: "" }, { banner: Buffer.alloc(0) },
    { previewEmail: [previewEmail] }, { previewEmail: `${previewEmail},other@example.invalid` },
    { previewEmail: `${previewEmail}\nBcc: other@example.invalid` }, { previewEmail: "not-an-address" },
  ]) {
    const { calls, run } = fixture(page());
    await assert.rejects(run(invalid), error => !error.message.includes("example.invalid"));
    assert.equal(calls.length, 0);
  }
});

test("incomplete or looping discovery cannot authorize creation", async () => {
  for (const pages of [
    [{ data: [] }], [page([{}])], [page([{ name }])], [page([], "same"), page([], "same")],
    [new Response("invalid JSON")], [new Response("fixture-key", { status: 401 })],
  ]) {
    const { calls, run } = fixture(...pages);
    await assert.rejects(run(), /discovery/i);
    assert.equal(calls.length, pages.length);
    assert.ok(calls.every(call => call.method === "GET"));
  }
});

test("stops at failed or malformed upload steps, without exposing signed URLs", async () => {
  for (const responses of [
    [page(), new Response("fixture-key", { status: 503 })],
    [page(), { ...upload, emailAssetId: "" }],
    [page(), { ...upload, presignedUrl: "http://example.invalid" }],
    [page(), upload, new Error(presignedUrl)],
    [page(), upload, new Response("private", { status: 403 })],
    [page(), upload, {}, { finalUrl: "" }],
  ]) {
    const { calls, run } = fixture(...responses);
    await assert.rejects(run(), error => {
      assert.match(error.message, /upload/i);
      assert.doesNotMatch(error.message, /private|fixture-key/);
      return true;
    });
    assert.equal(calls.length, responses.length);
  }
});

test("render failure happens before campaign creation", async () => {
  const { calls, run } = fixture(...beforeCreate);
  await assert.rejects(run({ makeEmail() { throw new Error(previewEmail); } }), /render/i);
  assert.equal(calls.length, 4);
});

test("a lost creation response is not retried", async () => {
  const { calls, run } = fixture(...beforeCreate, new Error("fixture-key"));
  await assert.rejects(run(), /campaign/i);
  assert.equal(calls.length, 5);
});

test("does not edit an unexpected audience, non-draft or incomplete campaign", async () => {
  for (const change of [
    { mailingListId: "other" }, { status: "Scheduled" }, { emailMessageId: "" },
    { emailMessageContentRevisionId: null }, { url: null },
  ]) {
    const { calls, run } = fixture(...beforeCreate, { ...draft, ...change });
    await assert.rejects(run(), /draft|campaign/i);
    assert.equal(calls.length, 5);
  }
});

for (const stage of ["message", "preview"]) {
  test(`a failed ${stage} reports the review URL and a rerun preserves the partial draft`, async () => {
    const status = stage === "message" ? 409 : 503;
    const failed = new Response(`fixture-key ${previewEmail}`, { status });
    const { calls, run } = fixture(...beforeCreate, draft, ...(stage === "message" ? [] : [{}]), failed, page([{ name, ...draft }]));
    await assert.rejects(run(), error => {
      assert.ok(error.message.includes(stage));
      assert.ok(error.message.includes(String(status)));
      assert.ok(error.message.includes(url));
      assert.doesNotMatch(error.message, /fixture-key|example.invalid/);
      return true;
    });
    assert.equal(calls.length, stage === "message" ? 6 : 7);
    assert.deepEqual(await run(), { url, created: false });
    assert.equal(calls.at(-1).method, "GET");
  });
}

for (const status of ["Draft", "Scheduled", "Sent"]) {
  test(`a retry finds an exact ${status} match on another page and makes no changes`, async () => {
    const existing = { name, id: "c42", url, status };
    const { calls, run } = fixture(
      page([{ ...existing, name: name.toLowerCase() }], "x+/=&"),
      page([existing]),
    );
    assert.deepEqual(await run(), { url, created: false });
    assert.deepEqual(calls.map(call => [call.method, call.url]), [
      ["GET", `${api}/campaigns`],
      ["GET", `${api}/campaigns?cursor=x%2B%2F%3D%26`],
    ]);
  });
}
