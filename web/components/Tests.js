import results from "../data/results.json";
import charts from "../data/charts.json";
import Reveal from "./Reveal";
import { Head, ChartCard, fmtP } from "./ui";

const t = results.tests.t_test;
const c = results.tests.chi_square;
const GROUPS = ["Kids", "Older Kids", "Teens", "Adults", "Unknown"].filter((g) => c.table[g]);
const TYPES = ["Movie", "TV Show"];
const COLORS = ["#46d39a", "#4aa8ff", "#a78bfa", "#ff6a5c", "#6b6b7b"];

function strength(v) {
  if (v < 0.1) return "weak";
  if (v < 0.3) return "moderate";
  return "strong";
}

function shares(type) {
  const total = GROUPS.reduce((s, g) => s + c.table[g][type], 0);
  return GROUPS.map((g) => ({ g, pct: (c.table[g][type] / total) * 100 }));
}

export default function Tests() {
  const diff = t.india_mean - t.usa_mean;
  const maxMean = Math.max(t.india_mean, t.usa_mean);
  const tSig = t.p < 0.05;
  const cSig = c.p < 0.05;
  const kidsMovie = shares("Movie").find((s) => s.g === "Kids");
  const kidsTv = shares("TV Show").find((s) => s.g === "Kids");
  const picks = ["ttest_boxplot.png", "chisq_bar.png"]
    .map((f) => charts.find((x) => x.file === f))
    .filter(Boolean);

  return (
    <section id="tests" className="section">
      <Head n="04" kicker="Hypothesis tests" title="Is the difference real, or just luck?">
        A hypothesis test starts by assuming nothing is going on (the null
        hypothesis, H0). If the p-value is below 0.05, the result would be very
        unlikely under H0, so we reject it.
      </Head>

      <div className="grid two">
        {/* ---------- t-test ---------- */}
        <Reveal>
          <div className="card">
            <span className="tag">Welch t-test</span>
            <h3>Do Indian and US movies differ in length?</h3>
            <p className="hyp">
              <b>H0:</b> the average duration is the same for both.
            </p>
            <div className="bar-row wide">
              <span>India</span>
              <div className="bar">
                <div className="bar-fill" style={{ "--w": `${(t.india_mean / maxMean) * 100}%` }} />
              </div>
              <span className="num">{t.india_mean.toFixed(1)} min</span>
            </div>
            <div className="bar-row wide">
              <span>USA</span>
              <div className="bar">
                <div className="bar-fill muted" style={{ "--w": `${(t.usa_mean / maxMean) * 100}%` }} />
              </div>
              <span className="num">{t.usa_mean.toFixed(1)} min</span>
            </div>
            <div className="result-row">
              <div><span>t-statistic</span><b>{t.t.toFixed(1)}</b></div>
              <div><span>p-value</span><b>{fmtP(t.p)}</b></div>
              <div><span>Movies</span><b>{t.n_india} vs {t.n_usa}</b></div>
            </div>
            <div className={`verdict ${tSig ? "yes" : "no"}`}>
              {tSig ? "Reject H0: the difference is real" : "Cannot reject H0"}
            </div>
            <p className="note">
              Indian movies are about {Math.abs(diff).toFixed(0)} minutes{" "}
              {diff > 0 ? "longer" : "shorter"} than US movies. The test shows
              that the gap exists, not why it exists.
            </p>
          </div>
        </Reveal>

        {/* ---------- chi-square ---------- */}
        <Reveal delay={150}>
          <div className="card">
            <span className="tag">Chi-square test</span>
            <h3>Are content type and rating group related?</h3>
            <p className="hyp">
              <b>H0:</b> type and rating group are independent.
            </p>
            {TYPES.map((ty) => (
              <div className="stack-row" key={ty}>
                <span>{ty}</span>
                <div className="stack">
                  {shares(ty).map((s, i) => (
                    <div
                      key={s.g}
                      className="seg"
                      title={`${s.g}: ${s.pct.toFixed(1)}%`}
                      style={{ "--w": `${s.pct}%`, background: COLORS[i] }}
                    />
                  ))}
                </div>
              </div>
            ))}
            <div className="legend">
              {GROUPS.map((g, i) => (
                <span key={g}>
                  <i style={{ background: COLORS[i] }} />
                  {g}
                </span>
              ))}
            </div>
            <div className="result-row">
              <div><span>Chi-square</span><b>{c.chi2.toFixed(1)}</b></div>
              <div><span>p-value</span><b>{fmtP(c.p)}</b></div>
              <div><span>Cramér&apos;s V</span><b>{c.cramers_v.toFixed(2)}</b></div>
            </div>
            <div className={`verdict ${cSig ? "yes" : "no"}`}>
              {cSig ? `Related, but the link is ${strength(c.cramers_v)}` : "Cannot reject H0"}
            </div>
            <p className="note">
              {kidsMovie && kidsTv &&
                `Kids content is ${kidsTv.pct.toFixed(1)}% of TV shows but only ${kidsMovie.pct.toFixed(1)}% of movies. `}
              The p-value says a relationship exists, and Cramér&apos;s V says how
              strong it is.
            </p>
          </div>
        </Reveal>
      </div>

      <div className="grid two" style={{ marginTop: 20 }}>
        {picks.map((p, i) => (
          <ChartCard key={p.file} c={p} delay={i * 120} />
        ))}
      </div>
    </section>
  );
}