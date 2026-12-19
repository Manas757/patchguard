const express = require("express");
const Database = require("better-sqlite3");
const app = express();
const db = new Database("test.db");

app.use(express.urlencoded({ extended: true }));

app.post("/login", (req, res) => {
  const { username, password } = req.body;
  try {
    // SAFE: parameterised query, input is never part of the SQL text
    const row = db
      .prepare("SELECT * FROM users WHERE name=? AND pw=?")
      .get(username, password);
    res.send(row ? "Welcome" : "Denied");
  } catch (e) {
    res.send("Error");
  }
});

app.listen(3001, () => console.log("Safe app on port 3001"));