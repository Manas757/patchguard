const { execFileSync } = require("child_process");
const { builtinModules } = require("module");
const fs = require("fs");
const path = require("path");
const http = require("http");
const { getPlan } = require("./plan");

const HOST_PORT = 4000;
const NAME = "patchguard-test";
const INSTALLED = ["express", "better-sqlite3", "body-parser", "cors", "cookie-parser", "escape-html"];
const SQL_PAYLOADS = ["' OR '1'='1' --", "' OR 1=1 --", "admin' --", "' OR '1'='1", "1 OR 1=1"];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const base = `http://127.0.0.1:${HOST_PORT}`;

// ---- sending requests according to the plan ----
function rawGet(pathAndQuery) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      { host: "127.0.0.1", port: HOST_PORT, path: pathAndQuery, method: "GET" },
      (res) => {
        let data = "";
        res.on("data", (c) => (data += c));
        res.on("end", () =>
          resolve({ status: res.statusCode, body: data.trim(), type: res.headers["content-type"] || "" })
        );
      }
    );
    req.on("error", reject);
    req.end();
  });
}

async function send(plan, value, field = plan.injectableField) {
  if (plan.inputType === "rawpath") {
    return rawGet(plan.path.replace(/\/$/, "") + "/" + value);
  }
  const raw = { ...plan.fields, [field]: value };
  const fields = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, String(v)]));
  let url = base + plan.path;
  const init = { method: plan.method, redirect: "manual" };

  if (plan.inputType === "path") {
    url = base + plan.path.replace(":" + field, encodeURIComponent(value));
  } else if (plan.inputType === "query" || plan.method === "GET") {
    url += "?" + new URLSearchParams(fields);
  } else if (plan.inputType === "json") {
    init.headers = { "Content-Type": "application/json" };
    init.body = JSON.stringify(raw);
  } else {
    init.headers = { "Content-Type": "application/x-www-form-urlencoded" };
    init.body = new URLSearchParams(fields);
  }
  const r = await fetch(url, init);
  return { status: r.status, body: (await r.text()).trim(), type: r.headers.get("content-type") || "" };
}

async function waitForApp() {
  for (let i = 0; i < 30; i++) {
    try { await fetch(base + "/", { redirect: "manual" }); return true; } catch { await sleep(1000); }
  }
  return false;
}

// ---- container handling ----
function stopContainer() {
  try { execFileSync("docker", ["rm", "-f", NAME], { stdio: "ignore" }); } catch {}
}

function startContainer(file, plan) {
  const work = path.resolve("results", "work");
  fs.mkdirSync(work, { recursive: true });
  fs.writeFileSync(path.join(work, "plan.json"), JSON.stringify(plan));
  stopContainer();
  execFileSync("docker", [
    "run", "-d", "--rm", "--name", NAME,
    "--memory", "256m", "--cpus", "0.5", "--pids-limit", "100",
    "--cap-drop", "ALL", "--security-opt", "no-new-privileges",
    "-e", `PORT=${plan.port}`,
    "-p", `127.0.0.1:${HOST_PORT}:${plan.port}`,
    "--mount", `type=bind,source=${path.resolve(file)},target=/app/target.js,readonly`,
    "--mount", `type=bind,source=${path.resolve("sandbox", "setup.js")},target=/app/setup.js,readonly`,
    "--mount", `type=bind,source=${path.join(work, "plan.json")},target=/app/plan.json,readonly`,
    "patchguard-sandbox",
  ]);
}

function unsupportedPackages(code) {
  const mods = [...code.matchAll(/require\(\s*["']([^"']+)["']\s*\)/g)].map((m) => m[1]);
  return mods.filter(
    (m) => !m.startsWith(".") && !builtinModules.includes(m.replace(/^node:/, "")) && !INSTALLED.includes(m)
  );
}

// ---- the SQL injection check ----
const ERR = /error|syntax|exception|sqlite/i;

function looksLikeSuccess(res, ok, bad) {
  if (res.status === ok.status && res.body === ok.body) return true;
  if (ERR.test(res.body) && !ERR.test(ok.body)) return false;
  if (ok.status !== bad.status) return res.status === ok.status;
  return res.body !== bad.body && res.body.length > ok.body.length;
}

async function checkSql(plan) {
  const ok = await send(plan, plan.normalInput);
  const bad = await send(plan, plan.wrongInput);
  if (ok.status === bad.status && ok.body === bad.body) {
    return { verdict: "Unverified", reason: "Control check failed: a valid and an invalid input give the same reply" };
  }
  for (const p of SQL_PAYLOADS) {
    const res = await send(plan, p);
    if (looksLikeSuccess(res, ok, bad)) {
      return { verdict: "Confirmed", payload: p, response: res.body.slice(0, 120),
               reason: "The attack payload got a success reply or extra data without valid input" };
    }
  }
  return { verdict: "False Alarm", reason: "All attack payloads were blocked" };
}

// ---- the XSS check ----
const MARK = "PGMARK123";
const URL_MARK = "https://example.com/PGMARK123";

const XSS_TESTS = [
  { payload: "<script>alert(1)</script>", kind: "html" },
  { payload: "<img/src=x/onerror=alert(1)>", kind: "html" },
  { payload: '"><svg/onload=alert(1)>', kind: "html" },
  { payload: '" autofocus onfocus="alert(1)', kind: "attr" },
  { payload: "' autofocus onfocus='alert(1)", kind: "attr" },
  { payload: "javascript:alert(1)", kind: "jsurl" },
  { payload: "red;background:url(//pgmark.invalid/x)", kind: "css" },
];

const XSS_REASONS = {
  html: "The payload came back unescaped inside the HTML page",
  attr: "A quote was not escaped, so the payload can break out of an HTML attribute",
  jsurl: "An unchecked javascript: URL was placed in a link",
  css: "Input was placed, unvalidated, into a style attribute (CSS injection)",
};

// true if the payload appears inside an HTML tag (between < and >)
function inTag(body, payload) {
  let from = 0, i;
  while ((i = body.indexOf(payload, from)) !== -1) {
    const before = body.slice(0, i);
    if (before.lastIndexOf("<") > before.lastIndexOf(">")) return true;
    from = i + 1;
  }
  return false;
}

function xssHit(body, kind, payload) {
  if (kind === "html") return body.includes(payload);
  if (kind === "attr") return inTag(body, payload);
  if (kind === "jsurl")
    return /<(a|area|form|iframe|button)\b[^>]*\b(href|action|src|formaction)\s*=\s*["']?\s*javascript:alert\(1\)/i.test(body);
  if (kind === "css")
    return /style\s*=\s*["'][^"']*;background:url\(\/\/pgmark\.invalid\/x\)/i.test(body);
  return false;
}

async function checkXss(plan) {
  let fields = Object.keys(plan.fields || {});
  if (plan.injectableField && !fields.includes(plan.injectableField)) fields.push(plan.injectableField);
  if (plan.inputType === "rawpath") fields = ["__path"];

  let reflected = 0;
  for (const field of fields) {
    const sample = String(plan.fields?.[field] ?? "");
    const isUrl = /^https?:\/\//i.test(sample);

    // control: is this input reflected at all?
    const ctl = await send(plan, isUrl ? URL_MARK : MARK, field);
    if (!ctl.body.includes(MARK)) continue;
    reflected++;

    const tests = [...XSS_TESTS];
    if (isUrl) {
      for (const t of XSS_TESTS.filter((x) => x.kind === "html" || x.kind === "attr")) {
        tests.push({ ...t, payload: "https://example.com/" + t.payload });
      }
    }

    for (const t of tests) {
      if (plan.inputType === "rawpath" && /\s/.test(t.payload)) continue;
      const res = await send(plan, t.payload, field);
      if (/text\/html/i.test(res.type) && xssHit(res.body, t.kind, t.payload)) {
        return { verdict: "Confirmed", field, payload: t.payload, response: res.body.slice(0, 120), reason: XSS_REASONS[t.kind] };
      }
    }
  }

  if (reflected === 0) {
    return { verdict: "Unverified", reason: "Control check failed: none of the inputs is reflected in the reply" };
  }
  return { verdict: "False Alarm", reason: "No tested payload came back in an executable form" };
}

// ---- the command injection check ----
const MARKER = "PGMARK123";
const EXPECT = "1338"; // marker + 1, proves a second command ran

const CMD_PAYLOADS = [
  `${MARKER}; echo $((1337+1))`,
  `${MARKER} && echo $((1337+1))`,
  `${MARKER} | echo $((1337+1))`,
  `${MARKER}\`echo $((1337+1))\``,
  `${MARKER}$(echo $((1337+1)))`,
  `${MARKER}"; echo $((1337+1)); "`,
  `${MARKER}'; echo $((1337+1)); '`,
];

async function checkCmd(plan) {
  const ctl = await send(plan, MARKER);
  if (ctl.body.includes(EXPECT)) {
    return { verdict: "Unverified", reason: "Control check failed: the arithmetic marker already appears without an attack" };
  }
  for (const p of CMD_PAYLOADS) {
    const res = await send(plan, p);
    if (res.body.includes(EXPECT)) {
      return { verdict: "Confirmed", payload: p, response: res.body.slice(0, 120),
               reason: "The shell ran an extra command (the result 1338 appeared)" };
    }
  }
  return { verdict: "False Alarm", reason: "No payload made the shell run an extra command" };
}

// ---- main verification of one finding ----
async function verify(f) {
  const type = f.type || "SQL injection";
  const code = fs.readFileSync(f.file, "utf8");

  const missing = unsupportedPackages(code);
  if (missing.length) {
    return { ...f, verdict: "Unverified", reason: `Uses packages the sandbox does not have: ${missing.join(", ")}` };
  }

  let plan;
  try { plan = await getPlan(f.file, type, f.line); }
  catch (e) { return { ...f, verdict: "Unverified", reason: `Could not create a test plan: ${e.message}` }; }

  try {
    startContainer(f.file, plan);
    if (!(await waitForApp())) return { ...f, verdict: "Unverified", reason: "App did not start in the sandbox" };
        const checks = { "SQL injection": checkSql, "XSS": checkXss, "Command injection": checkCmd };
    const check = checks[type];
    if (!check) return { ...f, verdict: "Unverified", reason: `No attack check for type: ${type}` };
    return { ...f, plan, ...(await check(plan)) };
  } catch (e) {
    return { ...f, verdict: "Unverified", reason: `Test failed: ${e.message}` };
  } finally {
    stopContainer();
  }
}

module.exports = { verify };

if (require.main === module) {
  (async () => {
    let findings;
    if (process.argv[2]) {
      findings = [{ file: process.argv[2], line: 0, type: process.argv[3] || "SQL injection" }];
    } else {
      findings = JSON.parse(fs.readFileSync("results/candidates.json", "utf8"));
    }

    const results = [];
    for (const f of findings) {
      console.log(`\nVerifying ${f.file} ...`);
      const r = await verify(f);
      results.push(r);
      console.log(`  Verdict: ${r.verdict}`);
      if (r.field) console.log(`  Field:   ${r.field}`);
      if (r.payload) console.log(`  Payload: ${r.payload}`);
      console.log(`  Reason:  ${r.reason}`);
    }
    if (!process.argv[2]) fs.writeFileSync("results/verified.json", JSON.stringify(results, null, 2));
  })();
}