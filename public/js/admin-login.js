
const adminLoginForm = document.getElementById("adminLoginForm");

adminLoginForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    const message = document.getElementById("message");
    const loginButton = document.getElementById("loginButton");

    try {

        loginButton.disabled = true;
        loginButton.textContent = "Logging in...";

        const response = await fetch("/api/admin/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "same-origin",
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Admin login failed.");
        }

        message.style.color = "green";
        message.textContent = data.message;

        window.location.replace("/admin-dashboard.html");

    } catch (error) {

        message.style.color = "red";
        message.textContent = error.message;

        console.error("Admin login error:", error);

    } finally {

        loginButton.disabled = false;
        loginButton.textContent = "Admin Login";

    }

});
