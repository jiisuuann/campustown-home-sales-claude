# Scripts

Run these from the repository root. None of them edits the five dataset files (`data/college_town_home_sales.*`).

| Script | What it does | Needs |
|---|---|---|
| `build_dashboard_data.py` | Writes `data/dashboard_sales.json`, the column subset of the CSV that the site reads. Rerun it to rebuild that file. | Python standard library |
| `validate_official_q1_q3.py` | Recomputes official Q1–Q3 from the original CSV. | pandas |
| `validate_official_q4_q6.py` | Recomputes official Q4–Q6, including the Q6 ratio-of-sums formula. | pandas |
| `validate_official_q7_q10.py` | Recomputes official Q7–Q10 for a set of input combinations. | pandas |
| `validate_dashboard_filters.py` | Recomputes the Explore KPIs for 29 filter combinations. | pandas |
| `validate_comparison.py` | Recomputes the Compare view for a set of place pairs. | pandas |
| `validate_insights.py` | Recomputes every number in the Insights essays P1 and P2. | pandas |

The validation scripts read `data/college_town_home_sales.csv` directly, with `zipcode`, `county_fips` and `parcel_number` as text. All accept `--json` for machine-readable output. Their results, compared with the values the site computes in the browser, are recorded in `docs/VALIDATION.md`.

GitHub Pages publishes the files as committed, with no build step, so `data/dashboard_sales.json` is committed alongside the script that makes it.
