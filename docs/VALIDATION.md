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
