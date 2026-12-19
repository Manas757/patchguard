const { execFileSync } = require("child_process");
const fs = require("fs");

fs.mkdirSync("results", { recursive: true });

function scan() {
  const out = execFileSync(
    "docker",
    ["run", "--rm", "-v", `${process.cwd()}:/src`, "semgrep/semgrep",
     "semgrep", "--config", "/src/pipeline/sqli.yml", "--json", "--quiet", `/src/${process.argv[2] || "dataset/generated"}`],
    { maxBuffer: 50 * 1024 * 1024 }
  );
  const data = JSON.parse(out.toString());

  return data.results.map((r) => ({
    file: r.path.replace("/src/", ""),
    line: r.start.line,
    rule: r.check_id,
    message: r.extra.message,
  }));
}

const findings = scan();
fs.writeFileSync("results/scan.json", JSON.stringify(findings, null, 2));

console.log(`Semgrep found ${findings.length} finding(s)`);
for (const f of findings) console.log(`- ${f.file}:${f.line}  ${f.rule}`);