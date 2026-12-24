const fs = require("fs");

const semgrep = JSON.parse(fs.readFileSync("results/trace.json", "utf8"));
const llm = JSON.parse(fs.readFileSync("results/llm_findings.json", "utf8"));

const candidates = semgrep.map((f) => ({ ...f, type: f.type || "SQL injection", foundBy: ["Semgrep"] }));

for (const l of llm) {
  const same = candidates.find(
    (c) => c.file === l.file && c.type === l.type && Math.abs(c.line - l.line) <= 3
  );
  if (same) {
    same.foundBy.push("LLM");
    same.explanation = l.explanation;
  } else {
    candidates.push({
      file: l.file,
      line: l.line,
      type: l.type,
      rule: "llm-review",
      message: l.explanation,
      explanation: l.explanation,
      reachable: l.userInputReachesSink,
      foundBy: ["LLM"],
    });
  }
}

fs.writeFileSync("results/candidates.json", JSON.stringify(candidates, null, 2));
for (const c of candidates) console.log(`${c.file}:${c.line}  [${c.type}]  found by ${c.foundBy.join(" + ")}`);