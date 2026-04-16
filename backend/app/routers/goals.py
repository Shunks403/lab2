from fastapi import APIRouter, HTTPException

from app.schemas import GoalCreate, GoalUpdate, GoalResponse
from app.database import goals_collection, users_collection
from app.db_utils import get_next_sequence
from app.rabbitmq_publisher import publish_goal_created

router = APIRouter(prefix="/api/goals", tags=["Goals"])


@router.get("", response_model=list[GoalResponse])
def get_goals():
    goals = goals_collection.find()

    return [
        {
            "id": goal["id"],
            "title": goal["title"],
            "description": goal["description"],
            "category": goal.get("category", ""),
            "priority": goal.get("priority", ""),
            "deadline": goal["deadline"],
            "status": goal["status"],
            "progress": goal.get("progress", 0),
            "user_id": goal["user_id"]
        }
        for goal in goals
    ]


@router.post("", response_model=GoalResponse, status_code=201)
def create_goal(goal: GoalCreate):
    user = users_collection.find_one({"id": goal.user_id})
    if not user:
        raise HTTPException(status_code=404, detail="Користувача не знайдено")

    new_goal = {
        "id": get_next_sequence("goal_id"),
        "title": goal.title,
        "description": goal.description,
        "category": goal.category,
        "priority": goal.priority,
        "deadline": goal.deadline,
        "status": goal.status,
        "progress": goal.progress,
        "user_id": goal.user_id
    }

    goals_collection.insert_one(new_goal)
    publish_goal_created(new_goal)
    return {
        "id": new_goal["id"],
        "title": new_goal["title"],
        "description": new_goal["description"],
        "category": new_goal["category"],
        "priority": new_goal["priority"],
        "deadline": new_goal["deadline"],
        "status": new_goal["status"],
        "progress": new_goal["progress"],
        "user_id": new_goal["user_id"]
    }


@router.put("/{goal_id}", response_model=GoalResponse)
def update_goal(goal_id: int, goal_data: GoalUpdate):
    existing_goal = goals_collection.find_one({"id": goal_id})
    if not existing_goal:
        raise HTTPException(status_code=404, detail="Ціль не знайдено")

    user = users_collection.find_one({"id": goal_data.user_id})
    if not user:
        raise HTTPException(status_code=404, detail="Користувача не знайдено")

    update_data = {
        "title": goal_data.title,
        "description": goal_data.description,
        "category": goal_data.category,
        "priority": goal_data.priority,
        "deadline": goal_data.deadline,
        "status": goal_data.status,
        "progress": goal_data.progress,
        "user_id": goal_data.user_id
    }

    goals_collection.update_one(
        {"id": goal_id},
        {"$set": update_data}
    )

    updated_goal = goals_collection.find_one({"id": goal_id})

    return {
        "id": updated_goal["id"],
        "title": updated_goal["title"],
        "description": updated_goal["description"],
        "category": updated_goal.get("category", ""),
        "priority": updated_goal.get("priority", ""),
        "deadline": updated_goal["deadline"],
        "status": updated_goal["status"],
        "progress": updated_goal.get("progress", 0),
        "user_id": updated_goal["user_id"]
    }


@router.delete("/{goal_id}")
def delete_goal(goal_id: int):
    existing_goal = goals_collection.find_one({"id": goal_id})
    if not existing_goal:
        raise HTTPException(status_code=404, detail="Ціль не знайдено")

    goals_collection.delete_one({"id": goal_id})

    return {"message": "Ціль успішно видалено"}