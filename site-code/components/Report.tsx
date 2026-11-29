import { useState } from "react";
import { BY_ISO, STATUS, actionsFor, stopFor, money, people, teacherComment, usd, y1, wastePer100, type Country } from "../../lib/lpd";
import { CountryPicker } from "./Picker";

function WhatIf({ c, twin }: { c: Country; twin: Country }) {
  const [pct, setPct] = useState(50);
  const p = pct / 100;
  const gain = Math.max(0, twin.quality - c.quality);
  return (
    <div className="whatif no-print">
      <h4>What if {c.name} closed <span className="num">{pct}</span>% of the gap?</h4>
      <input type="range" min={0} max={100} step={5} value={pct} aria-label="Share of the gap closed" onChange={(e) => setPct(Number(e.target.value))} />
      <div className="whatif-out">
        <div><div className="v num">+{(p * (c.extra_years_per_child ?? 0)).toFixed(1)}</div><div className="l">extra years of real learning for every child</div></div>
        <div><div className="v num">{c.extra_readers != null ? people(p * c.extra_readers) : "n/a"}</div><div className="l">{c.extra_readers != null ? "more children able to read" : "reading data not available for both countries"}</div></div>
        <div><div className="v num">{c.pupils ? money(p * gain * c.spend_latest * c.pupils) : "n/a"}</div><div className="l">of today's funding a year now producing learning, with no new money</div></div>
      </div>
    </div>
  );
}

export function ReportCard({ iso, onPick, onCompare }: { iso: string; onPick: (iso: string) => void; onCompare: (a: string, b: string) => void }) {
  const c = BY_ISO[iso];
  if (!c) return null;
  const st = STATUS[c.status];
  const waste = wastePer100(c);
  const learn = 100 - waste;
  const pos = Math.max(2, Math.min(98, 50 + (c.gap / 4) * 50));
  const twin = c.twin_iso ? BY_ISO[c.twin_iso] : undefined;
  const gapWords = Math.abs(c.gap) < 0.05 ? "exactly what" : `${y1(Math.abs(c.gap))} years ${c.gap > 0 ? "more" : "less"} real learning than`;

  return (
    <section className="sec ruled" id="report">
      <div className="wrap card-sheet">
        <div className="rc-top">
          <div>
            <p className="eyebrow">Country report card</p>
            <h2 className="rc-name">{c.name}</h2>
            <div className="rc-meta">{c.region} · {c.income}</div>
            {c.estimated ? <p className="estimated-note">Spending estimated: this country has not reported spending per pupil to UNESCO, so we estimate it from its total education budget.</p> : null}
            <CountryPicker inputId="report-pick" className="rc-pick no-print" placeholder="Open another country" onPick={onPick} />
          </div>
          <div className={`stamp ${st.key}`} aria-label={`Verdict: ${st.label}`}>{st.stamp}</div>
        </div>

        <div className="rc-figs">
          <div className="rc-fig"><div className="v num">{usd(c.spend)}</div><div className="l">Spent per child a year</div></div>
          <div className="rc-fig"><div className="v num">{y1(c.eyrs)} yrs</div><div className="l">In school</div></div>
          <div className="rc-fig"><div className="v num">{y1(c.lays)} yrs</div><div className="l">Of real learning</div></div>
          <div className="rc-fig"><div className="v num">{c.lpov != null ? `${Math.round(c.lpov)}%` : "n/a"}</div><div className="l">{c.lpov != null ? "Cannot read at 10" : "Reading data n/a"}</div></div>
        </div>

        <div className="rc-row">
          <div className="k">Waste meter</div>
          <div>
            <div className="meter" role="img" aria-label={`${learn} dollars of every 100 become learning, ${waste} do not`}>
              <div style={{ width: `${learn}%`, background: "#2E46C8" }}>${learn} becomes learning</div>
              <div style={{ width: `${waste}%`, background: "#CF4A3F" }}>${waste}</div>
            </div>
            <p className="meter-cap">Out of every $100 spent, about ${waste} pays for school time that does not turn into learning{c.money_not_learning ? `: about ${money(c.money_not_learning)} a year` : ""}.</p>
          </div>
        </div>

        <div className="rc-row">
          <div className="k">Vs. same budget</div>
          <div>
            <p className="meter-cap" style={{ marginTop: 0 }}>Children here get <b>{gapWords}</b> children in countries spending about the same.</p>
            <div className="gauge" role="img" aria-label={`${y1(c.gap)} years compared with normal for its money`}>
              <div className="line" /><div className="zero" />
              <div className="dot" style={{ left: `${pos}%`, background: st.color }} />
              <div className="ticks"><span>4 yrs less</span><span>normal</span><span>4 yrs more</span></div>
            </div>
          </div>
        </div>

        <div className="rc-row">
          <div className="k">Teacher's comment</div>
          <p className="comment hand" style={{ margin: 0 }}>{teacherComment(c)}</p>
        </div>

        {twin ? (
          <div className="twin">
            <h3>Copy this country: {twin.name}</h3>
            <p className="meter-cap" style={{ marginTop: 6 }}>It spends about the same per child, yet its children get <b>{y1(c.extra_years_per_child ?? 0)} more years</b> of real learning.</p>
            <div className="twin-vs">
              <div style={{ borderColor: "#CF4A3F" }}><div className="who">{c.name}</div><div className="big num">{usd(c.spend)} → {y1(c.lays)} yrs</div><div className="who">{c.lpov != null ? `${Math.round(c.lpov)}% cannot read` : "per child → years of real learning"}</div></div>
              <div style={{ borderColor: "#2E46C8" }}><div className="who">{twin.name}</div><div className="big num">{usd(twin.spend)} → {y1(twin.lays)} yrs</div><div className="who">{twin.lpov != null ? `${Math.round(twin.lpov)}% cannot read` : "per child → years of real learning"}</div></div>
            </div>
            <WhatIf c={c} twin={twin} key={c.iso} />
          </div>
        ) : (
          <div className="twin"><h3>Top of its spending group</h3><p className="meter-cap">No country of 2 million people or more spending about the same per child gets more learning. Others can copy {c.name}.</p></div>
        )}

        <h3 style={{ margin: "36px 0 0", fontSize: 20, letterSpacing: "-.01em" }}>What to do next</h3>
        <p className="meter-cap" style={{ marginTop: 4 }}>From the World Bank and UNICEF "Smart Buys" review of 550+ rigorous studies.</p>
        <div className="actions">
          {actionsFor(c).map((a) => (
            <div className="act" key={a.title}><div className="tag">{a.tag}</div><h4>{a.title}</h4><p>{a.body}</p></div>
          ))}
        </div>
        {stopFor(c).length ? (
          <div className="stoplist">
            <h4><span aria-hidden="true">✕</span> Stop doing</h4>
            <ul>
              {stopFor(c).map((s) => (
                <li key={s.title}><b>{s.title}.</b> {s.body}</li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="meter-cap" style={{ marginTop: 18 }}>Nothing urgent to stop: money here already turns into learning better than its peers.</p>
        )}

        <div className="rc-ctas no-print">
          <button type="button" className="stamp-btn" onClick={() => window.print()}>Print report</button>
          {twin ? (
            <button type="button" className="path-link" onClick={() => onCompare(c.iso, twin.iso)}>
              Compare with {twin.name}
              <span className="rule" />
              <svg className="arrow" width="18" height="14" viewBox="0 0 18 14" fill="none" aria-hidden="true"><path d="M1 7h15M10 1l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
