import { redirect } from "next/navigation";
import { emailAllowed } from "@/lib/access";
import { classesForUser } from "@/lib/db";
import { requireUser } from "@/lib/server";

// Where "home" is: first time, pick student or professor; then the side you picked.
// Switch any time in Profile (students) or Account settings (professors).
export default async function Home() {
  const u = await requireUser("/home");
  if (!u.role_chosen_at) redirect("/start");
  if (u.kind === "professor" && emailAllowed(u.email)) redirect("/teach");
  const classes = await classesForUser(u.id);
  redirect(classes.length ? "/app" : "/join");
}
