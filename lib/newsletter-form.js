/**
 * @param {string | undefined} url
 * @param {string | undefined} listId
 */
export function createNewsletterForm(url, listId) {
  if (!url || !/^https:\/\/app\.loops\.so\/api\/newsletter-form\/[a-zA-Z0-9_-]+$/.test(url)
    || !listId || !/^[a-zA-Z0-9_-]+$/.test(listId)) return null;

  // Shared across client-side navigations; never keep the email address.
  let pending = false;
  let retryAt = 0;

  /**
   * @param {string} email
   * @param {string} source
   * @returns {Promise<"check-inbox" | "throttled" | "error">}
   */
  async function submit(email, source) {
    if (pending || Date.now() < retryAt) return "throttled";
    pending = true;
    try {
      const response = await fetch(url, {
        method: "POST",
        body: new URLSearchParams({ email: email.trim(), source, mailingLists: listId }),
        redirect: "error",
        signal: AbortSignal.timeout(15000),
      });
      if (response.status === 429) {
        retryAt = Date.now() + 60_000;
        return "throttled";
      }
      if (!response.ok || (await response.json())?.success !== true) return "error";
      retryAt = Date.now() + 60_000;
      return "check-inbox";
    } catch {
      return "error";
    } finally {
      pending = false;
    }
  }
  return submit;
}
