const fs = require("fs");
const path = require("path");
const { verify } = require("./verify");
const { execFileSync } = require("child_process");

const KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const INPUT = process.argv[2] || "results/verified.json";
const TYPE = process.argv[3] || "SQL injection";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const RULES = {
  "SQL injection":
    "Use parameterised queries (placeholders such as ?) so user input is never part of the SQL text.",
    
  XSS:
    "Escape all user input before putting it into HTML, including inside attributes (escape & < > \" and '). " +
    "For any user-supplied URL used in a link, accept only http: and https: URLs (parse it with new URL). " +
    "For any user input placed in a style attribute, validate it against a strict allow-list or pattern. " +
    "Do not trust variable names such as 'safe...': check what the code really does.",

  "Command injection":
    "Replace any shell-based execution (exec, execSync, or spawn/execFile with shell:true) with execFile or spawn passing arguments as a separate array and no shell. " +
    "Never build a command by joining strings. If a file name or path is involved, also keep it inside the intended folder (resolve it and check it starts with the allowed base directory).",
};

async function askLLM(code, type, reason) {
  const prompt = `You are a secure coding assistant.
The following Node.js Express code has a ${type} vulnerability.
PatchGuard flagged it because: ${reason || "an attack payload succeeded"}.
Fix the vulnerability. ${RULES[type] || ""}
Keep the same routes, parameter names, port and visible behaviour for normal input. Do not remove features.
Use only express, better-sqlite3, escape-html and Node's built-in modules.
Return ONLY the complete corrected code, with no explanations and no markdown.

CODE:
${code}`;

  for (let attempt = 1; attempt <= 5; attempt++) {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": KEY },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 16384 },
        }),
      }
    );
    const data = await r.json();
    if (r.ok) {
      const cand = data.candidates[0];
      if (cand.finishReason && cand.finishReason !== "STOP") {
        throw new Error(`Reply was cut off (${cand.finishReason})`);
      }
      return cand.content.parts[0].text
        .replace(/^```[a-z]*\n?/i, "").replace(/```\s*$/, "").trim();
    }
    if (![429, 500, 503].includes(r.status) || attempt === 5) throw new Error(JSON.stringify(data.error || data));
    await sleep(attempt * 5000);
  }
}

async function fixCode(code, type, reason) {
  fs.mkdirSync("results/work", { recursive: true });
  const probe = path.join("results", "work", "_syntax_check.js");
  let last;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const patched = await askLLM(code, type, reason);
      fs.writeFileSync(probe, patched);
      execFileSync("node", ["--check", probe], { stdio: "pipe" });
      return patched;
    } catch (e) {
      last = e;
      console.log(`  Attempt ${attempt} gave unusable code, retrying...`);
    }
  }
  throw new Error(`No valid code after 3 attempts: ${last.message.slice(0, 120)}`);
}

(async () => {
  if (!KEY) return console.log("Missing GEMINI_API_KEY. Run with: node --env-file=.env pipeline/fix.js");

  const items = JSON.parse(fs.readFileSync(INPUT, "utf8")).filter((v) => v.verdict === "Confirmed");
  console.log(`${items.length} confirmed ${TYPE} finding(s) to fix, from ${INPUT}`);

  fs.mkdirSync("results/fixed", { recursive: true });
  const out = [];
  let verified = 0, failed = 0, inconclusive = 0;

  for (const f of items) {
    const type = f.type || TYPE;
    const name = path.basename(f.file);
    console.log(`\nFixing ${name} ...`);

    let status, reattack = "n/a", reason = "";
    const fixedPath = path.join("results", "fixed", name);
    try {
      const patched = await fixCode(fs.readFileSync(f.file, "utf8"), type, f.reason);
      fs.writeFileSync(fixedPath, patched);

      const r = await verify({ file: fixedPath, line: 0, type });
      reattack = r.verdict;
      reason = r.reason;
      if (r.verdict === "False Alarm") { status = "VERIFIED"; verified++; }
      else if (r.verdict === "Confirmed") { status = "FAILED"; failed++; }
      else { status = "INCONCLUSIVE"; inconclusive++; }
    } catch (e) {
      status = "INCONCLUSIVE"; inconclusive++; reason = e.message;
    }

    console.log(`  Re-attack verdict: ${reattack}`);
    console.log(`  Fix status: ${status}${reason ? "  (" + reason + ")" : ""}`);
    out.push({ file: f.file, type, fixedFile: fixedPath, reattackVerdict: reattack, fixStatus: status, reason });
  }

  console.log(`\nFixes verified: ${verified}  failed: ${failed}  inconclusive: ${inconclusive}  (of ${items.length})`);
  const slug = TYPE.toLowerCase().replace(/\s+/g, "_");
  fs.writeFileSync(`results/fixes_${slug}.json`, JSON.stringify(out, null, 2));
})();