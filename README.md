# Classifying Short-Term Volatility in U.S. Sector ETFs Using Historical Market Data

**CS/CMDA/STAT 3654 Final Project**
**Team Members:** Zaid Al Bassam, Gautam Tewari, Barrett Larson

Can recent market behavior tell us whether the next 21 trading days (about one month) of a U.S. sector ETF will be **high** or **low** volatility? We frame this as binary classification and compare a simple persistence baseline with logistic regression and a random forest. Models are trained on earlier dates and evaluated on later, unseen dates.

## Repository contents

| File                                                            | Description                                                                                                                  |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `short_term_volatility.ipynb`                                   | Full analysis pipeline: data loading, features, split, labels, models, tuning, feature importance, and final test evaluation |
| `sector_etfs_raw.csv`                                           | Frozen daily Yahoo Finance data (Jan 4, 2010 – Sept 29, 2026) for the nine sector ETFs and SPY                               |
| `figures/`                                                      | Figures saved by the notebook (recreated on each run)                                                                        |
| `requirements.txt`                                              | Python packages needed to run the notebook                                                                                   |
| `project-website/`                                              | React + TypeScript (Vite) website that presents the project, its figures, the paper, and the slides                          |
| `project-website/public/Final_Project_Paper-2.pdf`              | Final project paper                                                                                                          |
| `project-website/public/Classifying Short-Term Volatility.pptx` | Presentation slides                                                                                                          |
| `.github/workflows/deploy.yml`                                  | GitHub Actions workflow that builds the website and deploys it to GitHub Pages                                               |

## How to run

### 1. Analysis notebook (Python)

Requires Python 3.10 or newer.

```bash
# (optional) create and activate a virtual environment
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate

pip install -r requirements.txt
jupyter notebook short_term_volatility.ipynb
```

Then choose **Kernel → Restart & Run All**. The notebook reads `sector_etfs_raw.csv`, so no download is needed. It only calls `yfinance` if the CSV is missing, and a fresh download may differ slightly from the frozen data. A full run takes about a minute, mostly for the tuning grid. Figures are written to `figures/`.

### 2. Project website

The website is deployed at <https://barrettlarson.github.io/classifying-short-term-volatility/>. To run it locally (requires Node.js 20 or newer):

```bash
cd project-website
npm install
npm run dev        # opens a local dev server, usually at http://localhost:5173/classifying-short-term-volatility/
```

`npm run build` writes a production build to `project-website/dist/`, and `npm run preview` serves that build. The figures the site shows are copies of the notebook output, stored in `project-website/public/figures/`.

## Data

- **ETFs:** XLB, XLE, XLF, XLI, XLK, XLP, XLU, XLV, XLY (nine sector ETFs). SPY is used only as a market-wide feature, not as a prediction target.
- **Source:** Yahoo Finance via the `yfinance` package [3, 5]. Returns use Adjusted Close, which accounts for splits and dividends [4].
- **Size:** 4,210 trading days per ticker with no missing values. After building features and dropping rows without full history or future, there are **37,161 (date, ETF) rows**.

## Method

**Features** (all computed from data up to and including the prediction date):

| Feature      | Definition                                                        |
| ------------ | ----------------------------------------------------------------- |
| `vol_21`     | Standard deviation of daily returns over the past 21 trading days |
| `vol_60`     | Standard deviation of daily returns over the past 60 trading days |
| `ret_21`     | Return over the past 21 trading days                              |
| `drawdown`   | Worst drop from a rolling 21-day high over the past 21 days       |
| `vol_chg`    | 5-day average volume ÷ 21-day average volume − 1                  |
| `spy_ret_21` | SPY's 21-day return on the same date                              |

**Target:** realized volatility over the _next_ 21 trading days.

**Time-based split:** train 2010–2020, validation 2021–2022, test 2023–2026. The 21 trading days before each cutoff are dropped, so a training row's target never overlaps the next period.

**Labels:** each ETF's high/low threshold is the median of its target in the **training data only**, so no future information leaks into the labels. Training is 50% high by construction. Later periods are more volatile, so validation is 80% high and test is 61% high.

**Models:**

- **Persistence baseline:** predict high if today's `vol_21` is above the ETF's threshold.
- **Logistic regression** on standardized features (`C = 1`).
- **Random forest** (300 trees, `max_depth = 3`, `min_samples_leaf = 200`).

Hyperparameters were chosen on validation balanced accuracy. When scores tied, we preferred the simpler setting. For the final test run, thresholds and models are refit on train + validation and scored once on test.

**Metric:** because the classes are imbalanced outside training, the main metric is **balanced accuracy** (the average recall of the two classes, where 0.5 is chance). A model that always predicts "high" gets 80% accuracy on validation but only 0.5 balanced accuracy.

## Results

**Validation (2021–2022):**

| Model                              | Balanced accuracy | Low-vol recall | High-vol recall |
| ---------------------------------- | ----------------- | -------------- | --------------- |
| Always predict high (reference)    | 0.500             | 0%             | 100%            |
| Persistence baseline               | 0.598             | 36%            | 83%             |
| Logistic regression, `vol_21` only | 0.633             | 54%            | 73%             |
| Logistic regression, all features  | 0.679             | 64%            | 72%             |
| Random forest, all features        | 0.693             | 70%            | 68%             |

**Test (2023–2026), final models refit on train + validation and scored once:**

| Model                | Balanced accuracy | Low-vol recall | High-vol recall |
| -------------------- | ----------------- | -------------- | --------------- |
| Persistence baseline | **0.694**         | 66%            | 73%             |
| Logistic regression  | 0.632             | 70%            | 57%             |
| Random forest        | 0.626             | 77%            | 48%             |

Test balanced accuracy by year:

| Year                | Persistence baseline | Logistic regression | Random forest |
| ------------------- | -------------------- | ------------------- | ------------- |
| 2023                | 0.675                | **0.684**           | 0.650         |
| 2024                | **0.687**            | 0.586               | 0.562         |
| 2025                | **0.656**            | 0.575               | 0.635         |
| 2026 (through Aug.) | **0.627**            | 0.573               | 0.542         |

**Key findings:**

- **On test, the simple persistence baseline beat both models** (0.694 vs. 0.632 and 0.626). It won in every test year except 2023. This reverses the validation result, where both models beat the baseline (0.679 and 0.693 vs. 0.598).
- **The models under-predict high volatility on test.** 54.5% of test rows are labeled high. The baseline predicts high 55% of the time, logistic regression 45%, and the random forest only 37%. The models gain on low-volatility recall but lose more on high-volatility recall.
- **Likely cause: the models don't know which ETF they're looking at.** The baseline compares each ETF to its _own_ threshold, which ranges from 0.69% (XLP) to 1.31% (XLE). The models apply one rule to raw volatility levels across all nine ETFs. On validation (80% high), leaning toward "low" was rewarded. On the more balanced test set, it was penalized.
- **Validation results did not carry over.** Model selection on a single 2-year validation period (one market regime) did not generalize to the next one. This is a key lesson for time-series evaluation.
- On validation, the models' gain came from both the model (0.598 → 0.633 using `vol_21` alone) and the extra features (0.633 → 0.679).
- Recent volatility (`vol_21`, `vol_60`) is the most important input to both models, measured by permutation importance. `drawdown` and `spy_ret_21` add some signal, which fits the tendency for volatility to rise after market declines.
- Tuning made little difference. Logistic regression was insensitive to `C` (0.677–0.679), and shallow forests did best.

**Future work:** make the features relative to each ETF (for example, `vol_21` divided by that ETF's threshold) or add the ETF as a feature, and evaluate with rolling (walk-forward) validation over several periods rather than one fixed split.

## Limitations

- Fixed thresholds from 2010–2020 do not adapt when market conditions shift, which is why the class balance changes in later periods.
- Price and volume data cannot anticipate news or sudden shocks.
- Results come from one historical path. This is a research exercise, not investment advice.

## References

1. S. H. Poon and C. W. J. Granger, "Forecasting Volatility in Financial Markets: A Review," _Journal of Economic Literature_, vol. 41, no. 2, pp. 478–539, 2003.
2. F. Corsi, "A Simple Approximate Long-Memory Model of Realized Volatility," _Journal of Financial Econometrics_, vol. 7, no. 2, pp. 174–196, 2009.
3. Yahoo Finance, "Historical Data," 2026. <https://finance.yahoo.com/>
4. Yahoo Help, "What is the adjusted close?" 2026. <https://help.yahoo.com/kb/adjusted-close-sln28256.html>
5. R. Aroussi, _yfinance: Yahoo Finance market data downloader_, 2026. <https://ranaroussi.github.io/yfinance/reference/api/yfinance.download.html>
