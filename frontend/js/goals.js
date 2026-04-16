document.addEventListener("DOMContentLoaded", () => {
    const goalForm = document.getElementById("goalForm");
    if (!goalForm) return;

    const currentUser = requireAuth();
    if (!currentUser) return;

    const goalsList = document.getElementById("goalsList");
    const reloadBtn = document.getElementById("reloadBtn");
    const statusFilter = document.getElementById("statusFilter");
    const progressInput = document.getElementById("progress");
    const progressValue = document.getElementById("progressValue");
    const formTitle = document.getElementById("formTitle");
    const submitBtn = document.getElementById("submitBtn");
    const cancelEditBtn = document.getElementById("cancelEditBtn");
    const userInfo = document.getElementById("userInfo");
    const logoutBtn = document.getElementById("logoutBtn");

    const goalIdInput = document.getElementById("goalId");
    const titleInput = document.getElementById("title");
    const descriptionInput = document.getElementById("description");
    const categoryInput = document.getElementById("category");
    const priorityInput = document.getElementById("priority");
    const deadlineInput = document.getElementById("deadline");
    const statusInput = document.getElementById("status");

    const metricsChartCanvas = document.getElementById("metricsChart");
    let metricsChart = null;
    let allGoals = [];

    userInfo.textContent = currentUser.username;

    logoutBtn.addEventListener("click", logout);

    progressInput.addEventListener("input", () => {
        progressValue.textContent = progressInput.value;
    });

    function resetForm() {
        goalForm.reset();
        goalIdInput.value = "";
        progressInput.value = 0;
        progressValue.textContent = "0";
        formTitle.textContent = "Додати нову ціль";
        submitBtn.textContent = "Створити ціль";
        cancelEditBtn.classList.add("d-none");
        clearMessage();
    }

    function validateGoalForm() {
        if (titleInput.value.trim().length < 3) {
            showMessage("Назва має містити щонайменше 3 символи", "danger");
            return false;
        }

        if (descriptionInput.value.trim().length < 5) {
            showMessage("Опис має містити щонайменше 5 символів", "danger");
            return false;
        }

        if (!categoryInput.value) {
            showMessage("Оберіть категорію", "danger");
            return false;
        }

        if (!priorityInput.value) {
            showMessage("Оберіть пріоритет", "danger");
            return false;
        }

        if (!deadlineInput.value) {
            showMessage("Оберіть дедлайн", "danger");
            return false;
        }

        return true;
    }

    async function loadGoals() {
        goalsList.innerHTML = `
            <div class="card border-0 shadow-sm">
                <div class="card-body text-muted text-center">
                    Завантаження цілей...
                </div>
            </div>
        `;

        try {
            const goals = await fetchGoals();

            allGoals = goals.filter(goal => goal.user_id === currentUser.id);

            applyFilter();
            loadMetrics();
        } catch (error) {
            goalsList.innerHTML = `
                <div class="card border-0 shadow-sm">
                    <div class="card-body text-danger text-center">
                        ${escapeHTML(error.message)}
                    </div>
                </div>
            `;
        }
    }

    function renderGoals(goals) {
        goalsList.innerHTML = "";

        if (!goals.length) {
            goalsList.innerHTML = `
                <div class="card border-0 shadow-sm">
                    <div class="card-body text-muted text-center">
                        Цілей поки немає
                    </div>
                </div>
            `;
            return;
        }

        goals.forEach(goal => {
            const card = document.createElement("div");
            card.className = "card border-0 shadow-sm goal-card";

            card.innerHTML = `
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start gap-3 flex-wrap">
                        <div>
                            <div class="goal-title text-primary mb-2">${escapeHTML(goal.title)}</div>
                            <div class="goal-description text-muted mb-3">${escapeHTML(goal.description)}</div>
                        </div>
                        <span class="badge ${getStatusBadgeClass(goal.status)} status-badge">${escapeHTML(goal.status)}</span>
                    </div>

                    <div class="row g-2 small mb-3">
                        <div class="col-12 col-md-6">
                            <span class="meta-label">Категорія:</span> ${escapeHTML(goal.category)}
                        </div>
                        <div class="col-12 col-md-6">
                            <span class="meta-label">Пріоритет:</span> ${escapeHTML(goal.priority)}
                        </div>
                        <div class="col-12 col-md-6">
                            <span class="meta-label">Дедлайн:</span> ${escapeHTML(goal.deadline)}
                        </div>
                        <div class="col-12 col-md-6">
                            <span class="meta-label">Прогрес:</span> ${goal.progress}%
                        </div>
                    </div>

                    <div class="progress mb-3" style="height: 10px;">
                        <div class="progress-bar" style="width: ${goal.progress}%"></div>
                    </div>

                    <div class="d-flex gap-2 flex-wrap">
                        <button class="btn btn-sm btn-outline-primary edit-btn" data-id="${goal.id}">
                            Редагувати
                        </button>
                        <button class="btn btn-sm btn-outline-danger delete-btn" data-id="${goal.id}">
                            Видалити
                        </button>
                    </div>
                </div>
            `;

            goalsList.appendChild(card);
        });

        document.querySelectorAll(".edit-btn").forEach(button => {
            button.addEventListener("click", () => editGoal(Number(button.dataset.id), goals));
        });

        document.querySelectorAll(".delete-btn").forEach(button => {
            button.addEventListener("click", () => handleDeleteGoal(Number(button.dataset.id)));
        });
    }

    function editGoal(goalId, goals) {
        const goal = goals.find(item => item.id === goalId);
        if (!goal) return;

        goalIdInput.value = goal.id;
        titleInput.value = goal.title;
        descriptionInput.value = goal.description;
        categoryInput.value = goal.category;
        priorityInput.value = goal.priority;
        deadlineInput.value = goal.deadline;
        statusInput.value = goal.status;
        progressInput.value = goal.progress;
        progressValue.textContent = goal.progress;

        formTitle.textContent = "Редагування цілі";
        submitBtn.textContent = "Зберегти зміни";
        cancelEditBtn.classList.remove("d-none");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    async function handleDeleteGoal(goalId) {
        clearMessage();

        if (!confirm("Ви впевнені, що хочете видалити цю ціль?")) {
            return;
        }

        try {
            await deleteGoalById(goalId);
            showMessage("Ціль успішно видалено", "success");
            resetForm();
            loadGoals();
        } catch (error) {
            showMessage(error.message, "danger");
        }
    }

    goalForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        clearMessage();

        if (!validateGoalForm()) {
            return;
        }

        const goalData = {
            title: titleInput.value.trim(),
            description: descriptionInput.value.trim(),
            category: categoryInput.value,
            priority: priorityInput.value,
            deadline: deadlineInput.value,
            status: statusInput.value,
            progress: Number(progressInput.value),
            user_id: currentUser.id
        };

        const editingGoalId = goalIdInput.value;

        try {
            if (editingGoalId) {
                await updateGoal(editingGoalId, {
                    title: goalData.title,
                    description: goalData.description,
                    category: goalData.category,
                    priority: goalData.priority,
                    deadline: goalData.deadline,
                    status: goalData.status,
                    progress: goalData.progress,
                    user_id: goalData.user_id
                });

                showMessage("Ціль успішно оновлено", "success");
            } else {
                await createGoal(goalData);
                showMessage("Ціль успішно створено", "success");
            }

            resetForm();
            loadGoals();
        } catch (error) {
            showMessage(error.message, "danger");
        }
    });

    function applyFilter() {

    let filteredGoals = [...allGoals];

    const selectedStatus = statusFilter.value;

    if (selectedStatus !== "all") {
        filteredGoals = filteredGoals.filter(goal => goal.status === selectedStatus);
    }

    renderGoals(filteredGoals);}


    cancelEditBtn.addEventListener("click", resetForm);
    reloadBtn.addEventListener("click", loadGoals);
    statusFilter.addEventListener("change", applyFilter);
    loadGoals();
});

async function loadMetrics() {
    if (!metricsChartCanvas) return;

    try {
        const metrics = await fetchMetrics();

        if (metricsChart) {
            metricsChart.destroy();
        }

        metricsChart = new Chart(metricsChartCanvas, {
            type: "line",
            data: {
                labels: metrics.labels,
                datasets: [
                    {
                        label: "Прогрес",
                        data: metrics.data,
                        borderWidth: 2,
                        tension: 0.3,
                        fill: false
                    }
                ]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: true
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100
                    }
                }
            }
        });
    } catch (error) {
        console.error("Помилка завантаження графіка:", error.message);
    }
}