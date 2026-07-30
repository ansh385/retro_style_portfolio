"use client";

import { useEffect, useState } from "react";

export default function CrtEffects() {
  const [flicker, setFlicker] = useState(false);

  useEffect(() => {
    const id = setInterval(() => {
      setFlicker(true);
      setTimeout(() => setFlicker(false), 80);
    }, 4500 + Math.random() * 3000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className={`crt-overlay ${flicker ? "crt-flick" : ""}`} aria-hidden="true">
      <div className="crt-scanlines" />
      <div className="crt-noise" />
      <div className="crt-vignette" />
    </div>
  );
}
