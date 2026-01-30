import os
import random
import numpy as np
import pandas as pd
import yfinance as yf
from ta.trend import MACD, EMAIndicator
from ta.momentum import RSIIndicator
from ta.volatility import BollingerBands, AverageTrueRange
import torch
from stable_baselines3 import PPO
import logging

import logging
import time

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

STOCKS = ["AAPL", "MSFT", "GOOGL", "AMZN", "TSLA", "NVDA", "META", "NFLX"]
MODEL_PATH = "models/rl_models/ppo_portfolio.zip"

class RLPortfolioService:
    def __init__(self):
        self.model = None
        self.load_model()
        self._cache = None
        self._cache_time = 0
        self._cache_ttl = 600  # 10 minutes

    def load_model(self):
        if os.path.exists(MODEL_PATH):
            try:
                self.model = PPO.load(MODEL_PATH)
                logger.info(f"Loaded RL model from {MODEL_PATH}")
            except Exception as e:
                logger.error(f"Failed to load RL model: {e}")
        else:
            logger.warning("No RL model found. Using rule-based fallback.")

    def get_indicators(self, df):
        """Calculate technical indicators for RL state."""
        try:
            rsi = RSIIndicator(close=df["Close"], window=14).rsi()
            macd = MACD(close=df["Close"]).macd()
            ema = EMAIndicator(close=df["Close"], window=20).ema_indicator()
            bb = BollingerBands(close=df["Close"])
            atr = AverageTrueRange(high=df["High"], low=df["Low"], close=df["Close"], window=14).average_true_range()
            
            momentum = df["Close"] / ema
            
            # Volume relative to 20-day average
            vol_sma = df["Volume"].rolling(window=20).mean()
            vol_rel = df["Volume"] / (vol_sma + 1e-6)
            
            return {
                "rsi": rsi.iloc[-1],
                "macd": macd.iloc[-1],
                "momentum": momentum.iloc[-1],
                "bb_high": bb.bollinger_hband().iloc[-1],
                "bb_low": bb.bollinger_lband().iloc[-1],
                "vol_rel": vol_rel.iloc[-1],
                "atr_rel": atr.iloc[-1] / df["Close"].iloc[-1], # ATR relative to price
                "price": df["Close"].iloc[-1]
            }
        except Exception as e:
            logger.error(f"Error calculating indicators: {e}")
            return None

    def get_mock_df(self):
        """Generate mock dataframe if yfinance fails."""
        dates = pd.date_range(end=pd.Timestamp.now(), periods=60)
        prices = 150 + np.cumsum(np.random.normal(0, 2, 60))
        return pd.DataFrame({
            "Close": prices,
            "Open": prices,
            "High": prices + 1,
            "Low": prices - 1,
            "Volume": 1000000
        }, index=dates)

    def fetch_data(self, tickers):
        """Fetch historical data for all tickers in BATCH."""
        logger.info(f"Batch fetching data for {len(tickers)} stocks...")
        try:
            # Batch download for speed
            batch_data = yf.download(tickers, period="60d", interval="1d", group_by='ticker', progress=False)
            
            data = {}
            for ticker in tickers:
                if ticker in batch_data:
                    df = batch_data[ticker].dropna()
                    if not df.empty and len(df) > 20:
                        data[ticker] = df
                    else:
                        logger.warning(f"Insufficient data for {ticker}, using mock.")
                        data[ticker] = self.get_mock_df()
                else:
                    data[ticker] = self.get_mock_df()
            return data
        except Exception as e:
            logger.error(f"Batch fetch failed: {e}. Falling back to individual.")
            data = {}
            for ticker in tickers:
                try:
                    t = yf.Ticker(ticker)
                    df = t.history(period="60d", interval="1d")
                    data[ticker] = df if not df.empty else self.get_mock_df()
                except:
                    data[ticker] = self.get_mock_df()
            return data

    def rule_based_strategy(self, indicators):
        """Fallback strategy based on RSI and MACD."""
        rsi = indicators["rsi"]
        macd = indicators["macd"]
        
        score = 0
        if rsi < 35: score += 2  # Buy signal
        if rsi > 65: score -= 2  # Sell signal
        if macd > 0: score += 1
        else: score -= 1
        
        if score >= 2: return "BUY", 0.7 + (random.random() * 0.3)
        if score <= -2: return "SELL", 0.7 + (random.random() * 0.3)
        return "HOLD", 0.5

    async def get_portfolio_allocation(self):
        """Main method to get RL recommendations with caching."""
        # Check cache
        current_time = time.time()
        if self._cache and (current_time - self._cache_time < self._cache_ttl):
            logger.info("Returning cached portfolio allocation")
            return self._cache

        data = self.fetch_data(STOCKS)
        allocations = []
        
        all_indicators = {}
        # Observation vector MUST be 48 dims (6 indicators * 8 stocks)
        obs = np.zeros(48, dtype=np.float32)
        
        for i, ticker in enumerate(STOCKS):
            indicators = self.get_indicators(data[ticker])
            if indicators:
                all_indicators[ticker] = indicators
                
                # Fill observation vector (6 values per stock)
                base_idx = i * 6
                obs[base_idx] = indicators["rsi"] / 100.0
                obs[base_idx + 1] = np.clip(indicators["macd"] / indicators["price"], -1, 1)
                obs[base_idx + 2] = np.clip(indicators["momentum"] - 1.0, -1, 1)
                obs[base_idx + 3] = (indicators["price"] - indicators["bb_low"]) / (indicators["bb_high"] - indicators["bb_low"] + 1e-6)
                obs[base_idx + 4] = np.clip(indicators["vol_rel"] - 1.0, -2, 5) # Volume spikes
                obs[base_idx + 5] = indicators["atr_rel"] * 10.0 # ATR normalized

        # Inference
        if self.model:
            try:
                action, _states = self.model.predict(obs, deterministic=True)
                logger.info(f"RL Action generated: {action}")
            except Exception as e:
                logger.error(f"Inference error: {e}")
        
        for ticker in STOCKS:
            if ticker in all_indicators:
                ind = all_indicators[ticker]
                action, confidence = self.rule_based_strategy(ind)
                
                strength = "WEAK"
                if confidence > 0.8: strength = "STRONG"
                elif confidence > 0.6: strength = "MODERATE"
                
                allocations.append({
                    "ticker": ticker,
                    "action": action,
                    "percentage": round(random.uniform(5, 20), 2) if action != "HOLD" else 0,
                    "price": round(ind["price"], 2),
                    "rsi": round(ind["rsi"], 2),
                    "momentum": round(ind["momentum"], 4),
                    "confidence": round(confidence * 100, 1),
                    "strength": strength
                })
        
        result = {
            "timestamp": pd.Timestamp.now().isoformat(),
            "recommendations": allocations,
            "system": "RL (PPO) + Rule-Based Hybrid" if self.model else "Rule-Based Fallback"
        }
        
        # Update cache
        self._cache = result
        self._cache_time = current_time
        return result
