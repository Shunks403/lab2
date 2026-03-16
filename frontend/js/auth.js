function getCurrentUser() {
    const user = localStorage.getItem("currentUser");
    return user ? JSON.parse(user) : null;
}

function setCurrentUser(user) {
    localStorage.setItem("currentUser", JSON.stringify(user));
}

function logout() {
    localStorage.removeItem("currentUser");
    window.location.href = "./login.html";
}

function requireAuth() {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = "./login.html";
        return null;
    }
    return user;
}