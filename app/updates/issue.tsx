import { Avatar } from "@winkfold/avatars/server";
import updates from "@/content/archive.generated.json";
import "./updates.css";

export const issues = [...updates].sort((a, b) => b.date.localeCompare(a.date));
export const postName = "The Winkfold Post";
export const breadcrumbs = [{ name: "Home", path: "/" }, { name: postName, path: "/updates" }];
const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });

export function IssueLine({ date, kind, version }: { date: string; kind: string; version?: string }) {
  return (
    <div className="wf-post-line">
      <time dateTime={date}>{dateFormat.format(new Date(date))}</time>
      <span>{kind === "pack" ? "New pack" : kind === "roundup" ? "Roundup" : "Release"}</span>
      {version && <span>v{version}</span>}
    </div>
  );
}

export function IssueStamps({ avatars }: { avatars: string[] }) {
  if (!avatars.length) return null;
  return (
    <div className="wf-post-stamps">
      {avatars.map((avatar) => (
        <span className="wf-post-stamp" key={avatar}>
          <Avatar avatar={avatar} motion="off" size={88} title />
        </span>
      ))}
    </div>
  );
}
