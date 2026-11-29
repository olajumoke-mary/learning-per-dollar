"""Download the raw data used by Learning per Dollar (free, no API key needed).

Run from the project root:  python scripts/fetch_data.py
Files are saved to data/raw/. The repository already contains a copy, so this is only
needed to refresh the data.
"""
import json
import os
import time
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "data", "raw")
os.makedirs(RAW, exist_ok=True)

WORLD_BANK = [
    "HD.HCI.LAYS",        # Learning-Adjusted Years of School (Human Capital Index)
    "HD.HCI.EYRS",        # Expected Years of School (Human Capital Index)
    "SE.LPV.PRIM",        # Learning poverty (% of 10-year-olds who cannot read a simple text)
    "SE.PRM.ENRL",        # Primary education, pupils
    "NY.GDP.PCAP.PP.CD",  # GDP per capita, PPP
    "SE.XPD.TOTL.GD.ZS",  # Government expenditure on education, % of GDP
    "SP.POP.TOTL",        # Population
]
UNESCO = [
    "XUNIT.PPPCONST.1.FSGOV.FFNTR",  # Initial government funding per primary student, constant PPP$
    "XUNIT.GDPCAP.1.FSGOV.FFNTR",    # Same, as % of GDP per capita
]


def get(url, path):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 learning-per-dollar"})
    with urllib.request.urlopen(req, timeout=60) as r:
        data = r.read()
    json.loads(data)  # fail loudly if the server returned an error page
    with open(path, "wb") as f:
        f.write(data)
    print("saved", os.path.basename(path))


for ind in WORLD_BANK:
    get(f"https://api.worldbank.org/v2/country/all/indicator/{ind}?format=json&per_page=20000&date=2000:2025",
        os.path.join(RAW, f"wb_{ind}.json"))
    time.sleep(2)
get("https://api.worldbank.org/v2/country?format=json&per_page=400", os.path.join(RAW, "wb_countries.json"))
for ind in UNESCO:
    get(f"https://api.uis.unesco.org/api/public/data/indicators?indicator={ind}&geoUnitType=NATIONAL&indicatorMetadata=true",
        os.path.join(RAW, f"uis_{ind}.json"))
