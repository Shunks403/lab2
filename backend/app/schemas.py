from pydantic import BaseModel, Field, EmailStr
from typing import Optional


class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=100)


class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=100)


class UserResponse(BaseModel):
    id: int
    username: str
    email: str


class GoalCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=100)
    description: str = Field(..., min_length=5, max_length=500)
    category: str = Field(..., min_length=2, max_length=50)
    priority: str = Field(..., min_length=2, max_length=20)
    deadline: str = Field(..., min_length=8, max_length=20)
    status: str = Field(..., min_length=2, max_length=20)
    progress: int = Field(..., ge=0, le=100)
    user_id: int


class GoalUpdate(BaseModel):
    title: str = Field(..., min_length=3, max_length=100)
    description: str = Field(..., min_length=5, max_length=500)
    category: str = Field(..., min_length=2, max_length=50)
    priority: str = Field(..., min_length=2, max_length=20)
    deadline: str = Field(..., min_length=8, max_length=20)
    status: str = Field(..., min_length=2, max_length=20)
    progress: int = Field(..., ge=0, le=100)


class GoalResponse(BaseModel):
    id: int
    title: str
    description: str
    category: str
    priority: str
    deadline: str
    status: str
    progress: int
    user_id: int