const express = require("express");
const Database = require("better-sqlite3");
const app = express();
const db = new Database("shop.db");

app.use(express.json());

app.get("/api/users/:id", (req, res) => {
  const id = req.params.id;
  try {
    const rows = db.prepare("SELECT id, name, email FROM users WHERE id=" + id).all();
    if (rows.length === 0) return res.status(404).json({ error: "not found" });
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: "server error" });
  }
});

app.listen(5000, () => console.log("API on port 5000"));