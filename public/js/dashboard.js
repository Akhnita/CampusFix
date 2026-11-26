
document.addEventListener("DOMContentLoaded", function () {

    const logoutButton = document.getElementById("logoutButton");

    if (logoutButton) {
        logoutButton.addEventListener("click", logoutStudent);
    }

    loadDashboard();

});


// LOAD STUDENT INFORMATION
async function loadDashboard() {

    try {
        const response = await fetch("/api/auth/me", {
            method: "GET",
            credentials: "same-origin",
            cache: "no-store"
        });

        const data = await response.json();

        if (response.status === 401 || !response.ok || !data.student) {
            window.location.replace("/login.html");
            return;
        }

        const student = data.student;

        document.getElementById("welcome").textContent =
            "Welcome, " + student.name + "!";

        document.getElementById("studentName").textContent =
            student.name;

        document.getElementById("studentEmail").textContent =
            student.email;

        document.getElementById("studentRoll").textContent =
            student.roll_number;

        document.getElementById("studentDepartment").textContent =
            student.department;

        document.getElementById("studentYear").textContent =
            student.year;

    } catch (error) {
        console.error("Student dashboard error:", error);
        window.location.replace("/login.html");
    }
}


// STUDENT LOGOUT
async function logoutStudent() {

    const logoutButton = document.getElementById("logoutButton");

    try {
        logoutButton.disabled = true;
        logoutButton.textContent = "Logging out...";

        const response = await fetch("/api/auth/logout", {
            method: "POST",
            credentials: "same-origin"
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Logout failed.");
        }

        window.location.replace("/login.html");

    } catch (error) {
        console.error("Student logout error:", error);

        alert(error.message);

        logoutButton.disabled = false;
        logoutButton.textContent = "Logout";
    }
}
