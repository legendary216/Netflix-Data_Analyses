import results from "../data/results.json";
import charts from "../data/charts.json";
import Reveal from "./Reveal";
import { Head, fmtP } from "./ui";
import Gallery from "./Gallery";
import Demo from "./Demo";

const LIMITS = [
  "The dataset ends in 2021, so newer titles are not in it, and the title search only knows these 8,797 titles.",
  "The recommender matches exact words, so spelling variants like Ramayan and Ramayana are treated as different words. A pretrained embedding model would fix this.",
  "Descriptions are short, which keeps the classifier's accuracy modest.",
  "The K-means clusters overlap (low silhouette score), so they show tendencies, not strict groups.",
  "A title can list several countries or genres, so country and genre counts overlap.",
  "Genre tags are Netflix's own labels, so patterns describe the catalogue, not viewer taste.",
];

const TECH = [
  "Python", "pandas", "scipy", "scikit-learn", "mlxtend", "matplotlib", "seaborn",
  "FastAPI", "Next.js", "React", "CSS",
];

export default function Finale() {
  const visual = charts.filter((c) => c.section === "visual");
  const st = results.statistics;
  const t = results.tests.t_test;
  const ch = results.tests.chi_square;
  const clf = results.classification;
  const cl = results.clustering;
  const top = results.apriori.rules[0];

  const total = st.movies.count + st.tv_shows.count;
  const moviePct = (st.movies.count / total) * 100;
  const groups = Object.keys(ch.table);
  const tot = (ty) => groups.reduce((s, g) => s + ch.table[g][ty], 0);
  const kidsMovie = ch.table.Kids ? (ch.table.Kids["Movie"] / tot("Movie")) * 100 : null;
  const kidsTv = ch.table.Kids ? (ch.table.Kids["TV Show"] / tot("TV Show")) * 100 : null;
  const sil = cl.elbow.silhouette[cl.elbow.k.indexOf(cl.k)];
  const tvRecall = clf.model_a.report["TV Show"].recall;

  const findings = [
    {
      h: "Movies dominate, and the library grew fast",
      p: `${moviePct.toFixed(1)}% of titles are movies. Additions rose from 429 titles in 2016 to 2,016 in 2019, and the United States leads by country (3,684 titles), followed by India (1,046).`,
    },
    {
      h: "Indian movies run longer",
      p: `Indian movies average ${t.india_mean.toFixed(0)} minutes against ${t.usa_mean.toFixed(0)} for US movies (p ${fmtP(t.p)}). The test confirms the gap, not its cause.`,
    },
    {
      h: "Type and rating are related, modestly",
      p: `The chi-square test gives p ${fmtP(ch.p)} with Cramér's V = ${ch.cramers_v.toFixed(2)}.${
        kidsMovie !== null
          ? ` Kids content is ${kidsTv.toFixed(1)}% of TV shows but ${kidsMovie.toFixed(1)}% of movies.`
          : ""
      }`,
    },
    {
      h: "Descriptions help, but only a little",
      p: `A logistic regression on description text reaches ${(clf.model_a.accuracy * 100).toFixed(1)}% against a ${(clf.baseline * 100).toFixed(1)}% always-Movie baseline, and finds ${(tvRecall * 100).toFixed(0)}% of TV shows.`,
    },
    {
      h: "Countries cluster loosely",
      p: `K-means with K = ${cl.k} groups countries by genre mix, but the silhouette score is ${sil.toFixed(2)}, so the groups overlap.`,
    },
  ];
  if (top) {
    findings.push({
      h: "Genres pair within the same type",
      p: `${top.antecedents} → ${top.consequents} has the highest lift (${top.lift.toFixed(2)}). Netflix tags TV and movie genres separately, so strong pairs are mostly TV with TV or movie with movie.`,
    });
  }

  return (
    <>
      {/* ---------- 06 VISUALS ---------- */}
      <section id="visuals" className="section">
        <Head n="06" kicker="Visual analysis" title="The catalogue in charts">
          Each chart answers one question, with one line on what it shows. Click a
          chart to enlarge it.
        </Head>
        <Gallery items={visual} />
      </section>

      {/* ---------- 07 DEMO ---------- */}
      <section id="demo" className="section">
        <Head n="07" kicker="Live demo" title="Try the models yourself">
          This section talks to the Python server running on this laptop. Everything
          above works without it.
        </Head>
        <Reveal>
          <Demo accuracy={clf.model_a.accuracy} />
        </Reveal>
      </section>

      {/* ---------- 08 CONCLUSION ---------- */}
      <section id="conclusion" className="section">
        <Head n="08" kicker="Conclusion" title="What we found">
          Following the analytics lifecycle, from discovery to results, the project
          answered its seven questions.
        </Head>
        <div className="findings">
          {findings.map((f, i) => (
            <Reveal key={f.h} delay={i * 90}>
              <div className="card finding">
                <h3>{f.h}</h3>
                <p>{f.p}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <h3 className="sub">Limitations</h3>
        <Reveal>
          <div className="card">
            <ul className="limits">
              {LIMITS.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </div>
        </Reveal>

        <h3 className="sub">Built with</h3>
        <Reveal>
          <div className="chips">
            {TECH.map((x) => (
              <span className="chip" key={x}>{x}</span>
            ))}
          </div>
        </Reveal>
      </section>

      <footer className="footer">Netflix Content Analytics · Data Analytics course project</footer>
    </>
  );
}