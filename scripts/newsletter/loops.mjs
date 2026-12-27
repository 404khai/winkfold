const api = "https://app.loops.so/api/v1";
const nonempty = value => typeof value === "string" && value.trim().length > 0;
const validId = value => nonempty(value) && /^[a-zA-Z0-9_-]+$/.test(value);
const mailbox = /^[a-zA-Z0-9_+.'%-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

function httpsUrl(value) {
  const parsed = nonempty(value) && URL.parse(value);
  return parsed?.protocol === "https:" && !parsed.username && !parsed.password;
}

function reviewUrl(value) {
  const parsed = nonempty(value) && URL.parse(value);
  if (parsed?.origin !== "https://app.loops.so" || parsed.username || parsed.password) return null;
  return parsed.origin + parsed.pathname;
}

export async function prepareDraft({ name, listId, apiKey, previewEmail, banner, makeEmail, request = fetch }) {
  if (![name, listId, apiKey].every(nonempty) || !Buffer.isBuffer(banner) || !banner.length || typeof makeEmail !== "function") {
    throw new Error("Missing Loops configuration or newsletter content");
  }
  if (previewEmail != null && previewEmail !== "" && (typeof previewEmail !== "string" || !mailbox.test(previewEmail))) {
    throw new Error("Expected a single preview address");
  }

  // Never surface provider bodies, request errors or signed upload URLs in CI logs.
  let review;
  function failure(step, status) {
    const detail = Number.isInteger(status) ? ` (HTTP ${status})` : "";
    const recovery = review ? ` Review the existing campaign at ${review}` : "";
    return new Error(`Loops ${step} failed${detail}.${recovery}`);
  }

  async function checked(step, url, init) {
    let response;
    try {
      response = await request(url, { ...init, redirect: "error", signal: AbortSignal.timeout(15000) });
    } catch {
      throw failure(step);
    }
    if (!response.ok) throw failure(step, response.status);
    return response;
  }

  async function loops(step, path, body, readJson = true) {
    const headers = { Authorization: `Bearer ${apiKey}` };
    if (body) headers["Content-Type"] = "application/json";
    const response = await checked(step, api + path, {
      method: body ? "POST" : "GET", headers, body: JSON.stringify(body),
    });
    if (!readJson) return;
    try {
      return await response.json();
    } catch {
      throw failure(step);
    }
  }

  // All states count, including a draft left behind by an interrupted run.
  const seen = new Set();
  let cursor = null;
  do {
    const path = cursor ? `/campaigns?cursor=${encodeURIComponent(cursor)}` : "/campaigns";
    const page = await loops("discovery", path);
    if (!Array.isArray(page?.data) || !page.data.every(item => nonempty(item?.name))) throw failure("discovery");
    const match = page.data.find(item => item.name === name);
    if (match) {
      if (!reviewUrl(match.url)) throw failure("discovery");
      return { url: match.url, created: false };
    }
    cursor = page.pagination?.nextCursor;
    if (cursor !== null && (!nonempty(cursor) || seen.has(cursor))) throw failure("discovery");
    seen.add(cursor);
  } while (cursor !== null);

  const contentType = "image/png";
  const contentLength = banner.length;
  const upload = await loops("upload", "/uploads", { contentType, contentLength });
  if (!validId(upload?.emailAssetId) || !httpsUrl(upload.presignedUrl)) throw failure("upload");
  await checked("upload", upload.presignedUrl, {
    method: "PUT", body: banner,
    headers: { "Content-Type": contentType, "Content-Length": String(contentLength) },
  });
  const asset = await loops("upload", `/uploads/${upload.emailAssetId}/complete`, {});
  if (!httpsUrl(asset?.finalUrl)) throw failure("upload");

  // Render before creating anything in the campaign editor.
  let email;
  try {
    email = await makeEmail(asset.finalUrl);
  } catch {
    throw failure("render");
  }
  if (!nonempty(email?.subject) || typeof email.previewText !== "string" || !nonempty(email.lmx)) throw failure("render");
  const { subject, previewText, lmx } = email;
  const draft = await loops("campaign creation", "/campaigns", { name, mailingListId: listId });
  review = reviewUrl(draft?.url);
  if (!review) throw failure("campaign creation");
  if (draft.status !== "Draft" || draft.mailingListId !== listId ||
      !validId(draft.emailMessageId) || !nonempty(draft.emailMessageContentRevisionId)) {
    throw failure("draft verification");
  }
  const message = `/email-messages/${draft.emailMessageId}`;
  await loops("message", message, {
    subject, previewText, lmx, expectedRevisionId: draft.emailMessageContentRevisionId,
    fromName: "Aditya from Winkfold", fromEmail: "hello",
  }, false);
  if (previewEmail) await loops("preview", `${message}/preview`, { emails: [previewEmail] }, false);
  return { url: draft.url, created: true };
}
