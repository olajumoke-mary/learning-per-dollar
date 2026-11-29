# Impact Assessment: Learning per Dollar

How much education money is not turning into learning, and what is gained by using it better. All figures come from `data/processed/countries.csv` (169 countries) and can be reproduced with `scripts/analysis.py` and the notebook. Money is in PPP dollars (adjusted for local prices).

## 1. Resource waste (SDG 12)

**Waste share** = 1 − (years of real learning ÷ years in school): the part of each school year that does not turn into learning.
**Money not turning into learning** = funding per primary student × primary pupils × waste share.

| Measure | Result |
|---|---|
| Primary funding a year that pays for school time not turning into learning | **about $545 billion** |
| Countries getting more learning than their money predicts | **33** |
| Countries getting less learning than their money predicts | **32** |
| Average waste share, low-income countries | **43.8%** |
| Average waste share, high-income countries | **22.3%** |

### By region

| Region | Countries | Avg. school time wasted | Money not becoming learning / yr | Children who could read (twin) |
|---|---|---|---|---|
| Sub-Saharan Africa | 42 | 40.2% | $29.1bn | 5.0m |
| South Asia | 5 | 38.5% | $54.9bn | n/a* |
| Middle East, North Africa, Afghanistan & Pakistan | 19 | 35.5% | $48.0bn | 14.8m |
| Latin America & Caribbean | 26 | 35.3% | $57.7bn | 15.3m |
| East Asia & Pacific | 30 | 30.4% | $185.6bn | 13.2m |
| Europe & Central Asia | 45 | 22.5% | $93.6bn | 1.2m |
| North America | 2 | 16.4% | $76.6bn | 1.2m |

\*South Asian countries in the data are already at the top of their spending groups or lack learning-poverty data for both twins.

## 2. Learning gains (SDG 4)

If every country matched its similar-spending twin (same money, better use):

| Measure | Result |
|---|---|
| More primary children able to read (countries with learning-poverty data) | **about 50.7 million** |
| Largest gains | Indonesia → copy Viet Nam: ~10.0m · Egypt → Viet Nam: ~5.9m · Brazil → China: ~4.3m · Mexico → China: ~3.9m · South Africa → Mongolia: ~3.2m |

**No new money is needed:** every gain is estimated at the country's current spending.

## 3. Value for money of extra funding

Years of real learning per $1,000 spent per primary student a year (averages by income group):

| Income group | Learning per $1,000 |
|---|---|
| Low income | **24.7 years** |
| Lower middle income | 14.8 |
| Upper middle income | 4.0 |
| High income | **1.4** |

Extra money buys the most learning in the poorest countries. That is the case for donors to target aid there, alongside fixing how existing money is used.

## 4. Impact metrics we propose to track

| Metric | Why it matters | Source to update it |
|---|---|---|
| Waste share per country | Direct measure of resource efficiency (SDG 12) | World Bank HCI updates |
| Gap vs. "normal for the money" | Efficiency score, comparable across countries | UNESCO + World Bank |
| Children able to read | The outcome that matters (SDG 4.1) | World Bank learning poverty |
| Report cards viewed / shared with ministries and donors | Adoption | Site analytics |

## 5. Limits

- Learning data is the 2020 Human Capital Index (latest global edition); spending is matched to 2014-2020.
- 22 countries (for example Nigeria) never reported per-student spending to UNESCO; their spending is estimated and clearly labelled.
- The analysis shows **where** money works. The evidence base (World Bank and UNICEF "Smart Buys" 2023, J-PAL, Kenya Tusome, Viet Nam studies) shows **what** to change.
