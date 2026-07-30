"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function ResetPasswordPage() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const submit = async () => {
    setError("");
    if (password !== confirm) { setError("PASSWORDS DO NOT MATCH"); return; }
    if (password.length < 8) { setError("PASSWORD TOO SHORT (MIN 8)"); return; }
    const res = await fetch("/api/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error || "RESET FAILED"); return; }
    setDone(true);
    setTimeout(() => router.push("/login"), 1800);
  };

  return (
    <div className="auth-wrap">
      <div className="auth-box">
        <p className="auth-title font-pixel">RESET PASSWORD</p>
        {!token && <p className="auth-error">ERROR: NO TOKEN PROVIDED</p>}
        {done ? (
          <p className="auth-notice">PASSWORD UPDATED. REDIRECTING TO LOGIN...</p>
        ) : (
          <>
            <label className="pfield-label">NEW PASSWORD</label>
            <input className="pfield" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <label className="pfield-label">CONFIRM PASSWORD</label>
            <input className="pfield" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            {error && <p className="auth-error">ERROR: {error}</p>}
            <button className="pbtn" disabled={!token} onClick={submit}>&gt; SET NEW PASSWORD</button>
          </>
        )}
      </div>
    </div>
  );
}
