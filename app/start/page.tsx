import { redirect } from "next/navigation";
import { emailAllowed } from "@/lib/access";
import { requireUser } from "@/lib/server";
import RolePicker from "@/components/RolePicker";

export const dynamic = "force-dynamic";

// First sign-in: pick how you'll use Lost and Found. Change it later in settings.
export default async function Start() {
  const u = await requireUser("/start");
  if (u.role_chosen_at) redirect("/home");
  const first = (u.name || u.email).split(/[\s@]/)[0];
  return (
    <div className="welcome">
      <main className="app no-tabs">
        <h1 style={{ fontSize: "2.4rem", marginTop: 48 }}>
          Welcome, <span style={{ display: "inline" }}>{first}.</span>
        </h1>
        <p className="lede">How will you use Lost and Found? You can change this any time in settings.</p>
        <div style={{ marginTop: 28 }}>
          <RolePicker canTeach={emailAllowed(u.email)} />
        </div>
        <p className="small" style={{ color: "#cfcaf5", marginTop: 18 }}>Signed in as {u.email}</p>
      </main>
    </div>
  );
}
