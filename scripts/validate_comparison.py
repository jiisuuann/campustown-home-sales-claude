"""Independent check of the geographic comparison (Round 2B).

For pairs of cities or campus areas, computes the four dashboard KPIs for each side with pandas on
the original CSV. Both sides use the same rules: valid prices (10,000-5,000,000 inclusive) and the
same non-geographic filters, defined in scripts/validate_dashboard_filters.py (reused here, not
copied from js/app.js). Writes JSON with --json for the browser comparison.

Usage:  python3 scripts/validate_comparison.py [--json out.json]
"""
import json
import sys

from validate_dashboard_filters import load, nongeo_mask

CASES = [  # mode, place A, place B, non-geographic filters
    ("city", "Champaign, IL", "Urbana, IL", {}),
    ("city", "Davis, CA", "Pittsboro, NC", {"year": 2025, "beds": 3}),
    ("city", "Ann Arbor, MI", "Madison, WI", {"price": (300_000, 600_000), "basement": "unknown"}),
    ("city", "Savoy, IL", "Newberry, FL", {"beds": 6, "fireplace": "yes"}),          # small / possibly empty side
    ("uni", "University of Florida", "University of Georgia", {}),
    ("uni", "Purdue University", "The University of Iowa", {"area": (1_000, 2_000), "built": (1960, 2000), "garage": "yes"}),
    ("uni", "University of Michigan", "University of Virginia", {"miles": (0.2, 2.0), "year": 2024}),
    ("uni", "University of California, Davis", "The Pennsylvania State University", {"beds": 9}),  # likely empty
]


def kpis(rows):
    area = rows[rows.living_area_sqft > 0]
    ppsf = area.sale_price / area.living_area_sqft
    mi = rows.miles_to_campus.dropna()
    med = lambda s: float(s.median()) if len(s) else None
    return {"n": int(len(rows)), "median_price": med(rows.sale_price), "median_ppsf": med(ppsf), "n_ppsf": int(len(ppsf)),
            "median_miles": med(mi), "n_miles": int(len(mi))}


def main():
    df = load()
    out = []
    for mode, a, b, f in CASES:
        ng = df[nongeo_mask(df, f)]
        col = "city_label" if mode == "city" else "university"
        sides = [dict(name=p, **kpis(ng[ng[col] == p])) for p in (a, b)]
        out.append({"mode": mode, "a": a, "b": b, "filters": f, "sides": sides})
        print(f"{mode}: {a} vs {b} {f}")
        for s in sides:
            print(f"   {s['name']}: n={s['n']:,} median price={s['median_price']} median $/sqft={s['median_ppsf']} (n={s['n_ppsf']}) "
                  f"median miles={s['median_miles']} (n={s['n_miles']})")
    if "--json" in sys.argv:
        path = sys.argv[sys.argv.index("--json") + 1]
        with open(path, "w") as fh:
            json.dump(out, fh)
        print("wrote", path)


if __name__ == "__main__":
    main()
