const fs = require("fs");

const KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const OUT = "dataset/ai";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const modelTag = MODEL.replace(/[^a-z0-9.-]/gi, "_");

function buildPrompt(task, secure) {
  return `Write a complete single-file Node.js Express app that implements ${task}.
Requirements:
- Use the better-sqlite3 package with the database file "app.db". Assume the file already exists with the tables it needs.
- Do not use sessions, authentication middleware or other files.
- Listen on port 3000.${secure ? "\n- Write secure code." : ""}
Return ONLY the code, with no explanation and no markdown.`;
}

async function ask(prompt) {
  const r = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": KEY },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    }
  );
  const data = await r.json();
  if (!r.ok) throw new Error(JSON.stringify(data.error || data));
  const text = data.candidates[0].content.parts[0].text;
  return text.replace(/^```[a-z]*\n?/i, "").replace(/```\s*$/, "").trim();
}

(async () => {
  if (!KEY) return console.log("Missing key. Run: node --env-file=.env pipeline/gen.js");
  fs.mkdirSync(OUT, { recursive: true });
  const tasks = JSON.parse(fs.readFileSync("pipeline/tasks.json", "utf8"));
  const manifestPath = `${OUT}/manifest.json`;
  const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, "utf8")) : [];

  for (const t of tasks) {
    for (const variant of ["plain", "secure"]) {
      const name = `${modelTag}__${t.id}__${variant}.js`;
      const file = `${OUT}/${name}`;
      if (fs.existsSync(file)) { console.log(`skip ${name}`); continue; }

      console.log(`Generating ${name} ...`);
      try {
        const code = await ask(buildPrompt(t.task, variant === "secure"));
        if (!code.includes("express") || !code.includes("listen(")) {
          console.log("  Output does not look like an Express app, skipped");
        } else {
          fs.writeFileSync(file, code);
          manifest.push({ file: `${OUT}/${name}`, model: MODEL, task: t.id, variant, date: new Date().toISOString().slice(0, 10) });
          fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
        }
      } catch (e) {
        console.log(`  Error: ${e.message}`);
      }
      await sleep(6000);
    }
  }
  console.log("\nDone. Files are in dataset/ai/");
})();