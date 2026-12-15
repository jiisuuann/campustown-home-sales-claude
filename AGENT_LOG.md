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

Add a dated entry each time you work with your AI coding agent, with the newest entry at the bottom. Each entry records what you asked the agent, what it produced, and what you checked or changed. Paste your key prompts in exactly as you typed them. Include at least one time the agent got something wrong, and how you caught it.

Copy this outline for each entry:

```markdown
## YYYY-MM-DD: What you worked on

- **Asked:** "Paste your prompt here."
- **Agent produced:** What it made or changed.
- **Checked or changed:** How you checked it, and what you fixed.
```
