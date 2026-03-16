document.addEventListener("DOMContentLoaded", async () => {
    const currentUser = requireAuth();
    if (!currentUser) return;

    const userInfo = document.getElementById("userInfo");
    const logoutBtn = document.getElementById("logoutBtn");
    const totalGoals = document.getElementById("totalGoals");
    const completedGoals = document.getElementById("completedGoals");
    const averageProgress = document.getElementById("averageProgress");
    const chartCanvas = document.getElementById("progressChart");

    if (!userInfo || !logoutBtn || !totalGoals || !completedGoals || !averageProgress || !chartCanvas) {
        console.error("Не знайдено один або кілька елементів progress.html");
        return;
    }

    userInfo.textContent = currentUser.username;
    logoutBtn.addEventListener("click", logout);

    try {
        const goals = await fetchGoals();
        const userGoals = goals.filter(goal => Number(goal.user_id) === Number(currentUser.id));

        totalGoals.textContent = userGoals.length;

        const completed = userGoals.filter(goal => goal.status === "Виконана").length;
        completedGoals.textContent = completed;

        const avg = userGoals.length
            ? Math.round(userGoals.reduce((sum, goal) => sum + Number(goal.progress), 0) / userGoals.length)
            : 0;

        averageProgress.textContent = `${avg}%`;

        renderProgressChart(userGoals, chartCanvas);
    } catch (error) {
        showMessage(error.message, "danger");
    }
});

function renderProgressChart(goals, chartCanvas) {
    if (!goals.length) {
        showMessage("Немає даних для побудови графіка", "warning");
        return;
    }

    const labels = goals.map(goal => goal.title);
    const data = goals.map(goal => goal.progress);

    new Chart(chartCanvas, {
        type: "bar",
        data: {
            labels: labels,
            datasets: [
                {
                    label: "Прогрес (%)",
                    data: data,
                    borderWidth: 1
                }
            ]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100
                }
            }
        }
    });
}