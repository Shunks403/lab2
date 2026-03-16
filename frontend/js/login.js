document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById("loginForm");
    if (!loginForm) return;

    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        clearMessage();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value.trim();

        if (!email) {
            showMessage("Введи email", "danger");
            return;
        }

        if (!password) {
            showMessage("Введи пароль", "danger");
            return;
        }

        try {
            const user = await loginUser({ email, password });

            setCurrentUser(user);
            showMessage("Вхід успішний", "success");

            setTimeout(() => {
                window.location.href = "./index.html";
            }, 800);
        } catch (error) {
            showMessage(error.message, "danger");
        }
    });
});