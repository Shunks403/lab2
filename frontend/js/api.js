const API_BASE_URL = "http://localhost:8000";

async function apiRequest(url, options = {}) {
    const response = await fetch(`${API_BASE_URL}${url}`, {
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        },
        ...options
    });

    let result = null;

    try {
        result = await response.json();
    } catch {
        result = null;
    }

    if (!response.ok) {
        throw new Error(getErrorMessage(result));
    }

    return result;
}

async function fetchUsers() {
    return await apiRequest("/api/users");
}

async function createUser(userData) {
    return await apiRequest("/api/users", {
        method: "POST",
        body: JSON.stringify(userData)
    });
}

async function loginUser(userData) {
    return await apiRequest("/api/users/login", {
        method: "POST",
        body: JSON.stringify(userData)
    });
}

async function fetchGoals() {
    return await apiRequest("/api/goals");
}

async function createGoal(goalData) {
    return await apiRequest("/api/goals", {
        method: "POST",
        body: JSON.stringify(goalData)
    });
}

async function updateGoal(goalId, goalData) {
    return await apiRequest(`/api/goals/${goalId}`, {
        method: "PUT",
        body: JSON.stringify(goalData)
    });
}

async function deleteGoalById(goalId) {
    return await apiRequest(`/api/goals/${goalId}`, {
        method: "DELETE"
    });
}