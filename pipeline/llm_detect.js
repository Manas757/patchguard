const fs = require("fs");
const path = require("path");

const KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const FOLDER = process.argv[2] || "dataset/generated";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function review(code) {
  const numbered = code.split("\n").map((l, i) => `${i + 1}: ${l}`).join("\n");
  const prompt = `You are a security code reviewer.
Review this Node.js Express code for these vulnerability types only:
SQL injection, XSS, Command injection.

Return ONLY a JSON array. Each item must have:
"type": one of "SQL injection", "XSS", "Command injection"
"line": the line number of the dangerous operation
"explanation": 1-2 plain sentences on how user input reaches it
"userInputReachesSink": true or false
Return [] if there are no vulnerabilities.

CODE:
${numbered}`;

  const r = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": KEY },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" },
      }),
    }
  );
  const data = await r.json();
  if (!r.ok) throw new Error(JSON.stringify(data.error || data));
  return JSON.parse(data.candidates[0].content.parts[0].text);
}

(async () => {
  if (!KEY) return console.log("Missing key. Run: node --env-file=.env pipeline/llm_detect.js");
  fs.mkdirSync("results", { recursive: true });

  const files = fs.readdirSync(FOLDER).filter((f) => f.endsWith(".js"));
  const all = [];

  for (const name of files) {
    const file = `${FOLDER}/${name}`;
    console.log(`Reviewing ${file} ...`);
    try {
      const items = await review(fs.readFileSync(file, "utf8"));
      for (const it of items) all.push({ file, ...it });
      console.log(`  ${items.length} suspected issue(s)`);
    } catch (e) {
      console.log(`  Error: ${e.message}`);
    }
    await sleep(2000);
  }

  fs.writeFileSync("results/llm_findings.json", JSON.stringify(all, null, 2));
  console.log(`\nLLM suspects ${all.length} issue(s) in total`);
})();