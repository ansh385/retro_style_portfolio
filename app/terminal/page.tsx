"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useShake } from "@/hooks/useShake";

const COMMANDS = ["whoami","projects","skills","experience","education","certificates","github","resume","contact","clear","help","theme","about","social","admin","logout"];

type LogEntry =
  | { type: "input"; text: string }
  | { type: "system"; text: string }
  | { type: "output"; text: string }
  | { type: "error"; text: string }
  | { type: "link"; href: string; label: string }
  | { type: "component"; node: React.ReactNode };

export default function TerminalPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [log, setLog] = useState<LogEntry[]>([{ type: "system", text: "TYPE 'help' TO LIST AVAILABLE COMMANDS." }]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const [invert, setInvert] = useState(false);
  const [shake, triggerShake] = useShake();
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => { inputRef.current?.focus(); }, []);
  useEffect(() => { scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight); }, [log]);

  const push = (entry: LogEntry) => setLog((l) => [...l, entry]);

  const runCommand = async (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    push({ type: "input", text: cmd });
    setHistory((h) => [...h, cmd]);
    setHistIdx(-1);
    setInput("");

    const key = cmd.toLowerCase();
    const isAdmin = !!(session?.user as any)?.isAdmin;

    switch (key) {
      case "help":
        push({ type: "output", text: COMMANDS.join("   ") });
        return;
      case "whoami":
        push({ type: "component", node: <Whoami /> });
        return;
      case "about":
        push({ type: "output", text: "Computer Engineering student. Building AI, web, and open-source projects. Runs on curiosity and black coffee." });
        return;
      case "projects": {
        const res = await fetch("/api/admin/projects");
        const data = await res.json();
        push({ type: "component", node: <Projects list={data} /> });
        return;
      }
      case "skills": {
        const res = await fetch("/api/admin/skills");
        const data = await res.json();
        push({ type: "component", node: <Skills list={data} /> });
        return;
      }
      case "experience": {
        const res = await fetch("/api/admin/experience");
        const data = await res.json();
        push({ type: "component", node: <ListSection title="EXPERIENCE" items={data.map((e: any) => `${e.role} — ${e.org} (${e.period})\n  ${e.description}`)} /> });
        return;
      }
      case "education":
        push({ type: "output", text: "Diploma in Computer Engineering — Gujarat Technological University (GTU), in progress." });
        return;
      case "certificates": {
        const res = await fetch("/api/admin/certificates");
        const data = await res.json();
        push({ type: "component", node: <ListSection title="CERTIFICATES" items={data.map((c: any) => `${c.name} — ${c.issuer} (${c.year})`)} /> });
        return;
      }
      case "github":
        push({ type: "link", href: "https://github.com/ansh", label: "OPEN GITHUB ->" });
        return;
      case "social":
        push({ type: "component", node: <Social /> });
        return;
      case "resume":
        push({ type: "component", node: <Resume /> });
        return;
      case "contact":
        push({
          type: "component",
          node: (
            <ContactForm
              onSubmit={async (msg) => {
                await fetch("/api/contact", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(msg),
                });
                push({ type: "output", text: "MESSAGE TRANSMITTED. THANK YOU." });
              }}
            />
          ),
        });
        return;
      case "theme":
        setInvert((v) => !v);
        push({ type: "output", text: "THEME INVERTED. STILL MONOCHROME." });
        return;
      case "clear":
        setLog([]);
        return;
      case "admin":
        if (isAdmin) { push({ type: "output", text: "OPENING ADMIN DASHBOARD..." }); router.push("/admin"); }
        else { push({ type: "error", text: "ACCESS DENIED — ADMIN PRIVILEGES REQUIRED" }); triggerShake(); }
        return;
      case "logout":
        push({ type: "output", text: "SESSION TERMINATED." });
        setTimeout(() => signOut({ callbackUrl: "/login" }), 500);
        return;
      default:
        push({ type: "error", text: `ERROR 404\nCOMMAND NOT FOUND: "${cmd}"\nTYPE 'help' FOR A LIST OF COMMANDS.` });
        triggerShake();
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") runCommand(input);
    else if (e.key === "ArrowUp") {
      if (!history.length) return;
      const ni = histIdx < 0 ? history.length - 1 : Math.max(0, histIdx - 1);
      setHistIdx(ni); setInput(history[ni]);
    } else if (e.key === "ArrowDown") {
      if (histIdx < 0) return;
      const ni = histIdx + 1;
      if (ni >= history.length) { setHistIdx(-1); setInput(""); }
      else { setHistIdx(ni); setInput(history[ni]); }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const match = COMMANDS.find((c) => c.startsWith(input.toLowerCase()));
      if (match) setInput(match);
    }
  };

  if (status === "loading") return <p className="boot-line">LOADING SESSION...</p>;

  return (
    <div className={invert ? "invert" : ""}>
      <div className={`term-wrap ${shake ? "shake" : ""}`}>
        <div className="term-header font-pixel">
          <span>ANSH DEV TERMINAL</span>
          <span className="term-version">v1.0 — user: {session?.user?.name}{(session?.user as any)?.isAdmin ? " [admin]" : ""}</span>
        </div>
        <div className="term-body" ref={scrollRef} onClick={() => inputRef.current?.focus()}>
          {log.map((e, i) => <LogLine key={i} entry={e} />)}
          <div className="term-prompt-row">
            <span className="prompt-glyph">&gt;</span>
            <input
              ref={inputRef}
              className="term-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              spellCheck={false}
              autoCapitalize="off"
            />
            <span className="cursor-blink">█</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function LogLine({ entry }: { entry: LogEntry }) {
  if (entry.type === "input") return <p className="line-input">&gt; {entry.text}</p>;
  if (entry.type === "system") return <p className="line-system">{entry.text}</p>;
  if (entry.type === "error") return <pre className="line-error">{entry.text}</pre>;
  if (entry.type === "component") return <div className="line-component">{entry.node}</div>;
  if (entry.type === "link") return <a className="line-link" href={entry.href} target="_blank" rel="noreferrer">{entry.label}</a>;
  return <p className="line-output">{entry.text}</p>;
}

function Whoami() {
  return (
    <div className="section-box">
      <pre className="ascii">{`   ___
  |o_o|
  |:_/ |
 //   \\ \\
(|     | )
/'\\_   _/\`\\
\\___)=(___/`}</pre>
      <p>NAME: Ansh</p>
      <p>ROLE: Developer / Computer Engineering Student</p>
      <p>FOCUS: AI &middot; Web Development &middot; Open Source</p>
      <p>STATUS: building things, one commit at a time.</p>
    </div>
  );
}

function Projects({ list }: { list: any[] }) {
  if (!list?.length) return <p className="line-output">NO PROJECTS YET — check back soon.</p>;
  return (
    <div className="grid-cards">
      {list.map((p) => (
        <div className="pcard" key={p.id}>
          <p className="pcard-icon">{p.icon}</p>
          <p className="pcard-title font-pixel">{p.title}</p>
          <p className="pcard-desc">{p.description}</p>
          <p className="pcard-stack">{(p.stack || []).join(" · ")}</p>
          <div className="pcard-links">
            {p.githubUrl && <a href={p.githubUrl} target="_blank" rel="noreferrer">GITHUB</a>}
            {p.demoUrl && <a href={p.demoUrl} target="_blank" rel="noreferrer">LIVE</a>}
          </div>
        </div>
      ))}
    </div>
  );
}

function Skills({ list }: { list: any[] }) {
  if (!list?.length) return <p className="line-output">NO SKILLS LISTED YET.</p>;
  return (
    <div className="skills-box">
      {list.map((s) => {
        const filled = Math.round(s.percent / 10);
        return (
          <p key={s.id} className="skill-row">
            <span className="skill-name">{String(s.name).padEnd(10, " ")}</span>
            <span className="skill-bar">{"█".repeat(filled)}{"░".repeat(10 - filled)}</span>
            <span className="skill-pct">{s.percent}%</span>
          </p>
        );
      })}
    </div>
  );
}

function ListSection({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="section-box">
      <p className="section-title font-pixel">{title}</p>
      {items.length === 0 && <p>NOTHING HERE YET.</p>}
      {items.map((t, i) => <pre key={i} className="section-item">{t}</pre>)}
    </div>
  );
}

function Social() {
  const links = [
    { label: "GITHUB", href: "https://github.com/ansh" },
    { label: "LINKEDIN", href: "https://linkedin.com" },
    { label: "EMAIL", href: "mailto:ansh@example.com" },
  ];
  return (
    <div className="section-box">
      {links.map((l) => <a key={l.label} className="line-link" href={l.href} target="_blank" rel="noreferrer">{l.label} -&gt;</a>)}
    </div>
  );
}

function Resume() {
  const text = `ANSH — RESUME (auto-generated summary)
----------------------------------------
Computer Engineering diploma student (GTU), building full-stack
web projects with React, Next.js, and Node. Interested in AI,
security awareness tooling, and productivity apps.
`;
  const download = () => {
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "ansh-resume.txt"; a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div className="section-box">
      <pre className="section-item">{text}</pre>
      <button className="pbtn small" onClick={download}>&gt; DOWNLOAD .TXT</button>
    </div>
  );
}

function ContactForm({ onSubmit }: { onSubmit: (msg: { name: string; email: string; message: string }) => Promise<void> }) {
  const [f, setF] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);
  const change = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const submit = async () => {
    if (!f.name || !f.email || !f.message) return;
    await onSubmit(f);
    setSent(true);
  };
  if (sent) return <p className="line-output">TRANSMISSION COMPLETE. AWAITING REPLY...</p>;
  return (
    <div className="section-box">
      <label className="pfield-label">NAME</label>
      <input className="pfield" value={f.name} onChange={change("name")} />
      <label className="pfield-label">EMAIL</label>
      <input className="pfield" value={f.email} onChange={change("email")} />
      <label className="pfield-label">MESSAGE</label>
      <textarea className="pfield" rows={3} value={f.message} onChange={change("message")} />
      <button className="pbtn small" onClick={submit}>&gt; SEND MESSAGE</button>
    </div>
  );
}
