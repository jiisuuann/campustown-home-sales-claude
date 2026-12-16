# Experiment log

Issues found while building the site, and how they were corrected. Newest at the bottom.

## 2026-11-12: Part 2 dashboard

### Issues and corrections

| # | Issue | How it was found | Correction |
|---|---|---|---|
| 1 | Zooming the map to one town (scale ~260–600×) showed a blank or half-drawn map: markers and sale dots were missing. | Screenshot of the map after choosing Champaign, IL in the one Playwright check. | Chromium does not reliably draw an SVG group with such a large `transform`. The map now re-projects every coordinate on each zoom step and clips state outlines to the view (`d3.geoClipRectangle`), so no huge transform is used. |
| 2 | Sale dots for a selection included the implausible prices, so the map legend started at $7.5K, below the site's price rule. | Map legend in the same screenshot. | Dots now use only sales that pass the price rule, like every other figure. |
| 3 | The theme button's "◐" character rendered as a different glyph in the test browser's font. | Screenshot. | Replaced with a small inline SVG icon. |
| 4 | Part 1's $1,000 floor kept 36 sales priced $1,000–$9,999 and 31 over $5,000,000 (up to $81.5M), which would distort Q6's mean. | Data description sheet, problem 3. | Site-wide rule: $10,000 ≤ price ≤ $5,000,000. 71 sales are excluded (40 low, 31 high); the counts are computed and shown on the page. |
| 5 | The CDN (cdn.jsdelivr.net) was not reachable from the build environment, and a CDN outage would also break the live site. | `curl` returned 403. | D3, topojson-client and the state outlines are committed in `vendor/` with their licenses. |

### Numbers cross-checked against pandas (CSV, same rule)

| On the page | pandas |
|---|---|
| 35,371 sales used; median $410,000; mean $500,972 | 35,371; 410,000; 500,972 |
| Q1 ($0–$400,000): Gainesville 3,491 of 5,467 | 3,491 of 5,467 |
| Q3 (3 beds, ≥10 sales): Champaign $215,000, next Urbana $225,000 | 215,000; 225,000 |
| Q4 (≥1,500 sq ft): Davis $477/sq ft | 476.58 |
| Q7 (garage, all cities): +$75,500 | 75,500 |
| Q9 (Gainesville, 2025): June, 222 sales | June 222, May 211 |

### Tested

- One Playwright run (Chromium) at 1360×900 and 390×844: the page loads with no console errors; all ten answer lines render; choosing a city in the menu sets the university menu, highlights the state, zooms and draws 2,285 sale dots; the theme toggle switches to dark; no horizontal page scroll at phone width.
- The numbers in the table above.

### Not tested

- Safari, Firefox and real touch devices (pinch and drag on the map).
- Screen-reader output, and keyboard use of the map markers (they are focusable buttons but were not tried with a keyboard).
- Filter combinations other than the defaults, and tablet widths between 600 and 1,024 px.
- The live GitHub Pages deployment (not merged yet).

## 2026-12-15: Final assignment Round 1A — official Q1–Q3

### Issues and corrections

| # | Issue | How it was found | Correction |
|---|---|---|---|
| 1 | The first Q3 explanation sentence named "Athens, GA" in the code, with a pattern match to hide it if Athens did not fall. That was a hard-coded answer, not one computed from the data. | Code review before the browser check. | Replaced with text built from the data: the city that falls furthest, how many of its sales the price rule removes, its largest removed sale and both means. |
| 2 | The Q2 table (6 columns) cut off the Gap column at 1,360 px, and all three official tables overflowed at 1,024 px. | Screenshot, then a check that each table's scroll width fits its box. | Tighter cell padding for official tables. The chart and table stack in one column at 1,180 px and below. All three tables then fit at 1,360 and 1,024 px. |
| 3 | The November questions were labelled Q1–Q9, which would duplicate the official Q1–Q3 labels and page anchors. | Requirement. | Relabelled E1–E9 (headings, navigation, element IDs, code names) without changing their logic. Their 10-sale minimum is now stated as applying to E1–E9 only. |
| 4 | The first run of the validation script failed: `r.median` on a pandas row is the `median` method, not the column. | Script error on first run. | Used `r["median"]` and `r["sales"]`. |

### Checks

- `data/dashboard_sales.json` regenerated: 35,442 rows and 35,442 unique `listing_id`s. Blank `list_date` (6,180) and `contract_date` (6,528) match the data sheet's totals (5,195 + 857 + 122 + 6; 6,325 + 147 + 50 + 6).
- Q1–Q3: all 234 values the page computes match the pandas script (details in `docs/VALIDATION.md`).

### Tested (one Playwright run, Chromium)

- Official answers are identical before and after changing the map city (Athens, GA), the E1 budget and the E6 city.
- E1–E9 still render. With default filters, E2–E5 and E7–E9 give the same answers as in November.
- Map zoom and sale dots, dark theme, no duplicate element IDs, no console errors, no horizontal page scroll at 390 px. The official tables fit at 1,360 and 1,024 px.

### Not tested

- Safari, Firefox, touch devices and screen readers.
- Keyboard navigation of the new charts (tooltips are mouse-only; every value is also in the tables).
- The live GitHub Pages site (not merged yet).

## 2026-12-15: Final assignment Round 1B — official Q4–Q6

### Calculation rules used

- **Campus area** = `university` (11 areas). **Valid price** = $10,000–$5,000,000 inclusive, applied to all of Q4–Q6.
- **Q4:** year from `sale_date`; median per area for 2024 and 2025; change = (2025 − 2024) ÷ 2024 × 100 on unrounded medians. An area missing a year is shown as "no result" (none is).
- **Q5:** days on market = `contract_date − list_date` (whole days), only on rows with both dates; missing dates are excluded, never 0. Quartiles use linear interpolation; whiskers are 1.5 × IQR.
- **Q6 (superseded — wrong formula, corrected in the next entry):** burden = median of `tax_annual_amount ÷ sale_price × 100` per area, on rows with a recorded tax amount; blanks are excluded and counted, never 0.

### Issues and corrections

| # | Issue | How it was found | Correction |
|---|---|---|---|
| 1 | The Q4 bar for the largest increase used the shared orange highlight, which is also the colour for "decline". | Screenshot. | The largest increase is now dark blue (`--accent-ink`), with a legend entry. |
| 2 | The Q4–Q6 tables (long university names, up to 9 columns) overflowed at 1,360 px in the two-column card layout. | Table-fit check returned false for all three. | These three cards stack the chart above a full-width table (fit check then true at 1,360 px), and the 11-row tables show without an inner scroll. |
| 3 | The first Q6 answer said "the median sale's annual property tax is X% of its sale price", which misdescribes a median of ratios. | Reading the rendered answer. | Reworded to "the median ratio of annual property tax to sale price is X%". |
| 4 | Two figures were typed into notes: the data's date range (Q4) and "$1,000,000,000" (Q6). | Self-review against the AGENTS.md rule "compute every number from the data". | Both notes are now built from the data at run time. |
| 5 | The days-on-market distribution has a long tail (up to 661 days on valid-price rows), which would squash the boxes. | Data exploration. | The axis stops at 115% of the longest whisker, rounded up to a tick (220 days); the note gives the number of outliers beyond it and the table lists each area's maximum. |
| 6 | The Q5 note first said the axis stopped at 200 days and that 606 outliers were beyond it, but d3's `.nice()` had extended the axis to 220. The note and the drawn axis disagreed. | Dark-theme screenshot of Q5. | The limit is now rounded once and used for both the axis and the count. Note: 220 days, 461 outliers beyond, which matches pandas (461 valid-price sales with days on market > 220). |

### Tested (one Playwright run, Chromium, re-run once after the fixes)

- Q4–Q6: all 209 values match pandas. Q1–Q3 regression: 234 of 234.
- All six official answers are identical after changing the map campus area (Georgia), the E1 budget and the E5 city.
- No duplicate element IDs, no console errors, no horizontal page scroll at 390 px. Q4–Q6 tables fit at 1,360 px. Dark theme screenshot of Q5 checked (it exposed issue 6).
- E1–E9 all render, and their default answers are identical to the November values.

### Not tested

- Safari, Firefox, touch devices and screen readers. Keyboard access to chart tooltips (all values are also in the tables).
- Tablet widths other than those above, and E1–E9 filter combinations other than the defaults.
- The live GitHub Pages site (not merged yet).

## 2026-12-15: Round 1B correction — Q6 used the wrong formula

### What was wrong

The Round 1B Q6 calculated each campus area's **median of per-sale ratios**, `median(tax_annual_amount ÷ sale_price) × 100`, on valid-price sales with any recorded tax amount. The official assignment instructions require a **ratio of sums** with specific exclusion rules:

`Property tax burden (%) = SUM(tax_annual_amount) / SUM(sale_price) × 100`, both sums over the same qualifying transactions: `10000 <= sale_price <= 5000000`, tax not missing, tax > 0, and tax < 0.10 × sale_price.

### How it was found

The user reviewed PR #3 against the official assignment instructions, not against the website's own documentation, and saw that the formula differed. The agent had chosen the median-of-ratios metric itself, because the round's prompt asked for "a burden metric" without giving a formula. It had not checked the official assignment text. The pandas check was written from the same chosen rule, so the website and the check agreed (PASS) while both were wrong. **Lesson:** a validation script only confirms the specification it was written from. Official formulas must come from the assignment, and a "PASS" between two implementations by the same author doesn't establish that the formula is right.

### Correction

| Part | Change |
|---|---|
| `js/app.js` | Q6 sums tax and price over the qualifying sales (valid price, tax present, tax > 0, tax < 10% of price) and divides. Each area also records qualifying count, totals and the three exclusion counts. Answer, lollipop chart, tooltips, table (qualifying sales, total annual tax, total sale price, burden, excluded) and note rewritten. |
| `index.html` | Q6 subtitle and chart title state the official formula and rules. |
| `scripts/validate_official_q4_q6.py` | Q6 rewritten from the assignment text. It also asserts that qualifying + excluded = each area's valid-price sales. |
| Second check | SQL on `data/college_town_home_sales.sqlite` (read-only), independent of pandas and the website. It matched pandas for all 11 areas. |
| Docs | `docs/VALIDATION.md` keeps the old Q6 table, marked SUPERSEDED, and adds a correction section. README data notes updated. |

### Effect on the answer

| | Before (median of ratios) | After (official ratio of sums) |
|---|---|---|
| Highest | Illinois 1.980% | Illinois 1.930% |
| Lowest | Purdue 0.592% | Purdue 0.630% |
| Sales used | 34,781 | 34,683 (590 missing, 11 with $0 tax and 87 with tax ≥ 10% of price excluded) |

The highest and lowest areas are unchanged, but every burden value and the middle of the ranking changed. For example, Michigan moved from 3rd to 2nd and Iowa from 2nd to 4th.

### Tested (Playwright, Chromium)

- Q6: all values (qualifying count, total tax, total price, burden, three exclusion counts, rank for 11 areas) match pandas. Q4–Q5 values unchanged and still matching. Q1–Q3 regression 234 of 234.
- All six official answers unchanged after changing the map and exploratory filters. No console errors, no duplicate IDs, tables fit at 1,360 px, no horizontal scroll at 390 px. Q6 screenshot checked.

### Not tested

- Same gaps as Round 1B: Safari, Firefox, touch devices, screen readers and the live site.

## 2026-12-15: Final assignment Round 1C — official interactive Q7–Q10

**Goal.** Add the four official interactive questions after Q6. Each has its own inputs and reset. Q1–Q6 and E1–E9 must not change.

### What was built

| Part | Choice and reason |
|---|---|
| Q7 exact bedrooms | Four floor-plan icon buttons (1–4) in a keyboard radio group, synced with a select listing every bed count in the data (1–16, 30, 31, 34), with no "4+" grouping. Horizontal bars sorted lowest first; tied lowest cities in the accent colour; a table of all 18 cities, where a city without sales reads "unavailable", not $0. |
| Q8 price range | A logarithmic dual-handle slider ($10K–$5M) plus exact number inputs. The inputs are the source of truth and are never snapped. Amounts outside the valid range are intersected with it, and the page explains this. Per the user's decision, a reversed range is **not** swapped: the page shows "Minimum price must not exceed maximum price.", pauses the results with no stale values, and recovers by itself. Box plots by city reuse the Q5 drawing code (Tukey 1.5 × IQR whiskers), with the axis limit and the count of hidden outliers stated. |
| Q9 monthly volume | City and year selects. Counts every row with a sale date, at any price. A zero-based line chart with a point for every month; busiest month(s) larger and darker. Months outside the data's coverage are shaded and labelled "Outside data coverage" so they don't read as zero sales; partial first and last months are hollow points. |
| Q10 budget / beds / campus | Campus select, log budget slider plus an exact input, and "N+" floor-plan icons (dashed outline) plus a select. KPIs for median distance, qualifying count and distance-valid count. A 0.5-mile histogram with fixed bins per campus area, a median line, and a bin table whose total equals the distance-valid count. A local Mercator map auto-fits the qualifying sales, with a fit button and a scale bar. Background: state outlines plus county outlines (lazy-loaded `vendor/us-counties-10m.json`, us-atlas 3.0.1, Census data). No tiles, keys or campus markers (user decision); an empty `CAMPUS_LANDMARKS` hook is left for verified coordinates later. |

### Issues found while building

- **Phone layout:** the first phone screenshot showed the four Q10 bedroom icons wrapping into a 2 × 2 block. They now share one full-width row below 600 px.
- **Map:** in the Illinois default view no county lines appear, because all qualifying sales sit inside Champaign County. This is correct, not a bug; Chapel Hill (several counties) was used to confirm the outlines draw.
- **Map fitting:** fitting to the qualifying sales would zoom without limit for a single sale, so the fitted box is at least about 0.03° wide.

### Tested

- **pandas vs website:** 1,820 values and checks across 11 bed counts, 8 price ranges, 7 city/year pairs and 9 campus/budget/bed settings, with 0 mismatches. Details are in `docs/VALIDATION.md`.
- **Behaviour checks:**
  - Q8 reversed range, blank inputs, out-of-scope inputs and empty results.
  - Q10 empty and blank-budget states.
  - The map updates when inputs change, and the county outlines load.
  - Floor-plan clicks and arrow keys.
  - Independent resets.
- **Regression:**
  - Q1–Q6 unchanged after all interactions and still equal to pandas.
  - E1–E9 render.
  - No duplicate IDs and no console errors.
  - Dark theme screenshots.
  - No horizontal page scroll at 390 px.

### Not tested

- Safari, Firefox, real touch devices, screen readers, and the live site (it updates only after the PR is merged).

## 2026-12-15: Final assignment Round 2A — dashboard filters, KPIs and map

**Goal.** One common filter state drives the main map, the four KPIs, the city price chart and the price histogram, while Q1–Q10 and E1–E9 stay independent.

### What was built

| Part | Choice and reason |
|---|---|
| State | A single `FILTERS` object holds campus, city, year, beds, price, living area, distance, year built and the three features. The map code's `sel` is the same object, not a copy. `filtersToObject()` and `filtersFromObject()` are ready for Round 2B's URL sharing, but no URL code was added. |
| Geography | Campus and city menus moved into the panel (same IDs). A city always sets its campus; changing the campus clears a city from another campus. Map markers and city bars call the same `setSelection()`. The camera moves only for geographic changes, and it fits all valid sales of the area, not just the filtered ones, so property filters never re-zoom. |
| Basic filters | Campus, city, sale year (Any or 2023–2026), exact bedrooms (Any or every count in the data), and price (log dual slider with exact inputs, reused from Q8). |
| Advanced filters | A `<details>` panel with living area (log), distance (linear, 0.1 mi steps) and year built (linear, whole years), each with two handles and exact inputs, plus segmented Any / Yes / No / Unknown buttons for garage, basement and fireplace. Collapsing it keeps the filters applied; a badge shows how many are active. |
| Missing values | A range at its full extent is off and keeps rows with no value. A narrowed range needs a usable value, and living area must be above 0. Blank feature values are Unknown, never No. |
| KPIs | Matching sales; median sale price; median of per-sale price ÷ living area (area above 0); median `miles_to_campus`. Each shows how many sales it uses. With no matches, the count reads 0 and the medians read "Unavailable". |
| Map | Town markers are sized by matching sales; towns with none show as hollow dashed markers whose tooltip says so. A selected area shows one dot per matching sale. The status line states the count or "no matching sales". |
| City chart | Per the user's clarification, it covers all 18 cities with the non-geographic filters and only highlights the selection. A scope line says why it differs from the KPIs, and a note lists cities with no matching sales. |
| Data | No rebuild: `dashboard_sales.json` already keeps blanks as null and 0 as 0. The source files are untouched. |

### Source facts recorded (valid-price rows)

- `has_garage`: 1 = 25,435, 0 = 9,936, no blanks. It conflicts with `garage_spaces` in some rows: 106 have `has_garage` = 0 but spaces > 0, 14 have `has_garage` = 1 with 0 spaces, and 2,805 have `has_garage` = 1 with spaces blank. The filter uses `has_garage` as documented.
- `has_basement`: 15,269 / 5,923 / 14,179 blank. `has_fireplace`: 17,631 / 7,762 / 9,978 blank.
- `living_area_sqft`: 373 blank and 127 zero. Positive values run 4–15,658, with 7 under 400 and 14 above 10,000; all are kept.
- `miles_to_campus` runs 0.2–15.1 with no blanks. `year_built` runs 1900–2026 with 1 blank and 191 homes at 1900 (possibly a placeholder; kept and documented).

### Issues found and fixed

- A blank range input crashed the active-filter summary, which tried to format the blank. It now skips invalid ranges.
- Two of my own browser-check expectations were wrong (a whitespace-stripped label match, and a slider-position threshold). I corrected the checks, not the page.

### Tested

- 1,211 values and checks, with 0 failures: 29 filter combinations compared with pandas, the interaction checks, and the regression checks (see `docs/VALIDATION.md`).

### Not tested / known limitations

- Safari, Firefox, touch dragging, screen readers, and the live site.
- When a campus or city is selected, the zoomed map fills the state in the selection colour behind the dots, which is the existing look. Contrast with the lightest price dots could be improved in a design round.
- URL sharing is deferred to Round 2B.

## 2026-12-15: Pending items for the design-improvement rounds

Recorded after Round 2A was approved and merged (PR #5, merge commit `735abce`). These are deferred, not fixed.

| # | Item | Where | Detail | Raised |
|---|---|---|---|---|
| 1 | Map contrast when zoomed in | Main geographic map (`#map`), light and dark themes | When a campus or city is selected, the selected state fills the zoomed view in the selection colour (`--state-sel`). The lightest price-ramp sale dots then have low contrast against it, so the cheapest sales are hard to see. Possible fixes: a neutral or much lighter fill at high zoom, a thin outline on the sale dots, or a price ramp checked for contrast against the fill in both themes. | Round 2A review |
| 2 | Campus landmark markers | Q10 local map (`CAMPUS_LANDMARKS` hook in `js/app.js`) | Deferred since Round 1C: add markers only with researched, verified coordinates, never placeholders. | Round 1C approval |

## 2026-12-15: Round 2B — URL sharing, geographic comparison and sortable tables (F5–F7)

| Area | Decision |
|---|---|
| URL format | Readable parameters: `campus`, `city`, `year`, `beds`, `price`/`area`/`miles`/`built` as `lo..hi`, and `garage`/`basement`/`fireplace` as `yes`/`no`/`unknown`. Only non-default values are written, so the default page has a clean URL. The URL is updated with `history.replaceState`, which adds no history entries, and the section hash is kept. |
| Invalid links | Bad values (an unknown campus, `year=abc`, a malformed range and so on) are ignored, the valid ones are applied, and a note lists what was ignored. A city from a different campus wins over the campus, with a note. A reversed range is restored as typed, so the visitor sees the same validation message as in the panel. |
| Copy link | Uses the clipboard API. If that is blocked, a read-only box shows the URL to copy by hand. A live region announces the result. |
| Comparison | A new Compare section with Cities or Campus areas, Place A and Place B, Swap and Reset. Both sides use the same rules and the dashboard's non-geographic filters (`DASH.ngRows`); the panel's campus/city selection is deliberately not used. The defaults are the two places with the most valid-price sales. It shows the same four KPI cards per side (A in blue, B in orange), a paired bar chart with each KPI on its own scale, and a table of A, B and B − A. |
| Sorting | Every analytical table built with `table()` has header buttons that switch between ascending and descending, with ▲/▼/↕ indicators and `aria-sort`. Numbers are parsed from the displayed text ($, %, commas, minus signs). Ordered labels (months, bins, bands) sort by a hidden key, not alphabetically. Missing values ("—", "Unavailable", "no result") always sort last. Total rows stay pinned at the bottom. The chosen sort survives redraws. |

### Issues found and fixed

- On a 390 px phone the comparison chart clipped the "Median miles to campus" label. Below 480 px wide, the labels now sit above the bars.
- Label columns such as months and price bands would have sorted alphabetically. They now carry a sort key in their real order.
- My first browser check contained a check that could never fail, and a mislabelled keyboard check. I removed the first and relabelled the second; the real check that official results don't change remains.

### Tested

- See `docs/VALIDATION.md` (Round 2B): 357 new checks plus the 1C (1,820) and 2A (1,211) regressions, all with 0 failures.

### Not tested / known limitations

- Safari, Firefox, touch devices and screen readers.
- The pending design items above (map contrast when zoomed, campus landmark markers) are still open and were not changed in this round.

## 2026-12-16: Design round 1 (4A) — information architecture

Goal: turn the long single page into a housing analytics application with six views, sidebar navigation and easy access to Q1–Q10. No calculation was changed.

| Area | Decision |
|---|---|
| Views | Overview (landing), Explore, Compare, Analysis, Insights, Methods. One view is visible at a time, chosen by the address hash (`#explore` and so on). The browser's back and forward buttons move between views. |
| Q1–Q10 | Analysis holds Q1–Q10 unchanged and in order, grouped as Price (Q1–Q3), Market (Q4–Q6) and Interactive (Q7–Q10). They are reachable from a sticky sub-navigation, the sidebar's Q1–Q10 grid, the Overview's numbered question index and direct links (`#q7`). |
| Old links | `#geo` and `#distribution` open Explore, `#official` and `#questions` open Analysis, and `#notes` opens Methods. `#e1`–`#e9` open Analysis. An unknown hash opens Overview. |
| Shared links | Filters stay in the query string and the view in the hash, so `?city=Davis, CA&beds=3#compare` restores both. The URL code is unchanged; it already kept the hash. |
| E1–E9 | Removed from the page (HTML, rendering code and the E-only chart helpers `pairBar`, `vBar` and `lineChart`). They remain in Git history (for example commit `735abce`). Their rule (fade groups under 10 sales) applied only to them, so no official figure changes. |
| KPI placement | Explore: filters first, then a full-width row of the four selection KPIs with the selection name, then the map and city chart side by side, then the price distribution. Overview: four dataset KPIs, all computed in the browser. |
| Tables | Every analytical table sits in a collapsible "Data table" panel whose summary shows the live row count. Tables start collapsed, except the four-row comparison table. Each card now stacks its answer, chart and table in one column. |
| Rendering | Charts measure their container, so a view's charts are redrawn when it is shown and on resize. Hidden views are not redrawn. |
| Phone and tablet | Below 960 px the sidebar becomes a drawer opened by a menu button: `aria-expanded` is set, Escape and the backdrop close it, and following a link closes it. |
| Insights | Two essay placeholders, `#essay-1` and `#essay-2`, ready for the essays the user will supply. No essay text was written. |

### Issues found and fixed

- The Copy-link fallback box showed even when hidden, because `.fp-copy-fallback { display: flex }` overrode the `hidden` attribute (a Round 2B bug, only visible once the layout changed). A global `[hidden] { display: none !important }` fixes it.
- Jumping to `#q7` from another view scrolled smoothly across the whole page and landed too low. It now jumps instantly when the view changes and stops just below the sticky bars.

### Checks

- The earlier browser checks (Q1–Q3, Q4–Q6, Q7–Q10, dashboard and Round 2B) were run with a test-only preload that shows every view and opens every table, so they can reach controls exactly as before. Their only failures were the old "E1–E9 render" checks, which were replaced with "E1–E9 are absent".
- A new navigation check (`check4.js`, no preload) covers the views, the sidebar, breadcrumbs, Q links, old links, collapsible tables, restoring a shared link with its view, the phone drawer and horizontal scroll at 390 px. 47 checks, 0 failures.

## 2026-12-16: Design round 2 (4B) — visual identity

Goal: follow the two reference images (a monochrome analytics dashboard and a minimal editorial landing page) without losing any data distinction. No calculation was changed.

| Area | Decision |
|---|---|
| Palette | Monochrome role tokens for light and dark. **Ink** marks answers, highlights and selections. **Series 1** (dark grey) is place A, the median, "moved up" and the Q9 line. **Series 2 / base bars** (mid grey) are place B, the mean, "moved down" and unhighlighted bars. In light mode on white, ink is 18.9:1, series 1 11.2:1 and series 2 3.4:1, and series 1 vs series 2 is 3.3:1. In dark mode on #171716 they are 16.3:1, 11.8:1 and 3.9:1, with 3.05:1 between the series. |
| Data distinctions without hue | Third categories use outlines or dashes. Q4 declines are outlined bars. The Explore histogram's "above the limit" bar is dashed and outlined. The Q5 slowest box is dashed. Q3 "moved down" slopes are dashed. The Q2 mean is a hollow dot. Q9 months are hollow (partial months dashed) and the busiest month is solid. Legends draw outline and dashed swatches to match. |
| Typography | Inter for text, and JetBrains Mono for kickers, KPI labels and values, table headers, axis labels and question numbers. Both load from Google Fonts with system fallbacks, so the site still renders offline. |
| Surfaces | White cards on a warm-grey page, 1 px borders, 12 px radius and a near-invisible shadow (none in dark mode). The coloured top rules on panels and question cards were removed. KPI cards follow the reference: a mono uppercase label, a mono value and a footer band. Segmented controls are pills, and slider tracks are 2 px ink lines. |
| Landing page | An editorial hero. A centred two-tone headline (grey first line, ink second) and a dark pill call to action sit above a dotted map. The map's grid of 3,363 dots covers the contiguous U.S. in an Albers equal-area projection; a dot is kept only where its grid point falls on land in the us-atlas outlines (tested on an off-screen canvas). Solid dots are the 18 cities, placed at the median coordinates of their sales, with area proportional to valid-price sales. They are focusable, with tooltips. A bottom row gives facts on the left, a line of text in the middle and a "[ Start exploring → ]" link on the right. All figures are computed in the browser. |
| Main map | Neutral state fills, with the selected state outlined in ink. City markers are ink, and the active marker is a ring. Sale dots use a 5-step grey price ramp (light = cheaper in light mode; reversed in dark mode). |

### Recorded map-contrast issue: resolved

The pending item "Map contrast when zoomed in" (see the pending-items table above) is resolved. Before, the lightest price dot (#cde2fb) sat on the selected-state fill (#86b6ef) at 1.59:1 in light mode, and #104281 on #2f6db8 at 1.89:1 in dark mode. Now the lightest ramp step keeps at least 3:1 against every fill it can sit on:

| Theme | Lightest dot | Selected state | Other data state | Other state |
|---|---|---|---|---|
| Light | #7a7a75 | #f4f4f1: 3.85:1 | #e0e0dc: 3.26:1 | #eaeae6: 3.58:1 |
| Dark | #8a8a84 | #1e1e1c: 4.6:1 or more | #343431: 3.6:1 | #252523: 4.4:1 |

The selected state also gets an ink outline, so it stays identifiable now that its fill is light. The campus-landmark item remains pending; it is assessed in design round 3.

### Checks

- All earlier browser checks and the navigation check were re-run after the restyle (see the Round 4 entry in `docs/VALIDATION.md`).
- Light and dark screenshots of every view and of each of Q1–Q10 were reviewed. One follow-up fix came from that review: the comparison KPI cards kept an old inner padding, which inset their new footer band. Small legend fixes (Q2 mean swatch, "no change" slopes) were also made.

## 2026-12-16: Design round 3 (4C) — interaction and polish

Goal: refine navigation, tables, phone layouts and accessibility; settle the campus-landmark item; correct outdated wording. No calculation was changed.

| Area | Decision |
|---|---|
| Navigation | A scroll-spy in Analysis marks the question at the top of the screen in the sub-navigation, the sidebar grid and the breadcrumb (for example "Analysis · Q8"), without changing the address. Q links carry the question text as an accessible name and tooltip. On phones the sub-navigation is one scrollable row of Q1–Q10 without group labels. |
| Skip link | "Skip to content" is the first focusable element. It now moves focus to the current view without changing the address. Before, its `#main` hash re-routed to Overview: a bug in round 1, found by the new keyboard check. |
| Tables | Zebra rows, row hover, slightly larger cells and a bold caption. On screens 700 px wide or less, the first column stays fixed while a wide table scrolls sideways. Larger sort and Q-link targets on touch screens. |
| Phone layouts | Full-width Copy link and Reset buttons, a stacked selection header, smaller KPI values and headings, and segmented buttons that never wrap. |
| Wording | "Dashboard filters" became "Explore filters", "town" became "city" in the interface, "All 18 college towns" became "All 18 cities", and messages that pointed to "the dashboard filter panel" or "the filters above" now name the Explore view. Methods no longer mentions E1–E9 or quarters. README updated: live-site line, views, visual design, how to add the essays, and the landmark decision. |
| Insights | Two placeholders, `#essay-1` and `#essay-2`, each with a title, a pending paragraph and room for the user's essay. README explains where to paste them. |

### Campus landmark markers: deferred (pending item 2)

Markers were to be added only with verified, documented coordinates. `docs/data_description_sheet.md` names 8 of the 11 landmarks behind `miles_to_campus` (for example Foellinger Auditorium, the Diag, Bascom Hill and Century Tower). For Georgia, Virginia and Penn State it says only "each university's reference point", and it gives no coordinates for any of them. Markers drawn from outside sources could therefore not be shown to match the points the distances were measured from. Inferring the points from the data, for example by trilateration from `miles_to_campus`, would be an estimate, which the project rules forbid. Following the instruction to prioritise required features, the item stays pending: the empty `CAMPUS_LANDMARKS` hook and its comment explain what is needed.

### Pending design items after the final rounds

| # | Item | Status |
|---|---|---|
| 1 | Map contrast when zoomed in | Resolved in design round 2 (measured ≥ 3:1 in both themes; automated check added). |
| 2 | Campus landmark markers | Deferred (see above). |

### Checks

See `docs/VALIDATION.md`, "Round 4": all earlier browser checks still pass, and a new navigation, layout and accessibility check passes 57 of 57.


## 2026-12-16: Insights essays (Part 2)

**Goal:** replace the two Insights placeholders with essays of 150–300 words: P1 on implausible sale prices (data sheet issue 3), P2 on working with a coding agent.

### Design decisions

- **Numbers are computed, not typed.** Each figure in the essays is an empty `<span data-ins="…">` that `fillInsights()` fills on page load from the same rows the rest of the site uses. Only the prose is fixed text. This follows the rule that every number on the site is computed from the data.
- **P1 scenarios:** (1) every row; (2) every row except the single largest sale in the dataset (listing `6fedc1cf140b`, Athens, GA, $81,510,000); (3) valid prices only ($10,000–$5,000,000 inclusive, the site's existing rule). For each city: sales, mean, median, gap = (mean − median) ÷ median × 100, and competition ranks by mean and by gap.
- **P1 visual:** a before-and-after dumbbell chart (the Q2 style: filled median, hollow mean, gap label) and a compact table for Athens in the three scenarios. The x axis starts at $0, as in Q2, so the gap lengths are not exaggerated.
- **P2 figures:** the corrected Q6 (official ratio of sums, reused from the Q6 code) is compared with the superseded Round 1B metric (median of per-sale ratios on valid prices with a recorded tax). The old metric is recomputed in the browser only to count rank changes; it is not shown as an answer.
- **P2 content:** drawn only from AGENT_LOG, this log and VALIDATION. It states no personal experience, opinion or time saving; the hybrid approach is presented as a proposal that follows from the Q6 history.

### Results (computed; pandas agrees)

| Athens, GA | Sales | Mean | Median | Gap | Rank by mean | Rank by gap |
|---|---:|---:|---:|---:|---:|---:|
| All sales | 2,814 | $491,376.90 | $370,000 | 32.80% | 9 | 1 |
| Largest sale removed | 2,813 | $462,575.39 | $370,000 | 25.02% | 11 | 2 |
| Valid price range | 2,805 | $455,638.72 | $370,000 | 23.15% | 11 | 2 |

- The $81,510,000 sale is 220.3 times the Athens median. Removing it moves Athens below Madison, WI and State College, PA by mean; Charlottesville, VA then has the largest gap. The valid range also removes 3 other Athens sales above $5,000,000 and 5 below $10,000.
- Q6: 34,683 qualifying sales; Illinois highest (1.930%) and Purdue lowest (0.630%) under both metrics; 7 of 11 campus-area ranks differ between the old and corrected metric.

### Issues found and fixed

| # | Issue | How found | Fix |
|---|---|---|---|
| 1 | With the figure in a side column next to the text, the comparison table was too narrow and cut off its rank columns. | Screenshot review at 1,440 px. | The figure now sits below the text, with chart and table side by side on wide screens; table labels were shortened. |
| 2 | A first regression run passed the repository as the output folder, so the check scripts wrote screenshots and a JSON file into the working tree. | `git status` before committing. | The stray files (all created in that run) were deleted; the checks were re-run with the scratch folder. |

### Checks

See `docs/VALIDATION.md`, "Insights essays".

### Revision after review

The user approved both essays and changed one sentence of Essay 2: "Based on this history, the proposed approach is a hybrid one." became "Based on this experience, I prefer a hybrid approach." The stated preference is the user's own wording, so it replaces the agent's neutral "proposal" phrasing above. Essay 2 is now 283 words.

## 2026-12-16: Submission finalization

Documentation only. The README template title and its "Start here" section were replaced with a final description of the six views, Q1–Q10, P1–P2, the data rules, the implementation, the validation scripts and the tools used (Claude Code with Claude Opus 5.5). `scripts/README.md` now lists every script. The site's design, calculations and data files are unchanged.

## 2026-12-16: Repository rename

The repository was renamed from `campustown-home-sales-claude` to `college-town-home-sales`. The live site link in the README and the Git remote were updated. Older log entries keep the old name, because they record prompts and events as they happened. No site code, design or data changed.
