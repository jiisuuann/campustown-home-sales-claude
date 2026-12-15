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

Add a dated entry each time you work with your AI coding agent, with the newest entry at the bottom. Each entry records what you asked the agent, what it produced, and what you checked or changed. Paste your key prompts in exactly as you typed them. Include at least one time the agent got something wrong, and how you caught it.

Copy this outline for each entry:

```markdown
## YYYY-MM-DD: What you worked on

- **Asked:** "Paste your prompt here."
- **Agent produced:** What it made or changed.
- **Checked or changed:** How you checked it, and what you fixed.
```
