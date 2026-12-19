const fs = require("fs");
const { verify } = require("./verify");

const labels = JSON.parse(fs.readFileSync("dataset/labels_xss.json", "utf8"));
const out = [];
let tp = 0, fp = 0, tn = 0, fn = 0, unv = 0;

(async () => {
  for (const file of Object.keys(labels)) {
    const truth = labels[file];
    const r = await verify({ file, line: 0, type: "XSS" });
    let result = "unverified";
    if (r.verdict === "Confirmed") result = "vulnerable";
    if (r.verdict === "False Alarm") result = "safe";

    let outcome;
    if (result === "unverified") { unv++; outcome = "UNVERIFIED"; }
    else if (truth && result === "vulnerable") { tp++; outcome = "correct (caught)"; }
    else if (!truth && result === "safe") { tn++; outcome = "correct (safe)"; }
    else if (!truth && result === "vulnerable") { fp++; outcome = "WRONG: false positive"; }
    else { fn++; outcome = "WRONG: missed"; }

    console.log(`${file.split("/").pop()}\n   label: ${truth ? "vulnerable" : "safe"} | PatchGuard: ${r.verdict} | ${outcome}`);
    if (r.reason) console.log(`   ${r.reason}`);
    out.push({ file, label: truth, verdict: r.verdict, reason: r.reason, outcome });
  }
  console.log(`\nCaught: ${tp}  Missed: ${fn}  False positives: ${fp}  Correct safe: ${tn}  Unverified: ${unv}`);
  fs.writeFileSync("results/xss_check.json", JSON.stringify(out, null, 2));
})();