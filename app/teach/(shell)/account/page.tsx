import { requireUser } from "@/lib/server";
import { emailAllowed } from "@/lib/access";
import RolePicker from "@/components/RolePicker";
import { logOut } from "@/app/actions";

export const dynamic = "force-dynamic";

export default async function Account() {
  const u = await requireUser("/teach/account");
  return (
    <div style={{ maxWidth: 720 }}>
      <h1>Account settings</h1>
      <div className="card" style={{ marginTop: 20, padding: 24 }}>
        <h3>Signed in as</h3>
        <p className="muted" style={{ marginTop: 4, overflowWrap: "anywhere" }}>{u.name} · {u.email}</p>
      </div>
      <div className="card" style={{ marginTop: 16, padding: 24 }}>
        <h3>Account type</h3>
        <p className="small muted" style={{ marginTop: 4, marginBottom: 16 }}>Switch to student to join classes and use the Lost button yourself. Your classes stay here; switch back any time.</p>
        <RolePicker current={u.kind} canTeach={emailAllowed(u.email)} compact />
      </div>
      <form action={logOut} style={{ marginTop: 20 }}>
        <button className="btn ghost">Sign out</button>
      </form>
    </div>
  );
}
