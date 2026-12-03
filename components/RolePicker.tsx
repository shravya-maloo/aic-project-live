"use client";
// Student-or-professor choice: the first-sign-in screen and the switch in settings.
import { useActionState } from "react";
import { chooseRole } from "@/app/actions";

type Kind = "student" | "professor";
const OPTIONS: { kind: Kind; title: string; body: string }[] = [
  { kind: "student", title: "I'm a student", body: "Join classes, tap Lost in lecture, and get a study plan for what you missed." },
  { kind: "professor", title: "I'm a professor or TA", body: "Create classes, run lectures, and see where students got lost." },
];

export default function RolePicker({ current, canTeach, compact = false }: { current?: Kind; canTeach: boolean; compact?: boolean }) {
  const [state, action, pending] = useActionState(chooseRole, {});
  return (
    <form action={action} className={`role-pick ${compact ? "compact" : ""}`}>
      {OPTIONS.map((o) => {
        const on = current === o.kind;
        const blocked = o.kind === "professor" && !canTeach;
        return (
          <button key={o.kind} type="submit" name="kind" value={o.kind} className={`role-card ${on ? "on" : ""}`} disabled={pending || on || blocked} aria-pressed={on}>
            <span className="role-title">
              {o.title}
              {on && <span className="tag">Current</span>}
            </span>
            <span className="role-body">{blocked ? "Professor accounts need a university email (sign in with your UW Google account)." : o.body}</span>
            {!on && !blocked && <span className="role-go">{pending ? "Switching…" : compact ? `Switch to ${o.kind}` : "Continue"} →</span>}
          </button>
        );
      })}
      {state.error && <p className="error">{state.error}</p>}
    </form>
  );
}
