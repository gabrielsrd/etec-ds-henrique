// Testa as soluções e algumas respostas erradas do treino de SQL com o SQLite do Node.
// Uso: node fonte/testar_lab_sql.mjs
import { DatabaseSync } from "node:sqlite";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const T = require("../lab-sql.js");

function newDb(name) {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec(T.SEEDS[name]);
  return {
    exec(sql) {
      const st = db.prepare(sql);
      const cols = st.columns().map((c) => c.name);
      if (!cols.length) { st.run(); return []; }
      st.setReturnArrays(true);
      return [{ columns: cols, values: st.all() }];
    },
  };
}

let fail = 0;
for (const ex of T.EXERCISES) {
  const g = T.grade(ex, ex.solution, newDb);
  if (!g.ok) { fail++; console.log("FALHOU solução", ex.id, g.msg); }
}
const wrong = {
  e05: "SELECT * FROM aluno WHERE cidade = 'São Paulo';",
  e06: "SELECT nome, idade FROM aluno WHERE idade > 17;",
  e10: "SELECT nome, idade FROM aluno ORDER BY idade;",
  e12: "SELECT nome, idade FROM aluno LIMIT 3;",
  e19: "SELECT nome, nome FROM aluno JOIN curso ON aluno.id_curso = curso.id;",
  e24: "UPDATE aluno SET idade = 19;",
  e25: "DELETE FROM aluno WHERE ra = 1014;",
  e27: "CREATE TABLE dono (cpf VARCHAR(14) PRIMARY KEY, nome VARCHAR(80), telefone VARCHAR(20)); CREATE TABLE animal (id INT PRIMARY KEY AUTO_INCREMENT, nome VARCHAR(50), especie VARCHAR(30), cpf_dono VARCHAR(14)); INSERT INTO dono VALUES ('1','A','2'); INSERT INTO animal (nome, especie, cpf_dono) VALUES ('x','y','1'),('z','w','1');",
  l02: "SELECT nome, preco FROM produto ORDER BY preco DESC;",
};
for (const [id, sql] of Object.entries(wrong)) {
  const ex = T.EXERCISES.find((e) => e.id === id);
  const g = T.grade(ex, sql, newDb);
  if (g.ok) { fail++; console.log("ACEITOU errado", id); } else console.log("ok rejeitou", id, "→", g.msg.replace(/<[^>]+>/g, "").slice(0, 110));
}
// variações que devem ser aceitas
const right = {
  e04: "select cidade, nome from aluno",
  e05: "SELECT * FROM aluno WHERE cidade = 'taboão da serra'",
  e08: "SELECT nome, cidade FROM aluno WHERE cidade IN ('Embu das Artes','Itapecerica da Serra');",
  e14: "SELECT ROUND(AVG(nota), 2) AS media FROM aluno JOIN avaliacao ON aluno.ra = avaliacao.ra;",
  e02: "desc aluno",
  e23: "INSERT INTO aluno VALUES (1015, 'Vitória Gomes', 16, 'Taboão da Serra', 1);",
  e26: "CREATE TABLE professor (id INT(11) NOT NULL AUTO_INCREMENT, nome VARCHAR(80) NOT NULL, email VARCHAR(100), PRIMARY KEY (id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4; INSERT INTO professor (nome, email) VALUES ('a','b'), ('c','d');",
  e01: "CREATE DATABASE escola; USE escola; SHOW TABLES;",
};
for (const [id, sql] of Object.entries(right)) {
  const ex = T.EXERCISES.find((e) => e.id === id);
  const g = T.grade(ex, sql, newDb);
  if (!g.ok) { fail++; console.log("RECUSOU certo", id, g.msg); } else console.log("ok aceitou", id, g.notes.join(" ").replace(/<[^>]+>/g, "").slice(0, 90));
}
for (const part of T.PARTS) for (const l of part.learn || []) {
  if (!l.sql) continue;
  const r = T.run(newDb(part.db), l.sql, part.db);
  if (r.error || !r.sets.length) { fail++; console.log("EXEMPLO com erro", part.id, r.error); }
}
console.log(fail ? `${fail} problema(s)` : `tudo certo (${T.EXERCISES.length} exercícios)`);
process.exit(fail ? 1 : 0);
