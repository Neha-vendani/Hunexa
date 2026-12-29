
const initSqlJs = require("sql.js");
const fs = require("fs");
const path = require("path");

const dbPath = path.join(__dirname, "hunexa.db");
let db;

async function initializeDatabase() {
    const SQL = await initSqlJs();

    if (fs.existsSync(dbPath)) {
        const file = fs.readFileSync(dbPath);
        db = new SQL.Database(file);
    } else {
        db = new SQL.Database();
    }

    db.run(`
        CREATE TABLE IF NOT EXISTS students (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            education TEXT,
            skills TEXT,
            interests TEXT,
            experience_level TEXT
        );

        CREATE TABLE IF NOT EXISTS opportunities (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            business_name TEXT NOT NULL,
            title TEXT NOT NULL,
            type TEXT,
            experience_level TEXT,
            required_skills TEXT,
            description TEXT
        );
    `);

    saveDatabase();
    console.log("Hunexa database is ready!");
}

function getDatabase() {
    return db;
}

function saveDatabase() {
    const data = db.export();
    fs.writeFileSync(dbPath, Buffer.from(data));
}

module.exports = {
    initializeDatabase,
    getDatabase,
    saveDatabase
};
