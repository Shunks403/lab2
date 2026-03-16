from fastapi import APIRouter
import random

router = APIRouter(prefix="/api/metrics", tags=["Metrics"])


@router.get("")
def get_metrics():
    return {
        "labels": [
            "Точка 1",
            "Точка 2",
            "Точка 3",
            "Точка 4",
            "Точка 5",
            "Точка 6",
            "Точка 7",
            "Точка 8",
            "Точка 9",
            "Точка 10"
        ],
        "data": [random.randint(10, 100) for _ in range(10)]
    }