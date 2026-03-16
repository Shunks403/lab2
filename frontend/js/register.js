document.addEventListener("DOMContentLoaded", () => {
    const registerForm = document.getElementById("registerForm");
    if (!registerForm) return;

    registerForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        clearMessage();

        const username = document.getElementById("username").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value.trim();

        if (username.length < 3) {
            showMessage("Ім’я користувача має містити щонайменше 3 символи", "danger");
            return;
        }

        if (password.length < 6) {
            showMessage("Пароль має містити щонайменше 6 символів", "danger");
            return;
        }

        try {
            await createUser({ username, email, password });
            showMessage("Реєстрація успішна. Тепер увійди в систему.", "success");
            registerForm.reset();

            setTimeout(() => {
                window.location.href = "./login.html";
            }, 1200);
        } catch (error) {
            showMessage(error.message, "danger");
        }
    });
});