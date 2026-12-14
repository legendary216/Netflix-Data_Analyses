import results from "../data/results.json";
import charts from "../data/charts.json";
import Reveal from "./Reveal";
import { Head, ChartCard } from "./ui";

const clf = results.classification;
const cl = results.clustering;
const ap = results.apriori;
const A = clf.model_a;
const B = clf.model_b;

// Optional: name your clusters. Keys are the cluster numbers as text.
// Example: { "0": "Movie-heavy drama", "1": "English-speaking mainstream" }
const CLUSTER_NAMES = {};

const pct = (x) => `${(x * 100).toFixed(1)}%`;
const pick = (files) => files.map((f) => charts.find((c) => c.file === f)).filter(Boolean);

export default function Models() {
  const tvA = A.report["TV Show"];
  const tvB = B.report["TV Show"];
  const gain = (A.accuracy - clf.baseline) * 100;

  const cm = A.confusion_matrix;
  const maxCm = Math.max(...cm.flat());
  const cell = (v, ok) => ({
    background: ok
      ? `rgba(70,211,154,${0.12 + (0.5 * v) / maxCm})`
      : `rgba(229,9,20,${0.1 + (0.45 * v) / maxCm})`,
  });

  const accRows = [
    { label: "Baseline", v: clf.baseline, cls: "muted" },
    { label: "Model A", v: A.accuracy, cls: "good" },
    { label: "Model B", v: B.accuracy, cls: "" },
  ];

  const sil = cl.elbow.silhouette[cl.elbow.k.indexOf(cl.k)];
  const silLabel = sil < 0.25 ? "weak" : sil < 0.5 ? "moderate" : "strong";

  const rules = ap.rules.slice(0, 10);
  const maxLift = Math.max(...rules.map((r) => r.lift));

  return (
    <section id="models" className="section">
      <Head n="05" kicker="Models" title="What machine learning can tell us">
        Three techniques from the syllabus: classification (supervised),
        K-means clustering (unsupervised) and Apriori association rules.
      </Head>

      {/* ---------- classification ---------- */}
      <h3 className="sub">Classification: can a description predict Movie vs TV Show?</h3>
      <div className="grid two">
        <Reveal>
          <div className="card">
            <h3>Accuracy against the baseline</h3>
            {accRows.map((r) => (
              <div className="bar-row wide" key={r.label}>
                <span>{r.label}</span>
                <div className="bar">
                  <div className={`bar-fill ${r.cls}`} style={{ "--w": `${r.v * 100}%` }} />
                </div>
                <span className="num">{pct(r.v)}</span>
              </div>
            ))}
            <p className="note">
              Baseline: always answering &quot;Movie&quot;. Model A: {A.name}.
              Model B: {B.name}.
            </p>
          </div>
        </Reveal>
        <Reveal delay={150}>
          <div className="card">
            <h3>How well each model finds TV shows</h3>
            <div className="scroll-x">
              <table className="rtable">
                <thead>
                  <tr>
                    <th>Model</th><th>Accuracy</th><th>TV precision</th><th>TV recall</th><th>TV F1</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Always &quot;Movie&quot;</td>
                    <td className="num">{pct(clf.baseline)}</td>
                    <td>-</td><td className="num">0.0%</td><td>-</td>
                  </tr>
                  <tr>
                    <td>Model A</td>
                    <td className="num good">{pct(A.accuracy)}</td>
                    <td className="num">{pct(tvA.precision)}</td>
                    <td className="num">{pct(tvA.recall)}</td>
                    <td className="num">{tvA["f1-score"].toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td>Model B</td>
                    <td className="num">{pct(B.accuracy)}</td>
                    <td className="num">{pct(tvB.precision)}</td>
                    <td className="num">{pct(tvB.recall)}</td>
                    <td className="num">{tvB["f1-score"].toFixed(2)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="note">
              Recall: how many real TV shows the model finds. Precision: how often
              a &quot;TV Show&quot; prediction is right.
            </p>
          </div>
        </Reveal>
      </div>

      <div className="grid two" style={{ marginTop: 20 }}>
        <Reveal>
          <div className="card">
            <h3>Model A confusion matrix</h3>
            <div className="cm">
              <div />
              <div className="h">Predicted Movie</div>
              <div className="h">Predicted TV Show</div>
              <div className="h">Actual Movie</div>
              <div className="cell" style={cell(cm[0][0], true)}>{cm[0][0]}<small>correct</small></div>
              <div className="cell" style={cell(cm[0][1], false)}>{cm[0][1]}<small>wrong</small></div>
              <div className="h">Actual TV Show</div>
              <div className="cell" style={cell(cm[1][0], false)}>{cm[1][0]}<small>wrong</small></div>
              <div className="cell" style={cell(cm[1][1], true)}>{cm[1][1]}<small>correct</small></div>
            </div>
          </div>
        </Reveal>
        <Reveal delay={150}>
          <div className="card">
            <h3>Words the model learned</h3>
            <p className="note" style={{ marginTop: 0 }}>Pointing to TV Show</p>
            <div className="chips">
              {A.top_tv_words.slice(0, 10).map((w) => (
                <span key={w} className="chip tv">{w}</span>
              ))}
            </div>
            <p className="note">Pointing to Movie</p>
            <div className="chips">
              {A.top_movie_words.slice(0, 10).map((w) => (
                <span key={w} className="chip mv">{w}</span>
              ))}
            </div>
          </div>
        </Reveal>
      </div>

      <Reveal>
        <p className="note big">
          {gain > 0
            ? `Model A beats the always-Movie baseline by ${gain.toFixed(1)} points`
            : "Model A does not beat the always-Movie baseline"}
          {B.accuracy < clf.baseline && ", and Model B scores below it"}.
          Accuracy alone is misleading here because about 70% of titles are
          movies, so we also check how many TV shows each model finds. Short
          descriptions carry limited signal, which keeps accuracy modest.
        </p>
      </Reveal>

      <div className="grid two" style={{ marginTop: 20 }}>
        {pick(["feature_importance.png"]).map((p) => (
          <ChartCard key={p.file} c={p} />
        ))}
      </div>

      {/* ---------- clustering ---------- */}
      <h3 className="sub">K-means: which countries have a similar genre mix?</h3>
      <Reveal>
        <p className="note big" style={{ marginTop: 0, marginBottom: 24 }}>
          The elbow method pointed to K = {cl.k}. The silhouette score is{" "}
          {sil.toFixed(2)} ({silLabel}), so the clusters overlap: they show
          tendencies, not strict categories.
        </p>
      </Reveal>
      <div className="grid two">
        {Object.entries(cl.clusters).map(([k, info], i) => (
          <Reveal key={k} delay={i * 100}>
            <div className="card">
              <span className="tag">Cluster {k}</span>
              <h3>{CLUSTER_NAMES[k] || `${info.countries.length} countries`}</h3>
              <div className="chips">
                {info.countries.map((co) => (
                  <span className="chip" key={co}>{co}</span>
                ))}
              </div>
              <p className="note">
                Top genres:{" "}
                {Object.entries(info.top_genres)
                  .map(([g, v]) => `${g} ${(v * 100).toFixed(0)}%`)
                  .join(" · ")}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
      <div className="grid two" style={{ marginTop: 20 }}>
        {pick(["kmeans_choose_k.png", "kmeans_clusters.png"]).map((p, i) => (
          <ChartCard key={p.file} c={p} delay={i * 120} />
        ))}
      </div>

      {/* ---------- apriori ---------- */}
      <h3 className="sub">Apriori: which genres appear together?</h3>
      <Reveal>
        <div className="card">
          <div className="scroll-x">
            <table className="rtable">
              <thead>
                <tr>
                  <th>Rule</th><th>Support</th><th>Confidence</th><th>Lift</th>
                </tr>
              </thead>
              <tbody>
                {rules.map((r) => (
                  <tr key={`${r.antecedents}-${r.consequents}`}>
                    <td>{r.antecedents} → {r.consequents}</td>
                    <td className="num">{pct(r.support)}</td>
                    <td className="num">{pct(r.confidence)}</td>
                    <td>
                      <div className="lift">
                        <div className="bar">
                          <div className="bar-fill" style={{ "--w": `${(r.lift / maxLift) * 100}%` }} />
                        </div>
                        <span className="num">{r.lift.toFixed(2)}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="note">
            Lift above 1 means two genres appear together more often than chance
            (1 means no link). The arrow direction is alphabetical, and lift is
            the same in both directions. Netflix tags TV genres and movie genres
            separately, so strong pairs are mostly TV with TV or movie with movie.
          </p>
        </div>
      </Reveal>
      <div className="grid two" style={{ marginTop: 20 }}>
        {pick(["apriori_rules.png"]).map((p) => (
          <ChartCard key={p.file} c={p} />
        ))}
      </div>
    </section>
  );
}