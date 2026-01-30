from fastapi import APIRouter, HTTPException, Depends, status
from pydantic import BaseModel
from typing import List, Optional
from database import db
from middleware.auth_middleware import get_current_user_id
from services.market_data_service import get_quote, get_historical_data, get_news

router = APIRouter(prefix="/api/market", tags=["market"])

class TradeRequest(BaseModel):
    symbol: str
    type: str # BUY, SELL, SHORT, COVER
    quantity: int

class DepositRequest(BaseModel):
    amount: float

class WatchlistRequest(BaseModel):
    symbol: str

class LimitOrderRequest(BaseModel):
    symbol: str
    type: str # BUY, SELL, STOP_LOSS
    quantity: int
    limitPrice: Optional[float] = None
    stopPrice: Optional[float] = None

@router.get("/portfolio")
async def get_portfolio(user_id: str = Depends(get_current_user_id)):
    portfolio = await db.portfolio.find_many(where={"userId": user_id})
    user = await db.user.find_unique(where={"id": user_id}, include={"watchlist": True})
    
    portfolio_with_prices = []
    for position in portfolio:
        try:
            quote = await get_quote(position.symbol)
            portfolio_with_prices.append({
                **position.dict(),
                "currentPrice": quote["price"],
                "currentValue": position.quantity * quote["price"],
                "gainLoss": (quote["price"] - position.avgPrice) * position.quantity,
                "gainLossPercent": ((quote["price"] - position.avgPrice) / position.avgPrice) * 100
            })
        except:
            portfolio_with_prices.append({
                **position.dict(),
                "currentPrice": position.avgPrice,
                "currentValue": position.quantity * position.avgPrice,
                "gainLoss": 0,
                "gainLossPercent": 0
            })

    return {
        "balance": user.balance,
        "portfolio": portfolio_with_prices,
        "watchlist": [w.symbol for w in user.watchlist] if user.watchlist else []
    }

@router.post("/trade")
async def execute_trade(trade: TradeRequest, user_id: str = Depends(get_current_user_id)):
    user = await db.user.find_unique(where={"id": user_id}, include={"portfolio": True})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    quote = await get_quote(trade.symbol)
    price = quote["price"]
    total_value = price * trade.quantity

    async with db.tx() as transaction:
        if trade.type == "BUY":
            if user.balance < total_value:
                raise HTTPException(status_code=400, detail="Insufficient funds")
            
            await transaction.user.update(where={"id": user_id}, data={"balance": {"decrement": total_value}})
            
            existing = next((p for p in user.portfolio if p.symbol == trade.symbol), None)
            if existing:
                new_qty = existing.quantity + trade.quantity
                new_avg = (existing.avgPrice * existing.quantity + total_value) / new_qty
                await transaction.portfolio.update(where={"id": existing.id}, data={"quantity": new_qty, "avgPrice": new_avg})
            else:
                await transaction.portfolio.create(data={
                    "userId": user_id,
                    "symbol": trade.symbol,
                    "quantity": trade.quantity,
                    "avgPrice": price,
                    "type": "LONG"
                })
        
        elif trade.type == "SELL":
            existing = next((p for p in user.portfolio if p.symbol == trade.symbol), None)
            if not existing or existing.quantity < trade.quantity:
                raise HTTPException(status_code=400, detail="Insufficient holdings")
            
            await transaction.user.update(where={"id": user_id}, data={"balance": {"increment": total_value}})
            
            new_qty = existing.quantity - trade.quantity
            if new_qty == 0:
                await transaction.portfolio.delete(where={"id": existing.id})
            else:
                await transaction.portfolio.update(where={"id": existing.id}, data={"quantity": new_qty})

        # Log transaction
        await transaction.transaction.create(data={
            "userId": user_id,
            "symbol": trade.symbol,
            "type": trade.type,
            "quantity": trade.quantity,
            "price": price
        })

    return {"message": "Trade executed successfully"}

@router.post("/deposit")
async def deposit(req: DepositRequest, user_id: str = Depends(get_current_user_id)):
    await db.user.update(where={"id": user_id}, data={"balance": {"increment": req.amount}})
    return {"message": "Funds deposited successfully"}

@router.post("/watchlist")
async def toggle_watchlist(req: WatchlistRequest, user_id: str = Depends(get_current_user_id)):
    existing = await db.watchlist.find_unique(where={"userId_symbol": {"userId": user_id, "symbol": req.symbol}})
    if existing:
        await db.watchlist.delete(where={"id": existing.id})
        return {"message": "Removed from watchlist", "status": "REMOVED"}
    else:
        await db.watchlist.create(data={"userId": user_id, "symbol": req.symbol})
        return {"message": "Added to watchlist", "status": "ADDED"}

@router.get("/transactions")
async def get_transactions(user_id: str = Depends(get_current_user_id)):
    return await db.transaction.find_many(where={"userId": user_id}, order={"date": "desc"})

@router.get("/quote/{symbol}")
async def get_market_data(symbol: str):
    return await get_quote(symbol)

@router.get("/history/{symbol}")
async def get_market_history(symbol: str, period: str = "1mo"):
    return await get_historical_data(symbol, period)

@router.get("/news/{symbol}")
async def get_market_news(symbol: str):
    return await get_news(symbol)

@router.post("/order/limit")
async def place_limit_order(req: LimitOrderRequest, user_id: str = Depends(get_current_user_id)):
    user = await db.user.find_unique(where={"id": user_id}, include={"portfolio": True})
    
    async with db.tx() as transaction:
        if req.type == "BUY":
            total_cost = req.limitPrice * req.quantity
            if user.balance < total_cost:
                raise HTTPException(status_code=400, detail="Insufficient funds for limit order")
            await transaction.user.update(where={"id": user_id}, data={"balance": {"decrement": total_cost}})
        
        elif req.type in ["SELL", "STOP_LOSS"]:
            existing = next((p for p in user.portfolio if p.symbol == req.symbol), None)
            if not existing or existing.quantity < req.quantity:
                raise HTTPException(status_code=400, detail="Insufficient shares for order")
            
            if existing.quantity == req.quantity:
                await transaction.portfolio.delete(where={"id": existing.id})
            else:
                await transaction.portfolio.update(where={"id": existing.id}, data={"quantity": existing.quantity - req.quantity})

        order = await transaction.limitorder.create(data={
            "userId": user_id,
            "symbol": req.symbol,
            "type": req.type,
            "quantity": req.quantity,
            "limitPrice": req.limitPrice,
            "stopPrice": req.stopPrice,
            "status": "PENDING"
        })
    return order

@router.post("/order/cancel/{order_id}")
async def cancel_limit_order(order_id: str, user_id: str = Depends(get_current_user_id)):
    order = await db.limitorder.find_unique(where={"id": order_id})
    if not order or order.userId != user_id or order.status != "PENDING":
        raise HTTPException(status_code=400, detail="Invalid order or cannot cancel")

    async with db.tx() as transaction:
        if order.type == "BUY":
            refund = order.limitPrice * order.quantity
            await transaction.user.update(where={"id": user_id}, data={"balance": {"increment": refund}})
        else: # SELL or STOP_LOSS
            existing = await transaction.portfolio.find_unique(where={"userId_symbol_type": {"userId": user_id, "symbol": order.symbol, "type": "LONG"}})
            if existing:
                await transaction.portfolio.update(where={"id": existing.id}, data={"quantity": existing.quantity + order.quantity})
            else:
                await transaction.portfolio.create(data={
                    "userId": user_id,
                    "symbol": order.symbol,
                    "quantity": order.quantity,
                    "avgPrice": order.limitPrice or 0,
                    "type": "LONG"
                })
        
        await transaction.limitorder.update(where={"id": order_id}, data={"status": "CANCELLED"})
    return {"message": "Order cancelled"}

@router.get("/orders")
async def get_limit_orders(user_id: str = Depends(get_current_user_id)):
    return await db.limitorder.find_many(where={"userId": user_id}, order={"createdAt": "desc"})
