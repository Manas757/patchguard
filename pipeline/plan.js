const fs = require("fs");
const path = require("path");

const KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

function buildPrompt(code, type, line) {
  if (type === "XSS") {
    return `You are preparing an automated security test for a Node.js Express app.
It may have a reflected XSS flaw. Read the code and return ONLY a JSON object:
{
  "port": the port the app listens on (number),
  "method": "GET" or "POST",
  "path": the route that renders the page using user input, e.g. "/search". For a URL parameter keep the ':name' form,
  "inputType": "query", "form", "json", "path" or "rawpath",
  "fields": an object listing EVERY user-controlled input the page uses, each with a valid sample value (use a full URL such as "https://example.com" for inputs that are URLs),
  "injectableField": the name of the main input,
  "normalInput": a valid sample value for injectableField,
  "wrongInput": "",
  "dbFile": null,
  "dbSetup": null
}
Use "rawpath" only when the page echoes the URL path itself (for example a custom 404 page). In that case set "path" to "/" and "fields" to {}.

CODE:
${code}`;
  }

  if (type === "Command injection") {
    return `You are preparing an automated security test for a Node.js Express app.
It may run a system command using user input. Read the code and return ONLY a JSON object:
{
  "port": the port the app listens on (number),
  "method": "GET" or "POST",
  "path": the route that runs a command using user input,
  "inputType": "query" or "form",
  "fields": an object with every input the route needs, each with a valid sample value,
  "injectableField": the name of the input that reaches the command,
  "normalInput": a valid sample value for injectableField that makes the command succeed,
  "wrongInput": "",
  "dbFile": null,
  "dbSetup": null
}

CODE:
${code}`;
  }

  const where = line ? ` around line ${line}` : "";
  return `You are preparing an automated security test for a Node.js Express app.
It may have a ${type} flaw${where}. Read the code and return ONLY a JSON object:
{
  "port": the port the app listens on (number),
  "method": "GET" or "POST",
  "path": the route to test; for a URL parameter keep ':name' form, e.g. "/api/users/:id",
  "inputType": "form", "json", "query" or "path",
  "fields": an object with every input the route needs, each with a valid sample value,
  "injectableField": the name of the input that reaches the flawed code,
  "normalInput": a valid value for that input that gives a SUCCESS reply,
  "wrongInput": a value for that input that gives a FAILURE or not-found reply,
  "dbFile": the SQLite file name the code opens, or null,
  "dbSetup": SQL that creates every table and column the code uses and inserts rows so that normalInput succeeds, or null
}
Use only tables and columns that appear in the code.

CODE:
${code}`;
}

async function getPlan(file, type, line) {
  fs.mkdirSync("results/plans", { recursive: true });
  const cache = path.join("results", "plans", `${path.basename(file)}.${type.replace(/\s/g, "_")}.json`);
  if (fs.existsSync(cache)) return JSON.parse(fs.readFileSync(cache, "utf8"));
  if (!KEY) throw new Error("Missing GEMINI_API_KEY (run with node --env-file=.env)");

  const code = fs.readFileSync(file, "utf8");
  const r = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": KEY },
      body: JSON.stringify({
        contents: [{ parts: [{ text: buildPrompt(code, type, line) }] }],
        generationConfig: { responseMimeType: "application/json" },
      }),
    }
  );
  const data = await r.json();
  if (!r.ok) throw new Error(JSON.stringify(data.error || data));

  const plan = JSON.parse(data.candidates[0].content.parts[0].text);
  const required = (type === "XSS" || type === "Command injection") ? ["port", "method", "path"] : ["port", "method", "path", "injectableField", "normalInput", "wrongInput"];
  for (const k of required) {
    if (plan[k] === undefined || plan[k] === null) throw new Error(`Plan is missing "${k}"`);
  }
  plan.fields = plan.fields || {};
  plan.inputType = plan.inputType || (plan.method === "GET" ? "query" : "form");

  fs.writeFileSync(cache, JSON.stringify(plan, null, 2));
  return plan;
}

module.exports = { getPlan };