"use client";
import { useEffect, useMemo, useState } from "react";

const API = "http://localhost:8000";
const OFFLINE = "Could not reach the server on localhost:8000. Check that it is running.";
const EXAMPLE_TEXT = "epic mythology, prince exiled to the forest, war against a demon king, devotion";
const EXAMPLE_DESC = "A detective investigates a series of murders in a small town";

async function post(path, body) {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Server returned ${res.status}`);
  return res.json();
}

function Results({ items }) {
  return (
    <div className="res-list">
      {items.map((r, i) => (
        <div className="res" key={`${r.title}-${i}`} style={{ animationDelay: `${i * 90}ms` }}>
          <div className="res-top">
            <h4>{r.title}</h4>
            <span className={`pill ${r.type === "Movie" ? "mv" : "tv"}`}>{r.type}</span>
          </div>
          <p className="res-meta">
            {r.release_year} · {r.genres}
          </p>
          <p className="res-desc">{r.description}</p>
          <div className="sim">
            <span>Similarity</span>
            <div className="sim-bar">
              <div style={{ width: `${Math.min(100, r.similarity * 200)}%` }} />
            </div>
            <span className="num">{r.similarity.toFixed(2)}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- 1. classifier ---------- */
function PredictTool({ online, accuracy }) {
  const [text, setText] = useState("");
  const [st, setSt] = useState({ loading: false, error: "", data: null, id: 0 });

  async function run() {
    if (!text.trim()) return;
    setSt((s) => ({ ...s, loading: true, error: "" }));
    try {
      const data = await post("/predict-type", { description: text });
      if (data.error) setSt({ loading: false, error: data.error, data: null, id: 0 });
      else setSt({ loading: false, error: "", data, id: Date.now() });
    } catch {
      setSt((s) => ({ ...s, loading: false, error: OFFLINE }));
    }
  }

  return (
    <>
      <p className="hint">
        Paste a short plot description and the logistic regression model guesses
        whether it is a Movie or a TV Show.
      </p>
      <textarea
        className="field"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="e.g. A detective investigates a series of murders in a small town"
      />
      <div className="row">
        <button className="btn" onClick={run} disabled={!online || st.loading || !text.trim()}>
          {st.loading ? "Predicting..." : "Predict type"}
        </button>
        <button className="btn ghost" onClick={() => setText(EXAMPLE_DESC)}>
          Use an example
        </button>
      </div>
      {st.error && <p className="err">{st.error}</p>}
      {st.data && (
        <div className="pred" key={st.id}>
          <div className="pred-label">{st.data.prediction}</div>
          {Object.entries(st.data.probabilities).map(([k, v]) => (
            <div className="prob" key={k}>
              <span>{k}</span>
              <div className="bar">
                <div className="bar-fill" style={{ "--w": `${v * 100}%` }} />
              </div>
              <span className="num">{(v * 100).toFixed(1)}%</span>
            </div>
          ))}
          <p className="note">
            The model is right about {Math.round(accuracy * 100)}% of the time on
            titles it has not seen, so a confident answer can still be wrong.
          </p>
        </div>
      )}
    </>
  );
}

/* ---------- 2. recommend by title ---------- */
function TitleTool({ online, titles }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [st, setSt] = useState({ loading: false, error: "", data: null, id: 0, asked: "" });

  const matches = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (s.length < 2) return [];
    const starts = [];
    const has = [];
    for (const t of titles) {
      const l = t.toLowerCase();
      if (l.startsWith(s)) starts.push(t);
      else if (l.includes(s)) has.push(t);
      if (starts.length >= 8) break;
    }
    return [...starts, ...has].slice(0, 8);
  }, [q, titles]);

  async function run(title) {
    const t = (title ?? q).trim();
    if (!t) return;
    setQ(t);
    setOpen(false);
    setSt((s) => ({ ...s, loading: true, error: "" }));
    try {
      const data = await post("/recommend", { title: t, n: 5 });
      setSt({ loading: false, error: "", data, id: Date.now(), asked: t });
    } catch {
      setSt((s) => ({ ...s, loading: false, error: OFFLINE }));
    }
  }

  return (
    <>
      <p className="hint">
        Pick a title from the dataset and get five similar ones, matched on genres
        and description.
      </p>
      <div className="combo">
        <input
          className="field"
          value={q}
          placeholder="Type a title, e.g. Narcos"
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={(e) => e.key === "Enter" && run()}
        />
        {open && matches.length > 0 && (
          <div className="sugg">
            {matches.map((m) => (
              <div
                key={m}
                onMouseDown={(e) => {
                  e.preventDefault();
                  run(m);
                }}
              >
                {m}
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="row">
        <button className="btn" onClick={() => run()} disabled={!online || st.loading || !q.trim()}>
          {st.loading ? "Searching..." : "Recommend"}
        </button>
      </div>
      {st.error && <p className="err">{st.error}</p>}
      {st.data && st.data.results.length > 0 && (
        <>
          <p className="note">
            Because you picked <b>{st.asked}</b>:
          </p>
          <Results key={st.id} items={st.data.results} />
        </>
      )}
      {st.data && st.data.results.length === 0 && (
        <div className="notfound">
          <p>{st.data.message}</p>
          {st.data.suggestions?.length > 0 && (
            <div className="chips">
              {st.data.suggestions.map((s) => (
                <button key={s} className="chip btnchip" onClick={() => run(s)}>
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}

/* ---------- 3. recommend by description ---------- */
function TextTool({ online }) {
  const [text, setText] = useState("");
  const [filter, setFilter] = useState("All");
  const [st, setSt] = useState({ loading: false, error: "", data: null, id: 0 });

  async function run() {
    if (!text.trim()) return;
    setSt((s) => ({ ...s, loading: true, error: "" }));
    try {
      const data = await post("/recommend-text", {
        text,
        n: 5,
        only_type: filter === "All" ? null : filter,
      });
      setSt({ loading: false, error: "", data, id: Date.now() });
    } catch {
      setSt((s) => ({ ...s, loading: false, error: OFFLINE }));
    }
  }

  return (
    <>
      <p className="hint">
        Describe the kind of story you want. This also works for titles that are
        not in the dataset, because you supply the description. Several
        descriptive words work better than one.
      </p>
      <textarea
        className="field"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="e.g. epic mythology, prince exiled to the forest, war against a demon king"
      />
      <div className="row">
        <div className="seg-ctl">
          {["All", "Movie", "TV Show"].map((f) => (
            <button key={f} className={`tab ${filter === f ? "on" : ""}`} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div>
        <button className="btn" onClick={run} disabled={!online || st.loading || !text.trim()}>
          {st.loading ? "Searching..." : "Find similar"}
        </button>
        <button className="btn ghost" onClick={() => setText(EXAMPLE_TEXT)}>
          Use an example
        </button>
      </div>
      {st.error && <p className="err">{st.error}</p>}
      {st.data && st.data.results.length > 0 && <Results key={st.id} items={st.data.results} />}
      {st.data && st.data.results.length === 0 && (
        <div className="notfound">
          <p>{st.data.message}</p>
        </div>
      )}
    </>
  );
}

/* ---------- the whole demo ---------- */
export default function Demo({ accuracy }) {
  const [tab, setTab] = useState("title");
  const [status, setStatus] = useState("checking");
  const [titles, setTitles] = useState([]);

  async function check() {
    setStatus("checking");
    try {
      const h = await fetch(`${API}/health`);
      if (!h.ok) throw new Error("health");
      const t = await fetch(`${API}/titles`);
      setTitles(await t.json());
      setStatus("online");
    } catch {
      setStatus("offline");
    }
  }

  useEffect(() => {
    check();
  }, []);

  const online = status === "online";
  const label =
    status === "online"
      ? `Server online · ${titles.length.toLocaleString("en-US")} titles loaded`
      : status === "offline"
      ? "Server offline"
      : "Checking server...";

  return (
    <div className="demo">
      <div className="demo-top">
        <div className="tabs">
          <button className={`tab ${tab === "title" ? "on" : ""}`} onClick={() => setTab("title")}>
            Similar to a title
          </button>
          <button className={`tab ${tab === "text" ? "on" : ""}`} onClick={() => setTab("text")}>
            Describe what you want
          </button>
          <button className={`tab ${tab === "type" ? "on" : ""}`} onClick={() => setTab("type")}>
            Predict Movie or TV Show
          </button>
        </div>
        <div className="status">
          <span className={`dot ${status}`} />
          {label}
        </div>
      </div>

      {status === "offline" && (
        <div className="offline-box">
          The Python server is not running. Open a terminal in the <code>server</code> folder,
          activate the venv, and run <code>python -m uvicorn main:app --port 8000</code>.{" "}
          <button className="btn ghost" onClick={check} style={{ marginLeft: 8, padding: "6px 14px" }}>
            Retry
          </button>
        </div>
      )}

      {tab === "title" && <TitleTool online={online} titles={titles} />}
      {tab === "text" && <TextTool online={online} />}
      {tab === "type" && <PredictTool online={online} accuracy={accuracy} />}
    </div>
  );
}