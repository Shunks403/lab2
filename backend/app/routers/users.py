from fastapi import APIRouter, HTTPException
from app.schemas import UserCreate, UserLogin, UserResponse
from app import storage

router = APIRouter(prefix="/api/users", tags=["Users"])


@router.get("", response_model=list[UserResponse])
def get_users():
    return [
        {
            "id": user["id"],
            "username": user["username"],
            "email": user["email"]
        }
        for user in storage.users
    ]


@router.post("", response_model=UserResponse, status_code=201)
def create_user(user: UserCreate):
    for existing_user in storage.users:
        if existing_user["email"] == user.email:
            raise HTTPException(status_code=400, detail="Користувач з таким email вже існує")

        if existing_user["username"] == user.username:
            raise HTTPException(status_code=400, detail="Користувач з таким username вже існує")

    new_user = {
        "id": storage.user_id_counter,
        "username": user.username,
        "email": user.email,
        "password": user.password
    }

    storage.users.append(new_user)
    storage.user_id_counter += 1

    return {
        "id": new_user["id"],
        "username": new_user["username"],
        "email": new_user["email"]
    }


@router.post("/login", response_model=UserResponse)
def login_user(user_data: UserLogin):
    for user in storage.users:
        if user["email"] == user_data.email and user["password"] == user_data.password:
            return {
                "id": user["id"],
                "username": user["username"],
                "email": user["email"]
            }

    raise HTTPException(status_code=401, detail="Невірний email або пароль")