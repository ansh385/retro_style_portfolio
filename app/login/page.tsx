"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useShake } from "@/hooks/useShake";

export default function LoginPage() {
  const [view, setView] = useState<"login" | "register" | "forgot">("login");
  const [form, setForm] = useState({ username: "", email: "", password: "", confirm: "" });
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [shake, triggerShake] = useShake();
  const router = useRouter();

  const change = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value });

  const doLogin = async () => {
    setError(""); setBusy(true);
    const res = await signIn("credentials", {
      username: form.username.trim(),
      password: form.password,
      redirect: false,
    });
    setBusy(false);
    if (res?.error) { setError("INVALID CREDENTIALS"); triggerShake(); return; }
    // "remember me" controls session lifetime server-side via NextAuth's
    // session maxAge; a shorter-lived cookie for non-remembered logins can
    // be implemented with a custom JWT maxAge callback if needed.
    router.push("/terminal");
  };

  const doRegister = async () => {
    setError(""); setBusy(true);
    if (form.password !== form.confirm) { setError("PASSWORDS DO NOT MATCH"); triggerShake(); setBusy(false); return; }
    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: form.username.trim(), email: form.email.trim() || undefined, password: form.password }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) { setError(data.error || "REGISTRATION FAILED"); triggerShake(); return; }
    await doLogin();
  };

  const doForgot = async () => {
    setError(""); setNotice(""); setBusy(true);
    const res = await fetch("/api/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: form.username.trim() }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) { setError(data.error || "REQUEST FAILED"); triggerShake(); return; }
    setNotice(data.devResetLink
      ? `RESET LINK (no email server configured): ${data.devResetLink}`
      : "IF THAT ACCOUNT EXISTS, A RESET LINK HAS BEEN SENT.");
  };

  return (
    <div className={`auth-wrap ${shake ? "shake" : ""}`}>
      <div className="auth-box">
        <p className="auth-title font-pixel">ANSH DEV TERMINAL</p>
        <p className="auth-sub">SECURE ACCESS REQUIRED</p>

        <div className="auth-tabs">
          {(["login", "register", "forgot"] as const).map((v) => (
            <button
              key={v}
              className={`tab-btn ${view === v ? "tab-active" : ""}`}
              onClick={() => { setView(v); setError(""); setNotice(""); }}
            >
              {v.toUpperCase()}
            </button>
          ))}
        </div>

        <label className="pfield-label">USERNAME</label>
        <input className="pfield" value={form.username} onChange={change("username")} autoCapitalize="off" />

        {view === "register" && (
          <>
            <label className="pfield-label">EMAIL</label>
            <input className="pfield" value={form.email} onChange={change("email")} />
          </>
        )}

        {view !== "forgot" && (
          <>
            <label className="pfield-label">PASSWORD</label>
            <input className="pfield" type="password" value={form.password} onChange={change("password")} />
          </>
        )}

        {view === "register" && (
          <>
            <label className="pfield-label">CONFIRM PASSWORD</label>
            <input className="pfield" type="password" value={form.confirm} onChange={change("confirm")} />
          </>
        )}

        {view === "login" && (
          <label className="remember-row">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            <span>REMEMBER ME</span>
          </label>
        )}

        {error && <p className="auth-error">ERROR: {error}</p>}
        {notice && <p className="auth-notice">{notice}</p>}

        <button
          className="pbtn"
          disabled={busy}
          onClick={view === "login" ? doLogin : view === "register" ? doRegister : doForgot}
        >
          {busy ? "> WORKING..." : view === "login" ? "> LOGIN" : view === "register" ? "> CREATE ACCOUNT" : "> SEND RESET LINK"}
        </button>

        <p className="auth-hint">first account created becomes admin</p>
      </div>
    </div>
  );
}
