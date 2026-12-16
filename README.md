# College-Town Home Sales

A static housing analytics site for anyone comparing home prices in U.S. college towns. It is built from the College-town home sales dataset (35,442 sales in 18 cities around 11 universities). Every figure on the site is computed in the visitor's browser from the data. Nothing is typed in by hand.

## Live site

https://jiisuuann.github.io/campustown-home-sales-claude/

## The six views

The site has six views, chosen by the address's `#view`. Wide screens show a sidebar, and phones show a menu drawer. A light and a dark theme are available from the top bar.

| View | What it shows |
|---|---|
| **Overview** (`#overview`) | The landing page: a dotted U.S. map marking the 18 cities, dataset facts, and an index of the official questions Q1–Q10. |
| **Explore** (`#explore`) | One filter panel that drives the map, four KPIs, the city price chart and the price distribution. The address always holds the active filters, so a link restores them. |
| **Compare** (`#compare`) | Two cities or two campus areas side by side: four KPIs each, a paired-bar chart and a table of differences. |
| **Analysis** (`#analysis`) | The official questions Q1–Q10, each with an answer sentence, a chart and a sortable data table. `#q1`–`#q10` open a question directly. |
| **Insights** (`#insights`) | Two short essays, P1 and P2 (see below). |
| **Methods** (`#methods`) | The data rules behind every figure and how the results were checked. |

Older anchors (`#geo`, `#official`, `#notes`) still resolve to the matching view. The exploratory analyses E1–E9 from an earlier round were removed from the final site; their code and history remain in Git.

## Official questions Q1–Q10

Q1–Q6 are fixed answers computed from the full dataset; the Explore filters never change them. Q7–Q10 each have their own inputs and reset button, and changing those never alters Q1–Q6. Every city or campus area is included, no minimum group size is applied, and ties share a rank (competition ranking on unrounded values). A campus area is the dataset's `university` column.

| # | Question | Rows used |
|---|---|---|
| Q1 | Which city has the highest median sale price? | Valid prices |
| Q2 | Which city's mean sale price is furthest above its median? | All rows |
| Q3 | How do city rankings by mean sale price change after price filtering? | All rows vs valid prices |
| Q4 | Which campus area had the largest percentage increase in median sale price from 2024 to 2025? | Valid prices; year from `sale_date` |
| Q5 | Which campus area has the fastest and slowest home-selling pace? | Valid prices with both dates |
| Q6 | Which campus area has the highest and lowest property-tax burden? | Valid prices with a qualifying tax amount |
| Q7 | For a chosen number of bedrooms, which city has the lowest median sale price? | Valid prices |
| Q8 | For a chosen price range, which city has the shortest median days on market? | Valid prices with both dates |
| Q9 | For a chosen city and year, how many sales were recorded in each month? | Every row with a `sale_date`, at any price |
| Q10 | Within a budget and a minimum number of bedrooms, how close to campus are the homes that sold? | Valid prices |

## Insights essays P1–P2

- **P1 — Data quality: "One sale and the meaning of an average."** This essay covers issue 3 in the data description sheet (implausible sale prices). Its example is the $81,510,000 sale in Athens, GA. It compares Athens's mean, median, mean–median gap and rank in three cases: with all sales, without that one sale, and with the valid price range. It includes a before-and-after dumbbell chart and a comparison table, and it explains why the original data files were not edited.
- **P2 — "Working with a coding agent."** This essay compares the project's agent-assisted workflow with pandas or SQL analysis in a notebook. Its example is the Q6 formula error: how it happened, how it was caught, how it was corrected and how the correction was validated. It ends with a preference for a hybrid approach, in which the analyst makes and verifies the analytical decisions and the agent implements them.

Every number in the essays is an empty `<span data-ins="…">` in `index.html`, filled from the data by `fillInsights()` in `js/app.js` when the page loads.

## Data rules

- **Price rule:** valid prices are $10,000 to $5,000,000 inclusive (35,371 of 35,442 sales). Every figure uses them unless it says it uses all rows: Q2, the all-rows side of Q3, Q9 and part of the P1 essay. The 40 sales under $10,000 (down to $0) and the 31 over $5,000,000 (up to $81.5M) are the implausible prices the description sheet flags. They are filtered out during analysis, never deleted.
- **Text columns:** `zipcode`, `county_fips` and `parcel_number` are read as text.
- **Rows are keyed by `listing_id`.** Repeated street addresses are kept as separate sales. `home_type` is not used.
- **Dates:** months and years come from `sale_date` (the closing date). Sales run from 2023-03-27 to 2026-03-25, so 2023 and 2026 are partial years, and the site marks them as such.
- **Days on market** = `contract_date − list_date`, only on rows with both dates. A blank is never treated as 0.
- **Q4:** change = (median 2025 − median 2024) ÷ median 2024 × 100.
- **Q6 (the assignment's formula):** property-tax burden (%) = SUM(`tax_annual_amount`) ÷ SUM(`sale_price`) × 100 per campus area. Both sums cover the same qualifying sales: price $10,000–$5,000,000, tax present, tax > 0 and tax < 10% of the sale price. 34,683 of the 35,371 valid-price sales qualify. The result is a ratio from the recorded data, not a statutory tax rate.
- **Q7–Q10 inputs:**
  - All inputs and thresholds are inclusive, and every tie is reported.
  - **Q7** uses an exact bedroom count. A city with no such sale is shown as "unavailable", never $0.
  - **Q8** intersects the chosen price range with the valid range and says so. If the minimum exceeds the maximum, the page shows "Minimum price must not exceed maximum price." and hides the results; the inputs are kept, never swapped.
  - **Q9** marks months outside the data's coverage as such, not as zero.
  - **Q10** reports the median `miles_to_campus` and the number of qualifying sales, with a 0.5-mile histogram and a local map. Distances are never measured on the map.
- **Living area:** price per sq ft and the living-area filter skip sales with a blank or 0 sq ft living area.
- **Features:** a blank basement or fireplace value is "Unknown" (not reported), never "No".
- **Explore filters:**
  - **Basic filters:** campus area, city and state (kept consistent: a city sets its campus; changing the campus clears a city from another campus), sale year (sales without a `sale_date` only match "Any year"), exact bedroom count, and sale price within the valid range.
  - **Advanced filters (collapsible; a badge counts the hidden active ones):**
    - living area (`living_area_sqft`, log slider, 4–15,658 sq ft);
    - distance to campus (`miles_to_campus` as recorded, 0.2–15.1 mi);
    - year built (`year_built`, whole years 1900–2026);
    - garage, basement and fireplace, each Any / Yes / No / Unknown.
  - **Range semantics:**
    - All ranges are inclusive and combine with AND.
    - A range left at its full extent is off and keeps sales with no value for that field.
    - A narrowed range keeps only sales with a usable value inside it; for living area, 0 is not usable.
    - A reversed, blank or non-integer (year built) range shows a message and pauses the results. The inputs are kept and never swapped.
  - **Feature encodings:**
    - `has_garage` is 1/0 with no blanks, so "Unknown" matches no sales.
    - `has_basement` and `has_fireplace` are 1/0/blank, and blank is "Unknown", never "No".
    - `garage_spaces` is not used. Among valid-price sales, 106 have `has_garage` = 0 but some spaces, 14 have `has_garage` = 1 with 0 spaces, and 2,805 have `has_garage` = 1 with spaces blank.
  - **Unusual values are kept and documented, not removed:**
    - 127 sales with a living area of 0 and 373 with it blank. Both are excluded only when a living-area range is active, and from price per sq ft.
    - 7 positive areas under 400 sq ft (down to 4) and 14 above 10,000 sq ft.
    - 191 homes built in 1900, which may be a placeholder year.
  - **KPIs:**
    - matching sales = count;
    - median sale price;
    - median price per sq ft = median of each matching sale's price ÷ living area, over sales with a living area above 0;
    - median distance = median `miles_to_campus` over matching sales with a distance.

    With no matches, the count reads 0 and the medians read "Unavailable".
- **Shareable links:**
  - The address bar holds every filter that differs from its default, with ranges written as `min..max` (for example `?city=Davis, CA&beds=3&area=1000..3000&garage=yes#compare`). Opening the link restores the same filters, view and results.
  - **Copy link** copies the address. If the clipboard is blocked, the page shows the link in a box to copy by hand.
  - Unrecognised values are ignored and listed on the page, never guessed.
  - A city that conflicts with the campus in the link wins, and the page says so.
- **Comparison:** both sides use identical rules: valid prices plus the Explore filters other than place. A side with no matching sales shows 0 and "Unavailable".
- **Sortable tables:**
  - Every analytical table header is a button that sorts ascending, then descending, and shows its state with `aria-sort`.
  - Numbers sort as numbers, missing values always go last, and months and bands sort in their natural order.
  - Sorting changes only the display order, never a result.
- **Maps:**
  - State and county outlines come from us-atlas 3.0.1 (U.S. Census Bureau cartographic boundary files), stored in `vendor/`.
  - There is no street map, tile service or API key.
  - Campus landmark markers are deferred: the data description names only 8 of the 11 landmarks behind `miles_to_campus` and gives no coordinates, so markers could not be verified.

## Implementation

- **Plain HTML, CSS and JavaScript, with no build step.** The site is `index.html`, `css/styles.css` and `js/app.js`. Charts and maps use D3 7.9.0 and topojson-client 3.1.0, loaded from `vendor/`. Text uses Inter and JetBrains Mono from Google Fonts, with system fonts as a fallback.
- **Data file:** the site reads `data/dashboard_sales.json`, a column subset of the CSV. `scripts/build_dashboard_data.py` (standard library only) makes it: `python3 scripts/build_dashboard_data.py`.
- **Computation:** all statistics are computed in the browser. The page exposes its unrounded results as `window.officialResults`, `window.dashboardResults` and `window.insightsResults`, so they can be compared with independent checks.
- **Visual design:**
  - Monochrome light and dark themes, defined as colour tokens in `css/styles.css`.
  - Data marks keep at least 3:1 contrast and differ by lightness, outline or dash rather than hue.
- **Publishing:** `.github/workflows/pages.yml` publishes the repository's files to GitHub Pages, as they are, each time main is pushed.

## How the numbers are checked

Each pandas script in `scripts/` reads the original `data/college_town_home_sales.csv`, not the site's JSON or JavaScript, and recomputes what the site shows. Browser checks (Playwright, Chromium) compared the page's unrounded results with these scripts. The results, including what was not tested, are recorded in `docs/VALIDATION.md`. The scripts need pandas.

| Script | Checks |
|---|---|
| `scripts/validate_official_q1_q3.py` | Q1–Q3 |
| `scripts/validate_official_q4_q6.py` | Q4–Q6 |
| `scripts/validate_official_q7_q10.py` | Q7–Q10 |
| `scripts/validate_dashboard_filters.py` | Explore filters and KPIs |
| `scripts/validate_comparison.py` | Compare view |
| `scripts/validate_insights.py` | Every number in the P1 and P2 essays |

## Repository contents

| Path | What it is |
|---|---|
| `index.html`, `css/styles.css`, `js/app.js` | The site: six views, Q1–Q10 and the P1–P2 essays |
| `data/dashboard_sales.json` | Column subset of the CSV that the site reads, made by `scripts/build_dashboard_data.py` |
| `data/college_town_home_sales.csv` | The dataset, version 1.0: 35,442 rows (never edited) |
| `data/college_town_home_sales.xlsx`, `.sqlite`, `.duckdb`, `.parquet` | The same data in Excel, SQLite, DuckDB and Parquet formats, with identical values (never edited; the table is `home_sales` in SQLite and DuckDB) |
| `vendor/` | D3 7.9.0, topojson-client 3.1.0 and us-atlas state and county outlines, with licenses |
| `scripts/` | The data-building script and the pandas validation scripts |
| `docs/data_description_sheet.md` | What every column means, and five problems in the data |
| `docs/EXPERIMENT_LOG.md` | Design decisions, issues found while building, their fixes, and what was and wasn't tested |
| `docs/VALIDATION.md` | Independent checks of the site's results: expected, observed, pass/fail |
| `AGENT_LOG.md` | The agent log: key prompts verbatim, what the agent produced, what was checked, and the agent's mistakes |
| `AGENTS.md` | Project instructions for the AI coding agent |
| `.github/workflows/pages.yml` | Publishes the site to GitHub Pages |

## Documentation

- [Data description sheet](docs/data_description_sheet.md)
- [Agent log](AGENT_LOG.md)
- [Experiment log](docs/EXPERIMENT_LOG.md)
- [Validation records](docs/VALIDATION.md)
- [Agent instructions](AGENTS.md)

## Tools we used

- **AI coding agent: Claude Code (Anthropic), using the model Claude Opus 5.5.**
  - It produced the site from Part 2 onward: every commit authored by "Claude" in the history, from 2026-11-12 to the final submission.
  - That work ran in a single Claude Code cloud session on the branch `claude/eager-dirac-vqyqvr` and was merged through pull requests #1–#8 in this repository.
  - Each of those commits carries a `Co-Authored-By: Claude Opus 5.5` line.
  - The first Part 1 chart (commit `05bb08c`, 2026-11-10, merged from a `codex/` branch) was made before this session. That page was later replaced.
- **Libraries:**
  - D3 7.9.0, topojson-client 3.1.0 and us-atlas 3.0.1 (U.S. Census state and county boundaries), loaded from `vendor/`.
  - Inter and JetBrains Mono fonts from Google Fonts.
- **Checking tools:**
  - The Python standard library builds the data file.
  - pandas, SQLite and Playwright (Chromium) were used only to check numbers and screenshots, not by the site.

## Citation

College-town home sales dataset, version 1.0 (2026). University of Illinois-Deloitte Foundation Center for Business Emerging Technologies. Data collected March 2026.
