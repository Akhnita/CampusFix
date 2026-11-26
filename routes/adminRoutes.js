
const express = require("express");
const bcrypt = require("bcryptjs");
const router = express.Router();
const db = require("../database");

// CHECK ADMIN LOGIN
function checkAdmin(req, res, next) {
    if (!req.session.admin) {
        return res.status(401).json({
            success: false,
            message: "Admin login required."
        });
    }

    next();
}

// ADMIN LOGIN
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please enter email and password."
            });
        }

        const admin = db.prepare(
            "SELECT * FROM admins WHERE email = ?"
        ).get(email.trim().toLowerCase());

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const isMatch = await bcrypt.compare(password, admin.password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        req.session.regenerate((error) => {
            if (error) {
                return res.status(500).json({
                    success: false,
                    message: "Unable to create admin session."
                });
            }

            req.session.admin = {
                id: admin.id,
                name: admin.name,
                email: admin.email
            };

            req.session.save((saveError) => {
                if (saveError) {
                    return res.status(500).json({
                        success: false,
                        message: "Unable to save admin session."
                    });
                }

                res.json({
                    success: true,
                    message: "Admin login successful!",
                    admin: req.session.admin
                });
            });
        });

    } catch (error) {
        console.error("Admin login error:", error);

        res.status(500).json({
            success: false,
            message: "Admin login failed."
        });
    }
});

// GET ADMIN DETAILS
router.get("/me", checkAdmin, (req, res) => {
    res.json({
        success: true,
        admin: req.session.admin
    });
});

// CREATE NEW ADMIN
router.post("/create-admin", checkAdmin, async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please fill in all fields."
            });
        }

        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();

        if (!cleanName || cleanName.length > 80) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid admin name."
            });
        }

        if (cleanEmail.length > 120) {
            return res.status(400).json({
                success: false,
                message: "Email address is too long."
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        if (
            typeof password !== "string" ||
            password.length < 8 ||
            password.length > 72
        ) {
            return res.status(400).json({
                success: false,
                message: "Password must contain 8 to 72 characters."
            });
        }

        const existingAdmin = db.prepare(
            "SELECT id FROM admins WHERE email = ?"
        ).get(cleanEmail);

        if (existingAdmin) {
            return res.status(409).json({
                success: false,
                message: "An admin account with this email already exists."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = db.prepare(`
            INSERT INTO admins (name, email, password)
            VALUES (?, ?, ?)
        `).run(cleanName, cleanEmail, hashedPassword);

        res.status(201).json({
            success: true,
            message: "New admin account created successfully!",
            admin: {
                id: result.lastInsertRowid,
                name: cleanName,
                email: cleanEmail
            }
        });

    } catch (error) {
        if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
            return res.status(409).json({
                success: false,
                message: "An admin with this email already exists."
            });
        }

        console.error("Create admin error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to create admin account."
        });
    }
});

// ADMIN LOGOUT
router.post("/logout", checkAdmin, (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                success: false,
                message: "Unable to logout."
            });
        }

        res.clearCookie("campusfix.sid");

        res.json({
            success: true,
            message: "Admin logout successful."
        });
    });
});

// GET ALL COMPLAINTS
router.get("/complaints", checkAdmin, (req, res) => {
    try {
        const complaints = db.prepare(`
            SELECT
                complaints.id,
                complaints.title,
                complaints.description,
                complaints.category,
                complaints.status,
                complaints.image,
                complaints.created_at,
                students.name AS student_name,
                students.email AS student_email,
                students.roll_number AS student_roll
            FROM complaints
            INNER JOIN students
            ON complaints.student_id = students.id
            ORDER BY complaints.created_at DESC
        `).all();

        res.json({
            success: true,
            complaints: complaints
        });

    } catch (error) {
        console.error("Fetch complaints error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to load complaints."
        });
    }
});

// UPDATE COMPLAINT STATUS
router.put("/complaints/:id/status", checkAdmin, (req, res) => {
    try {
        const complaintId = Number(req.params.id);
        const { status } = req.body;

        const allowedStatuses = [
            "Pending",
            "In Progress",
            "Resolved"
        ];

        if (!Number.isInteger(complaintId) || complaintId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid complaint ID."
            });
        }

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Please select a valid status."
            });
        }

        const complaint = db.prepare(
            "SELECT id FROM complaints WHERE id = ?"
        ).get(complaintId);

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: "Complaint not found."
            });
        }

        db.prepare(`
            UPDATE complaints
            SET status = ?
            WHERE id = ?
        `).run(status, complaintId);

        res.json({
            success: true,
            message: "Complaint status updated successfully!",
            status: status
        });

    } catch (error) {
        console.error("Update status error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update complaint status."
        });
    }
});

module.exports = router;
