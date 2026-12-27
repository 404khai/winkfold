import assert from "node:assert/strict";
import test from "node:test";
import { createNewsletterForm } from "../../lib/newsletter-form.js";

const url = "https://app.loops.so/api/newsletter-form/form123";
const list = "post-list";
const email = "reader+art@example.com";
const source = "Winkfold Library";

test("signup stays hidden without an exact public Loops endpoint and a single list ID", () => {
  for (const endpoint of [undefined, "", "http://app.loops.so/api/newsletter-form/form123",
    "https://app.loops.so.example.com/api/newsletter-form/form123", "https://app.loops.so/api/newsletter-form/",
    `${url}/extra`, `${url}?redirect=1`, `${url}#fragment`]) {
    assert.equal(createNewsletterForm(endpoint, list), null);
  }
  for (const id of [undefined, "", " ", "one,two", "list&extra", "two words"]) {
    assert.equal(createNewsletterForm(url, id), null);
  }
});

test("posts only the encoded email, source and public list to Loops", async (t) => {
  let request;
  t.mock.method(globalThis, "fetch", async (...args) => {
    request = new Request(...args);
    return Response.json({ success: true });
  });
  const submit = createNewsletterForm(url, list);
  assert.equal(await submit(` ${email} `, source), "check-inbox");
  assert.equal(request.url, url);
  assert.equal(request.method, "POST");
  assert.match(request.headers.get("content-type"), /^application\/x-www-form-urlencoded/);
  assert.equal(request.headers.has("authorization"), false);
  assert.deepEqual([...new URLSearchParams(await request.text())].sort(), [
    ["email", email], ["mailingLists", list], ["source", source],
  ]);
});

test("HTTP, network, malformed and rejected responses allow retry but never confirm", async (t) => {
  const responses = [
    Response.json({ success: true }, { status: 500 }), new Response("invalid"),
    Response.json({ success: false }), Response.json({ success: "true" }),
    new Error("offline"), Response.json({ success: true }),
  ];
  t.mock.method(globalThis, "fetch", async () => {
    const next = responses.shift();
    if (next instanceof Error) throw next;
    return next;
  });
  const submit = createNewsletterForm(url, list);
  for (let i = 0; i < 5; i++) assert.equal(await submit(email, source), "error");
  assert.equal(await submit(email, source), "check-inbox");
});

test("blocks duplicate pending requests and waits a minute after success or HTTP 429", async (t) => {
  let now = 0;
  t.mock.method(Date, "now", () => now);
  const send = t.mock.method(globalThis, "fetch", async () => Response.json({ success: true }));
  send.mock.mockImplementationOnce(async () => new Response(null, { status: 429 }));
  const submit = createNewsletterForm(url, list);
  const first = submit(email, source);
  assert.equal(await submit(email, source), "throttled");
  assert.equal(await first, "throttled");
  now += 59_999;
  assert.equal(await submit(email, source), "throttled");
  assert.equal(send.mock.callCount(), 1);
  now += 1;
  assert.equal(await submit(email, source), "check-inbox");
  assert.equal(await submit(email, source), "throttled");
  assert.equal(send.mock.callCount(), 2);
});
