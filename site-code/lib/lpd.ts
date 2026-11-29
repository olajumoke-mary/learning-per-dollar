import raw from "../site-data.json";

export type Status = "Smart spender" | "As expected" | "Getting less for its money";

export type Country = {
  iso: string;
  name: string;
  region: string;
  income: string;
  lays: number;
  eyrs: number;
  quality: number;
  spend: number;
  spend_years: string;
  spend_source: string;
  estimated: boolean;
  spend_latest: number;
  pupils: number | null;
  lpov: number | null;
  lpov_year: number | null;
  population: number | null;
  expected_lays: number;
  gap: number;
  status: Status;
  lays_per_1000: number;
  waste_pct: number;
  money_not_learning: number | null;
  twin_iso?: string;
  twin_name?: string;
  twin_spend?: number;
  twin_lays?: number;
  twin_quality?: number;
  twin_lpov?: number;
  extra_years_per_child?: number;
  extra_readers?: number;
};

export type Summary = {
  countries: number;
  r2: number;
  slope: number;
  intercept: number;
  smart: number;
  expected: number;
  less: number;
  total_money_not_learning: number;
  total_extra_readers: number;
  countries_with_twin: number;
  estimated_countries: number;
  primary_share_used_for_estimates: number;
};

const data = raw as unknown as { summary: Summary; countries: Country[] };

export const SUMMARY: Summary = data.summary;
export const COUNTRIES: Country[] = data.countries;
export const BY_ISO: Record<string, Country> = Object.fromEntries(COUNTRIES.map((c) => [c.iso, c]));
export const BY_NAME: Country[] = [...COUNTRIES].sort((a, b) => a.name.localeCompare(b.name));
export const REGIONS: string[] = [...new Set(COUNTRIES.map((c) => c.region))].sort();

export const STATUS: Record<Status, { key: "up" | "mid" | "down"; label: string; stamp: string; color: string; z: number }> = {
  "Smart spender": { key: "up", label: "More learning for its money", stamp: "More for its money", color: "#2E46C8", z: 2 },
  "As expected": { key: "mid", label: "As expected for its money", stamp: "As expected", color: "#B9B9B0", z: 1 },
  "Getting less for its money": { key: "down", label: "Less learning for its money", stamp: "Less for its money", color: "#CF4A3F", z: 0 },
};

export const shortRegion = (r: string) => r.replace("Middle East, North Africa, Afghanistan & Pakistan", "Middle East & N. Africa");

export const money = (v: number) =>
  v >= 1e12 ? `$${(v / 1e12).toFixed(2)}T` : v >= 1e9 ? `$${(v / 1e9).toFixed(v >= 1e11 ? 0 : 1)}bn` : v >= 1e6 ? `$${(v / 1e6).toFixed(1)}m` : `$${Math.round(v).toLocaleString("en-US")}`;
export const people = (v: number) =>
  v >= 1e6 ? `${(v / 1e6).toFixed(1)}m` : v >= 1e3 ? `${Math.round(v / 1e3).toLocaleString("en-US")}k` : Math.round(v).toLocaleString("en-US");
export const usd = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
export const y1 = (v: number) => (Math.round(v * 10) / 10).toFixed(1);
export const wastePer100 = (c: Country) => 100 - Math.round(100 - c.waste_pct);

export function searchCountries(q: string, limit = 8): Country[] {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  return BY_NAME.filter((c) => c.name.toLowerCase().includes(s) || c.iso.toLowerCase() === s)
    .sort((a, b) => Number(b.name.toLowerCase().startsWith(s)) - Number(a.name.toLowerCase().startsWith(s)) || a.name.localeCompare(b.name))
    .slice(0, limit);
}

export function teacherComment(c: Country): string {
  const gap = Math.abs(c.gap);
  let first: string;
  if (c.status === "Smart spender") first = `Excellent use of money. Children learn ${y1(gap)} years more than this budget usually buys.`;
  else if (c.status === "Getting less for its money") first = `Must try harder. Children learn ${y1(gap)} years less than countries spending the same.`;
  else first = "Satisfactory. Learning is about what this money usually buys.";
  let second = "";
  if (c.twin_name) second = ` Study ${c.twin_name} to do better.`;
  else second = " Top of its spending group: others should copy this.";
  const third = c.waste_pct >= 40 ? " Too much school time is not turning into learning." : "";
  return first + second + third;
}

export type Action = { tag: string; title: string; body: string };

export function actionsFor(c: Country): Action[] {
  const a: Action[] = [];
  if (c.status === "Getting less for its money") {
    a.push({ tag: "Great buy", title: "Fix how money is used first", body: "Give teachers structured lesson plans, matching materials and coaching. It is one of the most cost-effective ways to raise reading and maths." });
    a.push({ tag: "Evidence", title: "Avoid bad buys", body: "Buying computers or other inputs without improving teaching rarely raises learning. Check where the money goes before adding more." });
  } else if (c.status === "Smart spender") {
    a.push({ tag: "Evidence", title: "Protect and grow this budget", body: "Money here already turns into learning better than its peers. Extra funding is likely to be used well, a strong case for donors." });
    a.push({ tag: "Peer learning", title: "Share what works", body: "Countries spending a similar amount can learn from here. Document and export the practices." });
  } else {
    a.push({ tag: "Peer learning", title: "Copy what works at the same budget", body: c.twin_name ? `${c.twin_name} spends about the same per child but gets more learning. Study and adapt its approach.` : "This country already leads its spending group. Share its practices." });
    a.push({ tag: "Great buy", title: "Support teachers with structured lessons", body: "Daily lesson plans, matching materials and ongoing coaching raise foundational learning at low cost." });
  }
  if ((c.lpov ?? 0) >= 50 || c.waste_pct >= 40)
    a.push({ tag: "Great buy", title: "Teach by learning level, not grade", body: `${c.lpov != null ? `${Math.round(c.lpov)}% of 10-year-olds cannot read a simple text. ` : ""}Grouping children by what they can actually do gives some of the largest gains per dollar.` });
  else
    a.push({ tag: "Great buy", title: "Tell families what school is worth", body: "Clear information on the benefits, costs and quality of schooling is a very low-cost way to raise attendance and effort." });
  return a.slice(0, 3);
}

export function biggestSurprise(): { lo: Country; hi: Country } {
  const band = COUNTRIES.filter((c) => !c.estimated && c.spend >= 1000 && c.spend <= 2000).sort((a, b) => a.lays - b.lays);
  return { lo: band[0], hi: band[band.length - 1] };
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function scrollToId(id: string) {
  if (typeof document === "undefined") return;
  document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
}

export type StopItem = { title: string; body: string };

/** What a country should stop doing (evidence: GEEAP Smart Buys 2023 "bad buys"; Pritchett & Beatty 2012; World Bank SDI). */
export function stopFor(c: Country): StopItem[] {
  if (c.status === "Smart spender") return [];
  const items: StopItem[] = [
    { title: "Buying hardware alone", body: "Laptops and tablets without a change in teaching are rated a \"bad buy\": they rarely raise learning." },
    { title: "Adding inputs without fixing teaching", body: "More buildings or materials do little if what happens in the classroom stays the same." },
  ];
  if ((c.lpov ?? 0) >= 50 || c.waste_pct >= 40)
    items.push({ title: "Rushing an overloaded curriculum", body: "When lessons move faster than children can learn, most fall behind early and stay behind." });
  else
    items.push({ title: "Ignoring teacher absence", body: "Unannounced visits in some countries find many teachers away from class. Track it and support teachers to be there." });
  return items;
}
