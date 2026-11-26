
async function loadComplaints() {

    const complaintsList =
        document.getElementById("complaintsList");

    const message =
        document.getElementById("message");

    try {

        const response = await fetch("/api/complaints/my", {
            method: "GET",
            credentials: "same-origin"
        });

        const data = await response.json();

        if (response.status === 401) {
            window.location.replace("/login.html");
            return;
        }

        if (!response.ok) {
            throw new Error(data.message || "Unable to load complaints.");
        }

        complaintsList.innerHTML = "";

        if (data.complaints.length === 0) {

            complaintsList.innerHTML = `
                <div class="empty">
                    <h2>No Complaints Yet!</h2>
                    <p>You have not submitted any complaints.</p>
                    <a href="/complaint.html">Submit Your First Complaint</a>
                </div>
            `;

            return;
        }

        data.complaints.forEach(function(complaint) {

            const status = complaint.status || "Pending";

            let statusClass = "pending";

            if (status.toLowerCase() === "resolved") {
                statusClass = "resolved";
            } else if (status.toLowerCase() === "in progress") {
                statusClass = "in-progress";
            }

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

            const statusElement = document.createElement("span");
            statusElement.className = "status " + statusClass;
            statusElement.textContent = status;

            const date = document.createElement("p");
            date.className = "date";
            date.textContent = "Submitted: " +
                new Date(complaint.created_at + " UTC").toLocaleString("en-IN");

            card.appendChild(title);
            card.appendChild(category);
            card.appendChild(description);
            card.appendChild(statusElement);
            card.appendChild(date);

            complaintsList.appendChild(card);

        });

    } catch (error) {

        console.error("My complaints error:", error);

        message.textContent = error.message;
        complaintsList.textContent = "Unable to load complaints.";

    }
}

document.addEventListener("DOMContentLoaded", loadComplaints);
