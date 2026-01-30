import asyncio
import numpy as np
from services.rl_portfolio import RLPortfolioService

async def verify_dims():
    rl = RLPortfolioService()
    print(f"Model Present: {rl.model is not None}")
    if rl.model:
        # Check observation space
        obs_shape = rl.model.observation_space.shape
        print(f"Observation Space Shape: {obs_shape}")
        
        # Test a full allocation call
        result = await rl.get_portfolio_allocation()
        print(f"Allocation System: {result['system']}")
        print(f"Number of recommendations: {len(result['recommendations'])}")
        print("Verification Successful.")

if __name__ == "__main__":
    asyncio.run(verify_dims())
