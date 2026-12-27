import type { Metadata } from "next";
import IntentLink from "@/components/intent-link";
import JsonLd from "@/components/json-ld";
import LinkArrow from "@/components/link-arrow";
import NewsletterSignup from "@/components/newsletter-signup";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { breadcrumbs, IssueLine, issues, IssueStamps, postName } from "./issue";

const description = "Browse new SVG avatar packs, release notes and roundups from Winkfold.";
export const metadata: Metadata = buildPageMetadata({ title: postName, description, path: "/updates" });

const archiveJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    buildBreadcrumbJsonLd(breadcrumbs),
    {
      "@type": "CollectionPage",
      name: postName,
      description,
      url: `${SITE_URL}/updates`,
      mainEntity: {
        "@type": "ItemList",
        itemListElement: issues.map(({ slug, title }, index) => ({
          "@type": "ListItem", position: index + 1, name: title, url: `${SITE_URL}/updates/${slug}`,
        })),
      },
    },
  ],
};

export default function UpdatesPage() {
  return (
    <main className="wf-post">
      <JsonLd data={archiveJsonLd} />
      <header className="wf-post-masthead">
        <div className="wf-post-crest" aria-hidden="true">
          <svg viewBox="0 0 100 44" width="96" height="42" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
            <path d="M33 14Q18 13 4 6q3 12 17 14l-10-1q4 8 16 8l-8 1q5 6 14 4M67 14q15-1 29-8-3 12-17 14l10-1q-4 8-16 8l8 1q-5 6-14 4" />
            <rect x="30" y="9" width="40" height="29" rx="4" fill="#ffcf42" />
            <path d="m32 35 14-12m8 0 14 12M31 11l16 14q3 2 6 0l16-14" stroke="#674117" />
          </svg>
        </div>
        <h1>The Winkfold <em>Post</em></h1>
        <p>New faces, fresh packs and notes from the studio.</p>
      </header>
      <NewsletterSignup source="Updates" />
      <section aria-label="Issue archive">
        {issues.map((issue) => (
          <article className="wf-post-entry" key={issue.slug}>
            <div>
              <IssueLine {...issue} />
              <h2>
                <IntentLink href={`/updates/${issue.slug}`}>{issue.title} <LinkArrow direction="right" /></IntentLink>
              </h2>
              <p>{issue.summary}</p>
            </div>
            <IssueStamps avatars={issue.avatars.slice(0, 3)} />
          </article>
        ))}
      </section>
    </main>
  );
}
