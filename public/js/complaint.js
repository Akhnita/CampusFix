
const complaintForm = document.getElementById("complaintForm");

const imageInput = document.getElementById("image");
const imagePreview = document.getElementById("imagePreview");
const removeImageButton = document.getElementById("removeImage");

const message = document.getElementById("message");
const submitButton = document.getElementById("submitButton");

// Image preview
imageInput.addEventListener("change", function () {

    const file = imageInput.files[0];

    if (!file) {
        imagePreview.style.display = "none";
        removeImageButton.style.display = "none";
        return;
    }

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
        message.style.color = "red";
        message.textContent = "Please select a JPG, PNG or WEBP image.";

        imageInput.value = "";
        imagePreview.style.display = "none";
        removeImageButton.style.display = "none";
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        message.style.color = "red";
        message.textContent = "Image size must be less than 5 MB.";

        imageInput.value = "";
        imagePreview.style.display = "none";
        removeImageButton.style.display = "none";
        return;
    }

    imagePreview.src = URL.createObjectURL(file);
    imagePreview.style.display = "block";
    removeImageButton.style.display = "block";

    message.textContent = "";
});

// Remove selected image
removeImageButton.addEventListener("click", function () {

    imageInput.value = "";
    imagePreview.removeAttribute("src");

    imagePreview.style.display = "none";
    removeImageButton.style.display = "none";
});

// Submit complaint
complaintForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const title = document.getElementById("title").value.trim();
    const category = document.getElementById("category").value;
    const description = document.getElementById("description").value.trim();

    const image = imageInput.files[0];

    if (!title || !category || !description) {
        message.style.color = "red";
        message.textContent = "Please fill all required fields.";
        return;
    }

    if (image && image.size > 5 * 1024 * 1024) {
        message.style.color = "red";
        message.textContent = "Image size must be less than 5 MB.";
        return;
    }

    try {

        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";

        const formData = new FormData();

        formData.append("title", title);
        formData.append("category", category);
        formData.append("description", description);

        if (image) {
            formData.append("image", image);
        }

        const response = await fetch("/api/complaints", {
            method: "POST",
            credentials: "same-origin",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {

            if (response.status === 401) {
                window.location.replace("/login.html");
                return;
            }

            throw new Error(data.message || "Complaint submission failed.");
        }

        message.style.color = "green";
        message.textContent = data.message || "Complaint submitted successfully!";

        complaintForm.reset();

        imagePreview.removeAttribute("src");
        imagePreview.style.display = "none";
        removeImageButton.style.display = "none";

    } catch (error) {

        message.style.color = "red";
        message.textContent = error.message;

        console.error("Complaint submission error:", error);

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = "Submit Complaint";

    }

});
