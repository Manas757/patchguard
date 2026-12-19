const express = require("express");
const Database = require("better-sqlite3");
const app = express();
const db = new Database("test.db");

app.use(express.urlencoded({ extended: true }));

app.post("/login", (req, res) => {
  const user = req.body.username;
  const pw = req.body.password;
  try {
    const sql = "SELECT * FROM users WHERE name='" + user + "' AND pw='" + pw + "'";
    const row = db.prepare(sql).get();
    res.send(row ? "Welcome" : "Denied");
  } catch (e) {
    res.send("Error");
  }
});

app.listen(3002, () => console.log("Concat app on port 3002"));