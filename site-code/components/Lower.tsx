import { useMemo, useState } from "react";
import { BY_ISO, BY_NAME, COUNTRIES, REGIONS, STATUS, SUMMARY, shortRegion, usd, y1, wastePer100, type Country, type Status } from "../../lib/lpd";

/* ---------------- Compare ---------------- */
export function Compare({ a, b, setPair, onOpen }: { a: string; b: string; setPair: (a: string, b: string) => void; onOpen: (iso: string) => void }) {
  const A = BY_ISO[a], B = BY_ISO[b];
  if (!A || !B) return null;
  const more = A.lays >= B.lays ? A : B, less = more === A ? B : A;
  const diff = more.lays - less.lays;
  const close = Math.abs(A.spend - B.spend) / Math.max(A.spend, B.spend) < 0.35;
  const ratio = Math.max(A.spend, B.spend) / Math.min(A.spend, B.spend);
  const head = close
    ? diff < 0.5 ? "Same money. About the same learning." : `Same money. ${y1(diff)} more years of learning.`
    : `${(A.spend > B.spend ? A : B).name} spends ${ratio.toFixed(1)}x more per child.`;
  const rows: Array<[string, string, (c: Country) => number | null, (v: number) => string]> = [
    ["Spending per child", "per year, prices adjusted", (c) => c.spend, usd],
    ["Years in school", "expected", (c) => c.eyrs, (v) => `${y1(v)} yrs`],
    ["Years of real learning", "what children actually learn", (c) => c.lays, (v) => `${y1(v)} yrs`],
    ["Cannot read at 10", "lower is better", (c) => c.lpov, (v) => `${Math.round(v)}%`],
    ["Wasted per $100", "lower is better", (c) => wastePer100(c), (v) => `$${v}`],
  ];
  const Sel = ({ value, other, side }: { value: string; other: string; side: "a" | "b" }) => (
    <select aria-label={side === "a" ? "First country" : "Second country"} value={value} onChange={(e) => (side === "a" ? setPair(e.target.value, other) : setPair(other, e.target.value))}>
      {BY_NAME.map((c) => <option key={c.iso} value={c.iso}>{c.name}</option>)}
    </select>
  );
  return (
    <section className="sec paper" id="compare">
      <div className="wrap">
        <div className="cmp-head">
          <h2 className="h-section">{head}</h2>
          {!close ? <p className="lede" style={{ marginInline: "auto" }}>Children in {more.name} get {y1(diff)} more years of real learning.</p> : null}
        </div>
        <div className="diptych">
          <div className="half a">
            <Sel value={a} other={b} side="a" />
            <div className="figs"><div><b className="num">{usd(A.spend)}</b><small>per child</small></div><div><b className="num">{y1(A.lays)}</b><small>years of real learning</small></div></div>
          </div>
          <div className="half b">
            <Sel value={b} other={a} side="b" />
            <div className="figs"><div><b className="num">{usd(B.spend)}</b><small>per child</small></div><div><b className="num">{y1(B.lays)}</b><small>years of real learning</small></div></div>
          </div>
        </div>
        <button type="button" className="swap" onClick={() => setPair(b, a)}>⇄ swap sides</button>
        <div className="pairs">
          {rows.map(([t, sub, f, fmt]) => {
            const va = f(A), vb = f(B);
            const max = Math.max(va ?? 0, vb ?? 0) || 1;
            const bar = (v: number | null, col: string) => (
              <div className="bar"><div className="t"><i style={{ width: `${v == null ? 0 : Math.max(2, (v / max) * 100)}%`, background: col }} /></div><div className="val num">{v == null ? "n/a" : fmt(v)}</div></div>
            );
            return (
              <div className="pair" key={t}>
                <div className="k">{t}<small>{sub}</small></div>
                <div className="bars">{bar(va, "#CF4A3F")}{bar(vb, "#2E46C8")}</div>
              </div>
            );
          })}
        </div>
        <div style={{ textAlign: "center" }}>
          <button type="button" className="ticket" onClick={() => onOpen(more.iso)}>
            Open {more.name}'s report card <span className="stub" aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Rankings ---------------- */
type Key = "name" | "region" | "spend" | "lays" | "gap" | "waste_pct";
const COLS: Array<[string, Key | null, boolean, string]> = [
  ["#", null, true, ""], ["Country", "name", false, ""], ["Region", "region", false, "col-region"], ["Spend / child", "spend", true, ""],
  ["Real learning", "lays", true, ""], ["Vs. normal", "gap", true, ""], ["Wasted per $100", "waste_pct", true, "col-waste"],
];

export function Rankings({ onOpen }: { onOpen: (iso: string) => void }) {
  const [q, setQ] = useState("");
  const [region, setRegion] = useState("");
  const [st, setSt] = useState<"" | Status>("");
  const [sort, setSort] = useState<Key>("gap");
  const [dir, setDir] = useState(-1);
  const [all, setAll] = useState(false);
  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return COUNTRIES.filter((c) => (!s || c.name.toLowerCase().includes(s)) && (!region || c.region === region) && (!st || c.status === st)).sort((x, y) => {
      const a = x[sort], b = y[sort];
      return (typeof a === "string" && typeof b === "string" ? a.localeCompare(b) : (a as number) - (b as number)) * dir;
    });
  }, [q, region, st, sort, dir]);
  const shown = all ? rows : rows.slice(0, 15);
  const clickSort = (k: Key) => { if (k === sort) setDir(-dir); else { setSort(k); setDir(k === "name" || k === "region" ? 1 : -1); } };
  return (
    <section className="sec ruled" id="rankings">
      <div className="wrap">
        <h2 className="h-section">The class list</h2>
        <p className="lede">Every country, ranked by how much more (or less) learning it gets than its money predicts. Click a row to open its report card.</p>
        <div className="filters">
          <input type="search" placeholder="Filter by name" aria-label="Filter by name" value={q} onChange={(e) => setQ(e.target.value)} />
          <select aria-label="Region" value={region} onChange={(e) => setRegion(e.target.value)}>
            <option value="">All regions</option>
            {REGIONS.map((r) => <option key={r} value={r}>{shortRegion(r)}</option>)}
          </select>
          <div className="seg" role="group" aria-label="Show">
            {([["", "All"], ["Smart spender", "More for the money"], ["Getting less for its money", "Less for the money"]] as Array<["" | Status, string]>).map(([v, l]) => (
              <button key={l} type="button" aria-pressed={st === v} onClick={() => setSt(v)}>{l}</button>
            ))}
          </div>
        </div>
        <div className="tbl-wrap">
          <table className="rank">
            <thead>
              <tr>
                {COLS.map(([t, k, r, cls]) => (
                  <th key={t} className={`${r ? "r" : ""} ${cls}`} onClick={() => k && clickSort(k)} aria-sort={k === sort ? (dir > 0 ? "ascending" : "descending") : undefined}>
                    {t}{k === sort ? (dir > 0 ? " ▲" : " ▼") : ""}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((c, i) => (
                <tr key={c.iso} onClick={() => onOpen(c.iso)}>
                  <td className="r num" style={{ color: "#7D8499" }}>{i + 1}</td>
                  <td><b>{c.name}</b>{c.estimated ? <span title="Spending estimated" style={{ color: "#7D8499" }}> ◆</span> : null}</td>
                  <td className="col-region" style={{ color: "#4A5470" }}>{shortRegion(c.region)}</td>
                  <td className="r num">{usd(c.spend)}</td>
                  <td className="r num">{y1(c.lays)} yrs</td>
                  <td className="r num"><i className="dot" style={{ background: STATUS[c.status].color }} />{c.gap > 0 ? "+" : ""}{y1(c.gap)} yrs</td>
                  <td className="r num col-waste">${wastePer100(c)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!all && rows.length > 15 ? (
          <button type="button" className="showall" onClick={() => setAll(true)}>
            <b className="num">{rows.length}</b>
            <span>Show all countries<small>you are seeing the first 15</small></span>
          </button>
        ) : null}
        <p className="sources">◆ spending estimated. Colour dot: blue = more learning for the money, grey = as expected, red = less.</p>
      </div>
    </section>
  );
}

/* ---------------- How it works ---------------- */
export function How() {
  const steps = [
    ["money", "Money", "How much each government spends on every primary-school child, adjusted for local prices (UNESCO)."],
    ["learning", "Learning", "How many years of real learning a child actually gets: school years adjusted for what children learn (World Bank)."],
    ["compare", "Compare", "We draw what money normally buys, see who sits above or below, and match every country with a twin to copy."],
  ];
  return (
    <section className="sec ruled" id="how">
      <div className="wrap">
        <p className="eyebrow">How it works</p>
        <h2 className="h-section">Three steps, all public data</h2>
        <div className="steps">
          {steps.map(([img, t, p], i) => (
            <div className="step" key={t}>
              <div className="n" aria-hidden="true">{i + 1}</div>
              <img src={`/assets/illustrations/${img}.jpg`} alt="" width={220} height={165} loading="lazy" />
              <div><h3>{t}</h3><p>{p}</p></div>
            </div>
          ))}
        </div>
        <details className="method">
          <summary>
            <svg className="mk" viewBox="0 0 22 22" fill="none" aria-hidden="true">
              <path className="plus" d="M11 4v14M4 11h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              <path className="tk" d="M4 12l5 5 9-12" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Read the full method
          </summary>
          <dl>
            <dt>Money</dt>
            <dd>Initial government funding per primary student, constant PPP dollars (UNESCO Institute for Statistics), averaged over 2014 to 2020 to match the learning data; nearest reported years when missing. Values below 3% of GDP per capita are treated as reporting errors. {SUMMARY.estimated_countries} countries that never reported it (for example Nigeria) get an estimate: total education budget x the typical primary share ({Math.round(SUMMARY.primary_share_used_for_estimates * 100)}%) / primary pupils. They are marked "spending estimated" and are not used to draw the line or as twins.</dd>
            <dt>Learning</dt>
            <dd>Learning-Adjusted Years of School and Expected Years of School, World Bank Human Capital Index 2020. Learning poverty (share of 10-year-olds who cannot read a simple text), World Bank, latest year.</dd>
            <dt>What money normally buys</dt>
            <dd>Years of real learning = {SUMMARY.intercept} + {SUMMARY.slope} x ln(spending per student), fitted on countries with reported data (R² = {SUMMARY.r2}). One year or more above the line: more learning for the money. One year or more below: less.</dd>
            <dt>Waste meter</dt>
            <dd>1 minus (years of real learning / years in school): the share of school time that does not turn into learning. Money not turning into learning = latest funding per student x primary pupils x that share.</dd>
            <dt>Twin</dt>
            <dd>The country with 2 million people or more that spends about the same per child (25% less to 33% more) and gets the most learning. Children who could read = (own minus twin's learning poverty) x primary pupils, where both are known.</dd>
            <dt>What to do</dt>
            <dd>Global Education Evidence Advisory Panel, "Smart Buys" (World Bank, UNICEF, FCDO, USAID, 2023), a review of 550+ rigorous evaluations.</dd>
            <dt>Limits</dt>
            <dd>Learning data is the 2020 Human Capital Index, the latest global edition, and spending is matched to those years. This shows where money works; the Smart Buys evidence shows what to change.</dd>
          </dl>
        </details>
        <p className="sources">Data: UNESCO Institute for Statistics (Nov 2026 release) · World Bank Open Data and Human Capital Index 2020 · GEEAP Smart Buys 2023.</p>
      </div>
    </section>
  );
}

export function Footer({ onFind }: { onFind: () => void }) {
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <div>
          <a className="brand" href="#top"><img src="/assets/logo-mark.png" alt="" width={30} height={30} />Learning per Dollar</a>
          <p>Same money, more learning: we show every country who to copy. Built for the 10Alytics Global Hackathon 2026, Education track (SDG 4 and SDG 12).</p>
        </div>
        <p>Every number comes from free public data and can be checked in our notebook and code.</p>
        <button type="button" className="viewfinder" onClick={onFind}><i /><i /><i /><i />Find your country</button>
      </div>
    </footer>
  );
}
