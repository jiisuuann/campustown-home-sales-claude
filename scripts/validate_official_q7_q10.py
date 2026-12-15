"""Independent check of the official interactive questions Q7-Q10.

Written from the official definitions (not from js/app.js), with pandas on the
original CSV. For each of several input settings it prints the expected answer
and, with --json, writes every unrounded value so a browser check can compare
the website's window.officialResults against it.

Rules (assignment):
  * valid price = 10,000 <= sale_price <= 5,000,000 (inclusive); Q7, Q8, Q10 use valid rows only
  * Q9 uses every row with a sale_date, at any price
  * city = city + ", " + state; campus area = university
  * days on market = contract_date - list_date in days, only rows with both dates
  * year/month from sale_date; missing values are never treated as 0
  * no minimum sample size; ties are all reported; user thresholds inclusive

Usage:  python3 scripts/validate_official_q7_q10.py [--json out.json]
"""
import json
import sys

import numpy as np
import pandas as pd

CSV = "data/college_town_home_sales.csv"
LO, HI = 10_000, 5_000_000

# Settings checked (each question is also checked in the browser with the same inputs).
Q7_BEDS = [1, 2, 3, 4, 5, 7, 9, 12, 16, 30, 34]
Q8_RANGES = [
    (200_000, 400_000),          # default
    (10_000, 5_000_000),         # whole valid range
    (250_000.5, 250_999.25),     # narrow, arbitrary exact amounts
    (345_000, 345_000),          # min == max (inclusive single price)
    (1_000, 50_000),             # min below the valid floor -> 10,000-50,000
    (4_000_000, 9_000_000),      # max above the valid ceiling -> 4M-5M
    (1, 5_000),                  # entirely below valid prices -> empty
    (1_234_567, 1_234_568),      # tiny range, likely empty
]
Q9_CASES = [
    ("Gainesville, FL", 2025), ("Gainesville, FL", 2023), ("Gainesville, FL", 2026),
    ("Davis, CA", 2024), ("Savoy, IL", 2023), ("Pittsboro, NC", 2026), ("Athens, GA", 2024),
]
Q10_CASES = [
    ("University of Illinois Urbana-Champaign", 400_000, 3),   # default
    ("University of Florida", 250_000, 2),
    ("University of California, Davis", 600_000, 4),
    ("The Pennsylvania State University", 330_000, 3),
    ("University of Michigan", 5_000_000, 1),
    ("Purdue University", 9_999_999, 5),                        # budget above valid ceiling
    ("University of Georgia", 9_999, 1),                        # budget below valid floor -> empty
    ("University of Virginia", 150_000, 6),                     # likely tiny / empty
    ("The University of Iowa", 275_000.75, 3),                  # exact non-round budget
]


def load():
    df = pd.read_csv(CSV, dtype={"zipcode": str, "county_fips": str, "parcel_number": str})
    df["city_label"] = df["city"] + ", " + df["state"]
    df["valid"] = df["sale_price"].between(LO, HI)
    sd = pd.to_datetime(df["sale_date"])
    df["year"], df["month"] = sd.dt.year, sd.dt.month
    df["dom"] = (pd.to_datetime(df["contract_date"]) - pd.to_datetime(df["list_date"])).dt.days
    return df


def comp_rank(s, ascending):
    """Competition rank (1, 2, 2, 4) on unrounded values; NaN stays unranked."""
    return s.rank(method="min", ascending=ascending)


def q7(df, cities, beds):
    v = df[df.valid & (df.beds == beds)]
    g = v.groupby("city_label").sale_price.agg(n="size", median="median").reindex(cities)
    g["n"] = g["n"].fillna(0).astype(int)
    g["rank"] = comp_rank(g["median"], True)
    lowest = sorted(g.index[g["rank"] == 1])
    rows = [{"city": c, "n": int(r.n), "median": None if pd.isna(r["median"]) else float(r["median"]),
             "rank": None if pd.isna(r["rank"]) else int(r["rank"])} for c, r in g.iterrows()]
    return {"beds": beds, "rows": rows, "lowest": lowest}


def q8(df, cities, mn, mx):
    lo, hi = max(mn, LO), min(mx, HI)
    inr = df[df.valid & (df.sale_price >= lo) & (df.sale_price <= hi)]
    has = inr[inr.dom.notna()]
    g = has.groupby("city_label").dom.agg(n="size", median="median").reindex(cities)
    g["n"] = g["n"].fillna(0).astype(int)
    g["missing_dates"] = inr[inr.dom.isna()].groupby("city_label").size().reindex(cities).fillna(0).astype(int)
    g["rank"] = comp_rank(g["median"], True)
    rows = [{"city": c, "n": int(r.n), "median": None if pd.isna(r["median"]) else float(r["median"]),
             "missing_dates": int(r.missing_dates), "rank": None if pd.isna(r["rank"]) else int(r["rank"])} for c, r in g.iterrows()]
    return {"min": mn, "max": mx, "eff_min": lo if lo <= hi else None, "eff_max": hi if lo <= hi else None,
            "rows": rows, "shortest": sorted(g.index[g["rank"] == 1])}


def q9(df, city, year):
    rs = df[df.sale_date.notna() & (df.city_label == city) & (df.year == year)]   # no price filter
    counts = rs.groupby("month").size().reindex(range(1, 13), fill_value=0)
    lo_m, hi_m = df.sale_date.min()[:7], df.sale_date.max()[:7]
    covered = [lo_m <= f"{year}-{m:02d}" <= hi_m for m in range(1, 13)]
    total = int(counts.sum())
    busiest = [int(m) for m in counts.index[counts == counts.max()]] if total else []
    return {"city": city, "year": year, "counts": [int(x) for x in counts], "total": total, "busiest": busiest, "covered": covered}


def q10(df, uni, budget, min_beds):
    base = df[df.valid & (df.university == uni)]
    q = base[(base.sale_price <= budget) & (base.beds >= min_beds)]
    dist = q.miles_to_campus.dropna()
    nb = int(np.floor(base.miles_to_campus.max() / 0.5)) + 1
    idx = np.floor(dist / 0.5).astype(int)
    bins = idx.value_counts().reindex(range(nb), fill_value=0)
    return {"university": uni, "budget": budget, "min_beds": min_beds, "n": int(len(q)), "n_distance": int(len(dist)),
            "median_miles": float(dist.median()) if len(dist) else None,
            "bins": [{"x0": i * 0.5, "x1": (i + 1) * 0.5, "n": int(bins[i])} for i in range(nb)], "bin_total": int(bins.sum())}


def main():
    df = load()
    cities = sorted(df.city_label.unique())
    assert len(cities) == 18 and df.university.nunique() == 11
    out = {"q7": [q7(df, cities, b) for b in Q7_BEDS],
           "q8": [q8(df, cities, a, b) for a, b in Q8_RANGES],
           "q9": [q9(df, c, y) for c, y in Q9_CASES],
           "q10": [q10(df, u, b, n) for u, b, n in Q10_CASES]}
    # Internal consistency checks.
    for r in out["q10"]:
        assert r["bin_total"] == r["n_distance"], r
    for r in out["q9"]:
        assert all(n == 0 for n, c in zip(r["counts"], r["covered"]) if not c), r

    for r in out["q7"]:
        avail = [x for x in r["rows"] if x["median"] is not None]
        lo = [x for x in avail if x["rank"] == 1]
        print(f"Q7 beds={r['beds']:>2}: {len(avail):>2}/18 cities with sales; lowest {r['lowest']} "
              f"{lo[0]['median'] if lo else 'n/a'} (n={[x['n'] for x in lo]})")
    for r in out["q8"]:
        ok = [x for x in r["rows"] if x["n"]]
        best = [x for x in ok if x["rank"] == 1]
        print(f"Q8 {r['min']}-{r['max']} -> eff {r['eff_min']}-{r['eff_max']}: {sum(x['n'] for x in ok)} sales in {len(ok)} cities; "
              f"shortest {r['shortest']} {best[0]['median'] if best else 'n/a'} days")
    for r in out["q9"]:
        print(f"Q9 {r['city']} {r['year']}: total {r['total']} busiest {r['busiest']} counts {r['counts']}")
    for r in out["q10"]:
        print(f"Q10 {r['university']} <= {r['budget']} beds>={r['min_beds']}: n={r['n']} n_dist={r['n_distance']} "
              f"median={r['median_miles']} bins sum={r['bin_total']}")

    if "--json" in sys.argv:
        path = sys.argv[sys.argv.index("--json") + 1]
        with open(path, "w") as f:
            json.dump(out, f)
        print("wrote", path)


if __name__ == "__main__":
    main()
