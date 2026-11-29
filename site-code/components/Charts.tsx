import { useEffect, useRef, useState } from "react";
import { BY_ISO, COUNTRIES, STATUS, SUMMARY, usd, y1, type Country } from "../../lib/lpd";

/* Plotly is self-hosted (strict CSP build) and loaded only in the browser. */
type PlotlyLike = { react: (el: HTMLElement, data: unknown[], layout: unknown, config: unknown) => Promise<unknown> };
type PlotEl = HTMLDivElement & { on?: (ev: string, fn: (e: { points: Array<{ location?: string; customdata?: string }> }) => void) => void; removeAllListeners?: (ev: string) => void };

let plotlyPromise: Promise<PlotlyLike> | null = null;
function loadPlotly(): Promise<PlotlyLike> {
  const w = window as unknown as { Plotly?: PlotlyLike };
  if (w.Plotly) return Promise.resolve(w.Plotly);
  if (!plotlyPromise) {
    plotlyPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "/vendor/plotly.min.js";
      s.async = true;
      s.onload = () => (w.Plotly ? resolve(w.Plotly) : reject(new Error("Plotly missing")));
      s.onerror = () => reject(new Error("Plotly failed to load"));
      document.head.appendChild(s);
    });
  }
  return plotlyPromise;
}

const FONT = { family: '"Satoshi", system-ui, sans-serif', color: "#4A5470", size: 12 };
const HOVER = { bgcolor: "#ffffff", bordercolor: "#C9D6E8", font: { family: FONT.family, color: "#16213E", size: 13 } };
const CONFIG = { displayModeBar: false, responsive: true, scrollZoom: false, topojsonURL: "/vendor/topojson/" };

function hoverText(c: Country) {
  return (
    `<b>${c.name}</b>${c.estimated ? " <i>(spending estimated)</i>" : ""}<br>` +
    `${STATUS[c.status].label}<br>Spends ${usd(c.spend)} per primary child<br>` +
    `${y1(c.lays)} years of real learning (normal for this money: ${y1(c.expected_lays)})<br>` +
    `School time wasted: ${Math.round(c.waste_pct)}%<extra></extra>`
  );
}

function usePlot(draw: (P: PlotlyLike, el: PlotEl) => void, deps: unknown[]) {
  const ref = useRef<PlotEl>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    loadPlotly()
      .then((P) => {
        if (!alive || !ref.current) return;
        draw(P, ref.current);
        setReady(true);
      })
      .catch(() => alive && setFailed(true));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return { ref, ready, failed };
}

export function WorldMap({ mode, onSelect }: { mode: "value" | "waste"; onSelect: (iso: string) => void }) {
  const cb = useRef(onSelect);
  cb.current = onSelect;
  const { ref, ready, failed } = usePlot((P, el) => {
    const trace =
      mode === "value"
        ? { type: "choropleth", locations: COUNTRIES.map((c) => c.iso), z: COUNTRIES.map((c) => STATUS[c.status].z), zmin: 0, zmax: 2, showscale: false,
            colorscale: [[0, "#CF4A3F"], [0.333, "#CF4A3F"], [0.334, "#C3C2B8"], [0.666, "#C3C2B8"], [0.667, "#2E46C8"], [1, "#2E46C8"]],
            marker: { line: { color: "#F2F4EE", width: 0.6 } }, hovertemplate: COUNTRIES.map(hoverText) }
        : { type: "choropleth", locations: COUNTRIES.map((c) => c.iso), z: COUNTRIES.map((c) => c.waste_pct), zmin: 5, zmax: 55,
            colorscale: [[0, "#FBE6E3"], [0.25, "#F3BCB5"], [0.5, "#E68A80"], [0.75, "#CF4A3F"], [1, "#8E2A22"]],
            colorbar: { title: { text: "% wasted", side: "top", font: { size: 12 } }, thickness: 10, len: 0.55, x: 0.02, xanchor: "left", y: 0.28, outlinewidth: 0, tickfont: { size: 11 } },
            marker: { line: { color: "#F2F4EE", width: 0.6 } }, hovertemplate: COUNTRIES.map(hoverText) };
    void P.react(el, [trace], {
      margin: { l: 0, r: 0, t: 4, b: 0 }, font: FONT, paper_bgcolor: "rgba(0,0,0,0)", dragmode: false, hoverlabel: HOVER,
      geo: { projection: { type: "natural earth" }, showframe: false, showcoastlines: false, showcountries: true, countrycolor: "#F2F4EE", landcolor: "#E4E7DE", bgcolor: "rgba(0,0,0,0)", lataxis: { range: [-58, 85] } },
    }, CONFIG).then(() => {
      el.removeAllListeners?.("plotly_click");
      el.on?.("plotly_click", (e) => { const iso = e.points[0]?.location; if (iso) cb.current(iso); });
    });
  }, [mode]);
  return (
    <div className="plot" role="img" aria-label="World map of countries coloured by how much learning they get for their money">
      <div ref={ref} style={{ position: "absolute", inset: 0 }} />
      {!ready ? <div className="plot-skel">{failed ? "The map could not load. The rankings below show the same data." : "Loading the world map"}</div> : null}
    </div>
  );
}

export function Scatter({ selected, onSelect }: { selected: string; onSelect: (iso: string) => void }) {
  const cb = useRef(onSelect);
  cb.current = onSelect;
  const { ref, ready, failed } = usePlot((P, el) => {
    const xs = COUNTRIES.map((c) => c.spend);
    const lo = Math.min(...xs), hi = Math.max(...xs);
    const lx = Array.from({ length: 50 }, (_, i) => Math.exp(Math.log(lo) + (i * (Math.log(hi) - Math.log(lo))) / 49));
    const traces: unknown[] = [
      { type: "scatter", mode: "lines", x: lx, y: lx.map((x) => SUMMARY.intercept + SUMMARY.slope * Math.log(x)), line: { color: "#7D8499", width: 2, dash: "dot" }, hoverinfo: "skip" },
    ];
    (Object.keys(STATUS) as Array<keyof typeof STATUS>).forEach((st) => {
      const g = COUNTRIES.filter((c) => c.status === st);
      traces.push({ type: "scatter", mode: "markers", x: g.map((c) => c.spend), y: g.map((c) => c.lays), customdata: g.map((c) => c.iso),
        marker: { color: STATUS[st].color, size: 9, opacity: 0.9, symbol: g.map((c) => (c.estimated ? "diamond" : "circle")), line: { color: "#F2F4EE", width: 1.5 } },
        hovertemplate: g.map(hoverText) });
    });
    const s = BY_ISO[selected];
    if (s) traces.push({ type: "scatter", mode: "markers+text", x: [s.spend], y: [s.lays], text: [s.name], textposition: "top center", hoverinfo: "skip",
      marker: { size: 20, color: "rgba(0,0,0,0)", line: { color: "#16213E", width: 2.5 } }, textfont: { color: "#16213E", size: 13, family: FONT.family } });
    void P.react(el, traces, {
      margin: { l: 52, r: 12, t: 10, b: 52 }, font: FONT, showlegend: false, paper_bgcolor: "rgba(0,0,0,0)", plot_bgcolor: "rgba(0,0,0,0)", dragmode: false, hoverlabel: HOVER,
      xaxis: { type: "log", title: { text: "Spending per primary child (US$, prices adjusted)", font: { size: 12 } }, gridcolor: "#D9E1EC", linecolor: "#B9B9B0", zeroline: false,
        tickvals: [50, 100, 300, 1000, 3000, 10000, 30000], ticktext: ["$50", "$100", "$300", "$1k", "$3k", "$10k", "$30k"] },
      yaxis: { title: { text: "Years of real learning", font: { size: 12 } }, gridcolor: "#D9E1EC", linecolor: "#B9B9B0", zeroline: false, range: [0, 14] },
    }, CONFIG).then(() => {
      el.removeAllListeners?.("plotly_click");
      el.on?.("plotly_click", (e) => { const iso = e.points[0]?.customdata; if (iso) cb.current(iso); });
    });
  }, [selected]);
  return (
    <div className="plot" role="img" aria-label="Scatter chart of spending per child against years of real learning">
      <div ref={ref} style={{ position: "absolute", inset: 0 }} />
      {!ready ? <div className="plot-skel">{failed ? "The chart could not load." : "Loading the chart"}</div> : null}
    </div>
  );
}
