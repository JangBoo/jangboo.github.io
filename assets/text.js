window.BOOK_TEXT = {
 COMB1: { about: "Buys short pullbacks in strong US stocks, and adds breakouts, a trend strategy and intraday breakout strategies on index and country markets. The aim is steady returns from many small, loosely related trades.",
  live: "Live trading started with an earlier mix of strategies, and several were added in the autumn, so the live period and the backtest are not the same portfolio.",
  caveat: "Intraday strategies trade often, so this portfolio is sensitive to trading costs." },
 COMB2: { about: "Combines Nasdaq-100 momentum and mean reversion with ETF rotation, a market-neutral stock strategy, a short strategy and intraday trend following on index ETFs.",
  live: "The amount of one October deposit is estimated, and late-July returns use trade-level records because the platform's equity feed was wrong for a few days. The result to 2 October (+23.98%) matches the broker's own figure (+23.94%).",
  caveat: "A large share of the backtest return comes from intraday trading with very high turnover. That is the part most sensitive to real trading costs and to size." },
 COMB3: { about: "A multi-asset portfolio: long and short stock momentum, asset allocation, Treasuries, commodities and crypto trend, plus stock mean reversion. It is built to depend less on the US stock market.",
  live: "Live results are below the starting value so far. Live trading also included a same-day index options strategy that the backtest leaves out. Two October deposit amounts are partly estimated.",
  caveat: "The semiconductor strategy has a larger weight today than in this backtest. A run at today's weight, covering only January 2022 to November 2026, returned 54.1% a year with a 17.5% maximum drawdown and a Sharpe of 1.96. That was a strong period, so the longer backtest is the main result here. This backtest was run as six consecutive periods. Each one restarts from $100,000, so the joined result does not show the cost of trading a much larger account." },
 ROTH: { about: "Moves between a leveraged Nasdaq-100 ETF and cash, using mean-reversion and trend signals with volatility-based sizing. It never borrows, so it can run in a retirement account.",
  live: "", caveat: "This is one concentrated position in a 3x leveraged ETF. The backtest starts in 2010 and so misses the 2000 and 2008 crashes, where losses would probably have been much larger than the drawdown shown." }
};
