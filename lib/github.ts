export const GITHUB_REPO = "AdityaKodez/winkfold";
export const GITHUB_REPO_URL = `https://github.com/${GITHUB_REPO}`;
export const GITHUB_STAR_NUDGE_EVENT = "winkfold:github-star-nudge";

export function triggerGitHubStarNudge() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(GITHUB_STAR_NUDGE_EVENT));
}
