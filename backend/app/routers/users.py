from fastapi import APIRouter, HTTPException

from app.schemas import UserCreate, UserLogin, UserResponse
from app.database import users_collection
from app.db_utils import get_next_sequence

router = APIRouter(prefix="/api/users", tags=["Users"])


@router.get("", response_model=list[UserResponse])
def get_users():
    users = users_collection.find()

    return [
        {
            "id": user["id"],
            "username": user["username"],
            "email": user["email"]
        }
        for user in users
    ]


@router.post("", response_model=UserResponse, status_code=201)
def create_user(user: UserCreate):
    existing_user_by_email = users_collection.find_one({"email": user.email})
    if existing_user_by_email:
        raise HTTPException(status_code=400, detail="Користувач з таким email вже існує")

    existing_user_by_username = users_collection.find_one({"username": user.username})
    if existing_user_by_username:
        raise HTTPException(status_code=400, detail="Користувач з таким username вже існує")

    new_user = {
        "id": get_next_sequence("user_id"),
        "username": user.username,
        "email": user.email,
        "password": user.password
    }

    users_collection.insert_one(new_user)

    return {
        "id": new_user["id"],
        "username": new_user["username"],
        "email": new_user["email"]
    }


@router.post("/login", response_model=UserResponse)
def login_user(user_data: UserLogin):
    user = users_collection.find_one({
        "email": user_data.email,
        "password": user_data.password
    })

    if not user:
        raise HTTPException(status_code=401, detail="Невірний email або пароль")

    return {
        "id": user["id"],
        "username": user["username"],
        "email": user["email"]
    }