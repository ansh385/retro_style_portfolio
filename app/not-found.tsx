"use client";

export default function NotFound() {
  return (
    <div className="notfound-wrap">
      <div>
        <p className="font-pixel" style={{ fontSize: 22, marginBottom: 18 }}>ERROR 404</p>
        <p className="font-pixel" style={{ fontSize: 13, marginBottom: 24 }}>COMMAND NOT FOUND</p>
        <p style={{ fontSize: 18, opacity: 0.75 }}>The page you requested does not exist on this terminal.</p>
        <a className="line-link" href="/terminal" style={{ marginTop: 18 }}>&gt; RETURN TO TERMINAL</a>
      </div>
    </div>
  );
}
