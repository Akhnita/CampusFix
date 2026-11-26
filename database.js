
const Database = require("better-sqlite3");
const bcrypt = require("bcryptjs");
const path = require("path");

// Connect database
const db = new Database(
    path.join(__dirname, "database", "campusfix.db")
);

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

// CREATE DEFAULT ADMIN ACCOUNT
const adminEmail = "admin@campusfix.com";

const existingAdmin = db.prepare(
    "SELECT id FROM admins WHERE email = ?"
).get(adminEmail);

if (!existingAdmin) {
    const hashedPassword = bcrypt.hashSync("Admin@123", 10);

    db.prepare(`
        INSERT INTO admins (name, email, password)
        VALUES (?, ?, ?)
    `).run(
        "CampusFix Admin",
        adminEmail,
        hashedPassword
    );

    console.log("Default admin account created!");
}

console.log("CampusFix database connected successfully!");

module.exports = db;
