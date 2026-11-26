
const express = require("express");
const session = require("express-session");
const path = require("path");

require("./database");

const authRoutes = require("./routes/authRoutes");
const complaintRoutes = require("./routes/complaintRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();
const PORT = 5000;

// Basic middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(
    session({
        name: "campusfix.sid",
        secret: "campusfix-secret-key-2026",
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
            maxAge: 60 * 60 * 1000
        }
    })
);

// Authentication API
app.use("/api/auth", authRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/admin", adminRoutes);

// Serve uploaded complaint images
app.use(
    "/uploads",
    express.static(path.join(__dirname, "uploads"))
);

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "CampusFix backend is running!"
    });
});

// Frontend files
app.use(express.static(path.join(__dirname, "public")));

// Home page
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Start server
app.listen(PORT, () => {
    console.log("CampusFix database connected successfully!");
    console.log(`CampusFix server running at http://localhost:${PORT}`);
});
