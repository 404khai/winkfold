"use client";

import { useId, useRef, useState, useSyncExternalStore, type SubmitEvent } from "react";
import { createNewsletterForm } from "@/lib/newsletter-form";
import IntentLink from "./intent-link";
import "./newsletter-signup.css";

const submit = createNewsletterForm(
  process.env.NEXT_PUBLIC_LOOPS_FORM_URL,
  process.env.NEXT_PUBLIC_LOOPS_LIST_ID,
);
const subscribe = () => () => {};
const messages = {
  idle: "Unsubscribe anytime.",
  pending: "Sending a confirmation email…",
  "check-inbox": "Check your inbox for a link to confirm your subscription.",
  throttled: "Too many requests. Please wait a minute before trying again.",
  error: "We couldn’t send the confirmation. Check your address and try again.",
};

export default function NewsletterSignup({ source }: { source: "Updates" | "Library" | "Pack" | "Blog" }) {
  const [status, setStatus] = useState<keyof typeof messages>("idle");
  const email = useRef<HTMLInputElement>(null);
  const id = useId();
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  if (!submit) return null;

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!submit || !email.current || status === "pending" || status === "check-inbox") return;
    setStatus("pending");
    setStatus(await submit(email.current.value, `Winkfold ${source}`));
  }

  return (
    <section className="wf-signup" aria-labelledby={id} data-status={status}>
      <svg className="wf-signup-letter" viewBox="0 0 76 62" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <g stroke="#684624" strokeWidth="1.6" transform="rotate(9 38 34)">
          <path d="M9 25 34 5q4-3 8 0l25 20v28q0 3-3 3H12q-3 0-3-3Z" fill="#eeb255" />
          <rect x="16" y="12" width="44" height="35" rx="3" fill="#fffdf5" />
          <path d="M9 25 38 43 67 25v28q0 3-3 3H12q-3 0-3-3Z" fill="#ffda72" />
          <path d="m10 54 24-16q4-3 8 0l24 16" fill="#ffea9d" />
          <path d="M31 22v3m11-4 4 2-4 2m-9 4q5 5 10 0" strokeWidth="2.2" />
        </g>
      </svg>
      <h2 id={id}>{source === "Updates" ? "Get the next issue" : <IntentLink href="/updates">The Winkfold Post</IntentLink>}</h2>
      <p>Get an email when a new avatar pack or a major update lands.</p>
      {status !== "check-inbox" && (
        <form method="post" onSubmit={handleSubmit} aria-labelledby={id} aria-busy={status === "pending"}>
          <input
            ref={email}
            type="email"
            required
            autoComplete="email"
            aria-label="Email address"
            aria-describedby={`${id}-status`}
            placeholder="you@example.com"
            readOnly={status === "pending"}
          />
          <button type="submit" disabled={!ready || status === "pending"}>
            {status === "pending" ? "Sending…" : status === "error" || status === "throttled" ? "Try again" : "Subscribe"}
          </button>
        </form>
      )}
      <p className="wf-signup-status" role="status" aria-atomic="true" id={`${id}-status`}>{messages[status]}</p>
    </section>
  );
}
