
document.addEventListener("DOMContentLoaded", function () {

    const loginForm = document.getElementById("loginForm");

    if (loginForm) {
        loginForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            const email = document.getElementById("email").value.trim();
            const password = document.getElementById("password").value;
            const message = document.getElementById("message");
            const button = loginForm.querySelector('button[type="submit"]');

            button.disabled = true;
            message.textContent = "Please wait...";
            message.style.color = "blue";

            try {
                const response = await fetch("/api/auth/login", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "same-origin",
                    body: JSON.stringify({ email, password })
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Login failed.");
                }

                if (!data.student) {
                    throw new Error("Student session was not returned.");
                }

                message.textContent = "Login successful!";
                message.style.color = "green";

                // Only student dashboard
                window.location.href = "/dashboard.html";

            } catch (error) {
                console.error("Student login error:", error);
                message.textContent = error.message;
                message.style.color = "red";
                button.disabled = false;
            }
        });
    }


    const registerForm = document.getElementById("registerForm");

    if (registerForm) {
        registerForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            const name = document.getElementById("name").value.trim();
            const email = document.getElementById("email").value.trim();

            const rollInput =
                document.getElementById("roll") ||
                document.getElementById("rollNumber");

            const roll_number = rollInput ? rollInput.value.trim() : "";

            const department = document.getElementById("department").value;
            const year = document.getElementById("year").value;
            const password = document.getElementById("password").value;
            const confirmPassword =
                document.getElementById("confirmPassword").value;

            const message = document.getElementById("message");
            const button = registerForm.querySelector('button[type="submit"]');

            if (!name || !email || !roll_number ||
                !department || !year || !password || !confirmPassword) {
                message.textContent = "Please fill all fields.";
                message.style.color = "red";
                return;
            }

            if (password !== confirmPassword) {
                message.textContent = "Passwords do not match.";
                message.style.color = "red";
                return;
            }

            if (password.length < 6) {
                message.textContent = "Password must contain at least 6 characters.";
                message.style.color = "red";
                return;
            }

            button.disabled = true;
            message.textContent = "Creating account...";
            message.style.color = "blue";

            try {
                const response = await fetch("/api/auth/register", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "same-origin",
                    body: JSON.stringify({
                        name,
                        email,
                        roll_number,
                        department,
                        year,
                        password
                    })
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Registration failed.");
                }

                message.textContent = data.message;
                message.style.color = "green";
                registerForm.reset();

            } catch (error) {
                console.error("Registration error:", error);
                message.textContent = error.message;
                message.style.color = "red";

            } finally {
                button.disabled = false;
            }
        });
    }

});
