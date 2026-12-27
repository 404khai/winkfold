# The Winkfold Post

`/updates` and its issue pages work without Loops. Signup and draft preparation are separate, opt-in features. **Only an editor in Loops can send or schedule a campaign.** There is no subscriber export or transactional broadcast.

## Activate after merge

1. In [Loops](https://app.loops.so/settings?page=lists), check the verified sender domain, `hello` sender, reply handling, company details, address and unsubscribe footer. Create a **public** `Winkfold Updates` list and brand the preference center. Do not import sponsor contacts.
2. Enable [double opt-in](https://loops.so/docs/contacts/double-opt-in) in Sending (team-wide). Customize and publish the confirmation email, preserving `optInUrl`. For a welcome note, configure a **one-time** marketing workflow on Contact added to list → Winkfold Updates. Link to the Library and Docs. Test with a controlled mailbox before opening signups.
3. Set repository Actions **variables** `NEXT_PUBLIC_LOOPS_FORM_URL` (Forms → Settings, `https://app.loops.so/api/newsletter-form/<id>`) and `NEXT_PUBLIC_LOOPS_LIST_ID` (the public list ID). Redeploy main. These values are public and baked into the site. Omit the URL and rebuild to hide signup. Submissions go directly to Loops as form data, not the contacts API. Check pending → confirmed → unsubscribe and ensure the privacy notice reflects this processing. The site cannot verify account-wide opt-in settings.
4. Set Actions **secret** `LOOPS_API_KEY` for the same workspace. Optional **secret** `LOOPS_PREVIEW_EMAIL` is one trusted internal address. Setting it authorizes **real preview mail** for newly prepared drafts only. Never use a mailing list or put keys in public build variables.
5. Last, set Actions **variable** `LOOPS_DRAFTS_FROM` to the first eligible UTC date (`YYYY-MM-DD`). Leave it unset to disable the draft job. Run **Prepare Winkfold Post drafts** on `main` to reconcile. No historical issues ship on activation: both seeded entries are archive-only.

## Publish an update

- For a package release, keep the `## [x.y.z] - YYYY-MM-DD` changelog format. Write the first bullet as the lead and up to three more as highlights. Publish the matching `avatars-vx.y.z` tag on main as usual. Stable major/minor releases after 2.7.0 and patches adding a pack qualify; prereleases and routine patches do not. Pack detection compares committed catalogs at consecutive stable tags. Use full Git history in production. A shallow or source-only checkout cannot reconstruct previous automatic issues.
- For website features, roundups or editorial overrides, add an entry to `content/updates.json` like Planets. Use a unique lowercase hyphenated slug, UTC date, one to three catalog IDs, `pack`, `release` or `roundup` kind, and an internal CTA path. Omit `version` for site-only stories. A matching bare package `version` replaces automatic copy. `newsletter: true` opts in; `false` suppresses draft creation, **not public visibility**. Keep unpublished copy off main.
- `npm run dev` and both builds regenerate `content/archive.generated.json`; restart dev after editing. `npm run newsletter:preview -- planets` writes a local PNG and LMX with a relative image in `previews/newsletter/planets/` without network access. `npm run test:newsletter` exercises the integration offline.

## Delivery and recovery

After a successful Cloudflare deployment or package workflow, a serialized Actions job examines the last 14 UTC dates on main, no earlier than the activation date. It checks the deployed issue marker, CTA and (for versioned entries) exact npm version. A missing prerequisite waits for the next trigger. If propagation lags both runs, rerun the workflow manually within that window. A later announcement needs a new dated editorial entry.

The job searches all Loops campaign pages for `Winkfold Post / avatars-v<version>` or `Winkfold Post / site-<slug>`. **Keep that internal name unchanged**, including after sending. Renaming or deleting it removes the duplicate guard. An existing match is never rewritten or previewed again, even if incomplete. After a timeout inspect Loops before retrying. If the draft exists, finish the copy or send a preview from the dashboard. No automatic retry of ambiguous writes.

Open the review link in the Actions summary. Check the list and recipient count, sender, subject, links, artwork, mobile rendering, unsubscribe footer and a test inbox. Then choose **Send** or **Schedule** in Loops. Monitor clicks, bounces and unsubscribes there. Removing `LOOPS_DRAFTS_FROM` stops future automation, not campaigns already scheduled in Loops.
