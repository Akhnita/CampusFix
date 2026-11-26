
const express = require("express");
const session = require("express-session");
const path = require("path");
const fs = require("fs");

require("./database");

const authRoutes = require("./routes/authRoutes");
const complaintRoutes = require("./routes/complaintRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();

const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === "production";

const sessionSecret =
    process.env.SESSION_SECRET || "campusfix-local-development-secret";

if (isProduction && !process.env.SESSION_SECRET) {
    throw new Error("SESSION_SECRET is required in production.");
}

if (isProduction) {
    app.set("trust proxy", 1);
}

// Basic middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(
    session({
        name: "campusfix.sid",
        secret: sessionSecret,
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            secure: isProduction,
            sameSite: "lax",
            maxAge: 60 * 60 * 1000
        }
    })
);

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/admin", adminRoutes);

// Uploaded images directory
const uploadsDirectory =
    process.env.UPLOADS_DIR || path.join(__dirname, "uploads");

fs.mkdirSync(uploadsDirectory, { recursive: true });

app.use("/uploads", express.static(uploadsDirectory));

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
app.listen(PORT, "0.0.0.0", () => {
    console.log("CampusFix database connected successfully!");
    console.log(`CampusFix server running on port ${PORT}`);
});
