from fastapi import APIRouter, Depends, HTTPException, Query
from typing import Optional, List
import asyncio
from middleware.auth_middleware import get_current_user_id
from services.rl_portfolio import RLPortfolioService
from services.llm_explainer import LLMExplainerService
from pydantic import BaseModel
import json
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/rl", tags=["ai"])

# Singleton services (in real app would be managed by DI)
rl_service = RLPortfolioService()
llm_service = LLMExplainerService()

# Simple in-memory cache for allocation results
_allocation_cache = {}
_CACHE_TTL = 600  # 10 minutes cache for AI insights

class AskRequest(BaseModel):
    question: str
    portfolio_data: dict

@router.get("/allocation")
async def get_allocation(user_id: str = Depends(get_current_user_id)):
    """Get RL allocation + LLM explanation (Protected)."""
    global _allocation_cache
    
    # Check cache first
    current_time = asyncio.get_event_loop().time()
    if "full_allocation" in _allocation_cache:
        cached_data, timestamp = _allocation_cache["full_allocation"]
        if current_time - timestamp < _CACHE_TTL:
            logger.info("Returning cached full allocation response")
            return cached_data

    try:
        allocation = await rl_service.get_portfolio_allocation()
        
        # Parallelize LLM calls
        explanation_task = llm_service.explain_rl_decision(allocation["recommendations"], allocation)
        risk_task = llm_service.generate_risk_assessment(allocation["recommendations"])
        
        explanation, risk = await asyncio.gather(explanation_task, risk_task)
        
        result = {
            "allocation": allocation,
            "explanation": explanation,
            "risk_assessment": risk
        }
        
        # Update cache
        _allocation_cache["full_allocation"] = (result, current_time)
        return result
    except Exception as e:
        logger.error(f"Error in get_allocation: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/allocation/public")
async def get_allocation_public():
    """Public demo endpoint (No auth)."""
    global _allocation_cache
    
    # Check cache first
    current_time = asyncio.get_event_loop().time()
    if "public_allocation" in _allocation_cache:
        cached_data, timestamp = _allocation_cache["public_allocation"]
        if current_time - timestamp < _CACHE_TTL:
            logger.info("Returning cached public allocation response")
            return cached_data

    try:
        allocation = await rl_service.get_portfolio_allocation()
        
        # Parallelize LLM calls for public demo as well
        explanation_task = llm_service.explain_rl_decision(allocation["recommendations"], allocation)
        risk_task = llm_service.generate_risk_assessment(allocation["recommendations"])
        
        explanation, risk = await asyncio.gather(explanation_task, risk_task)
        
        result = {
            "allocation": allocation,
            "explanation": explanation,
            "risk_assessment": risk
        }
        
        # Update cache
        _allocation_cache["public_allocation"] = (result, current_time)
        return result
    except Exception as e:
        logger.error(f"Error in get_allocation_public: {e}")
        return {"error": str(e), "allocation": {"recommendations": []}, "explanation": "Service temporarily unavailable."}

@router.get("/analyze/{ticker}")
async def analyze_stock(ticker: str):
    """Analyze specific stock using technicals."""
    data = rl_service.fetch_data([ticker])
    if ticker not in data:
        raise HTTPException(status_code=404, detail="Stock data not found")
    
    indicators = rl_service.get_indicators(data[ticker])
    action, confidence = rl_service.rule_based_strategy(indicators)
    
    return {
        "ticker": ticker,
        "indicators": indicators,
        "recommendation": action,
        "confidence": confidence
    }

@router.post("/ask")
async def ask_ai(req: dict, user_id: str = Depends(get_current_user_id)):
    """Ask LLM questions and execute agentic tools."""
    question = req.get("question")
    portfolio_data = req.get("portfolio_data", {})
    history = req.get("history", []) # Get chat history
    
    # Pass user_id and history to ensure AI works with full context
    result = await llm_service.answer_question(question, portfolio_data, user_id, history)
    
    if isinstance(result, dict) and result.get("type") == "tool_call":
        outputs = []
        for call in result["tool_calls"]:
            func_name = call["function"]
            args = call["arguments"]
            logger.info(f"AI Tool Call: {func_name} with {args}")
            
            if func_name == "execute_trade":
                from routers.market import execute_trade, TradeRequest
                try:
                    trade_req = TradeRequest(**args)
                    await execute_trade(trade_req, user_id)
                    outputs.append(f"SUCCESS: Executed {args['type']} for {args['quantity']} shares of {args['symbol']}.")
                except Exception as e:
                    logger.error(f"Trade Execution Failed: {e}")
                    outputs.append(f"FAILED: {str(e)}")
            
            elif func_name == "get_portfolio":
                from routers.market import get_portfolio
                try:
                    p_data = await get_portfolio(user_id)
                    outputs.append(f"PORTFOLIO_DATA: {json.dumps(p_data)}")
                except Exception as e:
                    outputs.append(f"FAILED to fetch portfolio: {str(e)}")

        # Second pass to let AI explain the result with full context
        results_str = "\n".join(outputs)
        follow_up_prompt = (
            f"The following tools were executed:\n{results_str}\n\n"
            "Please summarize these actions for the user. Be professional and concise. "
            "Use **bolding**. If successful, confirm the trade. If it failed, explain why."
        )
        
        final_resp = await llm_service.client.chat.completions.create(
            model=llm_service.deployment_name,
            messages=[
                {"role": "system", "content": "You are the Anti Gravity AI Advisor."},
                {"role": "user", "content": f"User's Question: {question}\nExecution Results: {follow_up_prompt}"}
            ]
        )
        return {"answer": final_resp.choices[0].message.content, "refresh": True}
        
    return {"answer": result.get("answer"), "refresh": False}

@router.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "rl_model_loaded": rl_service.model is not None,
        "azure_ai_ready": llm_service.client is not None
    }
