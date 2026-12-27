import type { Metadata } from "next";
import { notFound } from "next/navigation";
import IntentLink from "@/components/intent-link";
import JsonLd from "@/components/json-ld";
import LinkArrow from "@/components/link-arrow";
import { buildBreadcrumbJsonLd, buildPageMetadata, DEFAULT_OG_IMAGE } from "@/lib/seo";
import { AUTHOR_NAME, AUTHOR_URL, SITE_URL } from "@/lib/site";
import { breadcrumbs, IssueLine, issues, IssueStamps, postName } from "../issue";

type IssueProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return issues.map(({ slug }) => ({ slug }));
}

async function getIssue({ params }: IssueProps) {
  const { slug } = await params;
  const issue = issues.find((item) => item.slug === slug);
  if (!issue) notFound();
  return issue;
}

export async function generateMetadata(props: IssueProps): Promise<Metadata> {
  const { title, summary, slug, date } = await getIssue(props);
  const base = buildPageMetadata({ title, description: summary, path: `/updates/${slug}`, type: "article" });
  return { ...base, openGraph: { ...base.openGraph, type: "article", publishedTime: date } };
}

export default async function IssuePage(props: IssueProps) {
  const issue = await getIssue(props);
  const path = `/updates/${issue.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildBreadcrumbJsonLd([...breadcrumbs, { name: issue.title, path }]),
      {
        "@type": "Article",
        headline: issue.title,
        description: issue.summary,
        url: SITE_URL + path,
        datePublished: issue.date,
        author: { "@type": "Person", name: AUTHOR_NAME, url: AUTHOR_URL },
        image: SITE_URL + DEFAULT_OG_IMAGE.url,
        isPartOf: { "@type": "CollectionPage", name: postName, url: `${SITE_URL}/updates` },
      },
    ],
  };

  return (
    <main className="wf-post">
      <JsonLd data={jsonLd} />
      <IntentLink href="/updates" className="wf-post-back"><LinkArrow direction="left" /> {postName}</IntentLink>
      <article className="wf-post-issue" data-update={issue.revision}>
        <IssueLine {...issue} />
        <h1>{issue.title}</h1>
        <p>{issue.summary}</p>
        <IssueStamps avatars={issue.avatars} />
        {issue.highlights.length > 0 && (
          <ul>{issue.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>
        )}
        <IntentLink className="wf-post-cta" href={issue.href}>{issue.cta} <LinkArrow direction="right" /></IntentLink>
      </article>
    </main>
  );
}
