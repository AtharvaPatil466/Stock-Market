from fastapi import APIRouter, HTTPException, Depends, status
from pydantic import BaseModel, EmailStr
from database import db
from middleware.auth_middleware import get_password_hash, verify_password, create_access_token, get_current_user_id

router = APIRouter(prefix="/api/auth", tags=["auth"])

class UserSignup(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

@router.post("/signup")
async def signup(user_data: UserSignup):
    # Check if user exists
    existing_user = await db.user.find_unique(where={"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="User already exists")

    hashed_password = get_password_hash(user_data.password)
    
    user = await db.user.create(
        data={
            "email": user_data.email,
            "password": hashed_password,
            "name": user_data.name,
            "balance": 100000.0 # Initial balance
        }
    )
    
    token = create_access_token(data={"userId": user.id})
    return {"token": token, "user": {"id": user.id, "email": user.email, "name": user.name}}

@router.post("/login")
async def login(credentials: UserLogin):
    user = await db.user.find_unique(where={"email": credentials.email})
    if not user or not verify_password(credentials.password, user.password):
        raise HTTPException(status_code=400, detail="Invalid email or password")

    token = create_access_token(data={"userId": user.id})
    return {"token": token, "user": {"id": user.id, "email": user.email, "name": user.name}}

@router.get("/me")
async def get_me(user_id: str = Depends(get_current_user_id)):
    user = await db.user.find_unique(where={"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {"id": user.id, "email": user.email, "name": user.name, "balance": user.balance}
