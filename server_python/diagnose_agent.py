import asyncio
import json
import os
from services.llm_explainer import LLMExplainerService
from database import connect_db, disconnect_db, db

async def diagnose():
    await connect_db()
    llm = LLMExplainerService()
    
    # Try to find a user
    user = await db.user.find_first()
    if not user:
        print("Error: No user found in database.")
        return

    print(f"Testing with user: {user.email}")
    
    question = "Buy 1 share of AAPL for me right now."
    portfolio_data = {"balance": 100000, "stocks": []}
    
    print(f"Asking: {question}")
    result = await llm.answer_question(question, portfolio_data, user.id)
    
    print("\nLLM Result Type:", result.get("type"))
    if result.get("type") == "tool_call":
        print("Tool Calls found:")
        for call in result["tool_calls"]:
            print(f"  - Function: {call['function']}")
            print(f"  - Arguments: {call['arguments']}")
            
            # Simulate the bridge logic in rl.py
            if call['function'] == "execute_trade":
                try:
                    from routers.market import execute_trade, TradeRequest
                    print("Imported market tools successfully.")
                    trade_req = TradeRequest(**call['arguments'])
                    print(f"Created TradeRequest: {trade_req}")
                    
                    # We don't actually execute here to avoid polluting DB, 
                    # but we check if the function is callable.
                    print(f"execute_trade function is callable: {callable(execute_trade)}")
                except Exception as e:
                    print(f"Error in bridge simulation: {e}")
    else:
        print("AI Answer:", result.get("answer"))

    await disconnect_db()

if __name__ == "__main__":
    asyncio.run(diagnose())
