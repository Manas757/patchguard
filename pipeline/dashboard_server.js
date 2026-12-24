const express = require("express");
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { verify } = require("./verify");

const app = express();
app.use(express.json({ limit: "2mb" }));
app.use(express.static(path.join(__dirname, "..", "public")));

const WORK = path.join(__dirname, "..", "results", "dashboard");
fs.mkdirSync(WORK, { recursive: true });

function runNode(script, args = []) {
  return execFileSync("node", [script, ...args], {
    cwd: path.join(__dirname, ".."),
    env: { ...process.env },
    maxBuffer: 50 * 1024 * 1024,
  }).toString();
}

function runNodeWithEnv(script, args = []) {
  return execFileSync(process.execPath, ["--env-file=.env", script, ...args], {
    cwd: path.join(__dirname, ".."),
    maxBuffer: 50 * 1024 * 1024,
  }).toString();
}

app.post("/api/scan", async (req, res) => {
  try {
    const { code } = req.body;
    console.log("Received code type:", typeof code, "length:", code ? code.length : "n/a");
    if (!code || !code.trim()) return res.status(400).json({ error: "No code provided" });

    const scanId = Date.now().toString();
    const relFolder = `results/dashboard/${scanId}`;
    fs.mkdirSync(relFolder, { recursive: true });
    const filePath = path.join(relFolder, "submitted.js");
    fs.writeFileSync(filePath, code);

    runNode("pipeline/scan.js", [relFolder]);
    runNode("pipeline/trace.js");
    runNodeWithEnv("pipeline/llm_detect.js", [relFolder]);
    runNode("pipeline/merge.js");

    const candidates = JSON.parse(fs.readFileSync("results/candidates.json", "utf8"));
    const relevant = candidates.filter((c) => c.file.includes(scanId));

    const results = [];
    for (const f of relevant) {
      const r = await verify(f);
      results.push(r);
    }

    res.json({ scanId, filePath, findings: results });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

app.post("/api/fix", async (req, res) => {
  try {
    const { filePath, type, reason } = req.body;
    const confirmedPath = path.join("results", "dashboard", "_fix_input.json");
    fs.writeFileSync(confirmedPath, JSON.stringify([{ file: filePath, verdict: "Confirmed", type, reason }], null, 2));

    runNodeWithEnv("pipeline/fix.js", [confirmedPath, type]);

    const slug = type.toLowerCase().replace(/\s+/g, "_");
    const fixes = JSON.parse(fs.readFileSync(`results/fixes_${slug}.json`, "utf8"));
    const fixed = fixes.find((f) => f.file === filePath);
    const patchedCode = fs.readFileSync(fixed.fixedFile, "utf8");

    res.json({ ...fixed, patchedCode });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Dashboard running at http://localhost:${PORT}`));