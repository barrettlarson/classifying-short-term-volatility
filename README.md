# Classifying Short-Term Volatility in U.S. Sector ETFs Using Historical Market Data

**CS/CMDA/STAT 3654 Final Project**

**Team Members:** Zaid Al Bassam, Gautam Tewari, Barrett Larson

## Project Description

### Project Topic and Problem Definition

This project applies supervised machine learning to financial market data. We will test whether recent historical behavior can classify the short-term future volatility of U.S. sector exchange-traded funds (ETFs). Using only information available before the prediction date, the model will classify the following 21 trading days as _high_ or _low_ volatility. Volatility is widely used to describe market uncertainty and is relevant to investment risk assessment [1]. The project also provides a realistic test of model generalization because financial markets are noisy and can change across time.

### Dataset(s)

We plan to use daily historical market data from Yahoo Finance for nine long-running U.S. sector ETFs: XLB, XLE, XLF, XLI, XLK, XLP, XLU, XLV, and XLY. SPY will be used as a broad-market benchmark. Data were collected programmatically with the Python `yfinance` package from January 2010 through September 29, 2026 [3, 5]. The downloaded data include Open, High, Low, Close, Adjusted Close, and Volume. Our primary return calculations will use Adjusted Close because Yahoo Finance states that adjusted close accounts for applicable stock splits and dividend distributions [4]. This dataset is relevant because it provides the historical price information needed to construct lagged return, volatility, momentum, drawdown, volume, and market-relative features.

### Initial Data Analysis

The downloaded dataset covers January 4, 2010 through September 29, 2026 and contains 4,210 trading-day rows across the nine sector ETFs and SPY, for 42,100 adjusted-close values. There are no missing adjusted-close values in the selected period. After computing day-to-day percentage returns, the dataset contains 42,090 return observations. Across all selected funds, the pooled mean daily return is 0.0532%, the median is 0.0825%, and the standard deviation is 1.2528%. The observed daily returns range from -20.1412% to 16.0373%. These summary statistics indicate substantial variation in daily market behavior, which provides a useful basis for predicting future volatility.

Candidate predictors will include trailing 21-day return, 21-day volatility, 60-day volatility, recent maximum drawdown, recent volume change, and recent SPY return. The response variable will be realized volatility during the following 21 trading days. An ETF-period will be labeled _high volatility_ when future volatility exceeds a threshold estimated from that ETF's training data, and _low volatility_ otherwise. The threshold will be determined using training data only to prevent data leakage.

### Planned Data Analytics Technique(s)

We will treat the problem as binary supervised classification. A simple persistence baseline will be compared with at least two course-relevant classifiers, anticipated to include logistic regression and a decision-tree-based method. Because the observations are time ordered, models will train on earlier dates and test on later unseen dates rather than using a random split. Performance will be compared using accuracy, precision, recall, F1 score, and confusion matrices. We will also examine feature importance and discuss limitations such as market-regime changes, unexpected external events, and the inability of historical market data alone to directly represent breaking news. Historical volatility persistence motivates using recent volatility at multiple horizons as predictors [2].

## Management Plan

### Team Responsibilities

| Team Member    | Contribution | Work Completed for This Proposal                                   |
| -------------- | :----------: | ------------------------------------------------------------------ |
| Zaid Al Bassam |     40%      | Project Topic and Problem Definition, Datasets                     |
| Gautam Tewari  |     30%      | Planned Data Analytics Techniques, Project Timeline and Milestones |
| Barrett Larson |     30%      | Initial Data Analysis                                              |

### Project Timeline and Milestones

| Time / Milestone     | Planned Work                                                                                       |
| -------------------- | -------------------------------------------------------------------------------------------------- |
| Sept. 30–Oct. 5      | Download/freeze Yahoo Finance data; finalize problem definition, initial analysis, and proposal.   |
| Oct. 6–Oct. 18       | Clean data; compute returns/features; define labels; implement baseline model.                     |
| Late Oct.–Early Nov. | Implement classification models; prepare proof of concept/code demo.                               |
| November             | Run time-based experiments, compare models, analyze errors/features, and revise based on feedback. |
| Late Nov.–Final Week | Complete presentation, paper, code, website, ethics/limitations discussion, and final revisions.   |

## References

1. S. H. Poon and C. W. J. Granger, "Forecasting Volatility in Financial Markets: A Review," _Journal of Economic Literature_, vol. 41, no. 2, pp. 478–539, 2003.
2. F. Corsi, "A Simple Approximate Long-Memory Model of Realized Volatility," _Journal of Financial Econometrics_, vol. 7, no. 2, pp. 174–196, 2009.
3. Yahoo Finance, "Historical Data," 2026. <https://finance.yahoo.com/>
4. Yahoo Help, "What is the adjusted close?" 2026. <https://help.yahoo.com/kb/adjusted-close-sln28256.html>
5. R. Aroussi, _yfinance: Yahoo Finance market data downloader_, 2026. <https://ranaroussi.github.io/yfinance/reference/api/yfinance.download.html>
