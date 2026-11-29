// Connexion SQLite (module intégré à Node 22+) et création des tables
const { DatabaseSync } = require("node:sqlite");

const db = new DatabaseSync(process.env.DB_PATH || "data.db");

db.exec(`
CREATE TABLE IF NOT EXISTS schools(id INTEGER PRIMARY KEY, name TEXT, city TEXT, capacity INTEGER);
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, username TEXT UNIQUE, password TEXT, first_name TEXT, last_name TEXT, role TEXT, school_id INTEGER);
CREATE TABLE IF NOT EXISTS classrooms(id INTEGER PRIMARY KEY, school_id INTEGER, name TEXT, level TEXT, capacity INTEGER);
CREATE TABLE IF NOT EXISTS subjects(id INTEGER PRIMARY KEY, school_id INTEGER, name TEXT, coef INTEGER, teacher_id INTEGER);
CREATE TABLE IF NOT EXISTS students(id INTEGER PRIMARY KEY, school_id INTEGER, classroom_id INTEGER, parent_id INTEGER, user_id INTEGER,
  first_name TEXT, last_name TEXT, region TEXT, enrolled_year INTEGER, left_school INTEGER DEFAULT 0, annual_fee REAL DEFAULT 1200);
CREATE TABLE IF NOT EXISTS timetable(id INTEGER PRIMARY KEY, school_id INTEGER, classroom_id INTEGER, subject_id INTEGER, room TEXT, weekday INTEGER, start TEXT, end TEXT);
CREATE TABLE IF NOT EXISTS grades(student_id INTEGER, subject_id INTEGER, term INTEGER, value REAL, UNIQUE(student_id, subject_id, term));
CREATE TABLE IF NOT EXISTS absences(id INTEGER PRIMARY KEY, student_id INTEGER, date TEXT, is_late INTEGER DEFAULT 0, justified INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS payments(id INTEGER PRIMARY KEY, school_id INTEGER, student_id INTEGER, amount REAL, paid_on TEXT);
CREATE TABLE IF NOT EXISTS messages(id INTEGER PRIMARY KEY, school_id INTEGER, sender_id INTEGER, recipient_id INTEGER, subject TEXT, body TEXT, created_at TEXT, is_read INTEGER DEFAULT 0);
`);

module.exports = db;
