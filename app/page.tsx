"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

const LINES = ["BOOTING SYSTEM...", "LOADING MODULES...", "INITIALIZING TERMINAL...", "WELCOME."];

export default function Home() {
  const [shown, setShown] = useState<string[]>([]);
  const router = useRouter();
  const { status } = useSession();

  useEffect(() => {
    let i = 0;
    const id = setInterval(() => {
      i++;
      setShown(LINES.slice(0, i));
      if (i >= LINES.length) clearInterval(id);
    }, 700);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (status === "loading") return;
    const t = setTimeout(() => {
      router.push(status === "authenticated" ? "/terminal" : "/login");
    }, 3400);
    return () => clearTimeout(t);
  }, [status, router]);

  return (
    <div className="boot-screen">
      {shown.map((l, i) => (
        <p key={i} className="boot-line">{l}</p>
      ))}
      <div className="boot-bar">
        <div className="boot-bar-fill" style={{ width: `${(shown.length / LINES.length) * 100}%` }} />
      </div>
    </div>
  );
}
