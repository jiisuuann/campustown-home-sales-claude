# [Your site's title]

## Start here (delete this section before you submit)

This repository is your starting point for the Home Sales case. It already holds the dataset, its description sheet, project instructions for your AI coding agent, and outlines of the README and agent log that the case asks for.

1. **Turn on GitHub Pages.** In this repository, open **Settings**, then **Pages**. Under "Build and deployment," set **Source** to **GitHub Actions**. GitHub may suggest workflows to add. Skip them: this repository already has one, `.github/workflows/pages.yml`.
2. **Publish for the first time.** Open the **Actions** tab, choose **Publish site to GitHub Pages** in the sidebar, click **Run workflow**, then click **Run workflow** again to confirm. If the tab already shows a failed run from when you created the repository, that's expected: Pages wasn't turned on yet. When the new run shows a green check, your site is at `https://jiisuuann.github.io/campustown-home-sales-claude/`. It shows a placeholder page until you replace `index.html`.

    From then on, every push to the main branch publishes the site within a few minutes. If the live site doesn't show a change, open the **Actions** tab. A red X means the publish failed, and the run's log says why.
3. **Open the repository in your AI coding agent.** Its project instructions are in `AGENTS.md`. If your agent reads its instructions from a file with a different name, check its documentation and copy `AGENTS.md` to that name. Add to the instructions as you learn what your agent needs.
4. **Read `docs/data_description_sheet.md`** before you ask the agent for any analysis.
5. **Build in small steps,** as the setup guide describes. Add an entry to `AGENT_LOG.md` each time you work with the agent.
6. **Fill in every section below** before you submit.

| Path | What it is |
|---|---|
| `index.html`, `css/styles.css`, `js/app.js` | The dashboard (Part 2): map, price distribution and questions Q1–Q9 |
| `data/dashboard_sales.json` | Column subset of the CSV that the site reads, made by `scripts/build_dashboard_data.py` |
| `vendor/` | D3 7.9.0, topojson-client 3.1.0 and us-atlas state and county outlines (`us-states-10m.json`, `us-counties-10m.json`), with licenses |
| `docs/EXPERIMENT_LOG.md` | Issues found while building, their fixes, and what was and wasn't tested |
| `docs/VALIDATION.md` | Independent pandas checks of the site's answers: expected, observed, pass/fail |
| `data/college_town_home_sales.csv` | The dataset, version 1.0: 35,442 rows. Your site reads this file. |
| `data/college_town_home_sales.xlsx`, `.sqlite`, `.duckdb`, `.parquet` | The same data in Excel, SQLite, DuckDB and Parquet formats, with identical values |
| `docs/data_description_sheet.md` | What every column means, and five problems in the data |
| `AGENTS.md` | Project instructions for your AI coding agent |
| `AGENT_LOG.md` | Your agent log |
| `scripts/` | Scripts that make smaller data files for the site, and the pandas checks of the official answers (`validate_official_q1_q3.py`, `_q4_q6.py`, `_q7_q10.py`, `validate_dashboard_filters.py`, `validate_comparison.py`, and `validate_insights.py` for the essay figures) |
| `.github/workflows/pages.yml` | Publishes the site to GitHub Pages each time you push to main. It publishes your files as they are. If you switch to a framework that needs a build step, have your agent update it. |

Don't edit any of the five dataset files. Your site needs only the CSV file. The other formats make it easier to check numbers a second way, for example with a pivot table in Excel or a SQL query on the SQLite file. In SQLite and DuckDB, the table is named `home_sales`.

## What this site is for

A housing analytics site for anyone comparing home prices in U.S. college towns. It has six views:

- **Overview:** the landing page, with dataset facts and an index of the official questions.
- **Explore:** the dashboard filters, KPIs, map, city chart and price distribution; the link can be shared.
- **Compare:** two cities or two campus areas side by side.
- **Analysis:** the official questions Q1–Q10.
- **Insights:** two short essays. Essay 1 (data quality) shows how the $81,510,000 Athens sale changes the city's mean, median, mean–median gap and rank, with all sales, without that sale and with the valid price range, using a before-and-after dumbbell chart and a comparison table. Essay 2 compares this agent-assisted workflow with notebook analysis, using the Q6 formula error and its correction as the example.
- **Methods:** the rules behind every figure and how the results were checked.

## Live site

https://jiisuuann.github.io/campustown-home-sales-claude/

## Data notes

- **Price rule:** valid prices are $10,000 to $5,000,000 inclusive (35,371 of 35,442 sales). Every figure uses them unless it says it uses all rows (official Q2 and the all-rows side of Q3). The 40 sales under $10,000 (down to $0) and 31 over $5,000,000 (up to $81.5M) are the implausible prices the description sheet flags.
- **Living area:** price per sq ft and the living-area filters skip sales with a blank or 0 sq ft living area.
- **Dates:** months and years come from `sale_date` (closing date). Sales run from 2023-03-27 to 2026-03-25, so 2023 and 2026 are partial years and are marked as such.
- **Features:** a blank basement or fireplace value is "not reported" (Unknown), never "No".
- **Official Q1–Q3:** always computed from the full dataset, never filtered by the map or the dashboard filters; every city is included, no minimum group size is applied, and ties share a rank (competition ranking on unrounded values). Validation results are in `docs/VALIDATION.md` (rerun with `python3 scripts/validate_official_q1_q3.py`, which needs pandas).
- **Official Q4–Q6 (by campus area = `university`):** same fixed, unfiltered pattern. Q4: median valid-price sale in 2024 vs 2025 (year from `sale_date`), change = (2025 − 2024) ÷ 2024 × 100. Q5: days on market = `contract_date − list_date` on valid-price sales with both dates (missing dates excluded, never 0). Q6 (official formula): property-tax burden (%) = SUM(`tax_annual_amount`) ÷ SUM(`sale_price`) × 100 per campus area, with both sums over the same qualifying sales: price $10,000–$5,000,000, tax not missing, tax > 0 and tax < 10% of the sale price (34,683 of 35,371 valid-price sales qualify). It is a ratio from the recorded data, not a statutory tax rate. Check with `python3 scripts/validate_official_q4_q6.py`.
- **Official interactive Q7–Q10:** each question has its own inputs and reset; changing them never alters Q1–Q6. Inputs and thresholds are inclusive, there is no minimum sample size, and every tie is reported. Q7: median valid-price sale by city for homes with **exactly** N bedrooms (any bed count in the data, 1–16, 30, 31 or 34); a city with no such sale is shown as "unavailable", never $0. Q8: median days on market by city for valid-price sales inside the chosen price range that have both dates; amounts outside $10,000–$5,000,000 are intersected with that range and the page says so; if the minimum exceeds the maximum the page shows "Minimum price must not exceed maximum price." and hides the results until the range is fixed (inputs are kept, never swapped). Q9: sales per month for a city and year from every row with a `sale_date`, **at any price**; months outside the data's coverage are marked as such, not as zero. Q10: for a campus area, valid-price sales with price ≤ budget and beds ≥ N; reports the median `miles_to_campus` (missing distances would be left out of the median but kept in the count) and the number of qualifying sales, with a 0.5-mile histogram and a local map. Check with `python3 scripts/validate_official_q7_q10.py`.
- **Q10 local map:** state and county outlines from us-atlas 3.0.1 (U.S. Census Bureau cartographic boundary files, ISC licence), stored in `vendor/`; the county file loads only when the map nears the screen. No street map, tile service or API key. Campus landmark markers are deferred: the data description names only 8 of the 11 landmarks behind `miles_to_campus` and gives no coordinates, so markers could not be verified against the points the distances use. Distances are never measured on the map.
- **Dashboard filters (Round 2A):** one filter panel in the Explore view drives the main map, the four selection KPIs, the city price chart and the price distribution. It never changes Q1–Q10.
  - **Basic filters:** campus area, city and state (kept consistent: a city sets its campus; changing the campus clears a city from another campus), sale year (sales without a `sale_date` only match "Any year"), exact bedroom count (every count in the data), and sale price within the valid $10,000–$5,000,000 range.
  - **Advanced filters (collapsible; a badge counts hidden active filters):**
    - living area (`living_area_sqft`, log slider, 4–15,658 sq ft);
    - distance to campus (`miles_to_campus` as recorded, 0.2–15.1 mi);
    - year built (`year_built`, whole years 1900–2026);
    - garage, basement and fireplace, each Any / Yes / No / Unknown.
  - **Range semantics:** all ranges are inclusive and combine with AND. A range left at its full extent is off and keeps sales with no value for that field. A narrowed range keeps only sales with a usable value inside it; for living area, 0 is not usable. A reversed, blank or non-integer (year built) range shows a message and pauses the results; your inputs are kept and never swapped.
  - **Feature encodings:** `has_garage` is 1/0 with no blanks, so "Unknown" matches no sales. `has_basement` and `has_fireplace` are 1/0/blank, and blank is "Unknown", never "No". `garage_spaces` is not used; 106 valid-price sales have `has_garage` = 0 but some spaces, 14 have `has_garage` = 1 with 0 spaces, and 2,805 have `has_garage` = 1 with spaces blank.
  - **Unusual values are kept and documented, not removed:** 127 sales with living area 0 and 373 blank (both excluded only when a living-area range is active, and from price per sq ft); 7 positive areas under 400 sq ft (down to 4); 14 above 10,000 sq ft; and 191 homes built in 1900, which may be a placeholder year.
  - **KPIs:**
    - matching sales = count;
    - median sale price;
    - median price per sq ft = median of each matching sale's price ÷ living area, over sales with living area above 0;
    - median distance = median `miles_to_campus` over matching sales with a distance.

    With no matches, the count reads 0 and the medians read "Unavailable".
  - **Check:** `python3 scripts/validate_dashboard_filters.py`.
- **Shareable links (Round 2B):** the address bar always holds the dashboard filters that differ from the defaults. That includes the advanced filters, for example `?city=Davis, CA&beds=3&area=1000..3000&garage=yes`, with ranges written as `min..max`. Opening the link restores the same filters, selection and results. **Copy link** copies it, and if the clipboard is blocked the page shows the link in a box to copy by hand. Unrecognised values (an unknown city, a bed count not in the data, a malformed range, a feature value other than any/yes/no/unknown) are ignored and listed on the page, never guessed. A city that conflicts with the campus in the link wins, and the page says so. A reversed range is restored as typed and pauses the results, as on the page. The page's `#anchor` is kept.
- **Geographic comparison (Round 2B):** two cities or two campus areas side by side, each with the four dashboard KPIs, a paired-bar chart (one scale per KPI) and a table with B − A differences. Both sides use identical rules: valid prices plus the dashboard's non-geographic filters. The campus/city selection is not used, and Q1–Q10 are never affected. A side with no matching sales shows 0 and "Unavailable". Check with `python3 scripts/validate_comparison.py`.
- **Sortable tables (Round 2B):** every analytical table header is a button that sorts ascending, then descending, and shows its state with `aria-sort` and ▲/▼.
  - Numbers sort as numbers (including $, %, − and "mi" values).
  - Missing values ("—", "–", "unavailable", "no result") always go last.
  - Months, periods, bands and eras sort in their natural order.
  - Total and "All cities" rows stay at the bottom.
  - The sort is kept when a table redraws. Sorting only changes the display order, never a result.
- **Visual design (design rounds 2 and 3):** monochrome light and dark themes; data marks keep at least 3:1 contrast and differ by lightness, outline or dash rather than colour. Text uses Inter and JetBrains Mono from Google Fonts, with system fonts as a fallback. The landing page's dotted map is drawn from the us-atlas state outlines (contiguous U.S., Albers equal-area) and each city's median sale coordinates.
- **Insights essays:** the text is in `index.html` (`#essay-1`, `#essay-2`). Every number in it is an empty `<span data-ins="…">` that `fillInsights()` in `js/app.js` fills from the data when the page loads, so no figure is typed by hand. The browser exposes the unrounded values as `window.insightsResults`; check them with `python3 scripts/validate_insights.py`.
- **Site structure (design round 1):** six views (Overview, Explore, Compare, Analysis, Insights, Methods) chosen by the address's `#view`, with a sidebar on wide screens and a menu drawer on phones. `#q1`–`#q10` open Analysis at that question, and older anchors (`#geo`, `#official`, `#notes`) still work. Filters stay in the query string, so a shared link restores both the filters and the view. Data tables are collapsible; each summary shows its row count. The exploratory analyses E1–E9 from Part 2 were removed from the final site; their code and history remain in Git.
- **Days on market** = `contract_date − list_date`, only on rows with both dates; a blank is never treated as 0.
- `home_type` is not used. Repeated street addresses are kept (rows are keyed by `listing_id`).
- **Rebuilding the data file:** `python3 scripts/build_dashboard_data.py` (standard library only) rewrites `data/dashboard_sales.json` from the CSV.

## Tools we used

Claude Code (AI coding agent). D3 7.9.0, topojson-client 3.1.0 and us-atlas 3.0.1 (U.S. Census state and county boundaries), loaded from `vendor/`. Python standard library for the data script; pandas and Playwright were used only to check numbers and screenshots, not by the site.

## Citation

College-town home sales dataset, version 1.0 (2026). University of Illinois-Deloitte Foundation Center for Business Emerging Technologies. Data collected March 2026.

## Who did what

_For teams: replace this line with each member's name and what they did. If you worked alone, delete this section._
