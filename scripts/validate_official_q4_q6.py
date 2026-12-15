"""Independent check of the official graded questions Q4-Q6 (campus area = university).

Reads the ORIGINAL data/college_town_home_sales.csv with pandas (not the site's JSON and not
js/app.js) and prints the expected answers. Results are recorded in docs/VALIDATION.md.

Rules (the same ones the website states):
  Q4  valid prices ($10,000-$5,000,000 inclusive); year from sale_date; median per campus area in
      2024 and 2025; change = (median 2025 - median 2024) / median 2024 * 100.
  Q5  days on market = contract_date - list_date, on valid-price rows that have BOTH dates
      (missing dates are excluded, never 0); median per campus area; quartiles use linear
      interpolation.
  Q6  official formula: burden % = SUM(tax_annual_amount) / SUM(sale_price) * 100 per campus area,
      both sums over the same qualifying sales: valid price, tax not missing, tax > 0 and
      tax < 0.10 * sale_price.
Ranks use competition ranking (ties share the best rank) on unrounded values.

Run from the repository root:
    python3 scripts/validate_official_q4_q6.py            # human-readable report
    python3 scripts/validate_official_q4_q6.py --json     # machine-readable, for comparison
"""

import json
import sys
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
CSV = ROOT / "data" / "college_town_home_sales.csv"
PRICE_MIN, PRICE_MAX = 10_000, 5_000_000


def main():
    df = pd.read_csv(CSV, dtype={"zipcode": str, "county_fips": str, "parcel_number": str})
    assert df["listing_id"].is_unique
    valid = df[df["sale_price"].between(PRICE_MIN, PRICE_MAX)].copy()
    valid["year"] = pd.to_datetime(valid["sale_date"]).dt.year  # NaT stays NaN, never matched

    # Q4
    med = valid[valid["year"].isin([2024, 2025])].groupby(["university", "year"])["sale_price"].agg(["median", "size"]).unstack("year")
    q4 = pd.DataFrame({"n_2024": med[("size", 2024)], "median_2024": med[("median", 2024)],
                       "n_2025": med[("size", 2025)], "median_2025": med[("median", 2025)]})
    q4["pct_change"] = (q4["median_2025"] - q4["median_2024"]) / q4["median_2024"] * 100
    q4["rank"] = q4["pct_change"].rank(method="min", ascending=False)
    q4 = q4.sort_values("rank")

    # Q5
    d = valid.dropna(subset=["list_date", "contract_date"]).copy()
    d["dom"] = (pd.to_datetime(d["contract_date"]) - pd.to_datetime(d["list_date"])).dt.days
    g = d.groupby("university")["dom"]
    q5 = pd.DataFrame({"n": g.size(), "q1": g.quantile(0.25), "median": g.median(), "q3": g.quantile(0.75),
                       "mean": g.mean(), "max": g.max()})
    q5["missing_dates"] = valid.groupby("university").size() - q5["n"]
    q5["rank"] = q5["median"].rank(method="min", ascending=True)  # 1 = fastest
    q5 = q5.sort_values("rank")

    # Q6 (official assignment formula): burden % = SUM(tax) / SUM(price) * 100 per campus area, with both
    # sums over exactly the same qualifying transactions.
    qual = (valid["tax_annual_amount"].notna() & (valid["tax_annual_amount"] > 0)
            & (valid["tax_annual_amount"] < 0.10 * valid["sale_price"]))
    t = valid[qual]
    g6 = t.groupby("university")
    q6 = pd.DataFrame({"n": g6.size(), "tax_sum": g6["tax_annual_amount"].sum(), "price_sum": g6["sale_price"].sum()})
    q6["burden_pct"] = q6["tax_sum"] / q6["price_sum"] * 100
    ex = valid.assign(missing=valid["tax_annual_amount"].isna(),
                      nonpositive=valid["tax_annual_amount"] <= 0,
                      ge10=(valid["tax_annual_amount"] > 0) & (valid["tax_annual_amount"] >= 0.10 * valid["sale_price"])).groupby("university")
    q6["missing_tax"] = ex["missing"].sum()
    q6["nonpositive_tax"] = ex["nonpositive"].sum()
    q6["tax_ge_10pct"] = ex["ge10"].sum()
    q6["rank"] = q6["burden_pct"].rank(method="min", ascending=False)  # 1 = highest burden
    q6 = q6.sort_values("rank")
    assert ((q6["n"] + q6["missing_tax"] + q6["nonpositive_tax"] + q6["tax_ge_10pct"]) - valid.groupby("university").size()).abs().max() == 0

    rec = lambda frame: {u: {k: (int(v) if k.startswith("n") or k in ("rank", "missing_dates", "missing_tax", "nonpositive_tax", "tax_ge_10pct", "max") else float(v))
                             for k, v in row.items()} for u, row in frame.iterrows()}
    result = {
        "q4": {"top": q4.index[q4["rank"] == 1].tolist(), "declines": q4.index[q4["pct_change"] < 0].tolist(), "areas": rec(q4)},
        "q5": {"fastest": q5.index[q5["median"] == q5["median"].min()].tolist(), "slowest": q5.index[q5["median"] == q5["median"].max()].tolist(),
               "rows": int(len(d)), "areas": rec(q5)},
        "q6": {"highest": q6.index[q6["burden_pct"] == q6["burden_pct"].max()].tolist(), "lowest": q6.index[q6["burden_pct"] == q6["burden_pct"].min()].tolist(),
               "rows": int(len(t)), "areas": rec(q6)},
    }
    if "--json" in sys.argv:
        print(json.dumps(result, indent=1))
        return
    pd.set_option("display.width", 160)
    print("Q4 median sale price 2024 vs 2025 (valid prices)\n", q4.round(4), "\nLargest increase:", result["q4"]["top"], "Declines:", result["q4"]["declines"], "\n")
    print(f"Q5 days on market ({len(d):,} valid-price rows with both dates)\n", q5.round(3), "\nFastest:", result["q5"]["fastest"], "Slowest:", result["q5"]["slowest"], "\n")
    print(f"Q6 tax burden, SUM(tax)/SUM(price) ({len(t):,} qualifying rows)\n", q6.round(4), "\nHighest:", result["q6"]["highest"], "Lowest:", result["q6"]["lowest"])


if __name__ == "__main__":
    main()
