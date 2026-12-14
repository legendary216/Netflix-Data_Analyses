import Reveal from "./Reveal";
import CountUp from "./CountUp";

export function Head({ n, kicker, title, children }) {
  return (
    <Reveal className="section-head">
      <span className="kicker">
        {n} · {kicker}
      </span>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </Reveal>
  );
}

export function Metric({ label, value, decimals = 0, suffix = "" }) {
  return (
    <div className="metric">
      <div className="metric-val">
        <CountUp value={value} decimals={decimals} suffix={suffix} />
      </div>
      <div className="metric-label">{label}</div>
    </div>
  );
}

export function ChartCard({ c, delay = 0 }) {
  return (
    <Reveal delay={delay}>
      <div className="card chart-card">
        <div className="chart-img">
          <img src={`/charts/${c.file}`} alt={c.title} loading="lazy" />
        </div>
        <h3>{c.title}</h3>
        <p className="insight">{c.insight}</p>
      </div>
    </Reveal>
  );
}

export function fmtP(p) {
  return p < 0.001 ? "< 0.001" : p.toFixed(3);
}