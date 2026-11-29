# Learning per Dollar 🌍📊

**Is education money turning into learning?**
10Alytics Global Hackathon 2026 · Education track · SDG 4 (Quality Education) + SDG 12 (Responsible Consumption & Production)

> Team: **Pathfinder Lab**: Chidinma John, Olajumoke Morenikeji, Akinloye Abraham

**🔗 Live site:** https://learning-per-dollar.vercel.app

## Submission deliverables

| # | Deliverable | Where |
|---|---|---|
| 1 | Project proposal | [PROPOSAL.md](PROPOSAL.md) |
| 2 | Dataset (raw + processed) | [data/raw/](data/raw) · [data/processed/countries.csv](data/processed/countries.csv) |
| 3 | Notebook / Python scripts | [notebooks/learning_per_dollar.ipynb](notebooks/learning_per_dollar.ipynb) · [scripts/](scripts) |
| 4 | Model | Log-linear regression of learning on spending (R² = 0.79) + twin-matching algorithm, in [scripts/analysis.py](scripts/analysis.py) |
| 5 | Interactive dashboard | Live site above · source in [site-code/](site-code) · lightweight version in [dashboard/](dashboard) |
| 6 | Working prototype | https://learning-per-dollar.vercel.app |
| 7 | GitHub repository | https://github.com/olajumoke-mary/learning-per-dollar |
| 8 | Impact assessment | [IMPACT.md](IMPACT.md) |
| 9 | Final presentation (12 slides, PDF) | [submission/Learning-per-Dollar-Pitch.pdf](submission/Learning-per-Dollar-Pitch.pdf) |
| 10 | Demo video (65 s, 2.8 MB, MP4) | [submission/Learning-per-Dollar-Demo.mp4](submission/Learning-per-Dollar-Demo.mp4) |

---

## The problem

Every country pays for school, but not every country gets learning for its money.

- Low-income countries spend about **$55 per child a year** on education; high-income countries about **$8,500** (World Bank & UNESCO, *Education Finance Watch*).
- Even countries that spend the **same** amount get very different results. In some, children spend years in school and still cannot read.
- Money spent on school time that does not turn into learning is a **wasted resource**, which is exactly what SDG 12 asks us to reduce.

Governments and donors need a simple answer to: **"Is our education money working, and who should we learn from?"**

## Our solution

An interactive dashboard that compares **what each country spends per primary student** with **how much its children actually learn**, for **169 countries**, using only free, public data.

The live site is one page with a menu, a country search box and the sections below (the lightweight version in `dashboard/` has the same tools as tabs). New: **What the best do differently**, with evidence-based "do more of this" (structured lessons like Kenya's Tusome, teaching at the right level, early years and parents like Viet Nam) and "stop doing this" (hardware alone, inputs without fixing teaching, overloaded curricula, teacher absence), with sources. Every report card also has its own "Stop doing" list.

| Screen | What you can do |
|---|---|
| 🌍 **Overview** | Headline numbers; a world map you can switch between **value for money** and **school time wasted**; a 3-step "how to use this" guide; a spending-vs-learning chart you can filter by region |
| 📋 **Country** | A report card for any country: spending, years in school vs years of real learning, **waste meter** ("out of every $100, $X doesn't turn into learning"), a gauge against countries spending the same, **Copy This Country** twin, a **what-if slider** (extra learning, extra readers and funding put to work, with no new money), and 3 evidence-based actions (GEEAP "Smart Buys" 2023). One click downloads it as a PDF |
| ⚖️ **Compare** | Any two countries side by side, with paired bars and a one-line verdict |
| 🏆 **Rankings** | All 169 countries in a sortable, filterable table (region, income group, more/less for the money) |
| 📖 **How it works** | Data sources, method and limits, in plain words |

Every screen has its own link (e.g. `#country/IDN`, `#compare/SWZ/VNM`), so judges can open a specific view directly. Colours use a colour-blind-safe blue / grey / red scale, and status always comes with an icon and a text label, never colour alone. The layout also works on phones.

## Key findings

1. **Money matters, but it is not everything.** Spending explains about 79% of the difference in learning between countries (R² = 0.79). The rest is how well the money is used.
2. **Same money, very different learning.** At $1,000–2,000 per primary student, children get from **4.5 years** of real learning (Eswatini) to **10.7** (Viet Nam). At $100–500, from **2.2** (Liberia) to **8.5** (Kenya).
3. **About $545 billion (PPP) a year** of primary-school funding pays for school time that does not turn into learning. In Sub-Saharan Africa about **40%** of each school year does not become learning, against about 22% in Europe & Central Asia.
4. **Every $1,000 buys far more learning in the poorest countries**: about 25 years of learning per $1,000 per student in low-income countries vs about 1.5 in high-income ones. That is the strongest case for targeting aid there.
5. **About 51 million more primary children could read** if countries matched their similar-spending twin (countries with learning-poverty data). For example, Indonesia → Viet Nam: ~10 million; Egypt → Viet Nam: ~5.9 million; Brazil → China: ~4.3 million.

## How it works (method)

| Step | Detail |
|---|---|
| **Money** | Government funding per primary student, constant PPP$ (UNESCO UIS), averaged over 2014–2020 to match the learning data; nearest reported years if missing. Values below 3% of GDP per capita are treated as reporting errors. 22 countries that never reported this (e.g. Nigeria) get a flagged estimate: total education budget × the typical primary share (36%) ÷ primary pupils. Estimates are not used to fit the line or as twins. |
| **Learning** | Learning-Adjusted Years of School and Expected Years of School (World Bank Human Capital Index 2020); learning poverty (World Bank, latest year). |
| **Normal line** | `learning = −3.435 + 1.483 × ln(spending)`, fitted on countries with reported data. **Gap** = actual − expected years. Smart spender: gap ≥ +1 year; getting less: gap ≤ −1 year. |
| **Waste meter** | `1 − learning-adjusted years ÷ expected years`. Money not turning into learning = latest funding per student × primary pupils × that share. |
| **Twin** | Country with ≥ 2 million people spending −25% to +33% of the same amount whose children learn the most. Children who could read = (own − twin learning poverty) × primary pupils. |
| **Actions** | Global Education Evidence Advisory Panel, *Cost-effective approaches to improve global learning: "Smart Buys"* (2023): structured pedagogy, teaching by learning level, information on the value of schooling; avoid "Bad Buys" such as hardware without better teaching. |

**Limits:** learning data is the 2020 Human Capital Index (the latest global edition); spending is matched to the same years; 22 countries use a flagged estimate; results show *where* money is working, and the Smart Buys evidence shows *what* to change. Figures are in PPP dollars.

## Data sources (all free, public)

- UNESCO Institute for Statistics: initial government funding per primary student (constant PPP$ and % of GDP per capita), November 2026 release
- World Bank Human Capital Index 2020: learning-adjusted and expected years of school
- World Bank Open Data: learning poverty, primary pupils, GDP per capita (PPP), education spending (% of GDP), population, country regions and income groups
- GEEAP "Smart Buys" 2023 (World Bank, UNICEF, FCDO, USAID)

## Repository

```
learning-per-dollar/
├── site-code/            ← code of the live site (key files + full source zip)
├── submission/           ← pitch deck PDF, demo video, screenshots
├── PROPOSAL.md · IMPACT.md · PITCH.md
├── dashboard/
│   ├── index.html        ← lightweight version of the dashboard (open in any browser)
│   └── data.js           ← processed data used by the dashboard
├── data/
│   ├── raw/              ← original downloads from UNESCO & World Bank (JSON)
│   └── processed/
│       ├── countries.csv ← final dataset: 169 countries × 35 columns
│       └── summary.json  ← headline numbers
├── notebooks/
│   └── learning_per_dollar.ipynb  ← EDA, model, findings
├── scripts/
│   ├── fetch_data.py     ← downloads the raw data
│   └── analysis.py       ← cleaning, model, twins, impact → processed data + dashboard data
└── README.md
```

## Run it yourself

**Dashboard:** open `dashboard/index.html` in a browser (internet needed for the chart library), or visit the live link: **https://learning-per-dollar.vercel.app**

**Rebuild the data** (Python 3.8+, no extra packages needed):

```bash
python scripts/fetch_data.py   # optional: refresh raw data
python scripts/analysis.py     # rebuild data/processed and dashboard/data.js
```

**Notebook:** open `notebooks/learning_per_dollar.ipynb` in Jupyter or Google Colab (needs pandas, numpy, matplotlib).

## Deployment

The live site is hosted on **Vercel** at https://learning-per-dollar.vercel.app. It is a static site (no server needed): `deploy-vercel/` holds the Vercel build settings (`vercel.json`) and the script (`fetch.sh`) that assembles the static files; the source code is in `site-code/`.
