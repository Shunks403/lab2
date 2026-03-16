function showMessage(message, type = "success") {
    const statusMessage = document.getElementById("statusMessage");
    if (!statusMessage) return;

    statusMessage.innerHTML = `
        <div class="alert alert-${type}" role="alert">
            ${message}
        </div>
    `;
}

function clearMessage() {
    const statusMessage = document.getElementById("statusMessage");
    if (!statusMessage) return;
    statusMessage.innerHTML = "";
}

function escapeHTML(text) {
    const div = document.createElement("div");
    div.textContent = text ?? "";
    return div.innerHTML;
}

function getErrorMessage(result) {
    if (!result) return "Невідома помилка";

    if (typeof result.detail === "string") {
        return result.detail;
    }

    if (Array.isArray(result.detail)) {
        return result.detail.map(item => item.msg || JSON.stringify(item)).join(", ");
    }

    if (typeof result.detail === "object" && result.detail !== null) {
        return JSON.stringify(result.detail);
    }

    return "Сталася помилка";
}

function getStatusBadgeClass(status) {
    if (status === "Нова") return "bg-primary";
    if (status === "В процесі") return "bg-warning text-dark";
    if (status === "Виконана") return "bg-success";
    return "bg-secondary";
}