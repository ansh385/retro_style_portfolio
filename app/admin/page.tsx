"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

const TABS = ["overview", "messages", "projects", "skills", "experience", "certificates", "analytics"] as const;
type Tab = typeof TABS[number];

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("overview");
  const [projects, setProjects] = useState<any[]>([]);
  const [skills, setSkills] = useState<any[]>([]);
  const [experience, setExperience] = useState<any[]>([]);
  const [certificates, setCertificates] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    if (status === "authenticated" && !(session?.user as any)?.isAdmin) router.push("/terminal");
  }, [status, session, router]);

  const loadAll = async () => {
    const [p, s, e, c, m] = await Promise.all([
      fetch("/api/admin/projects").then((r) => r.json()),
      fetch("/api/admin/skills").then((r) => r.json()),
      fetch("/api/admin/experience").then((r) => r.json()),
      fetch("/api/admin/certificates").then((r) => r.json()),
      fetch("/api/admin/messages").then((r) => r.json()),
    ]);
    setProjects(p); setSkills(s); setExperience(e); setCertificates(c); setMessages(m);
    setLoaded(true);
  };

  useEffect(() => {
    if (status === "authenticated" && (session?.user as any)?.isAdmin) loadAll();
  }, [status, session]);

  if (status === "loading" || !loaded) return <p className="boot-line">LOADING ADMIN DASHBOARD...</p>;

  return (
    <div className="admin-wrap">
      <div className="admin-header font-pixel">
        <span>ADMIN DASHBOARD</span>
        <button className="pbtn small" onClick={() => router.push("/terminal")}>&gt; BACK TO TERMINAL</button>
      </div>
      <div className="admin-tabs">
        {TABS.map((t) => (
          <button key={t} className={`tab-btn ${tab === t ? "tab-active" : ""}`} onClick={() => setTab(t)}>{t.toUpperCase()}</button>
        ))}
      </div>
      <div className="admin-body">
        {tab === "overview" && (
          <div className="section-box">
            <p>PROJECTS: {projects.length}</p>
            <p>SKILLS TRACKED: {skills.length}</p>
            <p>MESSAGES RECEIVED: {messages.length}</p>
            <p>CERTIFICATES: {certificates.length}</p>
          </div>
        )}
        {tab === "messages" && (
          <div className="section-box">
            {messages.length === 0 && <p>NO MESSAGES YET.</p>}
            {messages.map((m) => (
              <div key={m.id} className="msg-item">
                <p className="pcard-title font-pixel" style={{ fontSize: 11 }}>{m.name} &lt;{m.email}&gt;</p>
                <p>{m.message}</p>
                <p className="pcard-stack">{new Date(m.createdAt).toLocaleString()}</p>
              </div>
            ))}
          </div>
        )}
        {tab === "projects" && (
          <CrudSection
            endpoint="/api/admin/projects"
            items={projects}
            setItems={setProjects}
            fields={["title", "description", "icon", "githubUrl", "demoUrl"]}
            makeNew={() => ({ icon: "[*]", title: "New Project", description: "Description", stack: [], githubUrl: "", demoUrl: "" })}
          />
        )}
        {tab === "skills" && (
          <CrudSection
            endpoint="/api/admin/skills"
            items={skills}
            setItems={setSkills}
            fields={["name", "percent"]}
            makeNew={() => ({ name: "New Skill", percent: 50 })}
          />
        )}
        {tab === "experience" && (
          <CrudSection
            endpoint="/api/admin/experience"
            items={experience}
            setItems={setExperience}
            fields={["role", "org", "period", "description"]}
            makeNew={() => ({ role: "Role", org: "Org", period: "2026", description: "Description" })}
          />
        )}
        {tab === "certificates" && (
          <CrudSection
            endpoint="/api/admin/certificates"
            items={certificates}
            setItems={setCertificates}
            fields={["name", "issuer", "year"]}
            makeNew={() => ({ name: "Certificate", issuer: "Issuer", year: "2026" })}
          />
        )}
        {tab === "analytics" && (
          <div className="section-box">
            <p className="section-title font-pixel">SKILLS OVERVIEW</p>
            {skills.map((s) => (
              <p key={s.id} className="skill-row">
                <span className="skill-name">{String(s.name).padEnd(10, " ")}</span>
                <span className="skill-bar">{"█".repeat(Math.round(s.percent / 10))}{"░".repeat(10 - Math.round(s.percent / 10))}</span>
                <span className="skill-pct">{s.percent}%</span>
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function CrudSection({
  endpoint, items, setItems, fields, makeNew,
}: {
  endpoint: string;
  items: any[];
  setItems: (v: any[]) => void;
  fields: string[];
  makeNew: () => any;
}) {
  const update = (idx: number, field: string, val: string) => {
    setItems(items.map((it, i) => (i === idx ? { ...it, [field]: field === "percent" ? Number(val) : val } : it)));
  };

  const save = async (idx: number) => {
    const item = items[idx];
    await fetch(endpoint, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    });
  };

  const add = async () => {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(makeNew()),
    });
    const created = await res.json();
    setItems([...items, created]);
  };

  const remove = async (idx: number) => {
    const item = items[idx];
    await fetch(endpoint, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: item.id }) });
    setItems(items.filter((_, i) => i !== idx));
  };

  return (
    <div className="section-box">
      {items.map((it, idx) => (
        <div className="crud-row" key={it.id}>
          {fields.map((f) => (
            <input key={f} className="pfield" value={it[f] ?? ""} onChange={(e) => update(idx, f, e.target.value)} placeholder={f} />
          ))}
          <button className="pbtn small" onClick={() => save(idx)}>&gt; SAVE</button>
          <button className="pbtn small" onClick={() => remove(idx)}>&gt; DELETE</button>
        </div>
      ))}
      <div className="crud-actions">
        <button className="pbtn small" onClick={add}>&gt; ADD NEW</button>
      </div>
    </div>
  );
}
