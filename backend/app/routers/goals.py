from fastapi import APIRouter, HTTPException
from app.schemas import GoalCreate, GoalUpdate, GoalResponse
from app import storage

router = APIRouter(prefix="/api/goals", tags=["Goals"])


@router.get("", response_model=list[GoalResponse])
def get_goals():
    return storage.goals


@router.get("/{goal_id}", response_model=GoalResponse)
def get_goal(goal_id: int):
    for goal in storage.goals:
        if goal["id"] == goal_id:
            return goal
    raise HTTPException(status_code=404, detail="Ціль не знайдена")


@router.post("", response_model=GoalResponse, status_code=201)
def create_goal(goal: GoalCreate):
    user_exists = any(user["id"] == goal.user_id for user in storage.users)
    if not user_exists:
        raise HTTPException(status_code=400, detail="Користувача з таким user_id не існує")

    new_goal = {
        "id": storage.goal_id_counter,
        "title": goal.title,
        "description": goal.description,
        "category": goal.category,
        "priority": goal.priority,
        "deadline": goal.deadline,
        "status": goal.status,
        "progress": goal.progress,
        "user_id": goal.user_id
    }

    storage.goals.append(new_goal)
    storage.goal_id_counter += 1
    return new_goal


@router.put("/{goal_id}", response_model=GoalResponse)
def update_goal(goal_id: int, goal_data: GoalUpdate):
    for goal in storage.goals:
        if goal["id"] == goal_id:
            goal["title"] = goal_data.title
            goal["description"] = goal_data.description
            goal["category"] = goal_data.category
            goal["priority"] = goal_data.priority
            goal["deadline"] = goal_data.deadline
            goal["status"] = goal_data.status
            goal["progress"] = goal_data.progress
            return goal

    raise HTTPException(status_code=404, detail="Ціль не знайдена")


@router.delete("/{goal_id}")
def delete_goal(goal_id: int):
    for index, goal in enumerate(storage.goals):
        if goal["id"] == goal_id:
            deleted_goal = storage.goals.pop(index)
            return {"message": "Ціль видалено", "goal": deleted_goal}

    raise HTTPException(status_code=404, detail="Ціль не знайдена")