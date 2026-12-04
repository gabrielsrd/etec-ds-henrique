// Compila e roda (via fonte/verificar_csharp.py + Docker) o código do lab-csharp.js e confere as saídas esperadas.
// Uso: node fonte/verificar_lab_csharp.mjs
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const C = require("../lab-csharp.js");

const PRE = { c3b: "double nota = 7; int faltas = 2;\n" };
const IN = { c2c: "7.5", c3c: "20", c4d: "3|4|0", c6c: "5", f3: "7|8", f5: "1|0" };
const cases = []; // {name, code, input, out}
const add = (name, code, input, out) => cases.push({ name, code, input: input || "", out });
const all = [];
C.STEPS.forEach((s) => { s.learn.forEach((l, i) => l.code && add(`${s.id}_learn${i}`, l.code, l.input, l.input ? null : l.out)); all.push(...s.ex); });
all.push(...C.FINAL.ex);
for (const e of all) {
  if (e.type === "saida") add(e.id, e.code, "", e.out);
  if (e.type === "completar") add(e.id, (PRE[e.id] || "") + e.code.replace(/\[\[(\d+)\]\]/g, (_, n) => e.answers[+n][0]), IN[e.id], null);
  if (e.type === "ordenar") add(e.id, e.lines.join("\n"), IN[e.id], null);
  if (e.type === "programa") add(e.id, e.sol, e.input.replace(/\n/g, "|"), { expect: e.expect });
}
const dir = mkdtempSync(join(process.env.VERIF_TMP || tmpdir(), "labcs-"));
const md = cases.map((c) => "```csharp" + (c.input ? " in=" + c.input : "") + "\n" + c.code + "\n```\n").join("\n");
const mdPath = join(dir, "lab.md");
writeFileSync(mdPath, md);
const out = execFileSync("python3", [join(here, "verificar_csharp.py"), mdPath], { encoding: "utf8", maxBuffer: 1 << 24 });
const parts = out.split(/===== [^\n]*?#(\d+)\n/);
const got = {};
for (let i = 1; i < parts.length; i += 2) got[+parts[i] - 1] = parts[i + 1].replace(/^\n/, "");
let bad = 0;
cases.forEach((c, k) => {
  const g = got[k];
  if (g === undefined) { bad++; console.log("SEM SAÍDA", c.name); return; }
  if (c.out && typeof c.out === "string") {
    if (C.normOut(g) !== C.normOut(c.out)) { bad++; console.log("DIFERENTE", c.name, JSON.stringify(g), "esperado", JSON.stringify(c.out)); }
  } else if (c.out && c.out.expect) {
    const miss = c.out.expect.filter((e) => !e.re.test(g));
    if (miss.length) { bad++; console.log("PROGRAMA não bate", c.name, JSON.stringify(g), miss.map((m) => m.t)); }
  }
  if (/Exception/.test(g)) { bad++; console.log("EXCEÇÃO", c.name, g.slice(0, 200)); }
});
console.log(bad ? `${bad} problema(s)` : `tudo certo (${cases.length} trechos compilados e executados)`);
process.exit(bad ? 1 : 0);
