
const Database = require("better-sqlite3");
const bcrypt = require("bcryptjs");
const path = require("path");
const fs = require("fs");

// Use a custom database path on hosting, or local path during development
const databasePath =
    process.env.DATABASE_PATH ||
    path.join(__dirname, "database", "campusfix.db");

// Create the database folder automatically
fs.mkdirSync(path.dirname(databasePath), { recursive: true });

// Connect database
const db = new Database(databasePath);

// STUDENTS TABLE
db.exec(`
    CREATE TABLE IF NOT EXISTS students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        roll_number TEXT NOT NULL UNIQUE,
        department TEXT NOT NULL,
        year INTEGER NOT NULL,
        password TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
`);

// COMPLAINTS TABLE
db.exec(`
    CREATE TABLE IF NOT EXISTS complaints (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        category TEXT NOT NULL,
        status TEXT DEFAULT 'Pending',
        image TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (student_id) REFERENCES students(id)
    );
`);

// ADMINS TABLE
db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL
    );
`);

// Default admin credentials for local development only.
// On hosting, credentials must be supplied as environment variables.
const isProduction = process.env.NODE_ENV === "production";

const adminName = process.env.ADMIN_NAME || "CampusFix Admin";
const adminEmail = process.env.ADMIN_EMAIL ||
    (isProduction ? null : "admin@campusfix.com");
const adminPassword = process.env.ADMIN_PASSWORD ||
    (isProduction ? null : "Admin@123");

if (isProduction && (!adminEmail || !adminPassword)) {
    throw new Error(
        "ADMIN_EMAIL and ADMIN_PASSWORD must be configured in production."
    );
}

if (adminEmail && adminPassword) {
    const existingAdmin = db.prepare(
        "SELECT id FROM admins WHERE email = ?"
    ).get(adminEmail);

    if (!existingAdmin) {
        const hashedPassword = bcrypt.hashSync(adminPassword, 10);

        db.prepare(`
            INSERT INTO admins (name, email, password)
            VALUES (?, ?, ?)
        `).run(adminName, adminEmail, hashedPassword);

        console.log("Initial admin account created.");
    }
}

console.log("CampusFix database connected successfully!");

module.exports = db;
