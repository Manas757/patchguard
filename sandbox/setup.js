const fs = require("fs");
const path = require("path");
const plan = require("./plan.json");

if (plan.dbFile && plan.dbSetup) {
  const Database = require("better-sqlite3");
  fs.mkdirSync(path.dirname(plan.dbFile), { recursive: true });
  new Database(plan.dbFile).exec(plan.dbSetup);
}