import results from "../data/results.json";
import charts from "../data/charts.json";
import Nav from "../components/Nav";
import Reveal from "../components/Reveal";
import CountUp from "../components/CountUp";
import Tests from "../components/Tests";
import Models from "../components/Models";
import Finale from "../components/Finale";

const o = results.overview;
const st = results.statistics;

const QUESTIONS = [
  "How is the catalogue split between movies and TV shows, and how fast did it grow?",
  "Which countries and genres dominate Netflix?",
  "Do Indian and US movies differ in length? (t-test)",
  "Are content type and rating related? (chi-square)",
  "Can a description predict Movie vs TV Show? (classification)",
  "Which countries have similar genre mixes? (K-means)",
  "Which genres tend to appear together? (Apriori)",
];

const STEPS = [
  { t: "Check duplicates", d: "No repeated rows or show IDs were found, so nothing was removed." },
  { t: "Fix misplaced values", d: "Three Louis C.K. specials had their duration typed into the rating column. We moved it and set the rating to Unknown." },
  { t: "Fill missing text", d: "Director, cast, country and rating gaps were labelled Unknown instead of deleting about 30% of the rows." },
  { t: "Parse dates", d: "10 rows without a date were dropped. The rest became real dates, with year and month extracted." },
  { t: "Split duration", d: "Text like 90 min or 2 Seasons became a number and a unit, so statistics and tests can run." },
  { t: "Save clean data", d: "The cleaned file is the single source for every test, model and chart that follows." },
];

function Head({ n, kicker, title, children }) {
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

function Metric({ label, value, decimals = 0, suffix = "" }) {
  return (
    <div className="metric">
      <div className="metric-val">
        <CountUp value={value} decimals={decimals} suffix={suffix} />
      </div>
      <div className="metric-label">{label}</div>
    </div>
  );
}

function ChartCard({ c, delay = 0 }) {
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

export default function Home() {
  const missing = Object.entries(o.missing_before);
  const maxMissing = Math.max(...missing.map(([, v]) => v));
  const statCharts = charts.filter((c) => c.section === "statistics");
  const corr = st.correlation?.release_year?.duration_num;

  return (
    <>
      <Nav />
      <main>
        {/* ---------- HERO ---------- */}
        <section id="top" className="hero">
          <div className="glow" />
          <Reveal>
            <p className="eyebrow">Data Analytics Project</p>
          </Reveal>
          <Reveal delay={120}>
            <h1>
              What is inside <span className="grad">Netflix</span>?
            </h1>
          </Reveal>
          <Reveal delay={240}>
            <p className="lead">
              Cleaning, statistics, hypothesis tests, machine learning and a live
              recommender, all built on the Netflix Movies and TV Shows dataset.
            </p>
          </Reveal>
          <Reveal delay={360}>
            <div className="stat-row">
              <Metric label="Titles" value={o.rows_after} />
              <Metric label="Movies" value={st.movies.count} />
              <Metric label="TV shows" value={st.tv_shows.count} />
              <Metric label="Columns" value={o.cols_after} />
            </div>
          </Reveal>
          <a href="#discovery" className="scroll-hint">
            Scroll ↓
          </a>
        </section>

        {/* ---------- 01 DISCOVERY ---------- */}
        <section id="discovery" className="section">
          <Head n="01" kicker="Discovery" title="The problem and the questions">
            Netflix hosts thousands of titles, but what is actually in the
            catalogue? We study {o.rows_after.toLocaleString("en-US")} titles from
            the Kaggle dataset (added up to 2021) and ask seven questions.
          </Head>
          <div className="grid two">
            <Reveal>
              <div className="card">
                <h3>Questions we answer</h3>
                <ol className="qlist">
                  {QUESTIONS.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ol>
              </div>
            </Reveal>
            <Reveal delay={150}>
              <div className="card">
                <h3>The dataset</h3>
                <ul>
                  <li>Source: Kaggle, Netflix Movies and TV Shows</li>
                  <li>{o.rows_before.toLocaleString("en-US")} rows and {o.cols_before} columns before cleaning</li>
                  <li>Columns: type, title, director, cast, country, date added, release year, rating, duration, genres, description</li>
                  <li>Covers titles added to Netflix up to 2021, so newer titles are not in it</li>
                </ul>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ---------- 02 PREPARATION ---------- */}
        <section id="preparation" className="section">
          <Head n="02" kicker="Data preparation" title="From raw file to clean data">
            Before any analysis the data was checked and cleaned. Missing values
            were handled, dates and durations were converted into usable numbers,
            and obvious entry errors were fixed.
          </Head>
          <div className="grid two">
            <Reveal>
              <div className="card">
                <h3>Before and after</h3>
                <table>
                  <thead>
                    <tr>
                      <th></th>
                      <th>Before</th>
                      <th>After</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Rows</td>
                      <td className="num">{o.rows_before.toLocaleString("en-US")}</td>
                      <td className="num good">{o.rows_after.toLocaleString("en-US")}</td>
                    </tr>
                    <tr>
                      <td>Columns</td>
                      <td className="num">{o.cols_before}</td>
                      <td className="num good">{o.cols_after}</td>
                    </tr>
                    <tr>
                      <td>Duplicates</td>
                      <td className="num">{o.duplicates}</td>
                      <td className="num good">{o.duplicates}</td>
                    </tr>
                    <tr>
                      <td>Rows dropped</td>
                      <td className="num">-</td>
                      <td className="num good">{o.rows_before - o.rows_after}</td>
                    </tr>
                  </tbody>
                </table>
                <p className="note">
                  The 4 new columns are year added, month added, duration number
                  and duration unit.
                </p>
              </div>
            </Reveal>
            <Reveal delay={150}>
              <div className="card">
                <h3>Missing values before cleaning</h3>
                {missing.map(([name, v]) => (
                  <div className="bar-row" key={name}>
                    <span>{name}</span>
                    <div className="bar">
                      <div
                        className="bar-fill"
                        style={{ "--w": `${(v / maxMissing) * 100}%` }}
                      />
                    </div>
                    <span className="num">{v}</span>
                  </div>
                ))}
                <p className="note">After cleaning, every column has 0 missing values.</p>
              </div>
            </Reveal>
          </div>

          <h3 className="sub">What we did</h3>
          <div className="steps">
            {STEPS.map((s, i) => (
              <Reveal key={s.t} delay={i * 90}>
                <div className="card step">
                  <h3>{s.t}</h3>
                  <p>{s.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ---------- 03 STATISTICS ---------- */}
        <section id="statistics" className="section">
          <Head n="03" kicker="Statistics" title="The numbers behind the catalogue">
            Movies and TV shows are measured separately, because movie length is
            in minutes and show length is in seasons.
          </Head>

          <h3 className="sub">Movies: duration in minutes</h3>
          <div className="grid small">
            <Reveal><Metric label="Mean" value={st.movies.mean} decimals={1} suffix=" min" /></Reveal>
            <Reveal delay={80}><Metric label="Median" value={st.movies.median} suffix=" min" /></Reveal>
            <Reveal delay={160}><Metric label="Std deviation" value={st.movies.std} decimals={1} /></Reveal>
            <Reveal delay={240}><Metric label="Variance" value={st.movies.variance} decimals={1} /></Reveal>
            <Reveal delay={320}><Metric label="Shortest" value={st.movies.min} suffix=" min" /></Reveal>
            <Reveal delay={400}><Metric label="Longest" value={st.movies.max} suffix=" min" /></Reveal>
          </div>

          <h3 className="sub">TV shows: number of seasons</h3>
          <div className="grid small">
            <Reveal><Metric label="Mean" value={st.tv_shows.mean_seasons} decimals={2} /></Reveal>
            <Reveal delay={80}><Metric label="Median" value={st.tv_shows.median_seasons} /></Reveal>
            <Reveal delay={160}><Metric label="Std deviation" value={st.tv_shows.std} decimals={2} /></Reveal>
            <Reveal delay={240}><Metric label="One season only" value={st.tv_shows.pct_one_season} decimals={1} suffix="%" /></Reveal>
          </div>

          <Reveal>
            <p className="note big">
              The typical movie runs about {st.movies.median} minutes, give or
              take {st.movies.std.toFixed(0)}. {st.tv_shows.pct_one_season.toFixed(0)}% of
              TV shows have only one season.
              {typeof corr === "number" &&
                ` Release year and movie duration have a correlation of ${corr.toFixed(2)}, a weak link: newer movies are only slightly shorter.`}
            </p>
          </Reveal>

          <div className="grid two" style={{ marginTop: 32 }}>
            {statCharts.map((c, i) => (
              <ChartCard key={c.file} c={c} delay={i * 120} />
            ))}
          </div>
        </section>

             <Tests />
        <Models />
        <Finale />
      </main>
    </>
  );
}