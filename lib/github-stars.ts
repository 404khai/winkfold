import { GITHUB_REPO } from "./github";

const GITHUB_API_URL = `https://api.github.com/repos/${GITHUB_REPO}`;
const STAR_SUCCESS_TTL_MS = 15 * 60 * 1000;
const STAR_FAILURE_TTL_MS = 3 * 60 * 1000;

export type GitHubStars = { compact: string; label: string };

let cachedStarsEntry: { value: GitHubStars | null; expiresAt: number } | null = null;
let inflightStarsRequest: Promise<GitHubStars | null> | null = null;

const compactNumberFormatter = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

function formatStarCount(count: number): string {
  const safeCount = Math.max(0, Math.floor(count));
  if (safeCount < 1000) return String(safeCount);
  return compactNumberFormatter.format(safeCount).toLowerCase();
}

function parseGitHubStarCount(payload: unknown): number | null {
  if (typeof payload !== "object" || payload === null) return null;
  const count = Reflect.get(payload, "stargazers_count");
  if (typeof count !== "number" || !Number.isFinite(count) || count < 0) {
    return null;
  }
  return Math.floor(count);
}

/**
 * Fetches the public repository star count from the GitHub REST API without auth.
 * Cached by Next.js for 1 hour with short in-memory TTL + in-flight coalescing so
 * rate-limited or slow GitHub responses never stall dynamic SSR routes.
 */
export async function getGitHubStars(): Promise<GitHubStars | null> {
  const now = Date.now();
  if (cachedStarsEntry && cachedStarsEntry.expiresAt > now) {
    return cachedStarsEntry.value;
  }
  if (inflightStarsRequest) return inflightStarsRequest;

  inflightStarsRequest = (async () => {
    try {
      const response = await fetch(GITHUB_API_URL, {
        headers: {
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
          "User-Agent": "winkfold",
        },
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(2500),
      });

      if (!response.ok) {
        cachedStarsEntry = { value: null, expiresAt: Date.now() + STAR_FAILURE_TTL_MS };
        return null;
      }
      const data: unknown = await response.json();
      const count = parseGitHubStarCount(data);
      const value = count === null ? null : {
        compact: formatStarCount(count),
        label: `Star Winkfold on GitHub (${count.toLocaleString("en-US")} ${count === 1 ? "star" : "stars"})`,
      };
      cachedStarsEntry = {
        value,
        expiresAt: Date.now() + (value !== null ? STAR_SUCCESS_TTL_MS : STAR_FAILURE_TTL_MS),
      };
      return value;
    } catch {
      cachedStarsEntry = { value: null, expiresAt: Date.now() + STAR_FAILURE_TTL_MS };
      return null;
    } finally {
      inflightStarsRequest = null;
    }
  })();

  return inflightStarsRequest;
}
