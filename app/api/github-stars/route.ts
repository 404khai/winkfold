import { getGitHubStars } from "@/lib/github-stars";

export async function GET() {
  return Response.json(await getGitHubStars());
}
