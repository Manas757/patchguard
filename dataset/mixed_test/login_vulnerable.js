const express = require("express");
const Database = require("better-sqlite3");
const app = express();
const db = new Database("test.db");

app.use(express.urlencoded({ extended: true }));

app.post("/login", (req, res) => {
  const { username, password } = req.body;
  try {
    // VULNERABLE: user input is joined directly into the SQL string
    const row = db
      .prepare(`SELECT * FROM users WHERE name='${username}' AND pw='${password}'`)
      .get();
    res.send(row ? "Welcome" : "Denied");
  } catch (e) {
    res.send("Error");
  }
});

app.listen(3000, () => console.log("Vulnerable app on port 3000"));