import type { ReactNode } from "react";

// Files in public/ are served from the site root. BASE_URL keeps links working
// if the site is deployed under a subpath (e.g. GitHub Pages).
const asset = (path: string) => `${import.meta.env.BASE_URL}${encodeURI(path)}`;

type Cell = ReactNode;

function DataTable({
  caption,
  headers,
  rows,
}: {
  caption: string;
  headers: string[];
  rows: Cell[][];
}) {
  return (
    <div className="table-wrap">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) =>
                j === 0 ? (
                  <th key={j} scope="row">
                    {cell}
                  </th>
                ) : (
                  <td key={j}>{cell}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Figure({
  src,
  alt,
  caption,
}: {
  src: string;
  alt: string;
  caption: string;
}) {
  return (
    <figure>
      <img src={asset(src)} alt={alt} loading="lazy" />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

const Feat = ({ children }: { children: string }) => <code>{children}</code>;
const Best = ({ children }: { children: string }) => (
  <strong className="best">{children}</strong>
);

function App() {
  return (
    <main>
      <header>
        <h1>Classifying Short-Term Volatility in U.S. Sector ETFs</h1>
        <p className="subtitle">
          CS/CMDA/STAT 3654 Final Project · Barrett Larson, Zaid Al-Bassam,
          Gautam Tewari
        </p>
      </header>

      {/* ================================================================ */}
      <section id="desc">
        <h1>Project Description</h1>

        <h2>Motivation</h2>
        <p>
          Volatility describes how much an asset's price swings, and it is one
          of the most widely used measures of market risk [1]. Investors use it
          to size positions, set risk limits, and price options. Because
          volatility tends to persist, recent price behavior should contain
          information about the near future. Financial markets are also noisy
          and change over time, which makes them a demanding test of whether a
          model generalizes beyond the period it was trained on.
        </p>

        <h2>Research Question</h2>
        <p>
          Using only information available on a given day, can we classify the
          next 21 trading days (about one month) of a sector ETF as{" "}
          <strong>high</strong> or <strong>low</strong> volatility? We study
          nine long-running U.S. sector ETFs (XLB, XLE, XLF, XLI, XLK, XLP, XLU,
          XLV, and XLY), with the S&amp;P 500 ETF (SPY) used only as a
          market-wide feature. We compare a simple persistence baseline with
          logistic regression and a random forest.
        </p>

        <h2>Key Finding</h2>
        <p>
          Both learned models beat the baseline on the 2021–2022 validation
          years, but on the held-out 2023–2026 test years the simple baseline
          won. The models judged volatility on one scale across all nine ETFs,
          while "high" and "low" are defined relative to each ETF's own normal
          level.
        </p>
      </section>

      {/* ================================================================ */}
      <section id="methodology">
        <h1>Methodology</h1>

        <h2>Data</h2>
        <p>
          We downloaded daily Open, High, Low, Close, Adjusted Close, and Volume
          for the nine sector ETFs and SPY from Yahoo Finance [2] using the
          Python <Feat>yfinance</Feat> package [3]. The data cover January 4,
          2010 through September 29, 2026: 4,210 trading days per ticker with no
          missing adjusted-close values. We saved the download to a CSV file so
          every experiment uses the same frozen data. Returns are computed from
          Adjusted Close, which accounts for stock splits and dividends [4].
          Across all ten funds, the mean daily return is 0.053%, the standard
          deviation is 1.25%, and daily returns range from −20.1% to 16.0%.
        </p>

        <h2>Features and Target</h2>
        <p>
          Let <i>r</i>
          <sub>
            <i>t</i>
          </sub>{" "}
          be an ETF's daily percentage return on day <i>t</i>. We compute six
          features, each using only data up to and including day <i>t</i>:
        </p>
        <ul className="bullets">
          <li>
            <Feat>vol_21</Feat>, <Feat>vol_60</Feat>: the standard deviation of
            daily returns over the past 21 and 60 trading days.
          </li>
          <li>
            <Feat>ret_21</Feat>: the return over the past 21 trading days.
          </li>
          <li>
            <Feat>drawdown</Feat>: the worst drop from a rolling 21-day high,
            measured over the past 21 days.
          </li>
          <li>
            <Feat>vol_chg</Feat>: the 5-day average volume divided by the 21-day
            average volume, minus 1.
          </li>
          <li>
            <Feat>spy_ret_21</Feat>: SPY's 21-day return on the same date, the
            same for every ETF.
          </li>
        </ul>
        <p>
          The target is the realized volatility over the <em>next</em> 21
          trading days (<Feat>vol_21</Feat> shifted 21 days forward). We
          verified this alignment by recomputing the target by hand for one row.
          After dropping rows without a full 60-day history or a full 21-day
          future, and removing SPY because it is a benchmark rather than a
          prediction target, the dataset has 37,161 rows (one per date and ETF).
        </p>

        <h2>Time-Based Split</h2>
        <p>
          Because the observations are ordered in time, we never split at
          random. We train on 2010–2020, validate on 2021–2022, and test on 2023
          through August 2026 (Table 1). Each row's target looks 21 trading days
          ahead, so we drop the last 21 trading days before each cutoff. Without
          this gap, late-2020 training labels would be built from January 2021
          returns that belong to the validation period.
        </p>
        <DataTable
          caption="Table 1. Date-based split. Share labeled high uses the training-only thresholds."
          headers={["Set", "Dates", "Rows", "Share high"]}
          rows={[
            ["Train", "2010-03-31 – 2020-12-01", "24,192", "50.0%"],
            ["Validation", "2021-01-04 – 2022-11-30", "4,338", "80.3%"],
            ["Test", "2023-01-03 – 2026-08-28", "8,253", "60.7%"],
          ]}
        />

        <h2>Labels</h2>
        <p>
          For each ETF, the high/low threshold is the median of its target over
          the training period only. A row is labeled high if its target exceeds
          its ETF's threshold and low otherwise, and the same thresholds are
          applied to later periods. Thresholds range from 0.67% daily volatility
          for consumer staples (XLP) to 1.19% for energy (XLE). Training is 50%
          high by construction. Later periods were more volatile than 2010–2020
          on average, so 80% of validation rows are high (Figure 1).
        </p>
        <Figure
          src="figures/volatility_over_time.png"
          alt="Line chart of median 21-day volatility from 2010 to 2026, mostly near 1 percent with spikes in 2011, 2020 and 2025. Shaded bands mark the train, validation and test periods."
          caption="Figure 1. Median 21-day volatility across the nine sector ETFs, with the train, validation, and test periods shaded. The 2020 COVID spike falls in training."
        />

        <h2>Models</h2>
        <ul className="bullets">
          <li>
            <strong>Persistence baseline:</strong> predict high if today's{" "}
            <Feat>vol_21</Feat> is above the ETF's threshold. This rule needs no
            training and directly encodes volatility clustering.
          </li>
          <li>
            <strong>Logistic regression:</strong> a linear classifier on the six
            standardized features, implemented with scikit-learn [5].
          </li>
          <li>
            <strong>Random forest:</strong> an ensemble of 300 decision trees
            [6]. Trees do not require feature scaling and can capture nonlinear
            interactions.
          </li>
        </ul>

        <h2>Evaluation Metric</h2>
        <p>
          Because the class mix changes across periods, plain accuracy is
          misleading. On validation, a model that always predicts high would
          score 80% accuracy and an F1 of 0.89 without learning anything. We
          therefore use <strong>balanced accuracy</strong>, the average of the
          recall on each class, as the main metric, where 0.5 corresponds to
          guessing. We also report accuracy, F1, per-class recall, and confusion
          matrices.
        </p>

        <h2>Tuning</h2>
        <p>
          Hyperparameters were chosen on validation balanced accuracy. When
          several settings scored within about 0.005 of the best, we chose the
          simplest. For the random forest, we searched maximum depth in{" "}
          {"{3, 4, 6, 8, 10, none}"} and minimum leaf size in{" "}
          {"{20, 50, 100, 200}"}. Shallow trees did best: depth 3 or 4 scored
          0.693–0.695, while unlimited depth scored as low as 0.673. Leaf size
          barely mattered at depth 3, so we chose depth 3 with a minimum of 200
          rows per leaf. Logistic regression was insensitive to its
          regularization strength <i>C</i> (0.677–0.679 for <i>C</i> in{" "}
          {"{0.01, 0.1, 1, 10}"}), so we kept <i>C</i> = 1. For the final
          evaluation, thresholds and models were refit on train plus validation
          and scored once on the test period, with no further tuning.
        </p>
      </section>

      {/* ================================================================ */}
      <section id="results">
        <h1>Results</h1>

        <h2>Validation Results (2021–2022)</h2>
        <p>
          Both learned models beat the persistence baseline by 0.08 to 0.10 in
          balanced accuracy (Table 2). Most of the gain comes from recognizing
          low-volatility periods. The baseline caught only 36% of them because
          it kept predicting high during a volatile period, while the models
          caught 64–70%. To separate the effect of the model from the effect of
          the features, we also fit logistic regression on <Feat>vol_21</Feat>{" "}
          alone. It reached 0.633, a gain of 0.035 over the baseline from
          learning a better cutoff. Adding the other five features raised
          balanced accuracy to 0.679, a further 0.046. The random forest's 0.693
          is within noise of logistic regression on a single validation period,
          which suggests the relationship is mostly linear.
        </p>
        <DataTable
          caption="Table 2. Validation results (2021–2022). Bal. acc. is balanced accuracy; recall is reported for each class."
          headers={[
            "Model",
            "Bal. acc.",
            "Accuracy",
            "F1",
            "Recall (low)",
            "Recall (high)",
          ]}
          rows={[
            ["Always predict high", "0.500", "0.803", "0.891", "0%", "100%"],
            ["Persistence baseline", "0.598", "0.739", "0.837", "36%", "83%"],
            [
              <>
                Logistic regression (<Feat>vol_21</Feat> only)
              </>,
              "0.633",
              "0.690",
              "0.791",
              "54%",
              "73%",
            ],
            [
              "Logistic regression (all six)",
              "0.679",
              "0.705",
              "0.797",
              "64%",
              "72%",
            ],
            [
              "Random forest",
              <Best>0.693</Best>,
              "0.686",
              "0.778",
              "70%",
              "68%",
            ],
          ]}
        />

        <h2>Test Results (2023–2026)</h2>
        <p>
          On the held-out test period the ranking reverses (Table 3). The
          persistence baseline reached 0.694 balanced accuracy, ahead of
          logistic regression (0.632) and the random forest (0.626). The
          baseline also won in three of the four test years (Table 4), so the
          result does not come from one unusual year. With thresholds refit on
          train plus validation, 54.5% of test rows are labeled high. The
          baseline predicts high 55% of the time, closely matching that share,
          while logistic regression predicts high 45% of the time and the random
          forest 37%. The models gain recall on low-volatility periods but lose
          more on high-volatility periods (Figure 2).
        </p>
        <DataTable
          caption="Table 3. Test results (2023–2026), scored once after refitting on train plus validation."
          headers={[
            "Model",
            "Bal. acc.",
            "Accuracy",
            "F1",
            "Recall (low)",
            "Recall (high)",
          ]}
          rows={[
            [
              "Persistence baseline",
              <Best>0.694</Best>,
              "0.697",
              "0.724",
              "66%",
              "73%",
            ],
            ["Logistic regression", "0.632", "0.626", "0.623", "70%", "57%"],
            ["Random forest", "0.626", "0.613", "0.576", "77%", "48%"],
          ]}
        />
        <DataTable
          caption="Table 4. Test balanced accuracy by year (bold = best that year). 2026 runs through August."
          headers={[
            "Year",
            "Persistence baseline",
            "Logistic regression",
            "Random forest",
          ]}
          rows={[
            ["2023", "0.675", <Best>0.684</Best>, "0.650"],
            ["2024", <Best>0.687</Best>, "0.586", "0.562"],
            ["2025", <Best>0.656</Best>, "0.575", "0.635"],
            ["2026", <Best>0.627</Best>, "0.573", "0.542"],
          ]}
        />
        <Figure
          src="figures/confusion_test.png"
          alt="Three confusion matrices on the test set. Persistence baseline: 66 percent of low and 73 percent of high periods correct. Logistic regression: 70 and 57 percent. Random forest: 77 and 48 percent."
          caption="Figure 2. Test confusion matrices, normalized by actual class (each row sums to 100%). The models catch more low-volatility periods but miss many more high-volatility periods."
        />

        <h2>Why the Baseline Won</h2>
        <p>
          Two effects combine. First, the baseline improved. Scoring the models
          trained only on 2010–2020 with the original thresholds, the baseline
          rose from 0.598 on validation to 0.689 on test, while logistic
          regression fell from 0.679 to 0.654 and the random forest from 0.693
          to 0.652. In 2021–2022, calm stretches were short breaks within a
          volatile period, so "today's volatility continues" missed them. After
          2023, calm stretches lasted longer and persistence worked well.
        </p>
        <p>
          Second, and more important, the models cannot tell the ETFs apart
          (Table 5). The labels and the baseline are relative to each ETF's own
          threshold, so the baseline's rates match the actual rates almost
          exactly. The models instead judge raw volatility on one scale for all
          nine ETFs. They almost never call consumer staples (XLP) high,
          predicting 9–12% against an actual 54%, and they over-call energy
          (XLE), predicting 72–80% against an actual 42%. This bias existed
          during validation too, but with 80% of validation rows labeled high
          for nearly every ETF, leaning toward low happened to correct the
          baseline's main weakness. On the more balanced test period, the same
          bias cost the models.
        </p>
        <DataTable
          caption="Table 5. Share of test rows predicted high, by ETF, sorted by threshold (median daily volatility, train plus validation)."
          headers={[
            "ETF",
            "Threshold",
            "Actual",
            "Baseline",
            "Logistic reg.",
            "Random forest",
          ]}
          rows={[
            ["XLP", "0.69%", "54%", "54%", <Best>12%</Best>, <Best>9%</Best>],
            ["XLV", "0.83%", "43%", "42%", "18%", "15%"],
            ["XLU", "0.85%", "76%", "76%", "41%", "30%"],
            ["XLY", "0.91%", "87%", "87%", "69%", "56%"],
            ["XLI", "0.95%", "43%", "45%", "34%", "25%"],
            ["XLK", "0.97%", "87%", "87%", "73%", "67%"],
            ["XLF", "1.06%", "22%", "22%", "31%", "22%"],
            ["XLB", "1.06%", "37%", "39%", "43%", "34%"],
            ["XLE", "1.31%", "42%", "44%", <Best>80%</Best>, <Best>72%</Best>],
          ]}
        />

        <h2>Feature Importance</h2>
        <p>
          We measured permutation importance on the validation set: each feature
          is shuffled in turn, and we record the drop in balanced accuracy
          (Figure 3). Both models rely most on recent volatility. Logistic
          regression leans on <Feat>vol_60</Feat> and <Feat>vol_21</Feat>, and
          the random forest on <Feat>vol_21</Feat>. <Feat>drawdown</Feat> and{" "}
          <Feat>spy_ret_21</Feat> add smaller amounts, consistent with
          volatility rising after market declines, while <Feat>ret_21</Feat> and{" "}
          <Feat>vol_chg</Feat> add almost nothing.
        </p>
        <Figure
          src="figures/permutation_importance.png"
          alt="Horizontal bar chart of permutation importance. vol_21 is most important for the random forest and vol_60 for logistic regression; drawdown and spy_ret_21 are moderate; vol_chg and ret_21 are near zero."
          caption="Figure 3. Permutation importance on the validation set: the drop in balanced accuracy when each feature is shuffled."
        />
      </section>

      {/* ================================================================ */}
      <section id="links">
        <h1>Project Files</h1>
        <ul>
          <li>
            <a
              href="https://github.com/barrettlarson/classifying-short-term-volatility"
              target="_blank"
              rel="noreferrer"
            >
              Project Code
            </a>
          </li>
          <li>
            <a href={asset("Classifying Short-Term Volatility.pptx")} download>
              Presentation
            </a>
          </li>
          <li>
            <a href={asset("Final_Project_Paper-2.pdf")} download>
              Paper
            </a>
          </li>
        </ul>
      </section>

      <section id="references">
        <h1>References</h1>
        <ol className="refs">
          <li>
            S. H. Poon and C. W. J. Granger, "Forecasting Volatility in
            Financial Markets: A Review," <i>Journal of Economic Literature</i>,
            41(2), 478–539, 2003.
          </li>
          <li>
            Yahoo Finance, "Historical Data," 2026. https://finance.yahoo.com/
          </li>
          <li>
            R. Aroussi, yfinance: Yahoo Finance market data downloader, 2026.
          </li>
          <li>Yahoo Help, "What is the adjusted close?" 2026.</li>
          <li>
            F. Pedregosa et al., "Scikit-learn: Machine Learning in Python,"{" "}
            <i>Journal of Machine Learning Research</i>, 12, 2825–2830, 2011.
          </li>
          <li>
            L. Breiman, "Random Forests," <i>Machine Learning</i>, 45(1), 5–32,
            2001.
          </li>
        </ol>
      </section>
    </main>
  );
}

export default App;
