
const express = require("express");
const bcrypt = require("bcryptjs");
const router = express.Router();
const db = require("../database");

// STUDENT REGISTRATION
router.post("/register", async (req, res) => {
    try {
        const {
            name,
            email,
            department,
            year,
            password
        } = req.body;

        const roll_number =
            req.body.roll_number ||
            req.body.rollNumber ||
            req.body.roll;

        if (!name || !email || !roll_number ||
            !department || !year || !password) {
            return res.status(400).json({
                success: false,
                message: "Please fill all fields."
            });
        }

        const existingStudent = db.prepare(`
            SELECT id FROM students
            WHERE email = ? OR roll_number = ?
        `).get(email.trim(), String(roll_number).trim());

        if (existingStudent) {
            return res.status(409).json({
                success: false,
                message: "Email or roll number already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        db.prepare(`
            INSERT INTO students
            (name, email, roll_number, department, year, password)
            VALUES (?, ?, ?, ?, ?, ?)
        `).run(
            name.trim(),
            email.trim(),
            String(roll_number).trim(),
            department.trim(),
            Number(year),
            hashedPassword
        );

        res.status(201).json({
            success: true,
            message: "Registration successful! Please login."
        });

    } catch (error) {
        console.error("Student registration error:", error);

        res.status(500).json({
            success: false,
            message: "Registration failed."
        });
    }
});

// STUDENT LOGIN
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please enter email and password."
            });
        }

        const student = db.prepare(`
            SELECT * FROM students WHERE email = ?
        `).get(email.trim());

        if (!student) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            student.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        // CREATE A NEW STUDENT SESSION
        req.session.regenerate((error) => {
            if (error) {
                console.error("Session error:", error);

                return res.status(500).json({
                    success: false,
                    message: "Unable to create login session."
                });
            }

            req.session.student = {
                id: student.id,
                name: student.name,
                email: student.email,
                roll_number: student.roll_number,
                department: student.department,
                year: student.year
            };

            req.session.save((saveError) => {
                if (saveError) {
                    console.error("Session save error:", saveError);

                    return res.status(500).json({
                        success: false,
                        message: "Unable to save login session."
                    });
                }

                res.json({
                    success: true,
                    message: "Student login successful!",
                    student: req.session.student
                });
            });
        });

    } catch (error) {
        console.error("Student login error:", error);

        res.status(500).json({
            success: false,
            message: "Login failed."
        });
    }
});

// GET LOGGED-IN STUDENT DETAILS
router.get("/me", (req, res) => {
    if (!req.session.student) {
        return res.status(401).json({
            success: false,
            message: "Student login required."
        });
    }

    res.json({
        success: true,
        student: req.session.student
    });
});

// STUDENT LOGOUT
router.post("/logout", (req, res) => {
    if (!req.session) {
        return res.json({
            success: true,
            message: "Logged out."
        });
    }

    // Remove only student session data
    delete req.session.student;

    req.session.save((error) => {
        if (error) {
            console.error("Student logout error:", error);

            return res.status(500).json({
                success: false,
                message: "Logout failed."
            });
        }

        res.json({
            success: true,
            message: "Student logout successful."
        });
    });
});

module.exports = router;
