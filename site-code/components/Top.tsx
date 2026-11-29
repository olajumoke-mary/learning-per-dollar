import { useRef, useState } from "react";
import { SUMMARY, money, people, scrollToId } from "../../lib/lpd";
import { CountryPicker } from "./Picker";
import { Scatter, WorldMap } from "./Charts";

const Tick = () => (
  <svg className="tick" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M2 9l4 4 8-11" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const NAV = [
  ["explore", "Explore"],
  ["report", "Report card"],
  ["compare", "Compare"],
  ["lessons", "What works"],
  ["rankings", "Rankings"],
  ["how", "How it works"],
] as const;

export function Nav() {
  return (
    <header className="nav">
      <div className="wrap nav-in">
        <a className="brand" href="#top" aria-label="Learning per Dollar, back to top">
          <img src="/assets/logo-mark.png" alt="" width={30} height={30} />
          Learning per Dollar
        </a>
        <nav className="nav-links" aria-label="Sections">
          {NAV.map(([id, label]) => (
            <a key={id} className="nav-link" href={`#${id}`} onClick={(e) => { e.preventDefault(); scrollToId(id); }}>
              {label}
              <Tick />
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function Hero({ onFind }: { onFind: (iso: string) => void }) {
  const lit = useRef<HTMLImageElement>(null);
  const move = (x: number, y: number, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    lit.current?.style.setProperty("--x", `${((x - r.left) / r.width) * 100}%`);
    lit.current?.style.setProperty("--y", `${((y - r.top) / r.height) * 100}%`);
  };
  return (
    <section
      className="hero"
      id="top"
      aria-label="Same money. Very different learning."
      onPointerMove={(e) => move(e.clientX, e.clientY, e.currentTarget)}
    >
      <img src="/assets/classroom-dim.jpg" alt="" aria-hidden="true" />
      <img
        ref={lit}
        className="lit"
        src="/assets/classroom-lit.jpg"
        srcSet="/assets/classroom-lit-sm.jpg 900w, /assets/classroom-lit.jpg 2000w"
        sizes="100vw"
        alt="Children in a sunlit classroom reading their exercise books"
      />
      <div className="hero-scrim" />
      <p className="hero-note hand" aria-hidden="true">
        same $,
        <br />
        different
        <br />
        learning?
      </p>
      <div className="hero-copy">
        <div className="wrap">
          <h1>Same money.<br />Very different learning.</h1>
          <p className="sub">See what every country spends on each primary-school child, and how much those children actually learn.</p>
          <CountryPicker inputId="hero-find" className="hero-find" label="Find your country" placeholder="Type a country, e.g. Nigeria" onPick={onFind}>
            <span className="ink" aria-hidden="true" />
            <svg className="glass" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
          </CountryPicker>
        </div>
      </div>
    </section>
  );
}

const RAIL = [
  ["explore", "globe", "Explore the map", "169 countries"],
  ["report", "report", "Read a report card", "one country, marked"],
  ["compare", "books", "Compare two", "side by side"],
  ["rankings", "podium", "See the rankings", "sort and filter"],
  ["lessons", "coin", "What works", "do more, stop doing"],
  ["how", "search", "How it works", "data and method"],
] as const;

export function Rail() {
  return (
    <nav className="rail paper" aria-label="Start here">
      <div className="wrap rail-in">
        {RAIL.map(([id, icon, title, sub]) => (
          <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); scrollToId(id); }}>
            <img src={`/assets/icons/${icon}.png`} alt="" width={40} height={40} />
            <span><b>{title}</b><small>{sub}</small></span>
          </a>
        ))}
      </div>
    </nav>
  );
}

export function Numbers() {
  return (
    <section className="sec ruled" id="numbers">
      <div className="wrap">
        <h2 className="h-section">What wasted school time costs</h2>
        <div className="metrics">
          <div className="metric">
            <div className="fig num">
              {money(SUMMARY.total_money_not_learning)}
              <svg className="circle" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true">
                <path d="M30 14 C 90 -4, 186 6, 192 46 C 198 86, 110 100, 50 92 C 6 86, -2 50, 18 26 C 30 12, 70 6, 104 8" fill="none" stroke="#CF4A3F" strokeWidth="2.6" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </svg>
            </div>
            <p className="cap">of primary-school money a year pays for school time that does not become learning (dollars adjusted for prices)</p>
          </div>
          <div className="metric">
            <div className="fig num">{people(SUMMARY.total_extra_readers)}</div>
            <p className="cap">
              more children could read if their country matched a similar-spending "twin"
              <svg className="under" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true">
                <path d="M2 8 C 50 3, 120 11, 198 5" fill="none" stroke="#2E46C8" strokeWidth="2.4" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </svg>
            </p>
          </div>
          <div className="metric">
            <div className="fig num">{SUMMARY.smart} vs {SUMMARY.less}</div>
            <p className="cap">countries getting more vs less learning than their money predicts</p>
          </div>
        </div>
        <p className="numbers-src">{SUMMARY.countries} countries. Spending: UNESCO Institute for Statistics. Learning: World Bank Human Capital Index 2020.</p>
      </div>
    </section>
  );
}

export function Explore({ selected, onSelect }: { selected: string; onSelect: (iso: string) => void }) {
  const [mode, setMode] = useState<"value" | "waste">("value");
  const waste = mode === "waste";
  return (
    <section className="sec ruled" id="explore">
      <div className="wrap">
        <div className="explore-center">
          <p className="eyebrow">Explore the world</p>
          <h2 className="h-section">Who gets learning for their money?</h2>
          <p className="lede">Click any country to open its report card. Hover for the numbers.</p>
          <div className="switch">
            <span className={`lab ${!waste ? "on" : ""}`} onClick={() => setMode("value")}>Value for money</span>
            <button type="button" className="track" role="switch" aria-checked={waste} aria-label="Show school time wasted" onClick={() => setMode(waste ? "value" : "waste")}>
              <span />
            </button>
            <span className={`lab ${waste ? "on" : ""}`} onClick={() => setMode("waste")}>School time wasted</span>
          </div>
        </div>
        <div className="instrument">
          <div>
            <WorldMap mode={mode} onSelect={onSelect} />
            <div className="legend">
              {waste ? (
                <span>Darker red = more of each school year does not turn into learning</span>
              ) : (
                <>
                  <span><i style={{ background: "#2E46C8" }} />More learning than its money predicts</span>
                  <span><i style={{ background: "#C3C2B8" }} />As expected</span>
                  <span><i style={{ background: "#CF4A3F" }} />Less learning than its money predicts</span>
                </>
              )}
            </div>
          </div>
          <div>
            <Scatter selected={selected} onSelect={onSelect} />
            <div className="legend">
              <span>Each dot is a country. Dotted line = what that money normally buys. Diamonds = spending estimated.</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
