import { redirect } from "next/navigation";
import { emailAllowed } from "@/lib/access";
import { requireUser } from "@/lib/server";
import { setUserKind } from "@/lib/db";
import { staffClasses } from "@/lib/views";
import Sidebar from "./Sidebar";

export default async function ProfShell({ children }: { children: React.ReactNode }) {
  const u = await requireUser("/teach");
  if (!emailAllowed(u.email)) redirect("/app");
  // Opening the professor side (e.g. "I'm a professor" on the welcome screen) answers the first-time question.
  if (!u.role_chosen_at) await setUserKind(u.id, "professor");
  const classes = await staffClasses(u);
  return (
    <div className="prof">
      <Sidebar classes={classes} name={u.name} />
      <main className="main">{children}</main>
    </div>
  );
}
