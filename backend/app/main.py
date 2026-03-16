from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import users, goals, metrics

app = FastAPI(
    title="Goal Manager API",
    description="Базовий бекенд для менеджера особистих цілей",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users.router)
app.include_router(goals.router)
app.include_router(metrics.router)

@app.get("/")
def root():
    return {"message": "Goal Manager API is running"}