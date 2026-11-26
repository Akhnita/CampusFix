
document.addEventListener("DOMContentLoaded", function () {

    const logoutButton = document.getElementById("logoutButton");
    const createAdminForm = document.getElementById("createAdminForm");

    if (logoutButton) {
        logoutButton.addEventListener("click", logoutAdmin);
    }

    if (createAdminForm) {
        createAdminForm.addEventListener("submit", createNewAdmin);
    }

    loadAdminDetails();
});

// SHOW COMPLAINT MESSAGE
function showMessage(text, color = "red") {
    const message = document.getElementById("message");

    if (message) {
        message.textContent = text;
        message.style.color = color;
    }
}

// SHOW ADMIN CREATION MESSAGE
function showAdminMessage(text, color = "red") {
    const message = document.getElementById("adminMessage");

    if (message) {
        message.textContent = text;
        message.style.color = color;
    }
}

// LOAD ADMIN DETAILS
async function loadAdminDetails() {
    try {
        const response = await fetch("/api/admin/me", {
            credentials: "same-origin"
        });

        const data = await response.json();

        if (!response.ok) {
            window.location.replace("/admin-login.html");
            return;
        }

        document.getElementById("welcome").textContent =
            "Welcome, " + data.admin.name + "!";

        document.getElementById("adminName").textContent =
            data.admin.name;

        document.getElementById("adminEmail").textContent =
            data.admin.email;

        await loadAllComplaints();

    } catch (error) {
        console.error("Admin details error:", error);
        showMessage("Unable to load admin information.");
    }
}

// CREATE NEW ADMIN
async function createNewAdmin(event) {
    event.preventDefault();

    const name = document.getElementById("newAdminName").value.trim();
    const email = document.getElementById("newAdminEmail").value.trim().toLowerCase();
    const password = document.getElementById("newAdminPassword").value;
    const confirmPassword = document.getElementById("confirmAdminPassword").value;

    const button = document.getElementById("createAdminButton");

    if (!name || !email || !password || !confirmPassword) {
        showAdminMessage("Please fill in all fields.");
        return;
    }

    if (password.length < 8) {
        showAdminMessage("Password must contain at least 8 characters.");
        return;
    }

    if (password !== confirmPassword) {
        showAdminMessage("Passwords do not match.");
        return;
    }

    try {
        button.disabled = true;
        button.textContent = "Creating Admin...";

        showAdminMessage("");

        const response = await fetch("/api/admin/create-admin", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "same-origin",
            body: JSON.stringify({
                name: name,
                email: email,
                password: password
            })
        });

        const data = await response.json();

        if (response.status === 401) {
            window.location.replace("/admin-login.html");
            return;
        }

        if (!response.ok) {
            throw new Error(data.message || "Unable to create admin.");
        }

        showAdminMessage(
            "New admin account created successfully!",
            "green"
        );

        document.getElementById("createAdminForm").reset();

    } catch (error) {
        console.error("Create admin error:", error);
        showAdminMessage(error.message);

    } finally {
        button.disabled = false;
        button.textContent = "Create Admin Account";
    }
}

// LOAD ALL COMPLAINTS
async function loadAllComplaints() {
    const complaintsList = document.getElementById("complaintsList");

    complaintsList.textContent = "Loading complaints...";

    try {
        const response = await fetch("/api/admin/complaints", {
            credentials: "same-origin"
        });

        const data = await response.json();

        if (response.status === 401) {
            window.location.replace("/admin-login.html");
            return;
        }

        if (!response.ok) {
            throw new Error(data.message || "Unable to load complaints.");
        }

        const complaints = data.complaints || [];

        document.getElementById("totalComplaints").textContent =
            complaints.length;

        document.getElementById("pendingComplaints").textContent =
            complaints.filter(c => c.status === "Pending").length;

        document.getElementById("progressComplaints").textContent =
            complaints.filter(c => c.status === "In Progress").length;

        document.getElementById("resolvedComplaints").textContent =
            complaints.filter(c => c.status === "Resolved").length;

        complaintsList.innerHTML = "";

        if (complaints.length === 0) {
            const empty = document.createElement("div");
            empty.className = "empty";

            const heading = document.createElement("h3");
            heading.textContent = "No Complaints Found";

            const paragraph = document.createElement("p");
            paragraph.textContent =
                "Students have not submitted any complaints yet.";

            empty.appendChild(heading);
            empty.appendChild(paragraph);
            complaintsList.appendChild(empty);

            return;
        }

        complaints.forEach(function (complaint) {

            const card = document.createElement("div");
            card.className = "complaint-card";

            const title = document.createElement("h3");
            title.textContent = complaint.title;

            const category = document.createElement("span");
            category.className = "category";
            category.textContent = complaint.category;

            const description = document.createElement("p");
            description.className = "description";
            description.textContent = complaint.description;

            // DISPLAY COMPLAINT IMAGE
            let imageSection = null;

            if (complaint.image) {
                imageSection = document.createElement("div");
                imageSection.className = "complaint-image-section";

                const imageHeading = document.createElement("p");
                imageHeading.textContent = "Attached Complaint Image";
                imageHeading.style.fontWeight = "600";
                imageHeading.style.color = "#234e70";

                const complaintImage = document.createElement("img");

                complaintImage.src = complaint.image;
                complaintImage.alt = "Complaint attachment";
                complaintImage.className = "complaint-image";

                complaintImage.style.display = "block";
                complaintImage.style.maxWidth = "100%";
                complaintImage.style.width = "auto";
                complaintImage.style.maxHeight = "250px";
                complaintImage.style.objectFit = "contain";
                complaintImage.style.borderRadius = "10px";
                complaintImage.style.border = "1px solid #dce5ee";
                complaintImage.style.marginTop = "10px";

                complaintImage.onerror = function () {
                    imageSection.style.display = "none";
                };

                imageSection.appendChild(imageHeading);
                imageSection.appendChild(complaintImage);
            }

            const studentInfo = document.createElement("div");
            studentInfo.className = "student-info";

            studentInfo.textContent =
                "Student Name: " + complaint.student_name +
                "\nEmail: " + complaint.student_email +
                "\nRoll Number: " + complaint.student_roll;

            const status = complaint.status || "Pending";

            const statusElement = document.createElement("span");
            statusElement.className = "status";

            if (status === "Resolved") {
                statusElement.classList.add("resolved");
            } else if (status === "In Progress") {
                statusElement.classList.add("in-progress");
            } else {
                statusElement.classList.add("pending");
            }

            statusElement.textContent = "Current Status: " + status;

            const date = document.createElement("p");
            date.className = "date";

            date.textContent =
                "Submitted: " +
                new Date(complaint.created_at + " UTC").toLocaleString("en-IN");

            const statusControl = document.createElement("div");
            statusControl.className = "status-control";

            const label = document.createElement("label");
            label.textContent = "Update Complaint Status";

            const select = document.createElement("select");

            const statusOptions = [
                "Pending",
                "In Progress",
                "Resolved"
            ];

            statusOptions.forEach(function (optionValue) {
                const option = document.createElement("option");

                option.value = optionValue;
                option.textContent = optionValue;

                if (optionValue === status) {
                    option.selected = true;
                }

                select.appendChild(option);
            });

            const updateButton = document.createElement("button");

            updateButton.className = "update-button";
            updateButton.textContent = "Update Status";

            updateButton.addEventListener("click", function () {
                updateComplaintStatus(
                    complaint.id,
                    select.value,
                    updateButton
                );
            });

            statusControl.appendChild(label);
            statusControl.appendChild(select);
            statusControl.appendChild(updateButton);

            card.appendChild(title);
            card.appendChild(category);
            card.appendChild(description);

            if (imageSection) {
                card.appendChild(imageSection);
            }

            card.appendChild(studentInfo);
            card.appendChild(statusElement);
            card.appendChild(date);
            card.appendChild(statusControl);

            complaintsList.appendChild(card);
        });

    } catch (error) {
        console.error("Load complaints error:", error);

        complaintsList.textContent = "Unable to load complaints.";
        showMessage(error.message);
    }
}

// UPDATE COMPLAINT STATUS
async function updateComplaintStatus(id, status, button) {
    try {
        button.disabled = true;
        button.textContent = "Updating...";

        const response = await fetch(
            "/api/admin/complaints/" + id + "/status",
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "same-origin",
                body: JSON.stringify({
                    status: status
                })
            }
        );

        const data = await response.json();

        if (response.status === 401) {
            window.location.replace("/admin-login.html");
            return;
        }

        if (!response.ok) {
            throw new Error(data.message || "Status update failed.");
        }

        showMessage(
            "Complaint #" + id + " status updated to " + status + "!",
            "green"
        );

        await loadAllComplaints();

    } catch (error) {
        console.error("Status update error:", error);
        showMessage(error.message);

        button.disabled = false;
        button.textContent = "Update Status";
    }
}

// ADMIN LOGOUT
async function logoutAdmin() {
    const button = document.getElementById("logoutButton");

    try {
        button.disabled = true;
        button.textContent = "Logging out...";

        const response = await fetch("/api/admin/logout", {
            method: "POST",
            credentials: "same-origin"
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Logout failed.");
        }

        window.location.replace("/admin-login.html");

    } catch (error) {
        console.error("Admin logout error:", error);
        showMessage(error.message);

        button.disabled = false;
        button.textContent = "Logout";
    }
}
