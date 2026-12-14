"use client";
import { useEffect, useState } from "react";
import Reveal from "./Reveal";

export default function Gallery({ items }) {
  const [open, setOpen] = useState(null);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <div className="gallery">
        {items.map((c, i) => (
          <Reveal key={c.file} delay={(i % 3) * 110}>
            <button className="card chart-card gbtn" onClick={() => setOpen(c)}>
              <div className="chart-img">
                <img src={`/charts/${c.file}`} alt={c.title} loading="lazy" />
              </div>
              <h3>{c.title}</h3>
              <p className="insight">{c.insight}</p>
            </button>
          </Reveal>
        ))}
      </div>

      {open && (
        <div className="lightbox" onClick={() => setOpen(null)}>
          <div className="lb-inner" onClick={(e) => e.stopPropagation()}>
            <button className="lb-close" onClick={() => setOpen(null)} aria-label="Close">
              ×
            </button>
            <img src={`/charts/${open.file}`} alt={open.title} />
            <h3>{open.title}</h3>
            <p>{open.insight}</p>
          </div>
        </div>
      )}
    </>
  );
}