import asyncio
import json
from routers.rl import ask_ai
from middleware.auth_middleware import create_access_token
from database import connect_db, disconnect_db, db

async def test_agentic_ai():
    await connect_db()
    
    # Get a real user ID
    user = await db.user.find_first()
    if not user:
        print("No user found in DB")
        return
    
    user_id = user.id
    print(f"Testing with user: {user.email} ({user_id})")
    
    # Mock a question that triggers a balance check
    req = {
        "question": "What is my balance?",
        "portfolio_data": {"balance": 0} # AI should check real balance
    }
    
    try:
        # We call the router function directly, bypassing the Depends injection
        # by passing user_id explicitly.
        response = await ask_ai(req, user_id)
        print("AI Response:", response["answer"])
        print("Refresh required:", response["refresh"])
        
        # Mock a question that triggers a trade
        req_trade = {
            "question": f"Buy 1 share of MSFT for me please.",
            "portfolio_data": {"balance": 100000}
        }
        print("\nTesting trade command...")
        response_trade = await ask_ai(req_trade, user_id)
        print("AI Response (Trade):", response_trade["answer"])
        print("Refresh required (Trade):", response_trade["refresh"])
        
    except Exception as e:
        print(f"Error during test: {e}")
    finally:
        await disconnect_db()

if __name__ == "__main__":
    asyncio.run(test_agentic_ai())
