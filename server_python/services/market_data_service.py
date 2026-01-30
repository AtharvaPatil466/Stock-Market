import os
import random
import asyncio
from datetime import datetime, timedelta
import httpx
import yfinance as yf
from dotenv import load_dotenv

load_dotenv()

FINNHUB_API_KEY = os.getenv("FINNHUB_API_KEY")

async def get_finnhub_quote(symbol: str):
    if not FINNHUB_API_KEY or FINNHUB_API_KEY == 'YOUR_FINNHUB_API_KEY_HERE':
        raise Exception("No Finnhub API Key configured")
    
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"https://finnhub.io/api/v1/quote",
            params={"symbol": symbol.upper(), "token": FINNHUB_API_KEY}
        )
        response.raise_for_status()
        return response.json()

def generate_mock_quote(symbol: str):
    base_price = 100 + random.random() * 400
    change = (random.random() - 0.5) * 10
    return {
        "symbol": symbol.upper(),
        "price": round(base_price, 2),
        "change": round(change, 2),
        "changePercent": round((change / base_price) * 100, 2),
        "name": f"{symbol.upper()} Inc.",
        "volume": random.randint(1000000, 100000000),
        "marketCap": random.randint(1000000000, 500000000000),
        "peRatio": round(15 + random.random() * 20, 2),
        "dividendYield": round(random.random() * 3, 2),
        "eps": round(base_price / 20, 2),
        "high52Week": round(base_price * 1.3, 2),
        "low52Week": round(base_price * 0.7, 2),
        "open": round(base_price + (random.random() - 0.5) * 5, 2),
        "high": round(base_price + random.random() * 5, 2),
        "low": round(base_price - random.random() * 5, 2),
        "prevClose": round(base_price - change, 2),
        "sector": "Technology",
        "industry": "Software",
        "description": f"{symbol.upper()} is a leading company in its sector.",
        "employees": random.randint(10000, 100000)
    }

async def get_quote(symbol: str):
    try:
        # We'll use yfinance for metadata and finnhub for real-time price if available
        # yfinance is synchronous, but we can wrap it or just use it as is for simple things
        # For metadata, yfinance is better.
        
        ticker = yf.Ticker(symbol)
        info = ticker.info
        
        quote = {
            "symbol": symbol.upper(),
            "name": info.get("longName") or info.get("shortName") or symbol.upper(),
            "marketCap": info.get("marketCap"),
            "peRatio": info.get("trailingPE"),
            "dividendYield": info.get("dividendYield"),
            "eps": info.get("trailingEps"),
            "high52Week": info.get("fiftyTwoWeekHigh"),
            "low52Week": info.get("fiftyTwoWeekLow"),
            "sector": info.get("sector"),
            "industry": info.get("industry"),
            "description": info.get("longBusinessSummary"),
            "employees": info.get("fullTimeEmployees"),
            "price": info.get("regularMarketPrice") or info.get("currentPrice"),
            "change": info.get("regularMarketChange"),
            "changePercent": info.get("regularMarketChangePercent"),
            "open": info.get("regularMarketOpen") or info.get("open"),
            "high": info.get("regularMarketDayHigh") or info.get("dayHigh"),
            "low": info.get("regularMarketDayLow") or info.get("dayLow"),
            "prevClose": info.get("regularMarketPreviousClose") or info.get("previousClose"),
            "volume": info.get("regularMarketVolume") or info.get("volume")
        }

        # Try to override with Finnhub
        try:
            f = await get_finnhub_quote(symbol)
            if f.get("c") and f["c"] != 0:
                quote["price"] = f["c"]
                quote["change"] = f["d"]
                quote["changePercent"] = f["dp"]
                quote["high"] = f["h"]
                quote["low"] = f["l"]
                quote["open"] = f["o"]
                quote["prevClose"] = f["pc"]
        except Exception as e:
            print(f"Finnhub fetch failed for {symbol}: {e}")

        if not quote.get("price"):
            raise Exception("No price data available")

        return quote

    except Exception as e:
        print(f"Hybrid fetch failed for {symbol}: {e}")
        return generate_mock_quote(symbol)

async def get_historical_data(symbol: str, period: str = "1mo"):
    try:
        ticker = yf.Ticker(symbol)
        # map period
        hist = ticker.history(period=period)
        
        data = []
        for index, row in hist.iterrows():
            data.append({
                "date": index.isoformat(),
                "open": row["Open"],
                "high": row["High"],
                "low": row["Low"],
                "close": row["Close"],
                "volume": int(row["Volume"])
            })
        return data
    except Exception as e:
        print(f"Historical fetch failed for {symbol}: {e}")
        # Mock historical data
        mock_data = []
        current_price = 150
        end_date = datetime.now()
        for i in range(30, -1, -1):
            date = end_date - timedelta(days=i)
            change = (random.random() - 0.5) * 5
            current_price += change
            mock_data.append({
                "date": date.isoformat(),
                "open": current_price,
                "high": current_price + 2,
                "low": current_price - 2,
                "close": current_price + change,
                "volume": 1000000
            })
        return mock_data

async def get_news(symbol: str):
    try:
        ticker = yf.Ticker(symbol)
        return ticker.news
    except Exception as e:
        print(f"News fetch failed for {symbol}: {e}")
        return []

async def search_symbols(query: str):
    try:
        # yfinance search is a bit limited, but lets try
        # actually yf doesn't have a direct search query like yahoo finance search
        # we might need an alternative or just return common ones for now
        # for now, lets just return a list if query matches some known ones or just return empty
        return [] 
    except Exception as e:
        return []
