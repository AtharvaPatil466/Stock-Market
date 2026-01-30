import asyncio
from datetime import datetime
from database import db
from services.market_data_service import get_quote

async def execute_trade_logic(order):
    try:
        quote = await get_quote(order.symbol)
        current_price = quote["price"]

        should_execute = False
        if order.type == "BUY" and current_price <= order.limitPrice:
            should_execute = True
        elif order.type == "SELL" and current_price >= order.limitPrice:
            should_execute = True
        elif order.type == "STOP_LOSS" and current_price <= order.stopPrice:
            should_execute = True

        if should_execute:
            print(f"Executing {order.type} order for {order.symbol} at {current_price}")
            
            async with db.tx() as transaction:
                # Funds/Shares were already locked during order placement.
                # For BUY: just add to portfolio.
                # For SELL: just add to balance.
                
                if order.type == "BUY":
                    portfolio_type = "LONG"
                    existing = await transaction.portfolio.find_unique(
                        where={"userId_symbol_type": {
                            "userId": order.userId,
                            "symbol": order.symbol,
                            "type": portfolio_type
                        }}
                    )
                    if existing:
                        new_quantity = existing.quantity + order.quantity
                        new_avg_price = (existing.avgPrice * existing.quantity + current_price * order.quantity) / new_quantity
                        await transaction.portfolio.update(
                            where={"id": existing.id},
                            data={"quantity": new_quantity, "avgPrice": new_avg_price}
                        )
                    else:
                        await transaction.portfolio.create(
                            data={
                                "userId": order.userId,
                                "symbol": order.symbol,
                                "quantity": order.quantity,
                                "avgPrice": current_price,
                                "type": portfolio_type
                            }
                        )
                else: # SELL or STOP_LOSS
                    # Add proceeds to user balance
                    total_gain = current_price * order.quantity
                    await transaction.user.update(
                        where={"id": order.userId},
                        data={"balance": {"increment": total_gain}}
                    )

                # Record transaction
                await transaction.transaction.create(
                    data={
                        "userId": order.userId,
                        "symbol": order.symbol,
                        "type": f"LIMIT_{order.type}",
                        "quantity": order.quantity,
                        "price": current_price
                    }
                )

                # Mark order as EXECUTED
                await transaction.limitorder.update(
                    where={"id": order.id},
                    data={"status": "EXECUTED"}
                )

    except Exception as e:
        print(f"Error executing order {order.id}: {e}")

async def check_limit_orders():
    while True:
        try:
            print("Checking limit orders...")
            pending_orders = await db.limitorder.find_many(
                where={"status": "PENDING"}
            )
            
            for order in pending_orders:
                await execute_trade_logic(order)
                
        except Exception as e:
            print(f"Error in check_limit_orders loop: {e}")
        
        await asyncio.sleep(10) # Run every 10 seconds
