import asyncio
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import connect_db, disconnect_db
from routers import auth, market, rl
from services.order_executor_service import check_limit_orders

app = FastAPI(title="Anti Gravity API (Python)")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes
app.include_router(auth.router)
app.include_router(market.router)
app.include_router(rl.router)

@app.on_event("startup")
async def startup():
    await connect_db()
    # Start background task for limit orders
    asyncio.create_task(check_limit_orders())

@app.on_event("shutdown")
async def shutdown():
    await disconnect_db()

@app.get("/")
async def root():
    return {"message": "Anti Gravity API (Python) is running"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=3000)
