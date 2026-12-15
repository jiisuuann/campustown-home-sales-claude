"""Independent check of the common dashboard filters and the four dashboard KPIs (Round 2A).

Written from the round's definitions (not from js/app.js), with pandas on the original CSV.
For each filter combination below it computes the matching-sales count, the four KPIs and the
matching count per town, and (with --json) writes them so a browser check can compare the website.

Definitions:
  * scope: valid prices only, 10,000 <= sale_price <= 5,000,000 (inclusive)
  * geography: university (campus area) and city + ", " + state
  * sale year from sale_date; rows without a sale_date only match "any year"
  * bedrooms: exact count
  * price / living area / distance / year built: inclusive [min, max]; None = filter off.
    An off range keeps rows whose value is missing; an active range needs a usable value
    (living area must be > 0; distance and year built must be present).
  * garage / basement / fireplace from has_garage / has_basement / has_fireplace:
    yes = 1, no = 0, unknown = blank (blank is never treated as no), any = all three
  * KPIs: matching sales = row count; median sale price; median of per-sale price / living area
    over matching rows with living area > 0; median miles_to_campus over rows with a distance.

Usage:  python3 scripts/validate_dashboard_filters.py [--json out.json]
"""
import json
import sys

import pandas as pd

CSV = "data/college_town_home_sales.csv"
LO, HI = 10_000, 5_000_000

# name, filters. Keys: uni, city, year, beds, price, area, miles, built, garage, basement, fireplace
CASES = [
    ("default (no filters)", {}),
    ("campus with several cities: Illinois", {"uni": "University of Illinois Urbana-Champaign"}),
    ("single city: Davis, CA", {"city": "Davis, CA"}),
    ("year 2025 + exactly 3 beds", {"year": 2025, "beds": 3}),
    ("price 300,000-400,000 (inclusive)", {"price": (300_000, 400_000)}),
    ("price exactly 300,000", {"price": (300_000, 300_000)}),
    ("price beyond valid scope 1,000-9,000,000 (= default)", {"price": (1_000, 9_000_000)}),
    ("living area 1,500-2,500 sq ft", {"area": (1_500, 2_500)}),
    ("living area 0-20,000 typed (covers extent = off, missing kept)", {"area_typed": (0, 20_000)}),
    ("living area 1-1,000 (active: blank and 0 excluded)", {"area": (1, 1_000)}),
    ("distance 0.5-1.0 mi", {"miles": (0.5, 1.0)}),
    ("year built 2000-2026", {"built": (2000, 2026)}),
    ("year built exactly 1900", {"built": (1900, 1900)}),
    *[(f"{f} = {s}", {f: s}) for f in ("garage", "basement", "fireplace") for s in ("yes", "no", "unknown")],
    ("combo: Georgia, 2024, 4 beds, $200K-$500K, garage yes, fireplace yes",
     {"uni": "University of Georgia", "year": 2024, "beds": 4, "price": (200_000, 500_000), "garage": "yes", "fireplace": "yes"}),
    ("combo: Ann Arbor, built 1950-1990, 1-3 mi, basement no",
     {"city": "Ann Arbor, MI", "built": (1950, 1990), "miles": (1.0, 3.0), "basement": "no"}),
    ("combo: Wisconsin, basement unknown, fireplace no, area 1,000-3,000",
     {"uni": "University of Wisconsin-Madison", "basement": "unknown", "fireplace": "no", "area": (1_000, 3_000)}),
    ("empty: Savoy, IL with exactly 9 beds", {"city": "Savoy, IL", "beds": 9}),
    ("empty: garage unknown + Purdue", {"uni": "Purdue University", "garage": "unknown"}),
]
FEAT = {"garage": "has_garage", "basement": "has_basement", "fireplace": "has_fireplace"}


def load():
    df = pd.read_csv(CSV, dtype={"zipcode": str, "county_fips": str, "parcel_number": str})
    df = df[df.sale_price.between(LO, HI)].copy()
    df["city_label"] = df.city + ", " + df.state
    df["year"] = pd.to_datetime(df.sale_date).dt.year
    return df


def nongeo_mask(df, f):
    m = pd.Series(True, index=df.index)
    if f.get("year") is not None:
        m &= df.year == f["year"]
    if f.get("beds") is not None:
        m &= df.beds == f["beds"]
    if f.get("price"):
        m &= df.sale_price.between(*f["price"])
    if f.get("area"):
        m &= (df.living_area_sqft > 0) & df.living_area_sqft.between(*f["area"])
    if f.get("miles"):
        m &= df.miles_to_campus.notna() & df.miles_to_campus.between(*f["miles"])
    if f.get("built"):
        m &= df.year_built.notna() & df.year_built.between(*f["built"])
    for k, col in FEAT.items():
        s = f.get(k, "any")
        if s == "yes":
            m &= df[col] == 1
        elif s == "no":
            m &= df[col] == 0
        elif s == "unknown":
            m &= df[col].isna()
    return m


def evaluate(df, f):
    ng = df[nongeo_mask(df, f)]
    rows = ng
    if f.get("uni"):
        rows = rows[rows.university == f["uni"]]
    if f.get("city"):
        rows = rows[rows.city_label == f["city"]]
    area_ok = rows[rows.living_area_sqft > 0]
    ppsf = area_ok.sale_price / area_ok.living_area_sqft
    mi = rows.miles_to_campus.dropna()
    med = lambda s: float(s.median()) if len(s) else None
    towns = ng.groupby("city_label").size().reindex(sorted(df.city_label.unique()), fill_value=0)
    return {"n": int(len(rows)), "median_price": med(rows.sale_price), "median_ppsf": med(ppsf), "n_ppsf": int(len(ppsf)),
            "median_miles": med(mi), "n_miles": int(len(mi)), "town_counts": {k: int(v) for k, v in towns.items()}}


def main():
    df = load()
    print(f"valid-price rows: {len(df):,}")
    print("source encodings (valid rows):")
    for k, col in FEAT.items():
        vc = df[col].value_counts(dropna=False)
        print(f"  {col}: 1={int(vc.get(1.0, 0)):,}  0={int(vc.get(0.0, 0)):,}  blank={int(df[col].isna().sum()):,}")
    a = df.living_area_sqft
    print(f"  living_area_sqft: blank={int(a.isna().sum())}  zero={int((a == 0).sum())}  positive range {a[a > 0].min():.0f}-{a.max():.0f}"
          f"  (<400: {int(((a > 0) & (a < 400)).sum())}, >10,000: {int((a > 10_000).sum())})")
    print(f"  miles_to_campus: blank={int(df.miles_to_campus.isna().sum())} range {df.miles_to_campus.min()}-{df.miles_to_campus.max()}")
    print(f"  year_built: blank={int(df.year_built.isna().sum())} range {df.year_built.min():.0f}-{df.year_built.max():.0f} (1900: {int((df.year_built == 1900).sum())})")
    g = pd.crosstab(df.has_garage, df.garage_spaces.fillna(-1) > 0)
    print(f"  has_garage vs garage_spaces>0: has_garage=0 with spaces>0: {int(g.loc[0.0, True]) if True in g.columns else 0};"
          f" has_garage=1 with spaces=0: {int(((df.has_garage == 1) & (df.garage_spaces == 0)).sum())};"
          f" has_garage=1 with spaces blank: {int(((df.has_garage == 1) & df.garage_spaces.isna()).sum())}")
    out = []
    for name, f in CASES:
        f = dict(f)
        typed = f.pop("area_typed", None)          # typed full-extent range: the filter stays off
        r = evaluate(df, f)
        r.update({"name": name, "filters": f, "area_typed": typed})
        out.append(r)
        fmt = lambda v, p="": "unavailable" if v is None else f"{p}{v:,.2f}"
        print(f"{name}: n={r['n']:,}  median price {fmt(r['median_price'], '$')}  median $/sqft {fmt(r['median_ppsf'], '$')} (n={r['n_ppsf']:,})"
              f"  median miles {fmt(r['median_miles'])} (n={r['n_miles']:,})")
    # Sanity: a typed full-extent area range keeps the same rows as no filter (missing living area included).
    assert out[0]["n"] == next(o for o in out if o["area_typed"])["n"]
    # Sanity: yes + no + unknown = all rows for each feature.
    for k in FEAT:
        assert sum(o["n"] for o in out if len(o["filters"]) == 1 and o["filters"].get(k) in ("yes", "no", "unknown")) == out[0]["n"], k
    if "--json" in sys.argv:
        path = sys.argv[sys.argv.index("--json") + 1]
        with open(path, "w") as fh:
            json.dump(out, fh)
        print("wrote", path)


if __name__ == "__main__":
    main()
