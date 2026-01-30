import asyncio
import json
import os
from services.llm_explainer import LLMExplainerService
from database import connect_db, disconnect_db, db

async def diagnose():
    await connect_db()
    llm = LLMExplainerService()
    
    user = await db.user.find_first()
    if not user:
        print("Error: No user found.")
        return

    print(f"Testing with user: {user.email}")
    
    # Simulate a history where the AI suggested something
    history = [
        {"role": "user", "content": "What do you think of AAPL?"},
        {"role": "assistant", "content": "AAPL looks strong. I recommend buying 5 shares."}
    ]
    question = "Okay, do it."
    portfolio_data = {"balance": 100000, "stocks": []}
    
    print(f"History: {json.dumps(history)}")
    print(f"Asking: {question}")
    
    result = await llm.answer_question(question, portfolio_data, user.id, history)
    
    print("\nLLM Result Type:", result.get("type"))
    if result.get("type") == "tool_call":
        print("Tool Calls found:")
        for call in result["tool_calls"]:
            print(f"  - Function: {call['function']}")
            print(f"  - Arguments: {call['arguments']}")
    else:
        print("AI Answer:", result.get("answer"))

    await disconnect_db()

if __name__ == "__main__":
    asyncio.run(diagnose())
