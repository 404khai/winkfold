# The Winkfold Post: Loops draft automation

This backend runs in GitHub Actions. It prepares marketing drafts, not subscriber sends. **An editor must send or schedule each campaign in Loops.** The Library page has a signup form that posts straight to Loops. There is no signup endpoint of our own, subscriber export or dependency on a public archive.

## Activate after merge

1. In [Loops](https://app.loops.so/settings?page=lists), configure the verified domain, `hello` sender, reply handling, company address and unsubscribe footer. Choose a dedicated `Winkfold Updates` mailing list for consenting subscribers. Do not import sponsor contacts. For the signup form, make the list public and turn on [double opt-in](https://loops.so/docs/contacts/double-opt-in) before accepting signups. The form tells people to check their inbox for a confirmation link.
2. Set the GitHub Actions **variable** `LOOPS_LIST_ID` to the list ID, and **secret** `LOOPS_API_KEY` for the same workspace. Optional **secret** `LOOPS_PREVIEW_EMAIL` is one trusted internal address. Setting it authorizes real preview mail for newly prepared drafts only.
3. To show the signup form, set the Actions **variables** `NEXT_PUBLIC_LOOPS_FORM_URL` (Loops → Forms → Settings, `https://app.loops.so/api/newsletter-form/<id>`) and `NEXT_PUBLIC_LOOPS_LIST_ID` (the public list ID), then redeploy main. Both values are public and baked into the build. Without them the form is hidden in production. In development it still renders, but shows a setup message instead of submitting. With them set, local signups are real.
4. Last, set Actions **variable** `LOOPS_DRAFTS_FROM` to the first eligible UTC date (`YYYY-MM-DD`). Leave it unset to disable automation. Run **Prepare Winkfold Post drafts** on `main` to reconcile. Planets is the first issue. The older team example has `newsletter: false`.

## Prepare an issue

- For a package release, keep the `## [x.y.z] - YYYY-MM-DD` changelog format. Write the first bullet as the lead and up to three more as highlights. Publish the matching `avatars-vx.y.z` tag on main as usual. Stable major/minor releases after 2.7.0 and patches adding a pack qualify; prereleases and routine patches do not. Pack detection compares committed catalogs at consecutive stable tags. Use full Git history to reconstruct previous automatic issues.
- For website features, roundups or editorial overrides, add an entry to `content/updates.json` like Planets. Use a unique lowercase hyphenated slug, UTC date, one to three catalog IDs, `pack`, `release` or `roundup` kind, and an existing internal CTA path. Omit `version` for site-only stories. A matching bare package `version` replaces automatic copy. `newsletter: true` opts in; `false` suppresses draft creation. Content committed to this public repository is public.
- `npm run newsletter:preview -- planets` writes a local PNG and LMX with a relative image in `previews/newsletter/planets/` without network access. `npm run test:newsletter` exercises the integration offline.

## Delivery and recovery

After a successful Cloudflare deployment or package workflow, a serialized Actions job examines the last 14 UTC dates on main, no earlier than the activation date. It checks the exact npm version for package entries and the production destination URL for every issue. A live URL does not prove that a specific change has deployed. Verify the feature before approving. Missing prerequisites wait for the next trigger; rerun manually within that window if needed.

The job searches all Loops campaign pages for `Winkfold Post / avatars-v<version>` or `Winkfold Post / site-<slug>`. Keep the internal name unchanged, including after sending. Renaming or deleting it removes the duplicate guard. An existing match is never rewritten or previewed again, even if incomplete. After a timeout inspect Loops before retrying. If the draft exists, finish the copy or send a preview from the dashboard.

Open the review link in the Actions summary. Check the list and recipient count, sender, subject, links, artwork, mobile rendering, unsubscribe footer and a test inbox. Choose **Send** or **Schedule** in Loops. Removing `LOOPS_DRAFTS_FROM` stops future automation, not campaigns already scheduled in Loops.
