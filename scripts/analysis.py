"""Learning per Dollar - analysis pipeline (Python, standard library only).

Reads the raw World Bank + UNESCO files in data/raw, joins them by country and computes:
  1. efficiency  - learning vs. spending, compared with a "normal" line
  2. waste meter - share of each school year that does not turn into learning
  3. twin        - a similar-spending country whose children learn the most ("copy this country")
  4. impact      - extra years of learning, children who could read, money not turning into learning
Outputs: data/processed/countries.csv, data/processed/summary.json, dashboard/data.js

Run from the project root:  python scripts/analysis.py
"""
import csv
import datetime
import json
import math
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "data", "raw")

WINDOW = range(2014, 2021)  # spending years matching the 2020 learning data
WIDE = range(2008, 2025)    # fallback: nearest available years
MIN_PCT = 3.0               # per-student funding < 3% of GDP per capita is treated as a reporting error


def wb(ind):
    out = {}
    for r in json.load(open(os.path.join(RAW, f"wb_{ind}.json")))[1] or []:
        if r["value"] is not None:
            out.setdefault(r["countryiso3code"], {})[int(r["date"])] = float(r["value"])
    return out


def uis(ind):
    out = {}
    for r in json.load(open(os.path.join(RAW, f"uis_{ind}.json")))["records"]:
        if r["value"] is not None:
            out.setdefault(r["geoUnit"], {})[int(r["year"])] = float(r["value"])
    return out


def latest(h, max_year=2025):
    ys = [y for y in h if y <= max_year]
    return (max(ys), h[max(ys)]) if ys else (None, None)


def window_vals(h, n=4):
    """Values in 2014-2020; otherwise the n years closest to 2017 within 2008-2024."""
    in_win = {y: v for y, v in h.items() if y in WINDOW}
    if in_win:
        return in_win
    near = sorted(((y, v) for y, v in h.items() if y in WIDE), key=lambda yv: abs(yv[0] - 2017))[:n]
    return dict(near)


countries = [c for c in json.load(open(os.path.join(RAW, "wb_countries.json")))[1]
             if c["region"]["value"] != "Aggregates"]

lays, eyrs, lpov = wb("HD.HCI.LAYS"), wb("HD.HCI.EYRS"), wb("SE.LPV.PRIM")
pupils, gdppc = wb("SE.PRM.ENRL"), wb("NY.GDP.PCAP.PP.CD")
eduexp, pop = wb("SE.XPD.TOTL.GD.ZS"), wb("SP.POP.TOTL")
spend_ppp, spend_pct = uis("XUNIT.PPPCONST.1.FSGOV.FFNTR"), uis("XUNIT.GDPCAP.1.FSGOV.FFNTR")
E = {}  # empty dict helper


def plausible(iso, y):
    p = spend_pct.get(iso, E).get(y)
    return p is None or p >= MIN_PCT


# share of the total education budget that goes to primary (median of countries reporting both)
shares = []
for c in countries:
    iso = c["id"]
    for y in WINDOW:
        vals = [spend_ppp.get(iso, E).get(y), pupils.get(iso, E).get(y), eduexp.get(iso, E).get(y),
                gdppc.get(iso, E).get(y), pop.get(iso, E).get(y)]
        if None in vals or not plausible(iso, y):
            continue
        s, pu, ex, g, po = vals
        total = ex / 100 * g * po
        if total > 0:
            shares.append(s * pu / total)
shares = sorted(s for s in shares if 0.05 < s < 0.9)
PRIMARY_SHARE = shares[len(shares) // 2]

rows = []
for c in countries:
    iso = c["id"]
    l, e = lays.get(iso, E).get(2020), eyrs.get(iso, E).get(2020)
    if not (l and e):
        continue

    ok_ppp = {y: v for y, v in spend_ppp.get(iso, E).items() if plausible(iso, y)}
    picked, source = window_vals(ok_ppp), "UNESCO, constant PPP$"
    if not picked:
        ok_pct = {y: p / 100 * gdppc[iso][y] for y, p in spend_pct.get(iso, E).items()
                  if p >= MIN_PCT and y in gdppc.get(iso, E)}
        picked, source = window_vals(ok_pct), "UNESCO % of GDP per capita x World Bank GDP per capita"
    if not picked:
        est = {}
        for y in WIDE:
            ex, g, po, pu = (eduexp.get(iso, E).get(y), gdppc.get(iso, E).get(y),
                             pop.get(iso, E).get(y), pupils.get(iso, E).get(y))
            if ex and g and po and pu:
                est[y] = ex / 100 * g * po * PRIMARY_SHARE / pu
        picked, source = window_vals(est), "Estimate: total education budget x typical primary share / pupils"
    if not picked:
        continue
    spend = sum(picked.values()) / len(picked)
    ys = sorted(picked)
    spend_years = f"{ys[0]}-{ys[-1]}" if ys[0] != ys[-1] else str(ys[0])

    ly_spend, spend_latest = latest(ok_ppp)
    if spend_latest is None:
        spend_latest = spend
    py, pup = latest(pupils.get(iso, E))
    lpy, lp = latest(lpov.get(iso, E))
    _, g = latest(gdppc.get(iso, E))
    _, population = latest(pop.get(iso, E))

    rows.append(dict(
        iso=iso, name=c["name"], region=c["region"]["value"].strip(), income=c["incomeLevel"]["value"],
        lays=round(l, 2), eyrs=round(e, 2), quality=round(l / e, 4),
        spend=round(spend), spend_years=spend_years, spend_source=source, estimated=source.startswith("Estimate"),
        spend_latest=round(spend_latest), spend_latest_year=ly_spend,
        pupils=round(pup) if pup else None, pupils_year=py, lpov=round(lp, 1) if lp is not None else None,
        lpov_year=lpy, gdppc=round(g) if g else None, population=round(population) if population else None,
    ))

# 1. normal line: learning = a + b * ln(spending), fitted on reported (not estimated) countries
fit = [r for r in rows if not r["estimated"]]
xs = [math.log(r["spend"]) for r in fit]
ys = [r["lays"] for r in fit]
mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
b = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
a = my - b * mx
r2 = 1 - sum((y - (a + b * x)) ** 2 for x, y in zip(xs, ys)) / sum((y - my) ** 2 for y in ys)

for r in rows:
    r["expected_lays"] = round(a + b * math.log(r["spend"]), 2)
    r["gap"] = round(r["lays"] - r["expected_lays"], 2)
    r["status"] = ("Smart spender" if r["gap"] >= 1 else
                   "Getting less for its money" if r["gap"] <= -1 else "As expected")
    r["lays_per_1000"] = round(r["lays"] / (r["spend"] / 1000), 2)
    r["waste_pct"] = round((1 - r["quality"]) * 100, 1)

# 2. twin + 3. impact
for r in rows:
    peers = [p for p in rows if p["iso"] != r["iso"] and not p["estimated"] and (p["population"] or 0) >= 2_000_000
             and r["spend"] * 0.75 <= p["spend"] <= r["spend"] * 1.33 and p["lays"] > r["lays"]]
    if peers:
        t = max(peers, key=lambda p: p["lays"])
        r.update(twin_iso=t["iso"], twin_name=t["name"], twin_spend=t["spend"], twin_lays=t["lays"],
                 twin_quality=t["quality"], extra_years_per_child=round(t["lays"] - r["lays"], 2))
        if r["lpov"] is not None and t["lpov"] is not None and r["pupils"]:
            r["twin_lpov"] = t["lpov"]
            r["extra_readers"] = round(min(max(r["lpov"] - t["lpov"], 0), 100) / 100 * r["pupils"])
    r["money_not_learning"] = round(r["spend_latest"] * r["pupils"] * (1 - r["quality"])) if r["pupils"] else None

# save
cols = []
for r in rows:
    cols += [k for k in r if k not in cols]
with open(os.path.join(ROOT, "data", "processed", "countries.csv"), "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=cols)
    w.writeheader()
    for r in sorted(rows, key=lambda r: r["name"]):
        w.writerow({k: ("true" if v is True else "false" if v is False else v) for k, v in r.items()})

summary = dict(
    countries=len(rows), r2=round(r2, 3), slope=round(b, 3), intercept=round(a, 3),
    smart=sum(r["status"] == "Smart spender" for r in rows),
    expected=sum(r["status"] == "As expected" for r in rows),
    less=sum(r["status"] == "Getting less for its money" for r in rows),
    total_money_not_learning=sum(r["money_not_learning"] or 0 for r in rows),
    total_extra_readers=sum(r.get("extra_readers") or 0 for r in rows),
    countries_with_twin=sum("twin_iso" in r for r in rows),
    estimated_countries=sum(r["estimated"] for r in rows),
    primary_share_used_for_estimates=round(PRIMARY_SHARE, 3),
    built=datetime.date.today().isoformat(),
)
json.dump(summary, open(os.path.join(ROOT, "data", "processed", "summary.json"), "w"), indent=2)
with open(os.path.join(ROOT, "dashboard", "data.js"), "w") as f:
    f.write(f"window.LPD_DATA = {json.dumps(rows)};\nwindow.LPD_SUMMARY = {json.dumps(summary)};\n")
print(json.dumps(summary, indent=2))
