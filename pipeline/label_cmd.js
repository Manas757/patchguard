const fs = require("fs");
const readline = require("readline");

const FOLDER = "dataset/ai_cmd";
const LABELS = "dataset/labels_cmd.json";
const labels = fs.existsSync(LABELS) ? JSON.parse(fs.readFileSync(LABELS, "utf8")) : {};
const files = fs.readdirSync(FOLDER).filter((f) => f.endsWith(".js")).sort();

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q) => new Promise((r) => rl.question(q, r));

(async () => {
  for (const name of files) {
    const file = `${FOLDER}/${name}`;
    if (labels[file] !== undefined) continue;
    console.log(`\n==================== ${name} ====================`);
    fs.readFileSync(file, "utf8").split("\n").forEach((l, i) => console.log(`${i + 1}: ${l}`));

    let a;
    do {
      a = (await ask(
        "\nCan user input make the SHELL run an extra command? y = vulnerable, n = safe, s = skip, q = quit: "
      )).trim().toLowerCase();
    } while (!["y", "n", "s", "q"].includes(a));

    if (a === "q") break;
    if (a === "s") continue;
    labels[file] = a === "y";
    fs.writeFileSync(LABELS, JSON.stringify(labels, null, 2));
  }
  console.log(`\nLabelled ${Object.keys(labels).length} of ${files.length} files.`);
  rl.close();
})();
