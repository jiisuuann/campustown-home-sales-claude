"""Independent check of the numbers used in the two Insights essays.

Reads the ORIGINAL data/college_town_home_sales.csv with pandas (not the site's JSON and not
js/app.js) and prints the values the Insights view computes in the browser. Results are
recorded in docs/VALIDATION.md.

Essay 1 (data quality, implausible sale prices) compares three scenarios for every city:
  all      every row as recorded
  no_max   every row except the single largest sale in the dataset
  valid    sale price $10,000-$5,000,000 inclusive (the site's valid-price rule)
For each city it gives sales, mean, median, gap % = (mean - median) / median * 100, and
competition ranks (ties share the best rank; rank 1 = highest) by mean and by gap.

Essay 2 (working with a coding agent) compares the superseded Round 1B Q6 metric with the
corrected official one, per campus area (university):
  old  median of per-sale tax_annual_amount / sale_price * 100, valid prices, tax recorded
  new  SUM(tax) / SUM(price) * 100 over valid prices with tax present, > 0 and < 10% of price
Ranks: competition ranking, rank 1 = highest burden.

Run from the repository root:
    python3 scripts/validate_insights.py            # human-readable report
    python3 scripts/validate_insights.py --json     # machine-readable, for comparison
"""

import json
import sys
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
CSV = ROOT / "data" / "college_town_home_sales.csv"
PRICE_MIN, PRICE_MAX = 10_000, 5_000_000


def city_table(df):
    g = df.groupby(["city", "state"])["sale_price"]
    t = pd.DataFrame({"sales": g.size(), "mean": g.mean(), "median": g.median()})
    t["gap_pct"] = (t["mean"] - t["median"]) / t["median"] * 100
    t["rank_mean"] = t["mean"].rank(method="min", ascending=False).astype(int)
    t["rank_gap"] = t["gap_pct"].rank(method="min", ascending=False).astype(int)
    t.index = [f"{c}, {s}" for c, s in t.index]
    return t


def main():
    df = pd.read_csv(CSV, dtype={"zipcode": str, "county_fips": str, "parcel_number": str})
    assert df["listing_id"].is_unique
    top = df.loc[df["sale_price"].idxmax()]
    assert (df["sale_price"] == top["sale_price"]).sum() == 1
    valid = df[df["sale_price"].between(PRICE_MIN, PRICE_MAX)]
    scenarios = {"all": df, "no_max": df.drop(index=top.name), "valid": valid}

    p1 = {"max_sale": {"listing_id": top["listing_id"], "city": f"{top['city']}, {top['state']}",
                       "price": float(top["sale_price"]), "sale_date": top["sale_date"]},
          "scenarios": {}}
    for k, d in scenarios.items():
        p1["scenarios"][k] = {"rows": len(d), "mean_all": float(d["sale_price"].mean()),
                              "median_all": float(d["sale_price"].median()),
                              "cities": json.loads(city_table(d).to_json(orient="index"))}

    tax = valid["tax_annual_amount"]
    rec = valid[tax.notna()]
    old = (rec["tax_annual_amount"] / rec["sale_price"] * 100).groupby(rec["university"]).median()
    qual = valid[tax.notna() & (tax > 0) & (tax < 0.10 * valid["sale_price"])]
    s = qual.groupby("university")[["tax_annual_amount", "sale_price"]].sum()
    new = s["tax_annual_amount"] / s["sale_price"] * 100
    q6 = pd.DataFrame({"old_pct": old, "new_pct": new})
    q6["old_rank"] = q6["old_pct"].rank(method="min", ascending=False).astype(int)
    q6["new_rank"] = q6["new_pct"].rank(method="min", ascending=False).astype(int)
    p2 = {"qualifying": len(qual), "valid": len(valid),
          "rank_changes": int((q6["old_rank"] != q6["new_rank"]).sum()),
          "areas": json.loads(q6.to_json(orient="index"))}

    out = {"p1": p1, "p2": p2}
    if "--json" in sys.argv:
        print(json.dumps(out, indent=1))
        return
    print("Largest sale:", p1["max_sale"])
    city = p1["max_sale"]["city"]
    for k, sc in p1["scenarios"].items():
        c = sc["cities"][city]
        print(f"{k:7s} rows {sc['rows']:>6,}  {city}: n {c['sales']:,}  mean {c['mean']:,.2f}  median {c['median']:,.0f}"
              f"  gap {c['gap_pct']:.2f}%  rank mean {c['rank_mean']}  rank gap {c['rank_gap']}"
              f"  | all cities mean {sc['mean_all']:,.2f} median {sc['median_all']:,.0f}")
    print(f"\nQ6: {p2['qualifying']:,} of {p2['valid']:,} valid sales qualify; {p2['rank_changes']} of {len(q6)} ranks change")
    print(q6.sort_values("new_rank").to_string(float_format=lambda v: f"{v:.4f}"))


if __name__ == "__main__":
    main()
