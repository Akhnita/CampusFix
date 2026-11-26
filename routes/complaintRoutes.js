
const express = require("express");
const router = express.Router();

const db = require("../database");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

// Upload folder
const uploadDirectory = path.join(__dirname, "..", "uploads");

if (!fs.existsSync(uploadDirectory)) {
    fs.mkdirSync(uploadDirectory, { recursive: true });
}

// Multer storage configuration
const storage = multer.diskStorage({

    destination: function (req, file, cb) {
        cb(null, uploadDirectory);
    },

    filename: function (req, file, cb) {
        const extension = path.extname(file.originalname).toLowerCase();
        const uniqueName = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${extension}`;

        cb(null, uniqueName);
    }

});

// Image validation
const fileFilter = (req, file, cb) => {

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Only JPG, PNG and WEBP images are allowed."));
    }

};

// Upload configuration
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: fileFilter
});

// CHECK STUDENT LOGIN
function checkLogin(req, res, next) {

    if (!req.session.student) {
        return res.status(401).json({
            success: false,
            message: "Please login first."
        });
    }

    next();
}

// SUBMIT NEW COMPLAINT
router.post(
    "/",
    checkLogin,
    upload.single("image"),
    (req, res) => {

        try {

            const {
                title,
                description,
                category
            } = req.body;

            if (!title || !description || !category) {

                if (req.file) {
                    fs.unlinkSync(req.file.path);
                }

                return res.status(400).json({
                    success: false,
                    message: "Please fill all complaint fields."
                });
            }

            const imagePath = req.file
                ? `/uploads/${req.file.filename}`
                : null;

            const result = db.prepare(`
                INSERT INTO complaints
                (student_id, title, description, category, image)
                VALUES (?, ?, ?, ?, ?)
            `).run(
                req.session.student.id,
                title.trim(),
                description.trim(),
                category,
                imagePath
            );

            res.status(201).json({
                success: true,
                message: "Complaint submitted successfully!",
                complaintId: result.lastInsertRowid,
                image: imagePath
            });

        } catch (error) {

            if (req.file && fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }

            console.error("Complaint error:", error);

            res.status(500).json({
                success: false,
                message: "Unable to submit complaint."
            });

        }

    }
);

// GET STUDENT'S COMPLAINTS
router.get("/my", checkLogin, (req, res) => {

    try {

        const complaints = db.prepare(`
            SELECT *
            FROM complaints
            WHERE student_id = ?
            ORDER BY created_at DESC
        `).all(req.session.student.id);

        res.json({
            success: true,
            complaints: complaints
        });

    } catch (error) {

        console.error("Fetch complaints error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch complaints."
        });

    }

});

// Handle Multer errors
router.use((error, req, res, next) => {

    if (error instanceof multer.MulterError) {

        if (error.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({
                success: false,
                message: "Image size must be less than 5 MB."
            });
        }

        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    if (error) {
        return res.status(400).json({
            success: false,
            message: error.message || "Image upload failed."
        });
    }

    next();

});

module.exports = router;
