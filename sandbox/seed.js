const Database = require("better-sqlite3");
const db = new Database("test.db");

db.exec("CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, name TEXT, pw TEXT)");
db.exec("DELETE FROM users");

const add = db.prepare("INSERT INTO users (name, pw) VALUES (?, ?)");
add.run("admin", "secret123");
add.run("alice", "alicepw");

console.log("Database ready");