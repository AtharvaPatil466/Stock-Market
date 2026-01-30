import yfinance as yf
STOCKS = ["AAPL", "MSFT", "GOOGL", "AMZN", "TSLA", "NVDA", "META", "NFLX"]
for ticker in STOCKS:
    df = yf.download(ticker, period="5d", progress=False)
    print(f"{ticker}: {len(df)} rows")
