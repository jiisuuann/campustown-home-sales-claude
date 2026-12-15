"""Independent check of the official graded questions Q1-Q3.

Reads the ORIGINAL data/college_town_home_sales.csv with pandas (not the site's JSON and not
js/app.js) and prints the expected answers, so they can be compared with the website.
Results are recorded in docs/VALIDATION.md.

Run from the repository root:
    python3 scripts/validate_official_q1_q3.py            # human-readable report
    python3 scripts/validate_official_q1_q3.py --json     # machine-readable, for comparison
"""

import json
import sys
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
CSV = ROOT / "data" / "college_town_home_sales.csv"
PRICE_MIN, PRICE_MAX = 10_000, 5_000_000


def load():
    df = pd.read_csv(CSV, dtype={"zipcode": str, "county_fips": str, "parcel_number": str})
    assert df["listing_id"].is_unique, "listing_id must be unique"
    df["city_state"] = df["city"] + ", " + df["state"]
    return df


def competition_rank(series, ascending=False):
    # Ties share the best rank ("1, 2, 2, 4"), computed on unrounded values.
    return series.rank(method="min", ascending=ascending).astype(int)


def main():
    df = load()
    valid = df[df["sale_price"].between(PRICE_MIN, PRICE_MAX)]  # inclusive at both ends

    # Q1: highest median sale price, valid prices only.
    q1 = valid.groupby("city_state")["sale_price"].agg(sales="size", median="median")
    q1["rank"] = competition_rank(q1["median"])
    q1 = q1.sort_values(["rank", "median"], ascending=[True, False])
    q1_top = q1.index[q1["median"] == q1["median"].max()].tolist()

    # Q2: mean furthest above median as % of median, ALL rows.
    q2 = df.groupby("city_state")["sale_price"].agg(sales="size", mean="mean", median="median", max="max")
    q2["gap_pct"] = (q2["mean"] - q2["median"]) / q2["median"] * 100
    q2["rank"] = competition_rank(q2["gap_pct"])
    q2 = q2.sort_values("rank")
    q2_top = q2.index[q2["gap_pct"] == q2["gap_pct"].max()].tolist()
    evidence = {}
    for city in q2_top:
        rows = df[df["city_state"] == city]
        inside = rows[rows["sale_price"].between(PRICE_MIN, PRICE_MAX)]
        out_hi = rows[rows["sale_price"] > PRICE_MAX]
        out_lo = rows[rows["sale_price"] < PRICE_MIN]
        top_sale = rows["sale_price"].max()
        without_top = rows[rows["listing_id"] != rows.loc[rows["sale_price"].idxmax(), "listing_id"]]
        evidence[city] = {
            "max_sale": int(top_sale),
            "n_over_max": int(len(out_hi)),
            "n_under_min": int(len(out_lo)),
            "mean_without_top_sale": float(without_top["sale_price"].mean()),
            "gap_pct_without_top_sale": float((without_top["sale_price"].mean() - without_top["sale_price"].median())
                                              / without_top["sale_price"].median() * 100),
            "gap_pct_valid_only": float((inside["sale_price"].mean() - inside["sale_price"].median())
                                        / inside["sale_price"].median() * 100),
        }

    # Q3: rank by mean, all rows vs valid rows (rank 1 = highest mean).
    q3 = pd.DataFrame({
        "mean_all": df.groupby("city_state")["sale_price"].mean(),
        "mean_valid": valid.groupby("city_state")["sale_price"].mean(),
    })
    q3["rank_all"] = competition_rank(q3["mean_all"])
    q3["rank_valid"] = competition_rank(q3["mean_valid"])
    q3["change"] = q3["rank_all"] - q3["rank_valid"]  # positive = moved up after filtering
    q3 = q3.sort_values("rank_valid")

    result = {
        "rows": int(len(df)), "valid_rows": int(len(valid)),
        "q1": {"top": q1_top, "top_median": float(q1["median"].max()),
               "cities": {c: {"sales": int(r["sales"]), "median": float(r["median"]), "rank": int(r["rank"])} for c, r in q1.iterrows()}},
        "q2": {"top": q2_top, "top_gap_pct": float(q2["gap_pct"].max()), "evidence": evidence,
               "cities": {c: {"sales": int(r["sales"]), "mean": float(r["mean"]), "median": float(r["median"]),
                              "gap_pct": float(r.gap_pct), "rank": int(r["rank"])} for c, r in q2.iterrows()}},
        "q3": {"cities": {c: {"mean_all": float(r.mean_all), "mean_valid": float(r.mean_valid), "rank_all": int(r.rank_all),
                              "rank_valid": int(r.rank_valid), "change": int(r.change)} for c, r in q3.iterrows()},
               "changed": [c for c, r in q3.iterrows() if r.change != 0]},
    }
    if "--json" in sys.argv:
        print(json.dumps(result, indent=1))
        return

    pd.set_option("display.width", 140)
    print(f"Rows: {len(df):,}; valid-price rows: {len(valid):,}\n")
    print("Q1 median sale price, valid prices only\n", q1, "\nHighest:", q1_top, "\n")
    print("Q2 mean vs median, all rows\n", q2.round(4), "\nLargest gap:", q2_top, json.dumps(evidence, indent=1), "\n")
    print("Q3 rank by mean\n", q3.round(2), "\nCities that change rank:", result["q3"]["changed"])


if __name__ == "__main__":
    main()
