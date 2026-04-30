const Database = require('better-sqlite3');
const path = require('path');

let db;

function connectDB() {
    try {
        db = new Database(path.join(__dirname, '../taskflow.db'));
        db.pragma('journal_mode = WAL');
        db.pragma('foreign_keys = ON');
        console.log('SQLite connected');
    } catch (err) {
        console.error('SQLite connection error:', err);
        process.exit(1);
    }
}

function getDB() {
    if (!db) throw new Error('Database not initialized. Call connectDB() first.');
    return db;
}

module.exports = { connectDB, getDB };