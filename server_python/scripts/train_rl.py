import os
import gymnasium as gym
from gymnasium import spaces
import numpy as np
import pandas as pd
from stable_baselines3 import PPO
from stable_baselines3.common.env_checker import check_env
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class PortfolioEnv(gym.Env):
    """A simple portfolio optimization environment for training."""
    def __init__(self, n_stocks=8):
        super(PortfolioEnv, self).__init__()
        self.n_stocks = n_stocks
        # State: [8 RSI, 8 MACD, 8 Momentum, 8 BB_Rel, 8 Vol_Rel, 8 ATR_Rel] = 48 dims
        self.observation_space = spaces.Box(low=-5, high=5, shape=(48,), dtype=np.float32)
        # Action: [8 weights] -> softmax later
        self.action_space = spaces.Box(low=0, high=1, shape=(n_stocks,), dtype=np.float32)
        self.max_steps = 100
        self.current_step = 0

    def reset(self, seed=None, options=None):
        super().reset(seed=seed)
        self.current_step = 0
        state = np.random.normal(0, 1, 48).astype(np.float32)
        return state, {}

    def step(self, action):
        self.current_step += 1
        
        # Reward: simple logic - if "action" aligns with "hidden current trend"
        reward = np.sum(action * np.random.normal(0.01, 0.05, self.n_stocks))
        
        done = self.current_step >= self.max_steps
        truncated = False
        
        state = np.random.normal(0, 1, 48).astype(np.float32)
        return state, reward, done, truncated, {}

def train():
    env = PortfolioEnv()
    check_env(env)
    
    logger.info("Starting RL model training...")
    model = PPO("MlpPolicy", env, verbose=1)
    model.learn(total_timesteps=10000) # Fast training for demo
    
    os.makedirs("models/rl_models", exist_ok=True)
    model.save("models/rl_models/ppo_portfolio")
    logger.info("Model saved to models/rl_models/ppo_portfolio.zip")

if __name__ == "__main__":
    train()
