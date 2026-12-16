# Agent log

## 2026-11-10: Median sale price chart and table

- **Asked:** "Read AGENTS.md and docs/data_description_sheet.md first. Then show every median sale price on index.html rounded to whole dollars, in both the chart and the table."
- **Agent produced:** Replaced the construction placeholder with a page that computes median sale prices for every town from the CSV and shows whole-dollar values in a bar chart and table.
- **Checked or changed:** Read the data description first and used its $1,000 low-price exclusion consistently; the page also reports how many sales contribute to each town median.

## 2026-11-12: Part 2 — interactive dashboard redesign

- **Asked:**

  ```text
  Build Part 2 of the College-Town Home Sales website.

  Repository: jiisuuann/campustown-home-sales-claude

  Read AGENTS.md and docs/data_description_sheet.md first.

  Redesign the current Part 1 website from scratch as a professional, presentation-style interactive data visualization dashboard. Use the official dataset and preserve GitHub Pages compatibility, original dataset files, and existing logs.

  Implement the following:

  1. Geographic dashboard:
  - Recognizable U.S. map with all 18 college towns.
  - Interactive city and university selection.
  - Bidirectional synchronization between map markers and dropdowns.
  - Highlight selected states and automatically zoom to selected towns or campus areas.
  - Reset to national view.

  2. Basic dashboard:
  - Dynamic sales counts, median prices, and a meaningful price-distribution chart.
  - Clear presentation-style analytical sections.
  - Separate question-specific filters.

  3. Analysis questions Q1–Q9:
  Q1: Rank cities by sales within a selected budget, including counts and qualifying shares.
  Q2: Show median sale price by campus-distance band for a selected university.
  Q3: Find the lowest-median-price city for a selected bedroom count.
  Q4: Rank cities by median transaction-level price per square foot above a selected minimum living area.
  Q5: Show median price trends by year or quarter for a selected city.
  Q6: Compare mean and median sale prices for a selected city or price range.
  Q7: Compare median prices with and without garages, basements, or fireplaces.
  Q8: Compare median prices across construction-year groups within a selected living-area range.
  Q9: Find the busiest sales month for a selected city and year.

  4. UI requirements:
  - Responsive desktop, tablet, and mobile layout.
  - Light/dark theme toggle.
  - Clear numerical answers, charts, and tables.
  - Independent filters and resets for each question.
  - Maintain consistent styling and accessible labels.

  5. Documentation:
  - Preserve AGENT_LOG.md history.
  - Append this exact prompt and an implementation summary.
  - Record issues and corrections in docs/EXPERIMENT_LOG.md.
  - Briefly document tested and untested functionality.

  Workflow:
  - Work on a new feature branch.
  - Do not modify the source datasets.
  - Keep the implementation compatible with static GitHub Pages.
  - Minimize unnecessary dependencies and avoid extensive test suites or repeated browser checks.
  - Perform only lightweight checks where practical.
  - Commit and push the implementation and open a pull request into main.
  - Do not merge or deploy without my approval.
  - Summarize the results and remaining work concisely.
  ```

- **Agent produced:**
  - A new single-page dashboard: `index.html`, `css/styles.css`, `js/app.js`. Still plain HTML/CSS/JS, no build step.
  - `scripts/build_dashboard_data.py` (Python standard library only) writes `data/dashboard_sales.json`, a column subset of the CSV (2.3 MB instead of 9 MB). All rows are kept; every rule and statistic is computed in the browser.
  - D3 7.9.0, topojson-client 3.1.0 and the us-atlas state outlines are committed in `vendor/` (licenses in `vendor/LICENSES.txt`), so the site does not depend on a CDN.
  - Geographic dashboard: U.S. map with 18 town markers sized by sales; university and city menus kept in sync with marker clicks and with the city bar chart; selected states highlighted; automatic zoom to the town or campus area with each sale drawn as a price-shaded dot; "National view" reset and +/− zoom buttons.
  - Basic dashboard: KPI tiles (sales, median price, median $/sq ft, median miles to campus) and a price histogram with a median line and a price-band table, all following the map selection.
  - Q1–Q9, each with its own filters, reset button, one-line numerical answer, chart and table.
  - Light/dark theme toggle (remembered in the browser), responsive layout for desktop, tablet and phone, and a data-notes section stating every rule.
- **Checked or changed:**
  - Price rule changed from Part 1: sales from $10,000 to $5,000,000 are used (35,371 of 35,442). Part 1's $1,000 floor was raised because Q6 compares means, and the data sheet warns that averages are meaningless without a rule for the implausible low and high prices. Groups with fewer than 10 sales are faded and never picked as an answer.
  - Cross-checked six on-page answers against pandas on the CSV; all matched (see `docs/EXPERIMENT_LOG.md`).
  - The agent got the map wrong at first: zooming to a single town drew nothing, because browsers stop drawing an SVG group scaled ~300×. Caught in a screenshot; fixed by re-projecting coordinates on each zoom step.

## 2026-12-15: Final assignment Round 1A — data foundation and official Q1–Q3

- **Asked:**

  ```text
  Round 1A — Data Foundation and Graded Questions Q1–Q3
  Continue the existing College-Town Home Sales dashboard.
  Repository: `jiisuuann/campustown-home-sales-claude`
  Use the current session branch, which is already synchronized with `main`.
  Read `AGENTS.md` and `docs/data_description_sheet.md`.
  The official final assignment requirements differ from the preliminary analytical questions implemented in November. We will update the website incrementally.
  1. Data Foundation
  Update the existing data-processing pipeline to support the following official assignment rules:

  * Valid sale prices: $10,000 to $5,000,000, inclusive.
  * Retain all original rows for analyses that require unrestricted prices.
  * Campus area: `university`.
  * City: `city` and `state` combined.
  * Days on market: `contract_date` minus `list_date`, using only rows containing both dates.
  * Year and month: derived from `sale_date`.
  * Missing values must not be treated as zero.
  * Preserve separate transactions sharing the same street address. Use `listing_id` as the key.
  * Report all ties.
  * Do not exclude groups based on arbitrary minimum sample-size thresholds.

  Update the derived JSON dataset and its generation script to include `listing_id`, `list_date`, `contract_date`, and `tax_annual_amount` for upcoming analysis rounds.
  Do not modify the original dataset files.
  2. Official Graded Questions
  Implement only the following three questions in this round.
  Q1 — Highest median sale price
  Which city has the highest median sale price?

  * Apply the valid-price rule.
  * Show the median sale price of every city.
  * Identify and highlight the city or cities with the highest median.

  Q2 — Mean versus median
  Using all rows without the price restriction, which city's mean sale price is furthest above its median as a percentage of the median?

  * Show the mean and median sale prices of every city.
  * Calculate the percentage gap as `(mean - median) / median * 100`.
  * Identify the city with the largest gap.
  * Explain in one or two sentences what causes the largest gap, using evidence from the dataset.

  Q3 — Ranking changes after price filtering
  Rank cities by mean sale price twice:

  * Using all rows.
  * Using only valid-price rows.

  Rank 1 is the highest mean.
  Show which cities change rank and by how many positions.
  3. Presentation Requirements

  * Clearly label the new official sections Q1, Q2, and Q3.
  * Each question must include a written answer with exact numerical results and an appropriate chart.
  * Include all cities in the visualizations or accompanying tables.
  * Use meaningful chart titles, labels, and formatted numerical values.
  * These three questions must always show full-dataset results and must not change when exploratory filters change.
  * Preserve the existing dashboard's visual style, map, theme toggle, and responsive behavior.
  * Temporarily retain the remaining preliminary analyses without changing their analytical logic, but clearly distinguish them from the official graded questions to avoid duplicate question labels.

  4. Validation and Workflow

  * Independently verify Q1–Q3 using pandas or SQL against the original dataset.
  * Compare the independently calculated results with the website's displayed answers.
  * Keep browser testing focused on the changed sections and essential regression checks.
  * Record the exact prompt, implementation changes, and validation results in the existing project logs.
  * Preserve all previous log entries.

  Commit using:
  `feat: implement price analysis Q1-Q3`
  Push the changes to the current session branch and open a new pull request targeting `main`.
  Do not merge.
  Do not implement Q4–Q10, additional dashboard features, Insights, or major design changes in this round.
  First provide a concise implementation plan and wait for my approval before modifying files.
  ```

  Approval with refinements, after the agent's plan:

  ```text
  Approved. Proceed with Round 1A as planned, with the following refinements:

  * For Q2, use a dumbbell chart or another suitable visualization that directly compares each city's mean and median sale prices while also showing the percentage gap. Highlight the city with the largest gap.
  * Temporarily retain E1–E9 and their existing analytical logic, including the minimum sample-size rule. Clearly distinguish this rule from the official graded questions. We will review and consolidate the exploratory sections in later rounds.
  * Create `docs/VALIDATION.md` to accumulate independent analytical verification results throughout the remaining development rounds. Include the expected values, observed values, and pass/fail status for Q1–Q3.
  * Calculate rankings and percentage differences using unrounded values, and handle all ties consistently.
  * Preserve the existing visual design and working functionality.

  Proceed with implementation, validation, documentation, and the specified commit and pull request.
  Do not merge or start the next round.
  ```

- **Agent produced:**
  - **Data:** `scripts/build_dashboard_data.py` now also writes `listing_id`, `list_date`, `contract_date` and `tax_annual_amount`; blanks stay `null`. `data/dashboard_sales.json` was regenerated: 35,442 rows, 3.9 MB. `js/app.js` keys rows by `listing_id`, keeps every row, and derives days on market (contract − list, both dates required) for later rounds.
  - **Official Q1–Q3:** a new section between the price distribution and the exploratory analyses. It is computed once from the full dataset, so the map and filters cannot change it. It applies no minimum group size and uses competition ranking on unrounded values, with ties reported.
    - Q1: bar chart of all 18 medians, with the top city highlighted.
    - Q2: dumbbell chart of median and mean with the % gap, top city highlighted, and a two-sentence explanation computed from the data.
    - Q3: slope chart of rank with all rows against rank with valid prices.
    - Each question also has a written answer and a full table.
  - **Exploratory E1–E9:** the November questions were relabelled E1–E9 in their headings, navigation, page IDs and code. Their logic, including the 10-sale minimum, is unchanged and is labelled as applying to E1–E9 only.
  - **Validation:** `scripts/validate_official_q1_q3.py` is a separate pandas check run on the original CSV. `docs/VALIDATION.md` is new.
- **Checked or changed:**
  - All 234 compared values matched (sales, medians, means, gaps, ranks and rank changes for all 18 cities): Q1 Davis, CA $889,000; Q2 Athens, GA +32.80% (an $81,510,000 sale); Q3 Athens, GA ↓2, Madison, WI ↑1 and State College, PA ↑1.
  - Official answers stayed identical after changing the map city and two exploratory filters. The exploratory answers match the November values.
  - The agent's first Q3 explanation hard-coded "Athens, GA" in the code. It was caught on review and replaced with text computed from the data. The Q2 and Q3 tables were also cut off at desktop width; the official cards now stack at 1,180 px and below.

## 2026-12-15: Final assignment Round 1B — official market analysis Q4–Q6

- **Asked:**

  ```text
  Continue developing the College-Town Home Sales Part 2 project.

  Repository: jiisuuann/campustown-home-sales-claude

  Use the current working setup that already contains:
  - the merged Part 2 dashboard foundation,
  - the geographic map and national/state/city interaction,
  - the exploratory E1–E9 section,
  - and the newly added official graded Q1–Q3 section.

  Do not rebuild the project from scratch.

  Before making changes:
  1. Read AGENTS.md and docs/data_description_sheet.md.
  2. Use the latest main as the base for this round.
  3. Reuse the current session branch if that is your configured workflow, but make sure it is updated to the latest main before development.
  4. Before implementation, briefly restate your plan for Q4–Q6 and then proceed.

  We are now implementing Round 1B: official graded questions Q4–Q6.

  ## Goal

  Add a new official graded analysis section for Q4–Q6, continuing the same pattern as Q1–Q3:
  - fixed answers computed from the full dataset,
  - not affected by the map, exploratory controls, or other interactive filters,
  - clear answer statements,
  - chart + supporting table for each question,
  - visually consistent with the existing dashboard.

  Keep all existing functionality working.

  ## Important constraints

  - Preserve the current map, dashboard layout, E1–E9 exploratory section, and official Q1–Q3 section.
  - Do not change the logic of the exploratory E1–E9 questions unless absolutely necessary for compatibility.
  - Do not modify the original CSV source files.
  - Follow the data-quality rules in docs/data_description_sheet.md.
  - Keep verification lightweight, but do perform an independent pandas-based validation for the new official questions.
  - Do not merge into main without my approval.
  - At the end, commit, push, and open a new pull request targeting main.

  ## Official graded questions to implement

  These questions should be computed once from the full dataset and remain fixed regardless of map/exploratory interaction.

  ### Q4. Which campus area had the largest percentage increase in median sale price from 2024 to 2025?
  Requirements:
  - Use campus areas / universities as the comparison unit.
  - Compute the median sale price for each campus area in 2024 and in 2025.
  - Then compute percentage change from 2024 to 2025.
  - Clearly identify:
    - the campus area with the largest increase,
    - and any campus areas with a decline.
  - Include the sale count used for each year if practical.
  - If a campus area does not have enough valid data for one of the years, handle it explicitly rather than inventing a result.
  - Use valid-price rules consistently with the existing official price analysis logic unless the data documentation requires otherwise.

  Design decision:
  - Use a **Diverging Bar Chart** centered at 0%, so increases and declines are easy to compare.
  - Also provide a table with campus area, 2024 median, 2025 median, % change, and relevant counts.

  ### Q5. Which campus area has the fastest and slowest home-selling pace?
  Requirements:
  - Measure selling pace using **Days on Market**, based on contract_date minus list_date.
  - Use campus areas / universities as the comparison unit.
  - Compute and compare the distribution of Days on Market by campus area.
  - Clearly identify:
    - the campus area with the lowest median Days on Market,
    - and the campus area with the highest median Days on Market.
  - Exclude rows missing either list_date or contract_date.
  - Do not convert missing dates to 0.
  - Show sample counts.

  Design decision:
  - Use a **Box Plot** by campus area to show the distribution.
  - Also show the median Days on Market clearly in the answer text and supporting table.

  ### Q6. Which campus area has the highest and lowest property-tax burden?
  Requirements:
  - Use campus areas / universities as the comparison unit.
  - Use tax_annual_amount and sale_price.
  - Compute a property-tax burden metric clearly and consistently across campus areas.
  - The metric should be interpretable as a burden ratio relative to sale price; document the exact formula used.
  - Clearly identify:
    - the highest-burden campus area,
    - and the lowest-burden campus area.
  - Exclude rows with missing tax_annual_amount or invalid sale_price as needed.
  - Handle missing data explicitly.

  Design decision:
  - Use a **Lollipop Chart** for the campus-area comparison.
  - Also include a table with campus area, burden metric, qualifying sale count, and any necessary supporting values.
  - Add a short note clarifying that this is a burden metric derived from the recorded data, not an official statutory tax rate.

  ## UI and section structure

  - Place Q4–Q6 in the official graded questions area after Q1–Q3, keeping the same overall design language.
  - Preserve the existing typography, spacing, card styling, and navigation style.
  - Use headings and IDs consistently.
  - Keep the official graded section clearly distinct from the exploratory E1–E9 section.
  - Each official question should include:
    - a short written answer,
    - one chart,
    - one supporting table,
    - and clear handling of missing/small-sample situations.

  ## Data / implementation details

  - Keep using the browser-ready data flow already established in the project.
  - If needed, extend scripts/build_dashboard_data.py to expose any fields required for Q4–Q6, but do not change source datasets.
  - Preserve blanks as missing values (null), not 0.
  - Keep rows keyed in a way that preserves separate sales.
  - Use campus area = university.
  - Reuse existing valid price logic where appropriate.
  - Be explicit about any question-specific inclusion/exclusion rules.

  ## Validation and documentation

  Add lightweight but real validation.

  1. Create or update a pandas-based validation script for Q4–Q6.
  2. Compare dashboard outputs with independently computed results.
  3. Update:
     - AGENT_LOG.md
     - docs/EXPERIMENT_LOG.md
     - docs/VALIDATION.md
  4. Preserve all prior entries and append new ones.
  5. Record:
     - exact prompt,
     - implementation summary,
     - calculation rules,
     - issues found,
     - fixes made,
     - tested vs untested functionality.

  ## Workflow

  - Work on a separate development branch based on the latest main.
  - If you are reusing the current session branch, first move it forward to match the latest main, without rewriting history unnecessarily.
  - Keep changes focused only on Round 1B / official Q4–Q6.
  - Do not redesign unrelated areas.
  - Perform only lightweight checks.
  - Do not claim tests you did not run.

  ## Deliverable / finish condition

  When finished:
  1. Summarize exactly what was implemented.
  2. Report the actual answers for Q4–Q6.
  3. Report any known limitations or untested areas.
  4. Commit with this message:
     feat: implement market analysis Q4-Q6
  5. Push the branch.
  6. Open a new pull request targeting main.
  7. Do not merge it.

  If anything important is ambiguous, make the smallest reasonable decision, document it, and report it clearly in the summary.
  ```

- **Agent produced:**
  - **Branch:** `claude/eager-dirac-vqyqvr` was fast-forwarded to the latest main (`21a6685`, which includes the merged PR #2), with no history rewritten.
  - **Data:** no rebuild was needed. The JSON from Round 1A already holds `university`, `sale_date`, `list_date`, `contract_date` and `tax_annual_amount`, and the source datasets are unchanged.
  - **Page:** the official section is now "Official questions Q1–Q6", split into "Price analysis · Q1–Q3" and "Market analysis · Q4–Q6 (by campus area)", with nav links Q4–Q6. Each new card has a written answer, a chart and a full table. The cards stack the chart above the table so the wide tables fit. They are computed once from the full dataset, never filtered, with no minimum group size, competition ranking on unrounded values, and all ties reported.
    - Q4: diverging bar chart centred at 0%. Increases are blue, the largest increase dark blue, declines orange. "No result" is handled for a missing year.
    - Q5: box plot (quartiles, 1.5 × IQR whiskers, outlier dots) with the fastest median highlighted blue and the slowest orange. The axis is capped at 115% of the longest whisker, rounded up to a tick (220 days), and the note says how many outliers lie beyond it.
    - Q6: lollipop chart with the highest and lowest highlighted, plus a note that it isn't a statutory rate.
  - **Validation:** `scripts/validate_official_q4_q6.py` (pandas, original CSV) and a Round 1B section in `docs/VALIDATION.md`.
- **Decisions made where the prompt left a choice:**
  - Q5 uses valid-price rows only (28,028 with both dates instead of 28,042 for all rows), so Q4–Q6 share one inclusion rule. The medians are identical either way.
  - Q6 uses the median of per-sale ratios rather than a ratio of totals or means, so the recorded $1,000,000,000 tax bill and the $0 bills cannot dominate. Those recorded values are kept rather than dropped, and they are counted in the note.
  - Charts use short campus names (for example "UNC Chapel Hill"); the tables and tooltips use the full `university` names.
- **Checked or changed:**
  - 209 of 209 Q4–Q6 values matched pandas, and the Q1–Q3 regression matched 234 of 234.
  - Answers: Q4 Illinois +7.55%, with declines at UNC Chapel Hill (−4.63%) and UC Davis (−1.67%). Q5 fastest is a four-way tie at 7 days (Illinois, Michigan, Virginia, Wisconsin) and slowest is Georgia at 27 days. Q6 highest is Illinois at 1.980% and lowest is Purdue at 0.592%.
  - All six official answers stayed identical after changing the map campus area, the E1 budget and the E5 city.
  - Fixed after the screenshots: the Q4 top bar used orange, the same colour as "decline", and is now dark blue. The Q4–Q6 tables overflowed at 1,360 px, so these cards now stack. The Q6 sentence was reworded to "median ratio". Two hard-coded figures (the Q4 date range and the largest tax bill) were replaced with values computed from the data. The Q5 note first gave a different axis limit from the one drawn (200 vs 220 days); it now uses the drawn limit, and its outlier count (461) matches pandas.
  - **Later found wrong by the user:** the Q6 formula above (median of per-sale ratios) did not follow the official assignment. It is corrected in the next entry.

## 2026-12-15: Round 1B correction — Q6 property-tax burden formula

- **Asked:**

  ```text
  Do not merge PR #3 yet. I found an analytical error in Q6 during my review against the official assignment instructions.
  The assignment explicitly requires the following calculation:
  For each campus area:
  Property tax burden (%) = SUM(tax_annual_amount) / SUM(sale_price) × 100
  Use only transactions satisfying all of these conditions:

  * sale_price >= 10000
  * sale_price <= 5000000
  * tax_annual_amount is not missing
  * tax_annual_amount > 0
  * tax_annual_amount < 0.10 * sale_price

  Both sums must use exactly the same qualifying transactions.
  The current implementation incorrectly calculates the median of individual transaction-level tax-to-price ratios. The pandas validation script repeats the same incorrect formula, so passing that validation does not establish compliance with the assignment.
  Please:

  1. Correct the Q6 calculation in JavaScript.
  2. Independently calculate the correct results using pandas and the original repository CSV.
  3. Update the Q6 written answer, lollipop chart, tooltips, and supporting table.
  4. Include each campus area's qualifying transaction count, total annual property tax, total sale price, and calculated burden percentage.
  5. Report the highest and lowest campus areas, including any ties.
  6. Update the methodology, README, and validation documentation to reflect the official formula and exclusion rules.
  7. Document the original mistake, how I identified it by reviewing the assignment requirements, and how it was corrected in AGENT_LOG.md and docs/EXPERIMENT_LOG.md.
  8. Preserve Q1–Q5, E1–E9, and all unrelated functionality.

  Keep testing focused on Q6 and essential regression checks.
  Commit using:
  `fix: correct Q6 property tax burden calculation`
  Push to the existing branch so PR #3 is updated. Do not create another PR or merge into main.
  Report the corrected results and validation status.
  ```

- **The mistake:** the round's prompt asked for "a burden metric relative to sale price" without giving a formula. The agent chose its own metric, the median of per-sale `tax ÷ price` ratios, and didn't check the official assignment's definition. It then wrote the pandas check from that same chosen rule, so the website and the check agreed and the agent reported a PASS for a formula that was never the required one.
- **How it was caught:** the user reviewed PR #3 against the official assignment instructions and found the formula and exclusion rules differed.
- **Agent produced:**
  - Q6 in `js/app.js` now computes SUM(tax) ÷ SUM(sale price) × 100 per campus area. Both sums run over the same qualifying sales: price $10,000–$5,000,000, tax present, tax > 0, and tax < 10% of the price.
  - The answer, lollipop chart, tooltips and table were rewritten. The table shows qualifying sales, total annual tax, total sale price, burden and excluded count for each campus area, and the note breaks the exclusions down.
  - The Q6 subtitle and chart title in `index.html` now state the formula.
  - Q6 in `scripts/validate_official_q4_q6.py` was rewritten from the assignment text. It also asserts that the qualifying and excluded counts add up to each area's valid-price sales.
  - `docs/VALIDATION.md` keeps the old Q6 table, marked SUPERSEDED with an explanation, and adds a correction section. The README and `docs/EXPERIMENT_LOG.md` are updated.
- **Checked or changed:**
  - Three independent calculations agree: pandas on the CSV, SQL on the SQLite copy, and the website. In the website-vs-pandas check, all Q6 values matched for all 11 areas.
  - Corrected answer: **highest Illinois 1.930%** ($19,456,633 tax ÷ $1,008,225,786 price, 3,636 sales) and **lowest Purdue 0.630%** ($8,969,536 ÷ $1,423,523,850, 4,405 sales). There are no ties.
  - 34,683 of 35,371 valid-price sales qualify. Excluded: 590 with no tax amount, 11 with a $0 bill, and 87 with tax of 10% of the price or more.
  - The highest and lowest areas are the same as before, but all values and the middle ranks changed.
  - Regression checks: Q4–Q5 unchanged and matching, Q1–Q3 234 of 234, and the official answers stay fixed when filters change.

## 2026-12-15: Final assignment Round 1C — official interactive Q7–Q10

- **Asked (round prompt, verbatim):**

  ```text
  Round 1C — Official Interactive Analysis Q7–Q10
  Continue developing the existing College-Town Home Sales dashboard.
  Repository: `jiisuuann/campustown-home-sales-claude`
  Use the existing session branch, `claude/eager-dirac-vqyqvr`.
  Before development, synchronize the session branch with the latest remote `main`, including merged PR #3 and the corrected Q6 property-tax burden calculation.
  Read `AGENTS.md`, `docs/data_description_sheet.md`, and `docs/VALIDATION.md`.
  1. Objective
  Implement the remaining four official graded questions, Q7–Q10, according to the final course assignment requirements and the design decisions specified below.
  Unlike Q1–Q6, these four questions must respond dynamically to visitor-selected inputs.
  Reuse existing components, analytical functions, styles, and map infrastructure wherever possible. Do not rebuild the website.
  Preserve:

  * Official Q1–Q6, including the corrected Q6 calculation.
  * Existing geographic dashboard and map interactions.
  * Existing exploratory E1–E9 functionality.
  * Light/dark mode and responsive layout.
  * Original datasets and all previous development records.

  2. Mandatory Analytical Rules
  These are official grading requirements, not discretionary design decisions.

  * Valid sale prices: $10,000 to $5,000,000, inclusive.
  * Q7, Q8, and Q10 use valid-price transactions only.
  * Q9 uses all rows with a sale date, regardless of sale price.
  * City means the combination of `city` and `state`.
  * Campus area means `university`.
  * Days on market equals `contract_date - list_date`, in days.
  * Use only rows with both dates when calculating days on market.
  * Year and month come from `sale_date`.
  * Never substitute zero for a missing value.
  * Preserve separate transactions sharing the same street address.
  * Do not impose arbitrary minimum sample-size thresholds.
  * Report all ties.
  * All user-defined ranges and thresholds are inclusive.
  * Calculate using unrounded values and round only for display.

  Do not substitute a different statistical measure or filtering rule. If any analytical requirement appears ambiguous, raise it before implementation.
  3. Q7 — Bedrooms and Affordability
  Official question:
  For a selected number of bedrooms (exactly that number), which city has the lowest median sale price? Show every city's median sale price and number of sales for that bedroom count.
  Calculation

  * Filter valid-price transactions by the exact selected bedroom count.
  * Group by city and state.
  * Calculate median sale price and qualifying transaction count for every city.
  * Identify every city tied for the lowest median.
  * Include all 18 cities in the results table, marking cities with no qualifying transactions as unavailable rather than assigning a zero median.

  Input interface
  Create a visual bedroom-count selector using simple, architectural floor-plan-inspired icons.

  * Use lightweight inline SVG illustrations.
  * Show recognizable bedroom compartments and bed symbols.
  * Provide visual shortcuts for common bedroom counts, such as 1, 2, 3, and 4.
  * Also provide a synchronized numeric selector covering every bedroom count present in the dataset, including uncommon values.
  * Clearly indicate the selected option.
  * Support keyboard interaction and accessible labels.
  * Do not combine different bedroom counts into a single category such as "4+".
  * The icons are conceptual illustrations, not actual property floor plans.

  Visualization
  Use a horizontal bar chart.

  * Rank cities by median sale price, lowest first.
  * Highlight the lowest-price city or tied cities using the established accent color.
  * Show formatted median prices and qualifying sales counts through labels or tooltips.
  * Include a supporting table.
  * Update the written answer, chart, and table whenever the bedroom count changes.

  4. Q8 — Price Range and Days on Market
  Official question:
  For a selected price range, which city has the shortest median days on market? Show every city's median days on market and the number of sales used.
  Calculation

  * Apply the mandatory valid-price rule.
  * Apply the visitor-selected minimum and maximum sale prices, inclusive.
  * Include only transactions with both `contract_date` and `list_date`.
  * Calculate days on market as the difference between those dates.
  * Group by city and state.
  * Calculate median days on market and qualifying transaction count for every city.
  * Identify every city tied for the shortest median.
  * Do not exclude small samples from the answer.

  Input interface
  Provide a synchronized dual-handle price-range slider and two numeric inputs:

  * Minimum price.
  * Maximum price.

  Requirements:

  * Allow approximate selection using the slider.
  * Allow arbitrary exact amounts through the numeric inputs.
  * Do not restrict numeric inputs to preset values or slider increments.
  * Keep slider handles and numeric inputs synchronized wherever the values are within the slider's domain.
  * If entered amounts extend beyond the valid-price scope, apply the intersection of the requested range and the mandatory price scope, and explain this clearly.
  * Handle reversed ranges, invalid inputs, and empty results gracefully.
  * Provide a reset control.

  Visualization
  Use horizontal box plots, consistent with the Q5 visualization.

  * Sort cities by median days on market, shortest first.
  * Show the median, first and third quartiles, and whiskers.
  * Document the whisker definition.
  * Highlight the shortest-median city or all tied cities.
  * Show each city's median days and qualifying transaction count in the supporting table.
  * If extreme values require a limited chart axis, disclose the displayed axis range and the number of observations outside it.
  * Never remove extreme observations from the analytical calculation merely to improve chart readability.

  Update the written answer, box plots, and table whenever either price input changes.
  Note: this price-range slider does not satisfy the separate required-feature criterion for a non-price range slider. That feature will be implemented in a later round.
  5. Q9 — Monthly Sales Volume
  Official question:
  For a selected city and year, how many sales were recorded in each month, January to December? Use all rows with a sale date. Identify the month with the most sales.
  Calculation

  * Use all transactions with a recorded `sale_date`.
  * Do not apply the valid-price restriction.
  * Filter by the selected city and calendar year.
  * Count transactions for each of the 12 calendar months.
  * Include months with zero recorded sales.
  * Identify every month tied for the highest sales count.
  * If no sales exist for the selected combination, show an explicit empty-result message.

  Input interface

  * City dropdown covering all 18 cities.
  * Year dropdown covering all available sale years.
  * Reset control.

  Visualization
  Use a line chart rather than the previous monthly bar chart.

  * Display January through December in chronological order.
  * Show a visible data point for each month.
  * Use a zero-based sales-count axis.
  * Highlight the busiest month or all tied months.
  * Provide exact monthly counts in tooltips and the supporting table.
  * Clearly distinguish months outside the dataset's coverage from months with no recorded transactions.
  * Explain that 2023 and 2026 have partial-year coverage.

  Reuse the existing E9 analytical and visualization components where appropriate, but ensure the official Q9 uses unrestricted prices.
  Update the written answer, line chart, and table whenever the city or year changes.
  6. Q10 — Budget, Bedrooms, and Campus Proximity
  Official question:
  For a selected campus area, maximum budget, and minimum number of bedrooms, what is the median distance to campus (`miles_to_campus`), and how many sales meet the conditions?
  Calculation
  Include transactions satisfying all of these conditions:

  * The selected campus area, using `university`.
  * Valid sale price between $10,000 and $5,000,000, inclusive.
  * Sale price less than or equal to the selected maximum budget.
  * Bedroom count greater than or equal to the selected minimum number of bedrooms.

  Report:

  * Median `miles_to_campus`.
  * Total number of qualifying sales.

  If qualifying transactions have missing distance values, exclude those values from the median calculation without incorrectly reducing the total qualifying sales count. Report the distance-valid sample count separately.
  Input interface
  Provide:

  * A campus-area dropdown covering all 11 universities.
  * A maximum-budget slider and synchronized numeric input accepting arbitrary exact amounts.
  * A minimum-bedroom selector.
  * A reset control.

  Reuse the floor-plan-inspired bedroom icons from Q7 where appropriate, but make the distinction between an exact bedroom count in Q7 and a minimum bedroom count in Q10 unmistakable.
  For example, Q10 may display "At least 3 bedrooms" or "3+ bedrooms".
  Visualization A — Histogram
  Create a histogram showing the distribution of distances to campus for qualifying transactions.

  * Horizontal axis: miles to campus.
  * Vertical axis: number of sales.
  * Add a clearly labeled vertical median reference line.
  * Display median distance and qualifying sales count as prominent numerical metrics.
  * Provide exact bin boundaries and counts through tooltips or a supporting table.
  * Ensure histogram counts reconcile with the number of distance-valid transactions.

  Visualization B — Local geographic map
  Add a local map showing the geographic distribution of qualifying home sales around the selected campus area.

  * Reuse existing geographic infrastructure and transaction coordinates.
  * Automatically fit the map to the selected campus area and qualifying transactions.
  * Show qualifying transaction locations using lightweight, appropriately sized markers or aggregated points when necessary for performance.
  * Update the map when the campus, budget, or bedroom requirement changes.
  * Provide a reset or fit-to-selection map control.
  * Maintain geographic accuracy and readable context.
  * Use existing geographic assets or appropriately licensed local map data where practical.
  * Do not introduce paid map services, API-key requirements, or unnecessary external dependencies.
  * Do not invent campus coordinates, road networks, or geographic boundaries.

  If an accurate campus landmark location is available from the documented campus references, it may be displayed with an appropriate source citation. Otherwise, do not present an estimated city center as the actual campus location.
  The official median-distance answer must always be computed from the dataset's `miles_to_campus` values, not from distances measured on the map.
  If a detailed street basemap cannot be implemented reliably within the existing architecture, retain a functional coordinate-based local map with honest geographic context and report the limitation.
  Empty states
  When no sales meet the selected conditions:

  * Show zero qualifying sales.
  * Display the median distance as unavailable, not zero.
  * Show a friendly empty-state message in the histogram and map.

  7. Integration and User Experience

  * Add official sections Q7–Q10 after Q6.
  * Group them under a clearly labeled interactive-analysis section.
  * Update the navigation to include Q7–Q10.
  * Preserve the separation between official questions and exploratory E1–E9.
  * Give each official interactive question independent controls and reset behavior.
  * Do not allow these controls to modify the fixed answers in Q1–Q6.
  * Maintain consistent chart styling, typography, spacing, color semantics, and numerical formatting.
  * Ensure all new charts and controls remain readable in both light and dark modes.
  * Ensure the new sections work on desktop, tablet, and mobile without horizontal page scrolling.
  * Use accessible labels, focus states, and meaningful tooltips.

  8. Independent Validation
  Create `scripts/validate_official_q7_q10.py`.
  The validation must be based directly on the official question definitions above and the original CSV, not copied from the website's JavaScript implementation.
  Use pandas or SQL to calculate expected answers independently.
  Validate multiple representative settings for each question, including:
  Q7:

  * Common and uncommon bedroom counts.
  * Cities with no qualifying sales.
  * Small-sample cities and tied results, if present.

  Q8:

  * Common and narrow price ranges.
  * Arbitrary exact price inputs.
  * Inclusive boundaries.
  * Missing dates.
  * Empty results.

  Q9:

  * Multiple cities and years.
  * Full and partial years.
  * All 12 monthly counts.
  * Unrestricted price scope.

  Q10:

  * Multiple campus areas.
  * Different budgets and minimum-bedroom requirements.
  * Inclusive budget and bedroom thresholds.
  * Missing distances, if present.
  * Empty results.
  * Agreement between histogram counts and distance-valid transactions.

  Compare the expected values with the website's dynamically computed results using focused browser checks.
  Also verify:

  * Q1–Q6 remain unchanged, including the corrected Q6 formula.
  * The four new questions update when their respective inputs change.
  * Controls and resets operate independently.
  * The Q10 map responds to input changes.
  * The existing exploratory features remain functional.
  * The mobile layout and dark theme remain usable.

  Do not claim validation that was not actually performed.
  9. Documentation and Git Workflow
  Preserve all prior records and append new entries to:

  * `AGENT_LOG.md`
  * `docs/EXPERIMENT_LOG.md`
  * `docs/VALIDATION.md`

  Record:

  * This exact prompt.
  * Design decisions and implementation changes.
  * Analytical rules.
  * Expected versus observed results.
  * Issues encountered and corrections.
  * Tested and untested functionality.

  Update relevant methodology and README descriptions.
  Commit using:
  `feat: implement interactive analysis Q7-Q10`
  Push to the existing session branch and open a new pull request targeting `main`.
  Do not merge or delete the branch.
  10. Scope and Approval
  This round is limited to official Q7–Q10 and their specified interactive visualizations.
  Do not begin the remaining general dashboard features, Insights essays, or separate design-polish rounds.
  First present a concise implementation plan, including your approach to the floor-plan selector, dual-handle slider, and Q10 local map.
  Wait for my approval before modifying files.
  ```

- **Agent proposed a plan:**
  - floor-plan radio icons plus a select of every bed count;
  - a log dual-handle slider with exact inputs;
  - a Q9 line chart with coverage shading;
  - a Q10 histogram plus a local map on vendored outlines;
  - a new pandas validation script and Playwright checks.

  The plan asked for decisions on three points: reversed Q8 ranges, the map background, and campus markers.

- **Approved with decisions (verbatim):**

  ```text
  Approved. Proceed with Round 1C according to your proposed implementation plan, with the following decisions and refinements.
  1. Q8 — Invalid Price Range
  Do not automatically swap the minimum and maximum prices.
  When the minimum price exceeds the maximum price:

  * Preserve the user's original inputs.
  * Display a clear validation message: "Minimum price must not exceed maximum price."
  * Suspend the analytical results until the user corrects the range.
  * Do not display misleading results from a previous valid selection.
  * Automatically update the analysis once the range becomes valid again.

  Keep the logarithmic dual-handle slider and synchronized exact numeric inputs as proposed.
  2. Q10 — Local Map Background
  Use county outlines in addition to state boundaries to provide more meaningful geographic context.

  * Use the openly licensed geographic boundary dataset you identified.
  * Store the required assets locally in the repository rather than relying on external map services.
  * Load county boundary data only when necessary to minimize initial loading time.
  * Use subtle county boundaries that do not compete visually with transaction markers.
  * Preserve the proposed distance scale bar, qualifying transaction dots, muted contextual dots, automatic map fitting, and fit-to-selection control.
  * Ensure readability in both light and dark modes.
  * Document the geographic data source and license.

  Do not introduce a street map or external tile service in this round.
  3. Q10 — Campus Landmark Markers
  Do not add campus landmark markers in this round.
  We will research and verify the actual campus landmark coordinates during a later design improvement round.
  Keep the map architecture flexible enough to support those markers later. Do not use estimated or invented campus coordinates as placeholders.
  4. Analytical and Validation Requirements
  All other aspects of your proposed plan are approved.
  In particular:

  * Preserve the exact official calculation rules for Q7–Q10.
  * Include uncommon bedroom counts without imposing a minimum sample-size threshold.
  * Use unrestricted sale prices for Q9.
  * Report all ties and handle empty results explicitly.
  * Ensure Q1–Q6 remain unchanged.
  * Complete the independent pandas validation and targeted browser checks as proposed.
  * Preserve all existing functionality and development history.

  Append this approval and the design decisions to the existing development logs.
  Commit using:
  `feat: implement interactive analysis Q7-Q10`
  Push the existing session branch and open a new pull request targeting `main`.
  Do not merge, delete the branch, or begin the next development round.
  Proceed with implementation.
  ```

- **Design decisions recorded:**
  1. **Q8 reversed range:** never swapped. The inputs are kept, the page shows exactly "Minimum price must not exceed maximum price.", the results are paused with no stale values, and they update automatically once the range is valid.
  2. **Q10 map background:** state outlines plus subtle dashed county outlines from us-atlas 3.0.1 (U.S. Census Bureau cartographic boundary files, ISC licence), stored as `vendor/us-counties-10m.json`. The file is fetched only when the map nears the screen. No street map, tiles or API keys.
  3. **Q10 landmarks:** none this round. An empty `CAMPUS_LANDMARKS` object in `js/app.js` marks where verified coordinates can be added later. There are no placeholder coordinates.
  4. **Q10 distance:** the median always comes from `miles_to_campus`; the map is for orientation only.

- **Agent produced:**
  - `index.html`: an "Interactive analysis · Q7–Q10" group after Q6 with four cards, each with its own controls and reset; nav links Q7–Q10; and an updated intro saying Q1–Q6 stay fixed.
  - `css/styles.css`: floor-plan buttons with selected, focus and "N+" dashed states; a dual-range slider; input messages; empty states; Q9 coverage bands; and the Q10 grid, map and legend, for both themes and phone widths.
  - `js/app.js`: `initInteractive`, `renderQ7`–`renderQ10`, `boxStats`, `monthLine`, `milesHist`, and the local map (`renderLocalMap`, `loadCounties`, a scale bar, fit-to-selection). `boxPlot` takes optional aria-label and label-width arguments; Q5's output is unchanged. `window.officialResults.q7`–`q10` hold the current unrounded results.
  - `vendor/us-counties-10m.json` and an updated `vendor/LICENSES.txt`.
  - `scripts/validate_official_q7_q10.py`.
  - Appended sections in `docs/VALIDATION.md` and `docs/EXPERIMENT_LOG.md`, and Q7–Q10 notes in the README and on the page.

- **Checked or changed:**
  - **pandas vs website:** 1,820 values and checks across 35 input settings, with 0 mismatches.
  - **Default answers:**
    - Q7 (3 beds): Champaign, IL, $215,000.
    - Q8 ($200,000–$400,000): three-way tie at 6 days for Champaign, Madison and Savoy.
    - Q9 (Gainesville 2025): June, 223 sales.
    - Q10 (Illinois, ≤ $400,000, 3+ beds): 2,601 sales, median 2.8 mi.
  - **Behaviour:** reversed and blank Q8 inputs, the Q10 empty states, independent resets, keyboard use of the icons, map updates and the county outlines all behave as specified.
  - **Regression:** Q1–Q6 are byte-identical after every interaction and still match pandas; E1–E9 render; there are no console errors.
  - **Phone layout:** a screenshot showed the Q10 bedroom icons wrapping 2 × 2, which was fixed to a single row.
  - **Not tested:** Safari, Firefox, touch devices, screen readers and the live site.

## 2026-12-15: Final assignment Round 2A — dashboard filters, KPI integration and map interaction

- **Asked (round prompt, verbatim):**

  ```text
  Round 2A — Dashboard Filters, KPI Integration, and Map Interaction
  Continue developing the existing College-Town Home Sales dashboard.
  Repository: `jiisuuann/campustown-home-sales-claude`
  Session branch: `claude/eager-dirac-vqyqvr`
  Synchronize the existing session branch with the latest remote `main`, including merged PR #4 (`d20262f0680af57c105ee95aefda0f0c807ce455`).
  Read the relevant project instructions, data description, existing implementation, and validation records.
  Do not rebuild the website.
  1. Objective
  Implement and strengthen the following required features from the final course assignment:

  * F1: Dashboard filters and dynamically updated KPIs.
  * F2: Interactive map connected to relevant analytical results.
  * F3: Non-price range filters with draggable minimum and maximum slider handles and synchronized numeric inputs.
  * F4: Property-feature filters for garage, basement, and fireplace, including unknown values.

  Reuse the components and interaction patterns developed in previous rounds wherever possible.
  2. Scope and Preservation
  Preserve:

  * All official Q1–Q6 calculations and fixed answers.
  * All official Q7–Q10 calculations, independent controls, charts, and reset behavior.
  * The corrected Q6 property-tax burden formula.
  * The existing Q10 local map, county boundaries, and geographic assets.
  * The existing exploratory E1–E9 analyses and their question-specific rules.
  * Existing light/dark mode and responsive behavior.
  * Original datasets.
  * Previous development and validation records.

  The new common dashboard filters must affect the main exploratory dashboard, its map, KPIs, and relevant visualizations.
  They must NOT affect official Q1–Q6 or official Q7–Q10.
  Do not silently change the analytical definitions or question-specific controls of E1–E9. Clearly distinguish global exploration controls from independent analysis controls.
  3. Common Filter Panel
  Add a unified filter panel at the top of the existing main exploratory dashboard.
  Keep the current overall page structure. Do not introduce a permanent left sidebar in this round.
  Basic filters — always visible
  Provide:

  * Campus area / university.
  * City and state.
  * Sale year.
  * Bedroom count.
  * Sale price range.

  Include an "All" or "Any" option wherever appropriate.
  Campus and city selections must remain geographically consistent.
  For example:

  * Selecting a campus area should restrict the available cities to those associated with that campus area.
  * Selecting a city should synchronize the corresponding geographic selection.
  * Do not leave conflicting or impossible campus/city combinations active.

  Reuse the existing map selection controls instead of maintaining redundant geographic selection systems.
  Bedroom filtering must support every bedroom count present in the dataset, including uncommon values.
  Clearly distinguish an exact bedroom-count selection from any optional minimum-bedroom selection. Do not introduce ambiguous semantics.
  Price range
  Reuse the price-range control patterns established in Q8:

  * Dual-handle slider.
  * Synchronized minimum and maximum numeric inputs.
  * Arbitrary exact numeric input.
  * Clear display of the active price range.

  Use the existing valid-price scope of $10,000–$5,000,000, inclusive, for the main exploratory dashboard.
  If users enter a reversed range:

  * Preserve their inputs.
  * Display a clear validation message.
  * Do not automatically swap the values.
  * Do not show stale results as if they match the invalid selection.

  4. Collapsible Advanced Filters
  Add an expandable and collapsible section labeled "Advanced filters" below the basic filters.
  The advanced section must include all three non-price range filters:
  A. Living area

  * Use the dataset's living-area field.
  * Unit: square feet.
  * Provide a dual-handle range slider and synchronized minimum and maximum numeric inputs.

  B. Distance to campus

  * Use the original `miles_to_campus` field.
  * Unit: miles.
  * Provide a dual-handle range slider and synchronized minimum and maximum numeric inputs.
  * Do not calculate replacement distances from map coordinates.

  C. Year built

  * Use the original year-built field.
  * Provide a dual-handle range slider and synchronized minimum and maximum numeric inputs.
  * Accept integer years.

  Shared requirements for non-price ranges

  * Both minimum and maximum handles must be draggable.
  * Both numeric inputs must be editable.
  * Slider and numeric input values must stay synchronized.
  * Numeric inputs must support appropriate exact values without unnecessary snapping.
  * Boundaries are inclusive.
  * Determine range limits from the actual dataset and documented data semantics.
  * Do not invent arbitrary limits or remove unusual values without documenting the reason.
  * Choose appropriate slider scales based on the actual distributions.
  * Explain reversed ranges and invalid values.
  * Support keyboard interaction and accessible labels.
  * Display units clearly.

  Important missing-data behavior:
  When a non-price range filter is inactive or at its unrestricted default, it should not silently exclude records simply because that field is missing.
  When a user actively restricts a range, records without a usable value for that field cannot satisfy that restriction.
  Make the distinction explicit in the implementation and methodology.
  Inspect the original data before settling any additional treatment of implausible or unusual values.
  Collapsing the advanced panel must not reset or deactivate its filters. Show an active-filter count or another clear indication when hidden advanced filters remain active.
  5. Property-Feature Filters
  Inside the advanced filter panel, add independent controls for:

  * Garage.
  * Basement.
  * Fireplace.

  Each feature must support four states:

  * Any
  * Yes
  * No
  * Unknown

  Use compact segmented controls or an equivalent accessible interface consistent with the existing design.
  Use the documented encoding of each source field.
  Important:

  * Unknown or blank values must remain distinct from No.
  * Do not convert missing values to false.
  * Any must include Yes, No, and Unknown.
  * Multiple active feature filters must combine correctly with one another and with the other dashboard filters.

  Inspect and document the actual source values before implementing the mapping.
  If the browser-ready JSON currently loses any necessary distinctions between missing and explicit negative values, correct the data-generation logic while preserving the original CSV.
  6. Unified Filter State
  Create or extend a single coherent state model for the common exploratory dashboard filters.
  The state should include:

  * Campus area.
  * City.
  * Sale year.
  * Bedroom count.
  * Minimum and maximum sale price.
  * Living-area range.
  * Campus-distance range.
  * Year-built range.
  * Garage status.
  * Basement status.
  * Fireplace status.

  All relevant exploratory dashboard components should derive their results from the same filtered transaction set.
  Use AND logic across independent active filter categories.
  Avoid maintaining conflicting copies of filter values in the map, dropdowns, sliders, and KPI calculation functions.
  Provide:

  * A prominent "Reset all filters" control.
  * A concise summary of active filters.
  * A visible matching-sales count.
  * Clear empty-result handling.

  Resetting the common filters must not reset the independent Q7–Q10 controls.
  Prepare the filter-state structure for serialization and restoration through URL parameters in Round 2B, but do not implement URL sharing yet.
  7. KPI Integration
  Keep the existing four main exploratory KPIs.
  Do not add new KPI cards in this round.
  The four KPIs are:

  1. Matching sales count.
  2. Median sale price.
  3. Median price per square foot.
  4. Median distance to campus.

  All four must update dynamically whenever a relevant common filter or geographic selection changes.
  Calculation rules:
  Matching sales
  Count all transactions satisfying the active common filter conditions and the exploratory dashboard's valid-price rule.
  Median sale price
  Calculate the median sale price among the matching transactions.
  Median price per square foot
  Calculate price per square foot for each matching transaction with a usable, strictly positive living area.
  Then calculate the median of those individual transaction-level values.
  Do not divide the median sale price by the median living area.
  Median distance to campus
  Calculate the median of the original `miles_to_campus` values among matching transactions with a recorded usable distance.
  Exclude missing metric values only from the applicable KPI calculation, not automatically from the overall matching-sales count.
  Where useful, expose the number of observations used in a KPI through supporting text or tooltips.
  When no transactions match:

  * Matching sales must display 0.
  * Median-based KPIs must display "Unavailable" or an equivalent clear label.
  * Do not display $0 or 0 miles as a substitute for a missing median.

  8. Interactive Map Integration
  Extend the existing primary geographic map so it reflects the unified exploratory filter state.
  Preserve its existing national, state, city, and campus exploration behavior.
  Required interactions:

  * Selecting a geographic region on the map updates the relevant geographic filters and the matching results.
  * Changing geographic dropdowns updates the map selection.
  * Changing non-geographic filters updates relevant map counts, markers, and summaries.
  * KPI values and relevant exploratory charts reflect the same filtered transaction set.
  * Changing filters must not unexpectedly reset unrelated filter selections.

  Use the existing rendering and aggregation strategy where possible to maintain performance.
  For regions without matching transactions:

  * Do not imply that transactions are present.
  * Preserve sufficient geographic context for users to change their selection.
  * Clearly communicate that there are no matching sales.

  Avoid excessive map zooming or camera movement when users adjust non-geographic filters.
  Do not change the independent Q10 local map.
  Campus landmark markers remain deferred until a later design-improvement round.
  9. Exploratory Visualization Integration
  Connect the existing main exploratory price-distribution chart and other directly associated dashboard visualizations to the common filtered transaction set.
  Ensure:

  * Histogram counts reconcile with matching transactions.
  * Chart labels and summaries reflect the active scope.
  * Geographic and property filters produce consistent results.
  * Empty states replace stale chart content.
  * Chart tooltips and labels remain readable.

  Preserve the independent E1–E9 analytical sections and their existing definitions unless a minimal integration change is required.
  Before implementation, explicitly identify which visualizations will respond to the common filters and which will retain independent controls.
  The distinction must also be understandable to website visitors.
  10. Design and Accessibility
  Follow the approved design direction:

  * Top filter panel.
  * Always-visible basic filters.
  * Collapsible advanced filters.
  * All three non-price range controls.
  * Existing four KPI cards.
  * Compact and consistent property-feature selectors.

  Reuse the current visual language, typography, spacing, colors, and control styles.
  Ensure:

  * Clear visual distinction between active and inactive filters.
  * Visible keyboard focus states.
  * Meaningful input labels and accessible control names.
  * Comfortable slider handle sizes.
  * Proper light/dark theme support.
  * Responsive behavior on desktop, tablet, and phone.
  * No horizontal page scrolling on narrow screens.

  This round should focus on functional integration, not a full visual redesign.
  11. Independent Validation
  Create a focused validation script:
  `scripts/validate_dashboard_filters.py`
  Use pandas or SQL on the original CSV to independently calculate expected filtered transaction counts and the four KPI values.
  Do not derive the independent validation formula by copying the website's JavaScript.
  Test representative combinations, including:

  * Default unrestricted geographic and property filters.
  * A campus area containing multiple cities.
  * A single city.
  * Sale year and exact bedroom count.
  * Inclusive price-range boundaries.
  * Living-area restriction.
  * Campus-distance restriction.
  * Year-built restriction.
  * Each feature's Yes, No, and Unknown states.
  * Several combined filters.
  * Missing-value behavior.
  * Empty-result combinations.

  Include a focused browser check covering:

  * Expected versus observed filtered counts and KPI values.
  * Map-to-dropdown synchronization.
  * Dropdown-to-map synchronization.
  * Map and chart updates after property filters change.
  * Both handles of each non-price range slider.
  * Numeric input and slider synchronization.
  * Reversed and invalid ranges.
  * Advanced filter collapse and reopen behavior.
  * Preservation of active hidden filters.
  * Reset-all behavior.
  * Dark theme and responsive phone layout.

  Regression checks:

  * Q1–Q6 remain unchanged.
  * Q7–Q10 retain independent controls and correct results.
  * Q10's local map remains functional.
  * E1–E9 continue to work.
  * Original source datasets remain unchanged.

  Report exactly what was tested and what was not tested.
  12. Documentation and Git Workflow
  Append new entries to:

  * `AGENT_LOG.md`
  * `docs/EXPERIMENT_LOG.md`
  * `docs/VALIDATION.md`

  Preserve all existing entries.
  Record:

  * This exact prompt.
  * Approved design decisions.
  * Actual source field encodings.
  * Filter semantics and missing-value treatment.
  * KPI formulas.
  * Map synchronization behavior.
  * Validation results.
  * Issues found and fixes made.
  * Known limitations.

  Update the relevant README and methodology sections.
  Commit using:
  `feat: expand dashboard filters and KPI integration`
  Push to the existing session branch.
  Open a new pull request targeting main.
  Do not merge or delete the branch.
  13. Scope Boundary
  Do not implement the following in this round:

  * URL-based filter sharing.
  * Side-by-side geographic comparison.
  * General sortable table functionality.
  * Insights essays.
  * Campus landmark research and markers.
  * Full-page visual redesign.
  * Separate design-polish rounds.

  These belong to subsequent rounds.
  14. Plan Before Implementation
  First inspect the current code and the original dataset.
  Present a concise implementation plan explaining:

  1. The existing components you will reuse.
  2. The unified filter-state architecture.
  3. Actual data ranges and missing-value counts for living area, distance, and year built.
  4. Actual garage, basement, and fireplace encodings.
  5. Which existing dashboard components will respond to the common filters.
  6. How map and dropdown interactions will stay synchronized.
  7. Any analytical or design decisions requiring my approval.

  Keep the plan focused. Avoid unnecessary repository-wide scans, large raw-data dumps, or repeated tool-output retrieval.
  Wait for my approval before modifying project files.
  ```

- **Agent proposed a plan:**
  - The plan reused the map selection, the Q8 range pattern, the KPI cards and the segmented buttons, with one `FILTERS` state.
  - It listed the actual ranges and encodings and said which components respond to the filters.
  - It asked for six decisions:
    1. exact bedroom count only;
    2. use `has_garage` and document its conflicts with `garage_spaces`;
    3. keep all positive living areas;
    4. a range is active only when narrower than the data extent;
    5. sale year "Any" includes the 6 undated sales;
    6. a full-width panel at the top of the geographic section with a collapsible advanced part.

- **Approved (verbatim):**

  ```text
  Approved. Proceed with all six recommended decisions and the proposed Round 2A implementation plan.

  One clarification: keep the city-level price comparison chart across all cities, applying non-geographic filters and highlighting the selected geography. Clearly label its analytical scope so visitors understand why it differs from the geographically filtered KPIs and histogram.

  Document the garage-field inconsistencies, unusual living-area values, and missing-value treatment without silently modifying the source data.

  Complete the planned independent validation and regression checks, preserve the existing logs, and open a new PR using the previously specified commit message.

  Do not merge or start Round 2B.
  ```

- **Design decisions recorded:**
  - The six recommendations above, as approved.
  - The city chart covers all 18 cities with the non-geographic filters and highlights the selection, with a visible scope note.
  - Source data is not modified; anomalies are documented in the README, `docs/EXPERIMENT_LOG.md` and `docs/VALIDATION.md`.

- **Agent produced:**
  - `index.html`: the filter panel (basic filters, collapsible advanced filters, matching count, active-filter summary, reset all). The campus and city menus moved into it; scope text was added to the city chart, the price distribution and the E1–E9 intro.
  - `css/styles.css`: panel layout, active and error states, the advanced-filter badge, hollow markers for towns with no matches, and the "Unavailable" KPI style, for both themes and phone widths.
  - `js/app.js`:
    - unified state (`FILTERS`, `FILTER_DEFAULTS`, `filtersToObject` and `filtersFromObject`);
    - a generic two-handle range control (`RANGES`, `buildRange`);
    - validation (`rangeError`) and `rangeActive`;
    - `nonGeoTest` and `refreshDashboard`;
    - the map split into camera (`zoomToSelection`) and dots (`setDots`);
    - KPIs, the city chart and the histogram rewired to the filtered set;
    - `window.dashboardResults` for checking.
  - `scripts/validate_dashboard_filters.py`. README and page data notes updated.

- **Checked or changed:**
  - **pandas vs website:** 1,211 values and checks across 29 filter combinations plus interaction and regression checks, with 0 failures.
  - **Bug fixed:** a blank range input threw a console error in the active-filter summary. Fixed and rechecked.
  - **Regression:** Q1–Q10 unchanged, the Q10 map works, E1–E9 render, and the dataset files are unchanged by SHA-256.
  - **Layout:** dark-mode and 390 px phone screenshots checked.
  - **Not tested:** Safari, Firefox, touch devices, screen readers and the live site.

## 2026-12-15: Final assignment Round 2B — URL sharing, geographic comparison and sortable tables

- **Asked (round prompt, verbatim):**

  ```text
  Proceed with Round 2B, implementing required features F5–F7 from the assignment.

  * URL sharing: Serialize all common dashboard filters into the URL, including advanced filters. Restore the same state and results on reload or when opening a shared link. Add a Copy Link button and handle invalid parameters gracefully.
  * Geographic comparison: Add an independent side-by-side comparison of two cities or two campus areas. Show the existing four KPIs for each, with a clear comparative visualization. Use identical analytical rules and non-geographic filter conditions for both sides.
  * Sortable tables: Make analytical table headers clickable, supporting ascending and descending sorting, correct numeric ordering, missing-value handling, and accessible sort indicators.

  Reuse existing components and follow the established analytical rules and design language. Preserve Q1–Q10 and all existing functionality.
  Run focused independent validation and browser checks, append the results to the existing logs, and preserve pending design items.
  Commit as `feat: add comparison and sharing features`, open a PR, and merge and verify Pages deployment if all checks pass.
  Proceed directly without a separate planning approval unless a material analytical ambiguity or blocker arises. Report results concisely.
  ```

- **Decisions made without a separate plan approval (none was a material analytical ambiguity):**
  - URL parameters are readable, and only non-default filters are written. Invalid values are ignored and listed, and valid ones are still applied.
  - A link whose city belongs to a different campus uses the city. A reversed range is restored as typed and paused.
  - The comparison uses only the non-geographic filters, so both sides follow identical rules. It defaults to the two places with the most valid-price sales.
  - Sorting puts missing values last in both directions, keeps total rows at the bottom, and orders labels such as months and bands by their real order.

- **Produced:**
  - In `js/app.js`: `kpisOf`, the URL module (`filtersToParams`, `filtersFromParams`, `restoreFromURL`, `copyLink`), the comparison (`CMP`, `renderCompare`, `pairedKpiChart`, `window.compareResults`), and sortable `table()`.
  - A Compare section and a Copy link button in `index.html`, plus styles in `css/styles.css`.
  - `scripts/validate_comparison.py`, and README bullets.

- **Checked or changed:**
  - **pandas vs website:** 8 comparison cases, including two with an empty side, all match.
  - **Browser:** 29 URL round trips, invalid-link handling, Copy link with and without the clipboard, and sorting across Q1–Q10 and E-tables: 357 checks, 0 failures.
  - **Regression:** 1C (1,820) and 2A (1,211) checks, 0 failures. Official results unchanged, and the dataset files unchanged by SHA-256.
  - **Agent mistake caught:** on a phone-width screenshot I saw the comparison chart clipping a KPI label. It was fixed with a stacked layout and rechecked. I also removed a check of my own that could never fail.
  - **Not tested:** Safari, Firefox, touch devices and screen readers.

## 2026-12-16: Final design improvements — rounds 4A, 4B and 4C

- **Asked (round prompt, verbatim; two reference images attached: a monochrome analytics dashboard and a minimal editorial landing page with dotted-hand graphics):**

  ```text
  Implement the final design improvements using the two attached images as visual references.
  The desired direction is a refined, minimal, monochrome housing analytics application, combining an editorial landing page with a professional dashboard.
  Complete the following three design rounds sequentially, with a separate commit for each.
  Round 4A — Information Architecture

  * Organize the website into six views: Overview, Explore, Compare, Analysis, Insights, and Methods.
  * Introduce sidebar navigation for the dashboard and responsive navigation for mobile.
  * Remove E1–E9 from the final user-facing website, preserving their development history in Git.
  * Keep Q1–Q10 clearly numbered and easily accessible.
  * Improve KPI placement, dashboard layout, and collapsible data tables.

  Commit: `design: round 1 - information architecture`
  Round 4B — Visual Identity

  * Follow the attached references: monochrome palette, refined sans-serif typography, subtle borders, minimal shadows, and restrained spacing.
  * Create an editorial landing page with a geographically accurate dotted map graphic.
  * Restyle charts, maps, controls, and cards consistently.
  * Maintain clear data distinctions and readable light and dark themes.
  * Resolve the recorded map contrast issue.

  Commit: `design: round 2 - visual identity`
  Round 4C — Interaction and Polish

  * Refine responsive layouts, table readability, navigation, accessibility, and interaction details.
  * Add campus landmark markers only if their actual coordinates can be verified and documented. Otherwise, defer them.
  * Correct outdated descriptions and inconsistent terminology.
  * Preserve all official calculations, required features, shared-link restoration, and existing validation results.

  Commit: `design: round 3 - interaction refinement`
  Prepare the Insights view for the two essays I will provide separately.
  Reuse the existing implementation. Do not introduce an unnecessary framework or rebuild the analytical engine.
  Complete all three rounds without intermediate approval. Prioritize assignment requirements over optional decorative features.
  Run focused regression and browser checks after the improvements, document the three design iterations separately, preserve the commit history, and open one PR for final review. Do not merge yet.
  Keep your progress reports concise.
  ```

- **Round 4A (information architecture), produced:** six hash-routed views with a sidebar (a drawer on phones), Q1–Q10 sub-navigation and an index on Overview, E1–E9 removed from the site (kept in Git history), a KPI row above the Explore map, collapsible data tables with live row counts, and Insights placeholders for the two essays.
- **Round 4A, checked:**
  - All earlier browser checks still pass (Q1–Q6, Q7–Q10: 1,820, dashboard, Round 2B: 357), apart from the deliberately replaced E1–E9 checks.
  - The new navigation check passes: 47 checks, 0 failures.
  - **Agent mistake caught:** an over-broad text replacement while deleting E-only helpers also removed a same-named helper inside the URL parser. I saw it in the diff and restored it before any test ran.

- **Round 4B (visual identity), produced:**
  - A monochrome token system for light and dark, with every data mark at 3:1 or more on its background; categories differ by outline and dash instead of hue.
  - Inter and JetBrains Mono type, KPI cards in the reference style, and pill controls.
  - An editorial landing page whose dotted map is built from the us-atlas outlines and the data's city coordinates.
  - A restyle of all charts and maps.
  - The fix for the recorded map-contrast issue: the lightest price dot vs the selected-state fill went from 1.59:1 to 3.85:1 in light mode, and from 1.89:1 to 4.6:1 in dark mode.
- **Round 4B, checked:**
  - All regressions were re-run (see VALIDATION).
  - Screenshots of every view and Q card were reviewed in both themes.
  - **Mistake caught in review:** the comparison KPI cards kept an old padding that inset their new footer band. It was spotted in the screenshot and fixed.

- **Round 4C (interaction and polish), produced:** an Analysis scroll-spy, accessible Q-link names, a skip link that keeps the view, more readable tables (zebra rows, sticky first column on phones), phone layout fixes, consistent wording ("Explore filters", "city", "campus area"), and README updates, including where to paste the two essays.
- **Round 4C, campus landmarks:** deferred and documented. The data description names only 8 of the 11 landmarks and gives no coordinates, and estimating them is not allowed.
- **Round 4C, checked:**
  - All checks pass on the final code: 234, 231, 1,820, 1,211 and 357 earlier checks, plus 57 new navigation and accessibility checks.
  - **Agent mistake caught:** the round 1 skip link used `#main`, which the new hash router treated as an unknown view and sent to Overview. The new keyboard check exposed it, and it now only moves focus.
- **Status:** one PR for final review, not merged.

## 2026-12-16: Insights essays

- **Asked (verbatim):**

  ```text
  Complete the Insights page according to Part 2 of the assignment. Each essay must be 150–300 English words.
  P1 — Data Quality

  * Focus on issue #3, implausible sale prices, from "Five things that will bite you" in the data description sheet.
  * Use the $81,510,000 Athens sale as the central example.
  * Compare all sales, exclusion of the largest outlier, and application of the valid price range.
  * Discuss changes in mean, median, mean–median gap, and city ranking.
  * Explain the analytical implications and why the original dataset was preserved.
  * Include a before-and-after visualization and a compact comparison table, consistent with the current design system.

  P2 — Working with a Coding Agent

  * Compare this project's agent-assisted workflow with traditional pandas or SQL analysis in Jupyter.
  * Discuss the benefits of implementing interactive visualizations, linked filters, and iterative design improvements.
  * Use the actual Q6 calculation error and its subsequent correction and validation as a concrete example.
  * Present a hybrid approach as a proposed preference: human-led analytical decisions and verification, with AI-assisted implementation.
  * Base the essay on the actual session history and development logs. Do not invent personal experiences, opinions, or time savings.

  Use clear, natural academic English rather than promotional language. Verify all numerical claims against the dataset and existing analysis results.
  Integrate both essays into the Insights view, remove all placeholders, and check their presentation in both themes and mobile layouts.
  Commit as `feat: complete analytical insights` and open a PR for my review. Do not merge until I approve the essays.
  ```

- **Produced:**
  - Essay 1, "One sale and the meaning of an average" (267 words), with a before-and-after dumbbell chart and a comparison table for Athens, GA in three scenarios: all sales, the $81,510,000 sale removed, and the valid price range.
  - Essay 2, "Working with a coding agent" (285 words), based on this log, `docs/EXPERIMENT_LOG.md` and `docs/VALIDATION.md`, with the Q6 error and its correction as the example and a hybrid approach as the proposal.
  - Every number in both essays is filled in from the data on page load. `scripts/validate_insights.py` recomputes them with pandas.
- **Checked:**
  - 375 checks of the browser values against pandas, word counts, placeholders, console errors and layout (both themes, 1,440 px and 390 px): 0 failures. All earlier regressions still pass.
  - **Mistake caught:** the first layout put the table in a narrow side column, which cut off the rank columns; the screenshot showed it, and the figure moved below the text. Also, one regression run wrote its output files into the repository because of a wrong folder argument; `git status` showed them and they were deleted before committing.
- **Status:** PR opened for review; not merged until the essays are approved.

## 2026-12-16: Insights essays approved, one revision

- **Asked (verbatim):**

  ```text
  Both essays are approved, with one minor revision.

  In P2, replace “Based on this history, the proposed approach is a hybrid one.” with “Based on this experience, I prefer a hybrid approach.”

  Keep the remaining content and visualizations unchanged. Commit the revision, merge PR #8 using a merge commit, preserve the session branch, and confirm successful GitHub Pages deployment.
  ```

- **Produced:** the one sentence in Essay 2 was replaced as written; nothing else changed. Essay 2 is now 283 words. This first-person preference is the user's own wording.
- **Checked:** the Insights check passes again (375 checks, 0 failures; word counts 267 and 283).
- **Status:** PR #8 merged with a merge commit; session branch kept.

## 2026-12-16: Submission finalization (Part 5)

- **Asked (verbatim):**

  ```text
  Finalize the repository for submission according to Part 5 of the assignment.

  * Replace the README template title with "College-Town Home Sales" and remove the entire "Start here" section.
  * Update outdated descriptions to match the final six-view site, Q1–Q10, P1–P2, data rules, and implementation.
  * Clearly identify Claude Code and the exact model used.
  * Keep the live site link and relevant documentation links.
  * Preserve all development logs, validation records, datasets, and commit history.
  * Commit as `docs: finalize submission`, merge, and confirm deployment.

  Do not change the website design or analytical functionality. I will rename the repository separately.
  ```

- **Produced:**
  - README rewritten for submission: the title is "College-Town Home Sales", and the template's "Start here" section and the empty "Who did what" placeholder are removed.
  - New README sections describe the six views, Q1–Q10 with the rows each question uses, the P1–P2 essays, the data rules, the implementation and how the numbers are checked, with links to the documentation. The live site link is kept.
  - The README names the agent and model: Claude Code (Anthropic) using Claude Opus 5.5, in one cloud session on `claude/eager-dirac-vqyqvr`. It notes that the first Part 1 chart predates this session.
  - `scripts/README.md` now lists every script. The header comment of `js/app.js` was updated.
  - No design, calculation, dataset or log content was changed.
- **Checked:**
  - The model was read from the session's own metadata (configured and last-served model are the same).
  - Every number in the README is one already validated in `docs/VALIDATION.md`.
  - The Q1–Q3 (234), navigation (57) and Insights (375) checks still pass, and the dataset hashes are unchanged.
- **Status:** merged into main.

## 2026-12-16: Repository renamed to college-town-home-sales

- **Asked (verbatim):**

  ```text
  I renamed the repository to `college-town-home-sales`.

  * Update the Git remote and active repository and website links to the new name.
  * Set the repository's About website URL to https://jiisuuann.github.io/college-town-home-sales/ as explicitly required by the assignment.
  * Preserve historical logs, commits, PRs, and the existing session branch.
  * Commit and publish the updated site.
  * Verify the new repository URL, GitHub Pages deployment, and README links.

  Do not change the design, essays, calculations, or analytical functionality.
  ```

- **Produced:**
  - The Git remote now points to `https://github.com/jiisuuann/college-town-home-sales`.
  - The README's live site link is now `https://jiisuuann.github.io/college-town-home-sales/`. No other active link used the old name: `index.html`, `js/app.js`, the scripts and the workflow contain no repository URL.
  - Mentions of `campustown-home-sales-claude` inside earlier log entries are verbatim prompts and history, so they were kept unchanged.
- **Checked:**
  - The repository's About website already read `https://jiisuuann.github.io/college-town-home-sales/` before this change, so it was confirmed rather than edited.
  - The GitHub Pages deployment and the new links were verified after the merge.
- **Status:** merged into main; the session branch `claude/eager-dirac-vqyqvr` is kept.

Add a dated entry each time you work with your AI coding agent, with the newest entry at the bottom. Each entry records what you asked the agent, what it produced, and what you checked or changed. Paste your key prompts in exactly as you typed them. Include at least one time the agent got something wrong, and how you caught it.

Copy this outline for each entry:

```markdown
## YYYY-MM-DD: What you worked on

- **Asked:** "Paste your prompt here."
- **Agent produced:** What it made or changed.
- **Checked or changed:** How you checked it, and what you fixed.
```
