const { constants } = require("crypto");
const fs = require("fs")
const CLEANERS = /(escape|sanitize|sanitise|parseInt|Number\(|\.replace\()/;

function findSource(lines, name, upTo) {
  for (let i = 0; i < upTo; i++) {
    const l = lines[i];
    //detect from Destructing 
    const d = l.match(/(?:const|let|var)\s*\{([^}]*)\}\s*=\s*(req\.\w+)/);
    if (d) {
      const names = d[1].split(",").map((s) => s.trim().split(":").pop().trim());
      if (names.includes(name)) return { line: i + 1, from: d[2] }
    }
    //detect from assignments (=)
    const e = l.match(new RegExp(`(?:const|let|var)\\s+${name}\\s*=\\s*(req\\.[\\w.]+)`))
    if (e) return { line: i + 1, from: e[1] };
  }
  return null;
}
function trace(finding) {
  const lines = fs.readFileSync(finding.file, "utf8").split("\n");

  // look at the flagged line and the few lines after it (the query may span lines)
  const sink = lines.slice(finding.line - 1, finding.line + 3).join("\n");

  // variables placed inside ${...}
  const templateNames = [...sink.matchAll(/\$\{\s*([A-Za-z_$][\w$]*)\s*\}/g)].map((m) => m[1]);
  const concatNames = [...sink.matchAll(/\+\s*([A-Za-z_$][\w$]*)\s*\+/g)].map((m) => m[1]);
  const names = [...new Set([...templateNames, ...concatNames])];

  const variables = names.map((name) => {
    const src = findSource(lines, name, finding.line);
    let cleaned = false;
    if (src) {
      for (let i = src.line; i < finding.line; i++) {
        if (lines[i].includes(name) && CLEANERS.test(lines[i])) cleaned = true;
      }
    }
    return { name, source: src ? src.from : null, sourceLine: src ? src.line : null, cleaned };
  });

  const reachable = variables.some((v) => v.source && !v.cleaned);
  return { ...finding, variables, reachable };
}

const findings = JSON.parse(fs.readFileSync("results/scan.json", "utf8"));
const traced = findings.map(trace);
fs.writeFileSync("results/trace.json", JSON.stringify(traced, null, 2));

for (const t of traced) {
  console.log(`\n${t.file}:${t.line}`);
  for (const v of t.variables) {
    console.log(`  ${v.name}  <-  ${v.source ?? "no user input found"}${v.cleaned ? " (cleaned)" : ""}`);
  }
  console.log(`  => user input reaches the query: ${t.reachable ? "YES" : "NO"}`);
}