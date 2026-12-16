# Validation log

Independent checks of the website's analytical answers. Each round adds a section; earlier sections are kept.

**Method.** *Expected* values come from `scripts/validate_official_q1_q3.py`, which reads the original `data/college_town_home_sales.csv` with pandas (`zipcode`, `county_fips`, `parcel_number` as text). It does not use the site's JSON or JavaScript. *Observed* values are the unrounded results the page computes in the browser (`window.officialResults`), read with Playwright (Chromium). A value passes when the two agree to a relative tolerance of 1e-6; counts and ranks must match exactly. Ranks use competition ranking (ties share the best rank, `1, 2, 2, 4`) on unrounded values.

## Round 1A — 2026-12-15: official questions Q1–Q3

**Result: 234 of 234 values match; 0 mismatches. Overall status: PASS.**

Rows: 35,442 in total; 35,371 with a valid price ($10,000–$5,000,000 inclusive).

### Headline answers

| Question | Expected (pandas) | Observed (website) | Status |
|---|---|---|---|
| Q1 highest median (valid prices) | Davis, CA, $889,000 | Davis, CA, $889,000 | PASS |
| Q2 largest mean-over-median gap (all rows) | Athens, GA, 32.8046% | Athens, GA, 32.8046% | PASS |
| Q3 cities that change rank | Athens, GA, Madison, WI, State College, PA | Athens, GA, Madison, WI, State College, PA | PASS |

Ties: Q1 top has no tie; Q2 top has no tie. No two cities share a median (Q1), gap (Q2) or mean (Q3) in this data, so every rank is distinct.

Q2 explanation evidence (pandas): largest sale $81,510,000; 4 sales above $5,000,000 and 5 below $10,000; mean without the largest sale $462,575.39, gap without it 25.02%; gap with valid prices only 23.15%. The website's explanation states the same figures.

### Q1 — median sale price by city, valid prices

| Rank | City | Sales exp. | Sales obs. | Median exp. | Median obs. | Status |
|---:|---|---:|---:|---:|---:|---|
| 1 | Davis, CA | 941 | 941 | $889,000 | $889,000 | PASS |
| 2 | Pittsboro, NC | 92 | 92 | $876,985.50 | $876,985.50 | PASS |
| 3 | Chapel Hill, NC | 2,705 | 2,705 | $734,000 | $734,000 | PASS |
| 4 | Charlottesville, VA | 2,759 | 2,759 | $613,000 | $613,000 | PASS |
| 5 | Middleton, WI | 645 | 645 | $611,000 | $611,000 | PASS |
| 6 | Carrboro, NC | 205 | 205 | $605,000 | $605,000 | PASS |
| 7 | Ann Arbor, MI | 3,007 | 3,007 | $572,000 | $572,000 | PASS |
| 8 | Newberry, FL | 152 | 152 | $439,995 | $439,995 | PASS |
| 9 | State College, PA | 1,348 | 1,348 | $430,000 | $430,000 | PASS |
| 10 | Madison, WI | 5,061 | 5,061 | $421,000 | $421,000 | PASS |
| 11 | Savoy, IL | 247 | 247 | $402,700 | $402,700 | PASS |
| 12 | West Lafayette, IN | 1,559 | 1,559 | $379,900 | $379,900 | PASS |
| 13 | Athens, GA | 2,805 | 2,805 | $370,000 | $370,000 | PASS |
| 14 | Gainesville, FL | 5,467 | 5,467 | $350,000 | $350,000 | PASS |
| 15 | Iowa City, IA | 1,909 | 1,909 | $342,000 | $342,000 | PASS |
| 16 | Lafayette, IN | 3,053 | 3,053 | $260,000 | $260,000 | PASS |
| 17 | Champaign, IL | 2,285 | 2,285 | $240,000 | $240,000 | PASS |
| 18 | Urbana, IL | 1,131 | 1,131 | $229,900 | $229,900 | PASS |

### Q2 — mean vs median, all rows

| Rank | City | Mean exp. | Mean obs. | Median exp. | Median obs. | Gap % exp. | Gap % obs. | Status |
|---:|---|---:|---:|---:|---:|---:|---:|---|
| 1 | Athens, GA | $491,376.90 | $491,376.90 | $370,000 | $370,000 | 32.8046 | 32.8046 | PASS |
| 2 | Charlottesville, VA | $795,161.45 | $795,161.45 | $615,000 | $615,000 | 29.2945 | 29.2945 | PASS |
| 3 | Middleton, WI | $709,295.40 | $709,295.40 | $611,000 | $611,000 | 16.0876 | 16.0876 | PASS |
| 4 | Champaign, IL | $277,275.70 | $277,275.70 | $240,000 | $240,000 | 15.5315 | 15.5315 | PASS |
| 5 | Gainesville, FL | $403,359.09 | $403,359.09 | $350,000 | $350,000 | 15.2455 | 15.2455 | PASS |
| 6 | Ann Arbor, MI | $656,991.99 | $656,991.99 | $571,000 | $571,000 | 15.0599 | 15.0599 | PASS |
| 7 | Iowa City, IA | $389,733.99 | $389,733.99 | $342,000 | $342,000 | 13.9573 | 13.9573 | PASS |
| 8 | Chapel Hill, NC | $837,117.08 | $837,117.08 | $735,000 | $735,000 | 13.8935 | 13.8935 | PASS |
| 9 | Madison, WI | $477,144.44 | $477,144.44 | $421,000 | $421,000 | 13.3360 | 13.3360 | PASS |
| 10 | Newberry, FL | $497,059.61 | $497,059.61 | $439,995 | $439,995 | 12.9694 | 12.9694 | PASS |
| 11 | State College, PA | $473,504.15 | $473,504.15 | $430,000 | $430,000 | 10.1172 | 10.1172 | PASS |
| 12 | Davis, CA | $976,896.14 | $976,896.14 | $889,000 | $889,000 | 9.8871 | 9.8871 | PASS |
| 13 | West Lafayette, IN | $416,652.09 | $416,652.09 | $379,900 | $379,900 | 9.6741 | 9.6741 | PASS |
| 14 | Pittsboro, NC | $954,456.85 | $954,456.85 | $876,985.50 | $876,985.50 | 8.8338 | 8.8338 | PASS |
| 15 | Lafayette, IN | $282,796.66 | $282,796.66 | $260,000 | $260,000 | 8.7679 | 8.7679 | PASS |
| 16 | Urbana, IL | $246,548.81 | $246,548.81 | $229,900 | $229,900 | 7.2418 | 7.2418 | PASS |
| 17 | Savoy, IL | $420,053.16 | $420,053.16 | $402,700 | $402,700 | 4.3092 | 4.3092 | PASS |
| 18 | Carrboro, NC | $612,494.66 | $612,494.66 | $601,250 | $601,250 | 1.8702 | 1.8702 | PASS |

### Q3 — rank by mean sale price, all rows vs valid prices

| City | Mean all | Rank all exp./obs. | Mean valid | Rank valid exp./obs. | Change exp./obs. | Status |
|---|---:|---:|---:|---:|---:|---|
| Davis, CA | $976,896.14 | 1 / 1 | $976,896.14 | 1 / 1 | +0 / +0 | PASS |
| Pittsboro, NC | $954,456.85 | 2 / 2 | $954,456.85 | 2 / 2 | +0 / +0 | PASS |
| Chapel Hill, NC | $837,117.08 | 3 / 3 | $823,824.21 | 3 / 3 | +0 / +0 | PASS |
| Charlottesville, VA | $795,161.45 | 4 / 4 | $759,055.10 | 4 / 4 | +0 / +0 | PASS |
| Middleton, WI | $709,295.40 | 5 / 5 | $709,295.40 | 5 / 5 | +0 / +0 | PASS |
| Ann Arbor, MI | $656,991.99 | 6 / 6 | $653,387.56 | 6 / 6 | +0 / +0 | PASS |
| Carrboro, NC | $612,494.66 | 7 / 7 | $621,410.15 | 7 / 7 | +0 / +0 | PASS |
| Newberry, FL | $497,059.61 | 8 / 8 | $497,059.61 | 8 / 8 | +0 / +0 | PASS |
| Madison, WI | $477,144.44 | 10 / 10 | $477,144.44 | 9 / 9 | +1 / +1 | PASS |
| State College, PA | $473,504.15 | 11 / 11 | $474,550.16 | 10 / 10 | +1 / +1 | PASS |
| Athens, GA | $491,376.90 | 9 / 9 | $455,638.72 | 11 / 11 | -2 / -2 | PASS |
| Savoy, IL | $420,053.16 | 12 / 12 | $420,053.16 | 12 / 12 | +0 / +0 | PASS |
| West Lafayette, IN | $416,652.09 | 13 / 13 | $416,652.09 | 13 / 13 | +0 / +0 | PASS |
| Gainesville, FL | $403,359.09 | 14 / 14 | $394,709.42 | 14 / 14 | +0 / +0 | PASS |
| Iowa City, IA | $389,733.99 | 15 / 15 | $389,733.99 | 15 / 15 | +0 / +0 | PASS |
| Lafayette, IN | $282,796.66 | 16 / 16 | $283,162.25 | 16 / 16 | +0 / +0 | PASS |
| Champaign, IL | $277,275.70 | 17 / 17 | $277,393.76 | 17 / 17 | +0 / +0 | PASS |
| Urbana, IL | $246,548.81 | 18 / 18 | $246,548.81 | 18 / 18 | +0 / +0 | PASS |

Change = rank with all rows − rank with valid prices (positive = moved up after filtering).

### How to rerun

```bash
python3 scripts/validate_official_q1_q3.py
```

Then open the site and compare with the Q1–Q3 answers and tables. In the browser console, `window.officialResults` holds the unrounded values the page uses.

## Round 1B — 2026-12-15: official questions Q4–Q6 (campus area = university)

**Result: 209 of 209 values match; 0 mismatches. Overall status: PASS.** Expected values come from `scripts/validate_official_q4_q6.py` (pandas, original CSV); observed values are the page's unrounded results (`window.officialResults.q4`–`q6`), compared as in Round 1A. A regression re-run of Q1–Q3 in the same session matched 234 of 234 values.

### Calculation rules

- **Q4:** valid prices ($10,000–$5,000,000 inclusive); year from `sale_date` (6 rows with no sale date have no year and are never counted); median per campus area for 2024 and 2025; change = (median 2025 − median 2024) ÷ median 2024 × 100. Both years are complete in the data. A campus area missing either year would be shown as "no result" (none is).
- **Q5:** days on market = `contract_date` − `list_date` in days, on valid-price rows with both dates (28,028 rows). Rows missing either date are excluded, never counted as 0. Quartiles: linear interpolation (pandas default = d3 `quantileSorted`).
- **Q6 (superseded — wrong formula, see "Round 1B correction" below):** burden = median over sales of `tax_annual_amount` ÷ `sale_price` × 100, on valid-price rows with a recorded tax amount (34,781 rows). Missing tax amounts are excluded, never 0; recorded values (including $0 bills and bills over $1M) are kept as recorded.
- Ranks: competition ranking on unrounded values; ties share the best rank and are all reported.

### Headline answers

| Question | Expected (pandas) | Observed (website) | Status |
|---|---|---|---|
| Q4 largest increase | University of Illinois Urbana-Champaign | University of Illinois Urbana-Champaign | PASS |
| Q5 fastest (lowest median days) | University of Illinois Urbana-Champaign; University of Michigan; University of Virginia; University of Wisconsin-Madison | University of Illinois Urbana-Champaign; University of Michigan; University of Virginia; University of Wisconsin-Madison | PASS |
| Q5 slowest (highest median days) | University of Georgia | University of Georgia | PASS |
| Q6 highest burden | University of Illinois Urbana-Champaign | University of Illinois Urbana-Champaign | PASS |
| Q6 lowest burden | Purdue University | Purdue University | PASS |
| Q4 declines | The University of North Carolina at Chapel Hill; University of California, Davis | The University of North Carolina at Chapel Hill; University of California, Davis | PASS |

Ties: Q5 fastest is a four-way tie at 7 days; Q5 rank 6 is a two-way tie at 10 days (Purdue and UNC Chapel Hill). No ties in Q4 or Q6.

### Q4 — median sale price 2024 vs 2025

| Rank | Campus area | n 2024 | Median 2024 exp./obs. | n 2025 | Median 2025 exp./obs. | Change % exp. | Change % obs. | Status |
|---:|---|---:|---:|---:|---:|---:|---:|---|
| 1 | University of Illinois Urbana-Champaign | 1,215 | $245,000 / $245,000 | 1,179 | $263,500 / $263,500 | 7.5510 | 7.5510 | PASS |
| 2 | University of Virginia | 963 | $614,923 / $614,923 | 951 | $650,000 / $650,000 | 5.7043 | 5.7043 | PASS |
| 3 | University of Wisconsin-Madison | 1,893 | $430,000 / $430,000 | 1,996 | $450,000 / $450,000 | 4.6512 | 4.6512 | PASS |
| 4 | The Pennsylvania State University | 432 | $425,000 / $425,000 | 459 | $439,000 / $439,000 | 3.2941 | 3.2941 | PASS |
| 5 | The University of Iowa | 590 | $345,000 / $345,000 | 706 | $355,000 / $355,000 | 2.8986 | 2.8986 | PASS |
| 6 | University of Michigan | 907 | $571,000 / $571,000 | 1,047 | $585,000 / $585,000 | 2.4518 | 2.4518 | PASS |
| 7 | Purdue University | 1,520 | $301,000 / $301,000 | 1,635 | $307,000 / $307,000 | 1.9934 | 1.9934 | PASS |
| 8 | University of Florida | 1,862 | $355,000 / $355,000 | 1,950 | $360,000 / $360,000 | 1.4085 | 1.4085 | PASS |
| 9 | University of Georgia | 990 | $370,950 / $370,950 | 948 | $374,950 / $374,950 | 1.0783 | 1.0783 | PASS |
| 10 | University of California, Davis | 295 | $900,000 / $900,000 | 347 | $885,000 / $885,000 | -1.6667 | -1.6667 | PASS |
| 11 | The University of North Carolina at Chapel Hill | 965 | $745,000 / $745,000 | 1,060 | $710,500 / $710,500 | -4.6309 | -4.6309 | PASS |

### Q5 — days on market

| Rank | Campus area | n exp./obs. | Q1 | Median exp./obs. | Q3 | Mean exp. | Mean obs. | Max | Status |
|---:|---|---:|---:|---:|---:|---:|---:|---:|---|
| 1 | University of Illinois Urbana-Champaign | 2,868 / 2,868 | 3 | 7 / 7 | 31 | 27.7211 | 27.7211 | 585 | PASS |
| 1 | University of Michigan | 2,448 / 2,448 | 4 | 7 / 7 | 27 | 25.1332 | 25.1332 | 536 | PASS |
| 1 | University of Virginia | 2,049 / 2,049 | 4 | 7 / 7 | 35 | 29.3729 | 29.3729 | 594 | PASS |
| 1 | University of Wisconsin-Madison | 4,628 / 4,628 | 5 | 7 / 7 | 19 | 21.6037 | 21.6037 | 661 | PASS |
| 5 | The Pennsylvania State University | 908 / 908 | 4 | 8 / 8 | 34 | 29.3403 | 29.3403 | 367 | PASS |
| 6 | Purdue University | 3,896 / 3,896 | 3 | 10 / 10 | 35 | 27.7770 | 27.7770 | 420 | PASS |
| 6 | The University of North Carolina at Chapel Hill | 2,408 / 2,408 | 4 | 10 / 10 | 43 | 34.4282 | 34.4282 | 522 | PASS |
| 8 | University of California, Davis | 792 / 792 | 7 | 11 / 11 | 34.25 | 29.4659 | 29.4659 | 496 | PASS |
| 9 | The University of Iowa | 1,248 / 1,248 | 4 | 23.5 / 23.5 | 54 | 41.5601 | 41.5601 | 483 | PASS |
| 10 | University of Florida | 4,505 / 4,505 | 7 | 25 / 25 | 74 | 52.8051 | 52.8051 | 510 | PASS |
| 11 | University of Georgia | 2,278 / 2,278 | 8 | 27 / 27 | 72 | 52.0970 | 52.0970 | 517 | PASS |

### Q6 — property-tax burden (SUPERSEDED: wrong formula)

> These rows used the median of per-sale ratios, which is not the assignment's formula. Both the website and this check used the same wrong formula, so they agreed; the PASS below shows only that they were consistent, not that the formula was correct. The corrected results are in "Round 1B correction" below.

| Rank | Campus area | Sales used exp./obs. | No tax | Burden % exp. | Burden % obs. | Median tax | Median price | Status |
|---:|---|---:|---:|---:|---:|---:|---:|---|
| 1 | University of Illinois Urbana-Champaign | 3,639 / 3,639 | 24 | 1.979507 | 1.979507 | $4,531 | $245,000 | PASS |
| 2 | The University of Iowa | 1,909 / 1,909 | 0 | 1.563380 | 1.563380 | $4,873 | $342,000 | PASS |
| 3 | University of Michigan | 2,970 / 2,970 | 37 | 1.506836 | 1.506836 | $8,640.50 | $570,000 | PASS |
| 4 | University of Wisconsin-Madison | 5,593 / 5,593 | 113 | 1.481333 | 1.481333 | $6,527 | $431,000 | PASS |
| 5 | University of California, Davis | 926 / 926 | 15 | 1.256162 | 1.256162 | $10,311.50 | $886,500 | PASS |
| 6 | University of Florida | 5,530 / 5,530 | 89 | 1.217678 | 1.217678 | $4,161 | $352,500 | PASS |
| 7 | The Pennsylvania State University | 1,337 / 1,337 | 11 | 1.062530 | 1.062530 | $4,611 | $429,900 | PASS |
| 8 | University of Georgia | 2,794 / 2,794 | 11 | 0.920336 | 0.920336 | $3,294 | $370,000 | PASS |
| 9 | University of Virginia | 2,715 / 2,715 | 44 | 0.808109 | 0.808109 | $4,896 | $610,000 | PASS |
| 10 | The University of North Carolina at Chapel Hill | 2,948 / 2,948 | 54 | 0.777115 | 0.777115 | $5,392.50 | $725,000 | PASS |
| 11 | Purdue University | 4,420 / 4,420 | 192 | 0.591570 | 0.591570 | $1,759 | $292,500 | PASS |

### How to rerun

```bash
python3 scripts/validate_official_q4_q6.py
```

## Round 1B correction — 2026-12-15: Q6 property-tax burden, official formula

**Why this section exists.** The user checked the Round 1B Q6 against the official assignment instructions and found it used the wrong formula: the median of per-sale tax ÷ price ratios. The assignment requires a ratio of sums with specific exclusion rules. The earlier pandas check had repeated the same wrong formula, so its PASS did not show the formula was correct. This section validates the corrected formula.

**Official formula.** For each campus area (`university`):

`Property tax burden (%) = SUM(tax_annual_amount) / SUM(sale_price) × 100`

Both sums cover exactly the same qualifying transactions, which must satisfy all of these:

- `sale_price >= 10000` and `sale_price <= 5000000`
- `tax_annual_amount` is not missing
- `tax_annual_amount > 0`
- `tax_annual_amount < 0.10 * sale_price`

**Three independent calculations agree:**

1. **pandas** on the original CSV (`scripts/validate_official_q4_q6.py`, rewritten from the assignment text; it also asserts that the qualifying and excluded counts add up to each area's valid-price sales).
2. **SQL** on `data/college_town_home_sales.sqlite`: `SELECT university, COUNT(*), SUM(tax_annual_amount), SUM(sale_price), SUM(tax_annual_amount)*100.0/SUM(sale_price) FROM home_sales WHERE sale_price BETWEEN 10000 AND 5000000 AND tax_annual_amount IS NOT NULL AND tax_annual_amount > 0 AND tax_annual_amount < 0.10*sale_price GROUP BY university`. It matched pandas to 6 decimals for every area.
3. **The website**, comparing its unrounded `window.officialResults.q6` with the pandas output.

**Result: 88 of 88 Q6 values match (website vs pandas); 0 mismatches. Status: PASS.** In the same run, the Q4–Q5 values matched 143 of 143, and the Q1–Q3 regression matched 234 of 234.

Qualifying sales: 34,683 of 35,371 valid-price sales. Excluded: 590 with tax missing, 11 with tax ≤ $0 (all exactly $0), and 87 with tax ≥ 10% of the sale price.

| Headline | Expected (pandas) | Observed (website) | Status |
|---|---|---|---|
| Highest burden | University of Illinois Urbana-Champaign (1.929789%) | University of Illinois Urbana-Champaign (1.929789%) | PASS |
| Lowest burden | Purdue University (0.630094%) | Purdue University (0.630094%) | PASS |

Ties: none. All 11 burdens are distinct.

| Rank | Campus area | Qualifying sales exp./obs. | Total tax exp./obs. | Total sale price exp./obs. | Burden % exp. | Burden % obs. | Missing / ≤$0 / ≥10% | Status |
|---:|---|---:|---:|---:|---:|---:|---|---|
| 1 | University of Illinois Urbana-Champaign | 3,636 / 3,636 | $19,456,633.00 / $19,456,633.00 | $1,008,225,786 / $1,008,225,786 | 1.929789 | 1.929789 | 24 / 0 / 3 | PASS |
| 2 | University of Michigan | 2,966 / 2,966 | $29,238,330.00 / $29,238,330.00 | $1,930,761,583 / $1,930,761,583 | 1.514342 | 1.514342 | 37 / 0 / 4 | PASS |
| 3 | University of Wisconsin-Madison | 5,582 / 5,582 | $40,307,653.00 / $40,307,653.00 | $2,810,010,038 / $2,810,010,038 | 1.434431 | 1.434431 | 113 / 0 / 11 | PASS |
| 4 | The University of Iowa | 1,908 / 1,908 | $10,136,022.00 / $10,136,022.00 | $743,991,690 / $743,991,690 | 1.362384 | 1.362384 | 0 / 0 / 1 | PASS |
| 5 | University of Florida | 5,506 / 5,506 | $26,482,946.00 / $26,482,946.00 | $2,194,169,195 / $2,194,169,195 | 1.206969 | 1.206969 | 89 / 0 / 24 | PASS |
| 6 | University of California, Davis | 925 / 925 | $10,084,922.00 / $10,084,922.00 | $901,766,620 / $901,766,620 | 1.118352 | 1.118352 | 15 / 0 / 1 | PASS |
| 7 | The Pennsylvania State University | 1,335 / 1,335 | $6,795,791.00 / $6,795,791.00 | $632,902,325 / $632,902,325 | 1.073750 | 1.073750 | 11 / 1 / 1 | PASS |
| 8 | University of Georgia | 2,789 / 2,789 | $10,514,026.00 / $10,514,026.00 | $1,271,822,826 / $1,271,822,826 | 0.826690 | 0.826690 | 11 / 3 / 2 | PASS |
| 9 | The University of North Carolina at Chapel Hill | 2,921 / 2,921 | $18,572,061.00 / $18,572,061.00 | $2,380,212,954 / $2,380,212,954 | 0.780269 | 0.780269 | 54 / 0 / 27 | PASS |
| 10 | University of Virginia | 2,710 / 2,710 | $15,771,539.00 / $15,771,539.00 | $2,054,803,788 / $2,054,803,788 | 0.767545 | 0.767545 | 44 / 0 / 5 | PASS |
| 11 | Purdue University | 4,405 / 4,405 | $8,969,536.00 / $8,969,536.00 | $1,423,523,850 / $1,423,523,850 | 0.630094 | 0.630094 | 192 / 7 / 8 | PASS |

## Round 1C — 2026-12-15: official interactive questions Q7–Q10

**Method.** `scripts/validate_official_q7_q10.py` was written from the assignment's definitions, not from `js/app.js`. It uses pandas on the original CSV, reading `zipcode`, `county_fips` and `parcel_number` as text. For every setting listed below, it writes each unrounded value to JSON. A Playwright script (Chromium) then sets the same inputs through the page's own controls and reads `window.officialResults.q7`–`q10`. It compares every value with a relative tolerance of 1e-6, and checks the tables, chart points and map dots on the page.

**Rules checked.**
- Valid price is $10,000–$5,000,000 inclusive; Q7, Q8 and Q10 use valid prices only.
- Q9 counts every row with a `sale_date`, at any price.
- City = `city` + `state`; campus area = `university`.
- Days on market = `contract_date − list_date`, using only rows with both dates.
- Year and month come from `sale_date`.
- Missing values are never treated as 0. There is no minimum sample size.
- Ties use competition ranking on unrounded values. All thresholds are inclusive.

**Result: 1,820 values and checks compared, 0 mismatches.** Expected = pandas; observed = website.

### Q7 — exact bedroom count (11 settings, including uncommon counts)

| Beds | Cities with sales | Lowest median (expected = observed) | n of lowest | Cities shown "unavailable" | Status |
|---:|---:|---|---:|---:|---|
| 1 | 15 / 18 | Urbana, IL · $82,500 | 5 | 3 | PASS |
| 2 | 18 / 18 | Urbana, IL · $135,500 | 152 | 0 | PASS |
| 3 | 18 / 18 | Champaign, IL · $215,000 | 1106 | 0 | PASS |
| 4 | 18 / 18 | Urbana, IL · $270,000 | 263 | 0 | PASS |
| 5 | 18 / 18 | Urbana, IL · $405,000 | 57 | 0 | PASS |
| 7 | 14 / 18 | Urbana, IL · $325,000 | 3 | 4 | PASS |
| 9 | 6 / 18 | Urbana, IL · $357,000 | 1 | 12 | PASS |
| 12 | 3 / 18 | Madison, WI · $779,150 | 2 | 15 | PASS |
| 16 | 1 / 18 | Lafayette, IN · $260,000 | 1 | 17 | PASS |
| 30 | 1 / 18 | Ann Arbor, MI · $470,000 | 1 | 17 | PASS |
| 34 | 1 / 18 | Davis, CA · $1,072,000 | 1 | 17 | PASS |

All 18 cities × 11 settings × (n, median, rank) matched, and the table always had 18 rows. For 9, 12, 16, 30 and 34 bedrooms the lowest median comes from 1–2 sales. The page reports it anyway, since there is no minimum-sample rule, and notes that small samples are unstable.

### Q8 — price range → shortest median days on market (8 ranges)

| Input min – max | Range used | Sales with DOM | Cities with sales | Shortest median (tied cities) | Status |
|---|---|---:|---:|---|---|
| $200,000 – $400,000 | $200,000 – $400,000 | 10,913 | 17 | 6 days: Champaign, IL, Madison, WI, Savoy, IL | PASS |
| $10,000 – $5,000,000 | $10,000 – $5,000,000 | 28,028 | 18 | 7 days: Ann Arbor, MI, Carrboro, NC, Champaign, IL, Charlottesville, VA, Madison, WI | PASS |
| $250,000.50 – $250,999.25 | $250,000.50 – $250,999.25 | 4 | 3 | 4.50 days: Gainesville, FL | PASS |
| $345,000 – $345,000 | $345,000 – $345,000 | 144 | 14 | 3.50 days: Iowa City, IA | PASS |
| $1,000 – $50,000 | $10,000 – $50,000 | 21 | 5 | 6 days: Lafayette, IN | PASS |
| $4,000,000 – $9,000,000 | $4,000,000 – $5,000,000 | 9 | 3 | 13 days: Charlottesville, VA | PASS |
| $1 – $5,000 | empty (outside valid prices) | 0 | 0 | no result (empty state shown) | PASS |
| $1,234,567 – $1,234,568 | $1,234,567 – $1,234,568 | 0 | 0 | no result (empty state shown) | PASS |

For each range, all 18 cities × (n, median DOM, missing-date count, rank) matched. The cases cover:
- arbitrary exact cents;
- a single-price range (min = max, inclusive);
- a minimum below $10,000 and a maximum above $5,000,000, which are intersected and explained;
- a range wholly below the valid prices;
- a tiny empty range.

**Behaviour checks (all PASS):**
- **Reversed range ($500,000 / $300,000):** the page shows exactly "Minimum price must not exceed maximum price." Both inputs are kept as typed and not swapped. The answer reads "Results paused", the chart shows a message, and the table is empty, so no stale results remain. Changing the maximum to $600,000 brings the results back automatically.
- **Blank input:** results are suspended.
- **Sliders:** both ends set $10,000 and $5,000,000.
- **Axis note:** states the axis limit and how many outliers lie beyond it.

### Q9 — monthly sales, all prices (7 city/year settings)

| City | Year | Monthly counts Jan–Dec (expected = observed) | Total | Busiest | Months outside coverage | Status |
|---|---:|---|---:|---|---:|---|
| Gainesville, FL | 2025 | 121, 114, 148, 200, 211, 223, 169, 145, 158, 146, 115, 168 | 1,918 | Jun | 0 | PASS |
| Gainesville, FL | 2023 | 0, 0, 45, 162, 207, 218, 172, 140, 113, 127, 111, 146 | 1,441 | Jun | 2 | PASS |
| Gainesville, FL | 2026 | 91, 123, 101, 0, 0, 0, 0, 0, 0, 0, 0, 0 | 315 | Feb | 9 | PASS |
| Davis, CA | 2024 | 14, 18, 30, 23, 42, 32, 32, 32, 22, 20, 16, 14 | 295 | May | 0 | PASS |
| Savoy, IL | 2023 | 0, 0, 1, 5, 7, 16, 9, 5, 7, 7, 5, 6 | 68 | Jun | 2 | PASS |
| Pittsboro, NC | 2026 | 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0 | 4 | Jan | 9 | PASS |
| Athens, GA | 2024 | 59, 74, 89, 105, 128, 98, 88, 70, 72, 70, 62, 78 | 993 | May | 0 | PASS |

- Counts, busiest month(s), coverage flags and totals matched.
- Each chart drew 12 points, and the table marked exactly the uncovered months as "Outside data coverage".
- The data runs from 2023-03-27 to 2026-03-25. So Jan–Feb 2023 and Apr–Dec 2026 are outside coverage, and Mar 2023 and Mar 2026 are partial months.
- Q9 uses no price filter. It counts the 71 rows outside the valid price range, which Q7, Q8 and Q10 leave out.

### Q10 — campus + budget + minimum bedrooms (9 settings)

| Campus area | Budget ≤ | Beds ≥ | Qualifying n | With distance | Median miles (exp. = obs.) | Bin total | Status |
|---|---:|---:|---:|---:|---:|---:|---|
| University of Illinois Urbana-Champaign | $400,000 | 3 | 2,601 | 2,601 | 2.8 | 2,601 | PASS |
| University of Florida | $250,000 | 2 | 1,268 | 1,268 | 3.1 | 1,268 | PASS |
| University of California, Davis | $600,000 | 4 | 11 | 11 | 1.5 | 11 | PASS |
| The Pennsylvania State University | $330,000 | 3 | 193 | 193 | 2.4 | 193 | PASS |
| University of Michigan | $5,000,000 | 1 | 3,007 | 3,007 | 2.7 | 3,007 | PASS |
| Purdue University | $9,999,999 | 5 | 315 | 315 | 4.5 | 315 | PASS |
| University of Georgia | $9,999 | 1 | 0 | 0 | unavailable | 0 | PASS |
| University of Virginia | $150,000 | 6 | 0 | 0 | unavailable | 0 | PASS |
| The University of Iowa | $275,000.75 | 3 | 446 | 446 | 2.0 | 446 | PASS |

- For every setting, all 0.5-mile bin boundaries and counts matched.
- The bin total equals the distance-valid count, which is also asserted in both the pandas script and the page.
- The number of qualifying dots on the map equals n.
- `miles_to_campus` has no missing values in this data, so n and the distance-valid n are always equal here. The code still keeps the two counts separate.

**Behaviour checks (all PASS):**
- **Empty results** (budget $9,999, or $150,000 with 6+ beds at Virginia): the page shows "No qualifying sales", the median KPI reads "unavailable" (not 0), and the histogram and map show friendly empty messages.
- **County outlines:** they load lazily and are drawn; Chapel Hill spans several counties.
- **4+ floor-plan button:** clicking it updates the select and the map.
- **Blank budget:** results are suspended.

### Integration and regression checks (all PASS)

- **Floor-plan pickers:** clicking an icon updates the select, and the arrow keys move both the selection and the focus. Choosing 31 bedrooms in the select clears the icons.
- **Independent resets:** resetting Q7 leaves the Q8 and Q9 inputs alone, and the Q8, Q9 and Q10 resets each restore only their own defaults.
- **Q1–Q6 unchanged:** after every Q7–Q10 interaction above, the Q1–Q6 result objects and the text of their answers and tables were byte-identical to their state before. They also still match pandas: Q1–Q3 on all 234 values, and Q4–Q6 including the corrected Q6.
- **E1–E9:** all nine exploratory charts still render. There are no duplicate IDs and no console errors.
- **Dark theme:** screenshots of Q8 and Q10, including the map, were checked.
- **Phone width (390 px):** no horizontal page scroll. Wide tables scroll inside their own box. Screenshots of Q7, Q8 and Q10 were checked, and the bedroom icons were moved onto one row after the first screenshot showed them wrapping.

### Not tested

- Safari, Firefox, real touch devices (pinch-zoom on the local map), screen readers, and the live GitHub Pages site.
- Exhaustive combinations of inputs; the settings above are a deliberate sample.

## Round 2A — 2026-12-15: dashboard filters and KPIs

**Method.**
- `scripts/validate_dashboard_filters.py` was written from the round's definitions, not from `js/app.js`. It uses pandas on the original CSV, with the text columns read as text.
- For 29 filter combinations it computes the matching count, the four KPIs (with the number of sales each median uses) and the matching count for each of the 18 towns.
- A Playwright check (Chromium) then applies each combination through the page's own controls: the menus, the typed range inputs and the feature buttons. It compares `window.dashboardResults` with relative tolerance 1e-6.
- On every combination it also checks:
  - the price histogram's total equals the matching count;
  - with a campus or city selected, the map has one dot per matching sale;
  - every town marker's count matches.

**Definitions checked:**
- Valid prices only ($10,000–$5,000,000, inclusive), combined with AND.
- Exact bedroom count. Sale year from `sale_date`.
- An off range (the full data extent, which is the default) keeps missing values. An active range needs a usable value, and for living area that means above 0.
- Features: 1 = Yes, 0 = No, blank = Unknown.
- Median price per sq ft = median of per-sale price ÷ living area, over sales with living area above 0.
- Median distance uses `miles_to_campus` as recorded.

**Result: 1,211 values and checks compared, 0 mismatches.** Expected = pandas; observed = website (identical in every row below).

| Combination | Matching sales | Median price | Median $/sq ft (n) | Median miles (n) | Status |
|---|---:|---:|---:|---:|---|
| default (no filters) | 35,371 | $410,000.00 | $211.92 (34,871) | 3.40 (35,371) | PASS |
| campus with several cities: Illinois | 3,663 | $245,000.00 | $150.30 (3,650) | 2.80 (3,663) | PASS |
| single city: Davis, CA | 941 | $889,000.00 | $492.71 (941) | 2.00 (941) | PASS |
| year 2025 + exactly 3 beds | 5,803 | $370,000.00 | $218.81 (5,739) | 3.50 (5,803) | PASS |
| price 300,000-400,000 (inclusive) | 7,918 | $350,000.00 | $201.26 (7,742) | 3.90 (7,918) | PASS |
| price exactly 300,000 | 284 | $300,000.00 | $190.48 (278) | 3.55 (284) | PASS |
| price beyond valid scope 1,000-9,000,000 (= default) | 35,371 | $410,000.00 | $211.92 (34,871) | 3.40 (35,371) | PASS |
| living area 1,500-2,500 sq ft | 15,645 | $401,100.00 | $208.58 (15,645) | 3.60 (15,645) | PASS |
| living area 0-20,000 typed (covers extent = off, missing kept) | 35,371 | $410,000.00 | $211.92 (34,871) | 3.40 (35,371) | PASS |
| living area 1-1,000 (active: blank and 0 excluded) | 2,344 | $188,000.00 | $221.49 (2,344) | 2.60 (2,344) | PASS |
| distance 0.5-1.0 mi | 1,773 | $475,000.00 | $272.80 (1,735) | 0.80 (1,773) | PASS |
| year built 2000-2026 | 11,064 | $465,000.00 | $214.71 (10,879) | 4.90 (11,064) | PASS |
| year built exactly 1900 | 191 | $292,000.00 | $200.46 (187) | 1.60 (191) | PASS |
| garage = yes | 25,435 | $426,500.00 | $209.44 (25,125) | 3.80 (25,435) | PASS |
| garage = no | 9,936 | $351,000.00 | $220.93 (9,746) | 2.70 (9,936) | PASS |
| garage = unknown | 0 | Unavailable | Unavailable (0) | Unavailable (0) | PASS |
| basement = yes | 15,269 | $437,700.00 | $211.27 (15,181) | 3.30 (15,269) | PASS |
| basement = no | 5,923 | $310,000.00 | $180.90 (5,583) | 3.70 (5,923) | PASS |
| basement = unknown | 14,179 | $430,000.00 | $228.93 (14,107) | 3.40 (14,179) | PASS |
| fireplace = yes | 17,631 | $486,500.00 | $210.20 (17,346) | 3.40 (17,631) | PASS |
| fireplace = no | 7,762 | $310,000.00 | $199.40 (7,729) | 3.20 (7,762) | PASS |
| fireplace = unknown | 9,978 | $399,900.00 | $228.55 (9,796) | 3.80 (9,978) | PASS |
| combo: Georgia, 2024, 4 beds, $200K-$500K, garage yes, fireplace yes | 131 | $400,000.00 | $170.29 (98) | 4.60 (131) | PASS |
| combo: Ann Arbor, built 1950-1990, 1-3 mi, basement no | 22 | $395,125.00 | $276.63 (22) | 2.40 (22) | PASS |
| combo: Wisconsin, basement unknown, fireplace no, area 1,000-3,000 | 12 | $337,500.00 | $208.43 (12) | 4.25 (12) | PASS |
| empty: Savoy, IL with exactly 9 beds | 0 | Unavailable | Unavailable (0) | Unavailable (0) | PASS |
| empty: garage unknown + Purdue | 0 | Unavailable | Unavailable (0) | Unavailable (0) | PASS |

**What the table shows:**
- **Missing values:**
  - A typed living-area range of 0–20,000 covers the whole extent, so it stays off and keeps all 35,371 sales, including the 500 with a blank or 0 area.
  - An active 1–1,000 range keeps only sales with a usable area.
  - Yes + No + Unknown adds up to all 35,371 sales for each feature, which the script asserts.
- **Garage Unknown** gives 0 sales, because `has_garage` has no blanks.
- **Price beyond the valid range** ($1,000–$9,000,000) gives the same result as no filter.
- **Empty results:** in all three empty combinations the count reads 0, the three medians read "Unavailable" (never $0 or 0 mi), and the histogram shows an empty message.

**Interaction checks (all PASS):**
- **Map to menus:** clicking the Davis marker sets both the city and the campus menus.
- **Campus to city:** changing the campus clears a city from another campus and limits the city list to that campus's 3 cities.
- **City menu to map:** choosing a city makes its marker active and highlights its state.
- **Property filters:** changing one (garage: No) updates the dots, markers, KPIs, city chart and its scope note, and the camera doesn't move. Town-marker positions are identical before and after.
- **Sliders:**
  - For each of the four ranges (price, living area, distance, year built), both handles update the typed inputs and the state.
  - Typing an exact maximum moves its slider and keeps the typed value unsnapped (for example 9.37 mi and $2,500,000).
- **Reversed and invalid input:**
  - A reversed price shows exactly "Minimum price must not exceed maximum price.", keeps the inputs, and pauses the count, KPIs, dots and histogram. Fixing the range brings the results back automatically.
  - A reversed living area, a blank input and a non-integer year built each show their own message.
- **Collapsed panel:** collapsing advanced filters keeps them applied. The badge reads "2 active", the summary lists them, and reopening shows the same values.
- **Reset all:** restores every default and leaves the Q7 and Q8 inputs untouched.

**Regression (all PASS):**
- The Q1–Q10 results and their answer and table text are byte-identical after all the dashboard changes above.
- Q1–Q6 match pandas again: 234 values for Q1–Q3, and Q4–Q6 including the corrected Q6.
- The Q7–Q10 default answers match `exp710` (the Round 1C pandas output). The Q10 local map still responds, with qualifying dots = n.
- E1–E9 render. No duplicate IDs and no console errors.
- The SHA-256 hashes of all five dataset files are unchanged, and git shows no changes under `data/`.
- Dark-theme screenshot checked. At 390 px there is no horizontal page scroll, and the filter panel was screenshot.

**Issue found and fixed:** the first run raised a console error when a range input was blank. The active-filter summary tried to format the blank value; it now skips ranges whose input is invalid.

**Not tested:**
- Safari, Firefox, real touch devices (dragging slider handles by touch), screen readers, and the live site.
- Every possible combination of filters; the 29 above are a deliberate sample.

## Round 2B — 2026-12-15: URL sharing, geographic comparison and sortable tables

**Method:** `scripts/validate_comparison.py` (pandas, independent of the website) recomputes the four KPIs for 8 comparison cases. It reuses the 2A filter rules from `validate_dashboard_filters.py`: valid price $10,000–$5,000,000, a narrowed range needs a usable value, living area must be above 0 for price per sq ft, and blank features count as Unknown. A Playwright script then drives the page in Chromium and compares the page's `window.compareResults` with the pandas output (relative tolerance 1e-6).

**Comparison vs pandas (all values match):**

| Mode | Filters | Side | n | Median price | Median $/sq ft (n) | Median miles |
|---|---|---|---|---|---|---|
| city | none | Champaign, IL | 2,285 | $240,000 | $149.68 (2,275) | 3 |
| city | none | Urbana, IL | 1,131 | $229,900 | $144.35 (1,128) | 2.2 |
| city | year=2025, beds=3 | Davis, CA | 153 | $785,000 | $507.25 (153) | 2 |
| city | year=2025, beds=3 | Pittsboro, NC | 14 | $720,000 | $277.06 (12) | 8.25 |
| city | price=300000–600000, basement=unknown | Ann Arbor, MI | 1,004 | $462,750 | $264.32 (999) | 2.4 |
| city | price=300000–600000, basement=unknown | Madison, WI | 355 | $385,000 | $252.77 (355) | 4.1 |
| city | beds=6, fireplace=yes | Savoy, IL | 3 | $605,000 | $235.87 (3) | 4.6 |
| city | beds=6, fireplace=yes | Newberry, FL | 0 | Unavailable | Unavailable (0) | Unavailable |
| uni | none | University of Florida | 5,619 | $355,000 | $203.32 (5,613) | 4.4 |
| uni | none | University of Georgia | 2,805 | $370,000 | $196.82 (2,353) | 3.7 |
| uni | area=1000–2000, built=1960–2000, garage=yes | Purdue University | 876 | $256,000 | $175.73 (876) | 3.8 |
| uni | area=1000–2000, built=1960–2000, garage=yes | The University of Iowa | 333 | $262,500 | $164.17 (333) | 2.2 |
| uni | miles=0.2–2.0, year=2024 | University of Michigan | 304 | $602,500 | $342.27 (303) | 1.4 |
| uni | miles=0.2–2.0, year=2024 | University of Virginia | 225 | $612,000 | $334.57 (225) | 1.4 |
| uni | beds=9 | University of California, Davis | 0 | Unavailable | Unavailable (0) | Unavailable |
| uni | beds=9 | The Pennsylvania State University | 1 | $1,750,000 | $325.88 (1) | 0.7 |

Empty sides (Newberry, UC Davis) show 0 and "Unavailable", never $0.

**Comparison behaviour (all PASS):**
- The comparison ignores the dashboard's campus/city selection: selecting a different campus on the map leaves both sides unchanged.
- Swap exchanges A and B. Choosing the same place twice shows a warning.
- A reversed range in the filter panel pauses the comparison as well.
- Reset comparison returns to the two cities with the most valid-price sales: Gainesville, FL vs Madison, WI.

**URL sharing (all PASS):**
- All 29 Round 2A filter combinations survive a round trip: each URL is opened in a fresh page, which restores the same filter state and controls, with KPIs equal to pandas.
- The default state gives a clean URL with no parameters.
- A reversed range in a link is restored as typed and paused, with the usual message.
- Five invalid parameters are ignored and listed in a note, the valid ones are applied, and the URL is rewritten without the bad values.
- A link whose city belongs to a different campus uses the city and says so.
- The section hash (for example `#q7`) is kept.
- Copy link puts the URL on the clipboard. When the clipboard is blocked, a read-only box with the URL appears instead.

**Sortable tables (all PASS):**
- Every analytical table has header sort buttons with `aria-sort`.
- Q1 sorts ascending and descending, numerically (not as text) on sales.
- Q7's "unavailable" row stays last in both directions.
- A sort survives a redraw.
- Q8 cities sort alphabetically and Q9 months chronologically.
- The Q10 total row stays at the bottom.
- The Enter key sorts.
- Sorting never changes `window.officialResults`.

**Regression (all PASS):**
- `check2b` gave 357 values and checks, 0 failures.
- The Round 1C Q7–Q10 check gave 1,820, 0 failures.
- The Round 2A dashboard check gave 1,211, 0 failures.
- Official Q1–Q10 unchanged. No console errors. No horizontal page scroll at 390 px. The dark theme and phone layout were checked by screenshot.
- The SHA-256 hashes of all five dataset files are unchanged, and git shows no changes under `data/`.

**Not tested:**
- Safari, Firefox, touch devices and screen readers. The live site is checked only through the Pages deployment status.
- Clipboard behaviour in browsers other than Chromium.

## Round 4 — 2026-12-16: final design rounds 4A–4C (structure, visual identity, polish)

**Scope:** layout, styling and navigation only. No calculation, rule or data file changed. The SHA-256 hashes of all five dataset files are unchanged.

**Method:**
- The earlier Playwright checks were re-run against the redesigned page after each round. The site now shows one view at a time and collapses its tables, so these calculation checks run with a test-only preload that shows every view and opens every table. That lets them reach the same controls as before; the page itself is not modified.
- A new check runs without the preload and tests the real navigation, layout and accessibility.

**Regression after round 4C (final code; same results after 4A and 4B):**

| Check | Values / checks | Failures |
|---|---:|---:|
| Official Q1–Q3 vs pandas | 234 | 0 |
| Official Q4–Q6 vs pandas (plus Q1–Q3 again) | 231 (+234) | 0 |
| Official Q7–Q10, interaction and regression | 1,820 | 0 |
| Explore filters (29 combinations) and interaction | 1,211 | 0 |
| Round 2B: comparison, shared links, sorting | 357 | 0 |
| New: views, navigation, layout and accessibility | 57 | 0 |

The two old "E1–E9 charts render" checks were replaced with "E1–E9 are absent", because E1–E9 were removed on purpose.

**New checks (all PASS):**
- **Views:**
  - Six views exist, and only one is shown at a time.
  - Each sidebar link shows its view and sets `aria-current` and the breadcrumb.
  - The Overview KPIs are computed, and the question index lists Q1–Q10 in order.
- **Q links:**
  - A Q link opens Analysis with that question at the top.
  - Old and unknown hashes resolve: `#geo` → Explore, `#notes` → Methods, `#official` and `#e3` → Analysis, unknown → Overview.
- **Charts:** charts in a newly shown view are drawn at their container's width.
- **Tables:**
  - The Q1 table starts collapsed with "18 rows" in its summary, opens, and still sorts.
  - The comparison table starts open.
- **Shared links:**
  - `?city=Davis, CA&beds=3&garage=yes#compare` opens Compare with the filters restored.
  - Moving between views keeps the filters in the URL.
  - The Explore count matches the restored state.
- **Phone (390 px):**
  - The menu button opens the drawer and sets `aria-expanded`.
  - Escape closes it, and following a link navigates and closes it.
  - No view scrolls horizontally.
- **Scroll-spy:**
  - Opening `#q8` and scrolling marks Q8 in the breadcrumb and sub-navigation.
  - Scrolling to Q3 marks Q3, and the address is not changed.
- **Accessibility and wording:**
  - Q links have the question text as their accessible name.
  - No stale wording ("town marker", "dashboard filter panel", "E1–E9", "quarters are partial").
  - The skip link is the first focusable element and moves focus to the content without changing the view or the filters.
- **Landing map:** more than 3,000 land dots and 18 city dots.
- **Recorded map-contrast issue:** measured from the rendered page with the University of Georgia selected. Lightest price dot vs the selected, other-data and other state fills: light 3.91, 3.26 and 3.58:1; dark 4.81, 3.60 and 4.42:1. All are at least 3:1; before, it was 1.59:1 in light mode and 1.89:1 in dark mode.
- No console errors and no duplicate IDs.

**Screenshots reviewed:** every view in light and dark at 1400 px, every Q card in both themes, and the main views at 390 px.

**Issues found by these checks and fixed:**
- Jumping to a question from another view glided across the whole page and landed under the sticky bars.
- The skip link re-routed to Overview.
- A deep link to Q8 was first marked as Q7 by the scroll-spy.
- The Copy-link fallback box showed although hidden (a Round 2B CSS bug).
- The comparison KPI cards' footer was inset.

**Not tested:**
- Safari, Firefox, real touch devices and screen readers.
- The live site after merge (this PR is not merged yet).
- How the Google-hosted fonts look in each browser. The tests run with whatever fonts load in headless Chromium; offline, the system fallback fonts are used.


## Insights essays — 2026-12-16

**Scope:** new Insights content (`index.html`, `fillInsights`/`renderInsights` in `js/app.js`, CSS) and a new pandas check, `scripts/validate_insights.py`. No existing calculation or rule changed. The SHA-256 hashes of all five dataset files are unchanged.

**Method:** `scripts/validate_insights.py` reads the original CSV (zipcode, county_fips and parcel_number as text) and computes the three P1 scenarios for every city and the old and corrected Q6 metrics for every campus area. A Playwright check opens `#insights` and compares `window.insightsResults` with the script's JSON output (tolerance 1e-6 relative on amounts; exact on counts and ranks).

| Check | Values / checks | Failures |
|---|---:|---:|
| Largest sale (listing, city, price, date) | 1 | 0 |
| P1: 3 scenarios × 18 cities × (sales, mean, median, gap, rank by mean, rank by gap), plus row counts | 327 | 0 |
| P2: Q6 qualifying count, rank-change count, 11 areas × (old %, new %, ranks) | 35 | 0 |
| Essay word counts within 150–300 (rendered: 267 and 285) | 2 | 0 |
| No empty number spans; no placeholder text left | 2 | 0 |
| No console errors and no horizontal page overflow: 1,440 px and 390 px, light and dark | 8 | 0 |
| **Total** | **375** | **0** |

**Regression (all PASS):** Q1–Q3 234/234; Q4–Q6 231/231 (+ Q1–Q3 234/234); Q7–Q10 1,820; Explore filters 1,211; Round 2B 357; navigation, layout and accessibility 57.

**Reviewed by eye:** screenshots of the Insights view at 1,440 px and 390 px in both themes. On phones the comparison table scrolls sideways inside its card, like the other data tables, with the first column fixed.

**Not tested:** Safari, Firefox, real touch devices and screen readers; the live site (the PR is not merged).

**Re-run after the approved wording change in Essay 2:** the same Insights check passes, 375 of 375 (word counts 267 and 283).

## Submission finalization — 2026-12-16

Documentation-only change; one code comment in `js/app.js` was edited. Smoke regression on the final code: Q1–Q3 vs pandas 234/234, navigation, layout and accessibility 57/57, Insights 375/375. The SHA-256 hashes of all five dataset files are unchanged.
