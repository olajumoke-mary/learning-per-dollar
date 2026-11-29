# Project Proposal: Learning per Dollar

**10Alytics Global Hackathon 2026 · Education track · SDG 4 (Quality Education) + SDG 12 (Responsible Consumption and Production)**
**Team:** Pathfinder Lab · Chidinma John, Olajumoke Morenikeji, Akinloye Abraham
**Live site:** https://learning-per-dollar.vercel.app

---

## 1. Problem statement

Every country pays for school, but not every country gets learning for its money.

- Low-income countries spend about **$55 per child a year** on education; high-income countries about **$8,500** (World Bank and UNESCO, *Education Finance Watch 2024*).
- Even countries that spend the **same** amount get very different results. At $1,000 to $2,000 per primary student, children get between **4.5 years** of real learning (Eswatini) and **10.7 years** (Viet Nam) (our analysis of UNESCO and World Bank data).
- **About 70%** of 10-year-olds in low- and middle-income countries cannot read a simple text (World Bank, learning poverty).

School time that does not turn into learning is a **wasted public resource**. That makes this an SDG 12 problem (responsible use of resources) inside an SDG 4 problem (quality education). Governments and donors lack a simple, public tool that answers: **"Is our education money working, and who should we learn from?"**

## 2. Objectives

1. Measure, for every country with data, how much real learning it gets for what it spends per primary student.
2. Show which countries get **more** learning than their money predicts and which get **less**.
3. Estimate how much education spending does not turn into learning (the "waste meter").
4. Match every country with a similar-spending **twin** that does better, and estimate the gain from copying it.
5. Turn the findings into clear, evidence-based actions: **what to do more of and what to stop doing**.
6. Make it usable by non-experts: one search box, one report card per country.

## 3. Proposed solution

**Learning per Dollar** is a free, public website and open dataset covering **169 countries**:

| Part | What it does |
|---|---|
| World map + chart | Colours every country by value for money; switch to "school time wasted" |
| Country report card | Spending, years in school vs years of real learning, waste meter, verdict stamp, teacher's comment |
| Copy this country | Finds a similar-spending twin that teaches more; what-if slider shows extra learning, extra readers and funding put to work |
| What the best do differently | Evidence-based "do more" and "stop doing" lists (World Bank and UNICEF Smart Buys, J-PAL, Kenya Tusome, Viet Nam studies) |
| Compare and rankings | Any two countries side by side; full sortable class list |

## 4. Data and method (summary)

- **Money:** government funding per primary student, constant PPP$ (UNESCO Institute for Statistics).
- **Learning:** Learning-Adjusted and Expected Years of School (World Bank Human Capital Index 2020); learning poverty (World Bank).
- **Model:** a log-linear regression of learning on spending (R² = 0.79) defines what money normally buys; each country's distance from that line is its efficiency score.
- **Twin matching:** nearest-spending peer (−25% to +33%, 2 million people or more) with the highest learning.
- Full method: README and notebook.

## 5. Users

Ministries of education and finance, donors (World Bank, UNICEF, Global Partnership for Education), NGOs, journalists, researchers and students.

## 6. Expected outcomes

- A clear public ranking of education value for money across 169 countries.
- For each country: a named peer to learn from and a quantified gain.
- Headline estimates: **about $545 billion (PPP) a year** of primary funding does not turn into learning, and **about 51 million more children** could read if countries matched their twin.

## 7. Scalability and sustainability

- Uses only free, public data that UNESCO and the World Bank update every year; the pipeline re-runs with two commands.
- A static site: costs almost nothing to host and works on any phone.
- Next steps: secondary schools, regions within countries, climate-ready schools, and sharing country report cards with ministries and donors.
