/* Laboratório de SQL — dados dos bancos, exercícios e correção.
   Sem dependência de navegador: a página (lab-sql.html) e o teste (fonte/testar_lab_sql.mjs)
   usam este arquivo com um "adaptador" de banco: { exec(sql) -> [{columns, values}] }. */
(function (root) {
  "use strict";

  // ---------------------------------------------------------------- bancos
  const SEEDS = {
    escola: `
CREATE TABLE curso (
  id INTEGER PRIMARY KEY,
  nome VARCHAR(60) NOT NULL COLLATE NOCASE,
  periodo VARCHAR(20) COLLATE NOCASE
);
CREATE TABLE aluno (
  ra INTEGER PRIMARY KEY,
  nome VARCHAR(80) NOT NULL COLLATE NOCASE,
  idade INTEGER,
  cidade VARCHAR(60) COLLATE NOCASE,
  id_curso INTEGER,
  FOREIGN KEY (id_curso) REFERENCES curso(id)
);
CREATE TABLE disciplina (
  id INTEGER PRIMARY KEY,
  nome VARCHAR(60) NOT NULL COLLATE NOCASE,
  carga_horaria INTEGER
);
CREATE TABLE avaliacao (
  id INTEGER PRIMARY KEY,
  ra INTEGER NOT NULL,
  id_disciplina INTEGER NOT NULL,
  nota DECIMAL(4,1),
  FOREIGN KEY (ra) REFERENCES aluno(ra),
  FOREIGN KEY (id_disciplina) REFERENCES disciplina(id)
);
INSERT INTO curso VALUES
 (1,'Desenvolvimento de Sistemas','Integral'),
 (2,'Informática','Noturno'),
 (3,'Informática para Internet','Noturno'),
 (4,'Administração','Manhã');
INSERT INTO aluno VALUES
 (1001,'Ana Souza',16,'Taboão da Serra',1),
 (1002,'Bruno Lima',17,'Embu das Artes',1),
 (1003,'Carla Mendes',16,'São Paulo',2),
 (1004,'Diego Santos',18,'Taboão da Serra',2),
 (1005,'Eduarda Rocha',15,'Taboão da Serra',1),
 (1006,'Felipe Costa',17,'Itapecerica da Serra',3),
 (1007,'Gabriela Nunes',16,'Embu das Artes',3),
 (1008,'Igor Ferreira',19,'São Paulo',2),
 (1009,'Julia Martins',16,'Taboão da Serra',1),
 (1010,'Lucas Pereira',17,'Taboão da Serra',3),
 (1011,'Mariana Silva',15,'Embu das Artes',1),
 (1012,'Matheus Oliveira',18,'São Paulo',2),
 (1013,'Nicole Barbosa',16,'Taboão da Serra',3),
 (1014,'Paulo Ribeiro',17,'Itapecerica da Serra',1);
INSERT INTO disciplina VALUES
 (1,'Banco de Dados I',80),
 (2,'Programação Web I',80),
 (3,'Técnicas de Programação e Algoritmos',120),
 (4,'Design Digital',80),
 (5,'Análise e Projeto de Sistemas',80);
INSERT INTO avaliacao VALUES
 (1,1001,1,8.5),(2,1001,2,9.0),(3,1001,3,7.5),
 (4,1002,1,6.0),(5,1002,2,7.5),(6,1002,3,5.5),
 (7,1005,1,9.5),(8,1005,2,8.0),(9,1005,3,9.0),
 (10,1009,1,4.5),(11,1009,2,6.5),(12,1009,3,5.0),
 (13,1011,1,7.0),(14,1011,2,5.5),(15,1011,3,8.0),
 (16,1014,1,3.5),(17,1014,2,6.0),(18,1014,3,4.0),
 (19,1003,3,7.0),(20,1003,5,8.5),
 (21,1004,3,5.0),(22,1004,5,6.0),
 (23,1008,3,9.0),(24,1008,5,7.5),
 (25,1012,3,6.5),(26,1012,5,4.5),
 (27,1006,2,8.0),(28,1006,4,9.5),
 (29,1007,2,5.5),(30,1007,4,7.0),
 (31,1010,2,6.0),(32,1010,4,3.0),
 (33,1013,2,10.0),(34,1013,4,8.5);
`,
    loja: `
CREATE TABLE categoria (
  id INTEGER PRIMARY KEY,
  nome VARCHAR(40) NOT NULL COLLATE NOCASE
);
CREATE TABLE produto (
  id INTEGER PRIMARY KEY,
  nome VARCHAR(80) NOT NULL COLLATE NOCASE,
  preco DECIMAL(8,2),
  estoque INTEGER,
  id_categoria INTEGER,
  FOREIGN KEY (id_categoria) REFERENCES categoria(id)
);
CREATE TABLE cliente (
  id INTEGER PRIMARY KEY,
  nome VARCHAR(80) NOT NULL COLLATE NOCASE,
  cidade VARCHAR(60) COLLATE NOCASE
);
CREATE TABLE pedido (
  id INTEGER PRIMARY KEY,
  id_cliente INTEGER NOT NULL,
  id_produto INTEGER NOT NULL,
  quantidade INTEGER,
  data DATE,
  FOREIGN KEY (id_cliente) REFERENCES cliente(id),
  FOREIGN KEY (id_produto) REFERENCES produto(id)
);
INSERT INTO categoria VALUES (1,'Periféricos'),(2,'Games'),(3,'Celulares'),(4,'Acessórios');
INSERT INTO produto VALUES
 (1,'Mouse sem fio',59.90,25,1),
 (2,'Teclado mecânico',249.90,8,1),
 (3,'Headset gamer',189.00,12,1),
 (4,'Controle sem fio',299.00,5,2),
 (5,'Jogo de corrida',149.90,0,2),
 (6,'Cartão presente',50.00,100,2),
 (7,'Celular básico',899.00,4,3),
 (8,'Smartphone avançado',2499.00,2,3),
 (9,'Capinha de celular',29.90,60,4),
 (10,'Carregador rápido',79.90,30,4),
 (11,'Cabo USB-C',19.90,0,4);
INSERT INTO cliente VALUES
 (1,'Roberta Dias','Taboão da Serra'),
 (2,'Sérgio Campos','São Paulo'),
 (3,'Tatiane Lopes','Embu das Artes'),
 (4,'Vinícius Prado','Taboão da Serra'),
 (5,'Yasmin Teixeira','São Paulo');
INSERT INTO pedido VALUES
 (1,1,1,2,'2026-11-03'),
 (2,1,9,1,'2026-11-03'),
 (3,2,4,1,'2026-11-10'),
 (4,3,7,1,'2026-11-12'),
 (5,4,2,1,'2026-11-15'),
 (6,4,10,2,'2026-11-15'),
 (7,2,3,1,'2026-11-20'),
 (8,5,9,3,'2026-11-22'),
 (9,3,1,1,'2026-11-25'),
 (10,1,8,1,'2026-11-28');
`,
  };

  // ---------------------------------------------------------------- exercícios
  // tipo "select": compara o último resultado do aluno com o da solução.
  //   order: índices (nas colunas da solução) que precisam vir na mesma ordem.
  // tipo "estado": roda o código do aluno e depois `check` (consultas de conferência),
  //   comparando com o que a solução produz. checkLabels descreve cada conferência.
  const PARTS = [
    {
      id: "p1", title: "Conhecer o banco", db: "escola", time: "10 min",
      learn: [
        { t: "Um <b>banco de dados</b> guarda <b>tabelas</b>. Cada tabela tem <b>colunas</b> (as informações, como nome e idade) e <b>linhas</b> (os registros, um por aluno).<br>Com um banco que você nunca viu, o primeiro passo é descobrir o que tem nele. Clique em <b>Rodar exemplo</b>:", sql: "SHOW TABLES;" },
        { t: "Para ver as colunas de uma tabela, use <code>DESCRIBE</code>. Na coluna <b>Key</b>, <b>PRI</b> é a chave primária (o valor que não se repete, como o RA) e <b>MUL</b> é a chave estrangeira (aponta para outra tabela).", sql: "DESCRIBE aluno;" },
        { t: "E para ver os dados, <code>SELECT * FROM tabela</code>. O <code>*</code> quer dizer \"todas as colunas\".", sql: "SELECT * FROM disciplina;" },
      ],
    },
    {
      id: "p2", title: "Filtrar e ordenar", db: "escola", time: "25 min",
      learn: [
        { t: "A consulta tem sempre as partes nesta ordem: <code>SELECT</code> colunas <code>FROM</code> tabela <code>WHERE</code> condição <code>ORDER BY</code> coluna. Só o SELECT e o FROM são obrigatórios.", sql: "SELECT nome, idade FROM aluno WHERE idade = 15;" },
        { t: "Texto vai entre <b>aspas simples</b>; número vai sem aspas. Junte condições com <code>AND</code> (as duas) ou <code>OR</code> (qualquer uma).", sql: "SELECT nome, cidade FROM aluno WHERE cidade = 'São Paulo' AND idade > 17;" },
        { t: "<code>LIKE</code> procura um pedaço do texto: o <code>%</code> vale \"qualquer coisa\". <code>'%Silva'</code> = termina com Silva.", sql: "SELECT nome FROM aluno WHERE nome LIKE '%Silva';" },
        { t: "<code>ORDER BY</code> ordena (crescente; com <code>DESC</code>, decrescente) e <code>LIMIT</code> corta o resultado.", sql: "SELECT nome, idade FROM aluno ORDER BY nome LIMIT 5;" },
      ],
    },
    {
      id: "p3", title: "Contar e calcular", db: "escola", time: "20 min",
      learn: [
        { t: "<code>COUNT(*)</code> conta linhas; <code>SUM</code> soma; <code>AVG</code> faz a média; <code>MAX</code> e <code>MIN</code> pegam o maior e o menor. O resultado é uma linha só.", sql: "SELECT COUNT(*), AVG(idade), MAX(idade) FROM aluno;" },
        { t: "Com <code>GROUP BY</code>, o cálculo é feito <b>por grupo</b>. A coluna do grupo também vai no SELECT.", sql: "SELECT id_curso, COUNT(*) FROM aluno GROUP BY id_curso;" },
        { t: "Para dar nome a uma coluna calculada, use <code>AS</code>.", sql: "SELECT cidade, COUNT(*) AS quantidade FROM aluno GROUP BY cidade ORDER BY quantidade DESC;" },
      ],
    },
    {
      id: "p4", title: "Juntar tabelas (JOIN)", db: "escola", time: "25 min",
      learn: [
        { t: "A tabela aluno só guarda o <b>número</b> do curso (<code>id_curso</code>, a chave estrangeira). Para mostrar o <b>nome</b> do curso, junte as duas tabelas com <code>JOIN</code> e diga no <code>ON</code> como elas se ligam: a FK de uma = a PK da outra.", sql: "SELECT aluno.nome, aluno.id_curso, curso.id, curso.nome\nFROM aluno\nJOIN curso ON aluno.id_curso = curso.id;" },
        { t: "Quando a mesma coluna existe nas duas tabelas (aqui, <code>nome</code>), escreva <code>tabela.coluna</code>. Depois do JOIN, o resto é igual: WHERE, GROUP BY, ORDER BY.", sql: "SELECT curso.nome, COUNT(*) AS alunos\nFROM aluno\nJOIN curso ON aluno.id_curso = curso.id\nGROUP BY curso.nome;" },
      ],
    },
    {
      id: "p5", title: "Inserir, alterar e apagar", db: "escola", time: "15 min",
      learn: [
        { t: "<code>INSERT</code> cadastra, <code>UPDATE</code> altera e <code>DELETE</code> apaga. <b>UPDATE e DELETE sempre com WHERE</b>, senão alteram a tabela inteira. Aqui, cada vez que você roda, o banco volta ao original antes.", sql: "INSERT INTO curso (id, nome, periodo) VALUES (5, 'Logística', 'Manhã');\nUPDATE curso SET periodo = 'Tarde' WHERE id = 5;\nSELECT * FROM curso;" },
      ],
    },
    {
      id: "p6", title: "Criar tabelas (a ponte para a modelagem)", db: "escola", time: "25 min",
      learn: [
        { t: "Se pedirem para <b>modelar</b>: (1) cada coisa importante do enunciado vira uma <b>tabela</b>; (2) cada informação vira uma <b>coluna</b>; (3) a coluna que não repete vira a <code>PRIMARY KEY</code>; (4) na relação \"um tem vários\", a tabela do lado <b>vários</b> recebe a <code>FOREIGN KEY</code>.", sql: "CREATE TABLE turma (\n  id INT PRIMARY KEY AUTO_INCREMENT,\n  nome VARCHAR(20) NOT NULL\n);\nCREATE TABLE estudante (\n  ra INT PRIMARY KEY,\n  nome VARCHAR(80) NOT NULL,\n  id_turma INT,\n  FOREIGN KEY (id_turma) REFERENCES turma(id)\n);\nINSERT INTO turma (nome) VALUES ('2º DS');\nINSERT INTO estudante VALUES (1, 'Rafa', 1);\nDESCRIBE estudante;" },
        { t: "Tipos mais usados: <code>INT</code> (inteiro), <code>VARCHAR(n)</code> (texto até n letras), <code>DECIMAL(8,2)</code> (dinheiro), <code>DATE</code> (data 'AAAA-MM-DD'). <code>NOT NULL</code> = obrigatório.", sql: "" },
      ],
    },
    {
      id: "p7", title: "Teste final: o banco surpresa", db: "loja", hideSchema: true, final: true, time: "30 min",
      learn: [
        { t: "Simulação da prova: você recebeu o banco de uma <b>loja</b> e <b>não sabe as tabelas nem as colunas</b>. Comece com <code>SHOW TABLES;</code> e <code>DESCRIBE tabela;</code> na Área de rascunho e depois resolva. Ao clicar em <b>Começar</b>, o cronômetro de 30 minutos dispara. Dicas e soluções ficam travadas até você terminar.", sql: "" },
      ],
    },
  ];

  const EXERCISES = [
    // ---- Parte 1
    { id: "e01", part: "p1", type: "select", title: "Quais tabelas existem?",
      task: "Mostre a lista de tabelas do banco.",
      solution: "SHOW TABLES;",
      hint: "No MySQL o comando é SHOW TABLES; (com ponto e vírgula).",
      explain: "SHOW TABLES lista as tabelas do banco em uso. Na prova, é o primeiro comando a rodar." },
    { id: "e02", part: "p1", type: "select", title: "Quais colunas a tabela aluno tem?",
      task: "Mostre as colunas da tabela <code>aluno</code>, com os tipos.",
      solution: "DESCRIBE aluno;",
      hint: "DESCRIBE nome_da_tabela; (também vale DESC aluno;).",
      explain: "DESCRIBE mostra cada coluna (Field), o tipo (Type), se aceita vazio (Null) e se é chave (Key): PRI = chave primária, MUL = chave estrangeira." },
    { id: "e03", part: "p1", type: "select", title: "Tudo de uma tabela",
      task: "Mostre todas as colunas e todas as linhas da tabela <code>curso</code>.",
      solution: "SELECT * FROM curso;",
      hint: "O asterisco * quer dizer \"todas as colunas\".",
      explain: "SELECT * FROM tabela; mostra tudo. Use para olhar os dados antes de escrever a consulta pedida." },

    // ---- Parte 2
    { id: "e04", part: "p2", type: "select", title: "Só algumas colunas",
      task: "Mostre o <strong>nome</strong> e a <strong>cidade</strong> de todos os alunos.",
      solution: "SELECT nome, cidade FROM aluno;",
      hint: "Troque o * pelos nomes das colunas, separados por vírgula.",
      explain: "Liste as colunas na ordem que o enunciado pedir, separadas por vírgula." },
    { id: "e05", part: "p2", type: "select", title: "Filtrar com WHERE",
      task: "Mostre todos os dados dos alunos que moram em <strong>Taboão da Serra</strong>.",
      solution: "SELECT * FROM aluno WHERE cidade = 'Taboão da Serra';",
      hint: "Texto vai entre aspas simples: WHERE cidade = 'Taboão da Serra'",
      explain: "WHERE filtra as linhas. Texto e datas vão entre aspas simples; números vão sem aspas." },
    { id: "e06", part: "p2", type: "select", title: "Comparar números",
      task: "Mostre o <strong>nome</strong> e a <strong>idade</strong> dos alunos com <strong>17 anos ou mais</strong>.",
      solution: "SELECT nome, idade FROM aluno WHERE idade >= 17;",
      hint: "\"ou mais\" é >=. Os outros: > maior, < menor, <= menor ou igual, <> diferente.",
      explain: ">= inclui o próprio 17. Se fosse \"mais de 17\", seria > 17." },
    { id: "e07", part: "p2", type: "select", title: "Duas condições ao mesmo tempo (AND)",
      task: "Mostre o <strong>nome</strong> dos alunos que moram em <strong>Taboão da Serra</strong> e têm <strong>16 anos</strong>.",
      solution: "SELECT nome FROM aluno WHERE cidade = 'Taboão da Serra' AND idade = 16;",
      hint: "As duas condições precisam ser verdadeiras: use AND.",
      explain: "AND = as duas condições ao mesmo tempo. OR = basta uma delas." },
    { id: "e08", part: "p2", type: "select", title: "Uma condição ou outra (OR)",
      task: "Mostre o <strong>nome</strong> e a <strong>cidade</strong> dos alunos que moram em <strong>Embu das Artes</strong> ou em <strong>Itapecerica da Serra</strong>.",
      solution: "SELECT nome, cidade FROM aluno WHERE cidade = 'Embu das Artes' OR cidade = 'Itapecerica da Serra';",
      hint: "Repita a coluna nas duas condições: WHERE cidade = '...' OR cidade = '...'",
      explain: "Também dá para escrever WHERE cidade IN ('Embu das Artes', 'Itapecerica da Serra'). Os dois jeitos estão certos." },
    { id: "e09", part: "p2", type: "select", title: "Começa com... (LIKE)",
      task: "Mostre o <strong>nome</strong> dos alunos cujo nome <strong>começa com \"Ma\"</strong>.",
      solution: "SELECT nome FROM aluno WHERE nome LIKE 'Ma%';",
      hint: "O % quer dizer \"qualquer coisa\". 'Ma%' = começa com Ma.",
      explain: "'Ma%' começa com Ma; '%Silva' termina com Silva; '%ar%' tem \"ar\" em qualquer lugar." },
    { id: "e10", part: "p2", type: "select", title: "Ordenar (ORDER BY)",
      task: "Mostre o <strong>nome</strong> e a <strong>idade</strong> de todos os alunos, <strong>do mais velho para o mais novo</strong>.",
      solution: "SELECT nome, idade FROM aluno ORDER BY idade DESC;",
      order: [1],
      hint: "ORDER BY coluna ordena do menor para o maior. Para inverter, acrescente DESC.",
      explain: "ORDER BY vem sempre no final. ASC (crescente) é o padrão; DESC é decrescente." },
    { id: "e11", part: "p2", type: "select", title: "Sem repetir (DISTINCT)",
      task: "Mostre a lista de <strong>cidades</strong> dos alunos, <strong>sem repetir</strong>.",
      solution: "SELECT DISTINCT cidade FROM aluno;",
      hint: "DISTINCT vem logo depois do SELECT.",
      explain: "DISTINCT remove as linhas repetidas do resultado." },
    { id: "e12", part: "p2", type: "select", title: "Só os primeiros (LIMIT)",
      task: "Mostre o <strong>nome</strong> e a <strong>idade</strong> dos <strong>3 alunos mais velhos</strong>.",
      solution: "SELECT nome, idade FROM aluno ORDER BY idade DESC LIMIT 3;",
      order: [1],
      hint: "Primeiro ordene do mais velho para o mais novo; depois LIMIT 3 pega só as 3 primeiras linhas.",
      explain: "LIMIT vem depois do ORDER BY e corta o resultado na quantidade pedida." },

    // ---- Parte 3
    { id: "e13", part: "p3", type: "select", title: "Contar linhas",
      task: "Quantos alunos existem na tabela <code>aluno</code>?",
      solution: "SELECT COUNT(*) FROM aluno;",
      hint: "COUNT(*) conta as linhas.",
      explain: "SELECT COUNT(*) FROM tabela; devolve uma linha só, com a quantidade." },
    { id: "e14", part: "p3", type: "select", title: "Média",
      task: "Qual é a <strong>média</strong> de todas as notas da tabela <code>avaliacao</code>?",
      solution: "SELECT AVG(nota) FROM avaliacao;",
      hint: "AVG(coluna) calcula a média.",
      explain: "AVG = média, SUM = soma, MAX = maior, MIN = menor. Para arredondar: ROUND(AVG(nota), 2)." },
    { id: "e15", part: "p3", type: "select", title: "Maior e menor",
      task: "Mostre a <strong>maior</strong> e a <strong>menor</strong> nota da tabela <code>avaliacao</code>, nessa ordem, numa consulta só.",
      solution: "SELECT MAX(nota), MIN(nota) FROM avaliacao;",
      hint: "Dá para usar duas funções no mesmo SELECT, separadas por vírgula.",
      explain: "Você pode dar nome às colunas com AS: SELECT MAX(nota) AS maior, MIN(nota) AS menor ..." },
    { id: "e16", part: "p3", type: "select", title: "Contar por grupo (GROUP BY)",
      task: "Mostre cada <strong>cidade</strong> e <strong>quantos alunos</strong> moram nela.",
      solution: "SELECT cidade, COUNT(*) FROM aluno GROUP BY cidade;",
      hint: "SELECT cidade, COUNT(*) FROM ... GROUP BY cidade",
      explain: "GROUP BY junta as linhas com o mesmo valor; o COUNT(*) conta cada grupo. A coluna do GROUP BY também vai no SELECT." },
    { id: "e17", part: "p3", type: "select", title: "Média por grupo",
      task: "Mostre o <strong>id da disciplina</strong> e a <strong>média das notas</strong> de cada disciplina.",
      solution: "SELECT id_disciplina, AVG(nota) FROM avaliacao GROUP BY id_disciplina;",
      hint: "Igual ao anterior, mas com AVG(nota) e agrupando por id_disciplina.",
      explain: "Qualquer função (COUNT, AVG, SUM...) funciona com GROUP BY." },
    { id: "e18", part: "p3", type: "select", extra: true, title: "Filtrar grupos (HAVING)",
      task: "Mostre as <strong>cidades</strong> que têm <strong>3 alunos ou mais</strong>, com a quantidade.",
      solution: "SELECT cidade, COUNT(*) FROM aluno GROUP BY cidade HAVING COUNT(*) >= 3;",
      hint: "WHERE filtra linhas antes de agrupar. Para filtrar depois de contar, use HAVING COUNT(*) >= 3.",
      explain: "HAVING é o WHERE dos grupos e vem depois do GROUP BY." },

    // ---- Parte 4
    { id: "e19", part: "p4", type: "select", title: "Aluno e curso",
      task: "Mostre o <strong>nome do aluno</strong> e o <strong>nome do curso</strong> de cada aluno.",
      solution: "SELECT aluno.nome, curso.nome FROM aluno JOIN curso ON aluno.id_curso = curso.id;",
      hint: "FROM aluno JOIN curso ON aluno.id_curso = curso.id. As duas tabelas têm a coluna nome: escreva aluno.nome e curso.nome.",
      explain: "O ON diz como as tabelas se ligam: a FK (aluno.id_curso) com a PK (curso.id). INNER JOIN é o mesmo que JOIN." },
    { id: "e20", part: "p4", type: "select", title: "JOIN com filtro",
      task: "Mostre o <strong>nome</strong> dos alunos do curso <strong>\"Desenvolvimento de Sistemas\"</strong>, filtrando pelo <strong>nome do curso</strong> (não pelo id).",
      solution: "SELECT aluno.nome FROM aluno JOIN curso ON aluno.id_curso = curso.id WHERE curso.nome = 'Desenvolvimento de Sistemas';",
      hint: "Faça o JOIN como no exercício anterior e acrescente WHERE curso.nome = '...' depois do ON.",
      explain: "Ordem: SELECT ... FROM ... JOIN ... ON ... WHERE ... ORDER BY ..." },
    { id: "e21", part: "p4", type: "select", title: "Três tabelas",
      task: "Mostre o <strong>nome do aluno</strong>, o <strong>nome da disciplina</strong> e a <strong>nota</strong>, só das notas <strong>abaixo de 5</strong>.",
      solution: "SELECT aluno.nome, disciplina.nome, avaliacao.nota FROM avaliacao JOIN aluno ON avaliacao.ra = aluno.ra JOIN disciplina ON avaliacao.id_disciplina = disciplina.id WHERE avaliacao.nota < 5;",
      hint: "Comece pela tabela do meio (avaliacao) e faça dois JOINs: um com aluno (pelo ra) e outro com disciplina (pelo id_disciplina).",
      explain: "Para cada JOIN a mais, mais um ON. A tabela avaliacao é a que liga aluno e disciplina (ela tem as duas FKs)." },
    { id: "e22", part: "p4", type: "select", title: "JOIN com GROUP BY",
      task: "Mostre o <strong>nome de cada curso</strong> e <strong>quantos alunos</strong> ele tem.",
      solution: "SELECT curso.nome, COUNT(*) FROM aluno JOIN curso ON aluno.id_curso = curso.id GROUP BY curso.nome;",
      hint: "Junte aluno com curso e agrupe por curso.nome.",
      explain: "O curso Administração não aparece porque não tem alunos: o JOIN só mostra o que tem par nas duas tabelas (para mostrar com 0, usaria LEFT JOIN e COUNT(aluno.ra))." },

    // ---- Parte 5
    { id: "e23", part: "p5", type: "estado", title: "Cadastrar (INSERT)",
      task: "Cadastre a aluna de RA <strong>1015</strong>, <strong>Vitória Gomes</strong>, <strong>16</strong> anos, de <strong>Taboão da Serra</strong>, no curso <strong>1</strong>.",
      solution: "INSERT INTO aluno (ra, nome, idade, cidade, id_curso) VALUES (1015, 'Vitória Gomes', 16, 'Taboão da Serra', 1);",
      check: "SELECT ra, nome, idade, cidade, id_curso FROM aluno ORDER BY ra;",
      checkLabels: ["tabela aluno depois do seu comando"],
      hint: "INSERT INTO aluno (colunas) VALUES (valores); — os valores na mesma ordem das colunas.",
      explain: "Listar as colunas no INSERT deixa claro qual valor vai em qual coluna. Texto entre aspas simples, número sem aspas." },
    { id: "e24", part: "p5", type: "estado", title: "Alterar (UPDATE)",
      task: "O aluno de RA <strong>1004</strong> fez aniversário: mude a idade dele para <strong>19</strong>.",
      solution: "UPDATE aluno SET idade = 19 WHERE ra = 1004;",
      check: "SELECT ra, idade FROM aluno ORDER BY ra;",
      checkLabels: ["idades na tabela aluno depois do seu comando"],
      hint: "UPDATE tabela SET coluna = valor WHERE condição; — sem o WHERE, todos os alunos ficariam com 19.",
      explain: "Sempre use WHERE com a chave primária para alterar uma linha só." },
    { id: "e25", part: "p5", type: "estado", title: "Apagar (DELETE) e a chave estrangeira",
      task: "O aluno de RA <strong>1014</strong> saiu da escola. Apague o aluno e também as avaliações dele.",
      solution: "DELETE FROM avaliacao WHERE ra = 1014;\nDELETE FROM aluno WHERE ra = 1014;",
      check: "SELECT ra FROM aluno ORDER BY ra;\nSELECT id, ra FROM avaliacao ORDER BY id;",
      checkLabels: ["alunos que sobraram", "avaliações que sobraram"],
      hint: "Se aparecer erro de FOREIGN KEY, a ordem está invertida: primeiro apague as avaliações (que apontam para o aluno), depois o aluno.",
      explain: "A chave estrangeira não deixa apagar o aluno enquanto existir avaliação apontando para ele. Apague primeiro quem aponta (avaliacao), depois o apontado (aluno)." },

    // ---- Parte 6
    { id: "e26", part: "p6", type: "estado", title: "Criar uma tabela",
      task: "Crie a tabela <code>professor</code> com as colunas <code>id</code> (inteiro, chave primária, AUTO_INCREMENT), <code>nome</code> (texto de até 80 caracteres, obrigatório) e <code>email</code> (texto de até 100). Depois cadastre <strong>2 professores</strong> informando só o nome e o email.",
      solution: "CREATE TABLE professor (\n  id INT PRIMARY KEY AUTO_INCREMENT,\n  nome VARCHAR(80) NOT NULL,\n  email VARCHAR(100)\n);\nINSERT INTO professor (nome, email) VALUES ('Carlos Moura', 'carlos@etec.sp.gov.br');\nINSERT INTO professor (nome, email) VALUES ('Fernanda Reis', 'fernanda@etec.sp.gov.br');",
      check: "SELECT name FROM pragma_table_info('professor') ORDER BY name;\nSELECT name FROM pragma_table_info('professor') WHERE pk > 0;\nSELECT COUNT(*) FROM professor;\nSELECT COUNT(*) FROM professor WHERE id IS NOT NULL AND nome IS NOT NULL;",
      checkLabels: ["colunas da tabela professor", "chave primária de professor", "quantidade de professores", "professores com id e nome preenchidos"],
      hint: "CREATE TABLE professor ( coluna TIPO, coluna TIPO, ... ); — a última coluna não leva vírgula. Depois, INSERT INTO professor (nome, email) VALUES (...);",
      explain: "Com AUTO_INCREMENT o banco preenche o id sozinho; por isso o INSERT só informa nome e email. NOT NULL = obrigatório." },
    { id: "e27", part: "p6", type: "estado", title: "Modelar e criar: pet shop",
      task: "Um pet shop cadastra os <strong>donos</strong> (cpf, nome, telefone) e os <strong>animais</strong> (id, nome, espécie). Cada animal tem <strong>um único dono</strong>; um dono pode ter <strong>vários animais</strong>.<br>Crie as tabelas <code>dono</code> (colunas <code>cpf</code>, <code>nome</code>, <code>telefone</code>) e <code>animal</code> (colunas <code>id</code>, <code>nome</code>, <code>especie</code>, <code>cpf_dono</code>), com as chaves primárias e a chave estrangeira. Depois cadastre <strong>1 dono</strong> e <strong>2 animais</strong> dele.",
      solution: "CREATE TABLE dono (\n  cpf VARCHAR(14) PRIMARY KEY,\n  nome VARCHAR(80) NOT NULL,\n  telefone VARCHAR(20)\n);\nCREATE TABLE animal (\n  id INT PRIMARY KEY AUTO_INCREMENT,\n  nome VARCHAR(50) NOT NULL,\n  especie VARCHAR(30),\n  cpf_dono VARCHAR(14) NOT NULL,\n  FOREIGN KEY (cpf_dono) REFERENCES dono(cpf)\n);\nINSERT INTO dono VALUES ('123.456.789-00', 'Renata Moraes', '(11) 98888-7777');\nINSERT INTO animal (nome, especie, cpf_dono) VALUES ('Thor', 'cachorro', '123.456.789-00');\nINSERT INTO animal (nome, especie, cpf_dono) VALUES ('Mel', 'gato', '123.456.789-00');",
      check: "SELECT name FROM pragma_table_info('dono') ORDER BY name;\nSELECT name FROM pragma_table_info('dono') WHERE pk > 0;\nSELECT name FROM pragma_table_info('animal') ORDER BY name;\nSELECT name FROM pragma_table_info('animal') WHERE pk > 0;\nSELECT \"table\", \"from\", \"to\" FROM pragma_foreign_key_list('animal');\nSELECT COUNT(*) FROM dono;\nSELECT COUNT(*) FROM animal JOIN dono ON animal.cpf_dono = dono.cpf;",
      checkLabels: ["colunas da tabela dono", "chave primária de dono", "colunas da tabela animal", "chave primária de animal", "chave estrangeira de animal (tabela, coluna, coluna referenciada)", "quantidade de donos", "animais ligados a um dono"],
      hint: "Quem é o lado \"vários\"? O animal (um dono tem vários animais). Então a FK fica no animal: FOREIGN KEY (cpf_dono) REFERENCES dono(cpf). Crie a tabela dono primeiro.",
      explain: "Relação 1:N → a chave estrangeira vai na tabela do lado N. Crie e preencha primeiro a tabela do lado 1 (dono), porque o animal aponta para ela." },

    // ---- Parte 7
    { id: "l01", part: "p7", type: "select", title: "Descubra as tabelas",
      task: "Mostre as tabelas deste banco.",
      solution: "SHOW TABLES;",
      hint: "O mesmo comando da Parte 1.",
      explain: "Agora use DESCRIBE em cada tabela para ver as colunas antes de seguir." },
    { id: "l02", part: "p7", type: "select", title: "Produtos por preço",
      task: "Mostre o <strong>nome</strong> e o <strong>preço</strong> de todos os produtos, do <strong>mais barato para o mais caro</strong>.",
      solution: "SELECT nome, preco FROM produto ORDER BY preco;",
      order: [1],
      hint: "Rode DESCRIBE produto; para ver o nome exato da coluna de preço.",
      explain: "Sem DESC, o ORDER BY já é crescente (do menor para o maior)." },
    { id: "l03", part: "p7", type: "select", title: "Sem estoque",
      task: "Mostre o <strong>nome</strong> dos produtos que estão <strong>sem estoque</strong>.",
      solution: "SELECT nome FROM produto WHERE estoque = 0;",
      hint: "Sem estoque = estoque igual a zero.",
      explain: "Número sem aspas: WHERE estoque = 0." },
    { id: "l04", part: "p7", type: "select", title: "Produtos de uma categoria",
      task: "Mostre o <strong>nome</strong> e o <strong>preço</strong> dos produtos da categoria <strong>\"Acessórios\"</strong>, filtrando pelo <strong>nome da categoria</strong>.",
      solution: "SELECT produto.nome, produto.preco FROM produto JOIN categoria ON produto.id_categoria = categoria.id WHERE categoria.nome = 'Acessórios';",
      hint: "O produto só tem o id da categoria. Junte produto com categoria e filtre por categoria.nome.",
      explain: "Mesmo padrão do exercício 20: JOIN pela chave e WHERE no nome." },
    { id: "l05", part: "p7", type: "select", title: "Quantos produtos por categoria",
      task: "Mostre o <strong>nome de cada categoria</strong> e <strong>quantos produtos</strong> ela tem.",
      solution: "SELECT categoria.nome, COUNT(*) FROM produto JOIN categoria ON produto.id_categoria = categoria.id GROUP BY categoria.nome;",
      hint: "JOIN de produto com categoria e GROUP BY categoria.nome.",
      explain: "Mesmo padrão do exercício 22." },
    { id: "l06", part: "p7", type: "select", title: "Pedidos com nomes",
      task: "Para cada pedido, mostre o <strong>nome do cliente</strong>, o <strong>nome do produto</strong> e a <strong>quantidade</strong>.",
      solution: "SELECT cliente.nome, produto.nome, pedido.quantidade FROM pedido JOIN cliente ON pedido.id_cliente = cliente.id JOIN produto ON pedido.id_produto = produto.id;",
      hint: "O pedido liga cliente e produto: comece FROM pedido e faça dois JOINs.",
      explain: "Mesmo padrão do exercício 21 (tabela do meio com duas FKs)." },
    { id: "l07", part: "p7", type: "select", title: "Valor de cada pedido",
      task: "Mostre o <strong>id do pedido</strong>, o <strong>nome do produto</strong> e o <strong>valor total</strong> do pedido (quantidade × preço).",
      solution: "SELECT pedido.id, produto.nome, pedido.quantidade * produto.preco AS total FROM pedido JOIN produto ON pedido.id_produto = produto.id;",
      hint: "Dá para fazer conta no SELECT: pedido.quantidade * produto.preco",
      explain: "Contas (+ - * /) funcionam direto no SELECT. O AS dá um nome para a coluna calculada." },
    { id: "l08", part: "p7", type: "select", extra: true, title: "Quem gastou mais",
      task: "Mostre o <strong>nome de cada cliente</strong> e o <strong>total que ele gastou</strong> (soma de quantidade × preço de todos os pedidos dele), do <strong>maior para o menor</strong> total.",
      solution: "SELECT cliente.nome, SUM(pedido.quantidade * produto.preco) AS total FROM pedido JOIN cliente ON pedido.id_cliente = cliente.id JOIN produto ON pedido.id_produto = produto.id GROUP BY cliente.nome ORDER BY total DESC;",
      order: [1],
      hint: "Junte as três tabelas, use SUM(pedido.quantidade * produto.preco), GROUP BY cliente.nome e ORDER BY ... DESC.",
      explain: "Este junta tudo: JOIN de três tabelas, conta, SUM, GROUP BY e ORDER BY. Se você fez este, está pronto para a prática." },
  ];

  // ---------------------------------------------------------------- dividir comandos
  function splitStatements(sql) {
    const out = [];
    let cur = "", i = 0, q = null;
    while (i < sql.length) {
      const c = sql[i], n = sql[i + 1];
      if (q) {
        cur += c;
        if (c === q) { if (n === q) { cur += n; i += 2; continue; } q = null; }
        i++; continue;
      }
      if (c === "'" || c === '"' || c === "`") { q = c; cur += c; i++; continue; }
      if (c === "-" && n === "-") { while (i < sql.length && sql[i] !== "\n") i++; cur += " "; continue; }
      if (c === "#") { while (i < sql.length && sql[i] !== "\n") i++; cur += " "; continue; }
      if (c === "/" && n === "*") { const e = sql.indexOf("*/", i + 2); i = e < 0 ? sql.length : e + 2; cur += " "; continue; }
      if (c === ";") { if (cur.trim()) out.push(cur.trim()); cur = ""; i++; continue; }
      cur += c; i++;
    }
    if (q) throw new Error("incomplete input");
    if (cur.trim()) out.push(cur.trim());
    return out;
  }

  const ident = (s) => s.replace(/^[`"\[]|[`"\]]$/g, "");

  // Ajusta o dialeto do MySQL para o SQLite (o banco que roda no navegador).
  function mysqlToSqlite(st) {
    let s = st;
    s = s.replace(/\bENUM\s*\([^)]*\)/gi, "TEXT");
    s = s.replace(/([`"]?\w+[`"]?)\s+(?:INT|INTEGER|BIGINT|SMALLINT|MEDIUMINT|TINYINT)(?:\s*\(\s*\d+\s*\))?(?:\s+UNSIGNED)?([^,()]*?)\bAUTO_INCREMENT\b/gi, "$1 INTEGER$2");
    s = s.replace(/\bAUTO_INCREMENT\b/gi, "");
    if (/^\s*CREATE\s+TABLE/i.test(s)) {
      s = s.replace(/\)\s*(?:ENGINE|DEFAULT\s+CHARSET|DEFAULT\s+CHARACTER\s+SET|CHARSET|CHARACTER\s+SET|COLLATE|AUTO_INCREMENT)\b[^)]*$/i, ")");
    }
    s = s.replace(/\bNOW\s*\(\s*\)/gi, "datetime('now','localtime')");
    s = s.replace(/\bCURDATE\s*\(\s*\)/gi, "date('now','localtime')");
    return s;
  }

  function errorPt(msg) {
    const m = String(msg || "").replace(/^Error:\s*/, "");
    let r;
    if ((r = m.match(/no such table: (?:main\.)?(\S+)/i))) return `A tabela <b>${esc(r[1])}</b> não existe. Rode <code>SHOW TABLES;</code> para ver os nomes certos.`;
    if ((r = m.match(/no such column: (\S+)/i))) return `A coluna <b>${esc(r[1])}</b> não existe. Rode <code>DESCRIBE tabela;</code> para ver os nomes certos. Se for texto, faltaram as aspas simples ('...').`;
    if ((r = m.match(/ambiguous column name: (\S+)/i))) return `A coluna <b>${esc(r[1])}</b> existe nas duas tabelas do JOIN. Escreva <code>tabela.${esc(r[1])}</code>.`;
    if ((r = m.match(/near "(.*?)": syntax error/i))) return `Erro de sintaxe perto de <b>${esc(r[1])}</b>. Confira vírgulas, aspas, parênteses e a ordem: SELECT … FROM … JOIN … ON … WHERE … GROUP BY … HAVING … ORDER BY … LIMIT.`;
    if (/incomplete input/i.test(m)) return "O comando ficou incompleto: falta fechar aspas ou parênteses?";
    if (/FOREIGN KEY constraint failed/i.test(m)) return "A chave estrangeira bloqueou o comando: você está apontando para um registro que não existe, ou apagando um registro que outra tabela ainda usa.";
    if ((r = m.match(/UNIQUE constraint failed: (\S+)/i))) return `Valor repetido em <b>${esc(r[1])}</b>: a chave primária não pode repetir.`;
    if ((r = m.match(/NOT NULL constraint failed: (\S+)/i))) return `A coluna <b>${esc(r[1])}</b> é obrigatória (NOT NULL) e ficou vazia.`;
    if ((r = m.match(/table (\S+) already exists/i))) return `A tabela <b>${esc(r[1])}</b> já existe.`;
    if ((r = m.match(/(\d+) values for (\d+) columns/i))) return `Você passou ${r[1]} valores para ${r[2]} colunas. A quantidade de valores precisa ser igual à de colunas.`;
    if ((r = m.match(/table (\S+) has (\d+) columns but (\d+) values were supplied/i))) return `A tabela ${esc(r[1])} tem ${r[2]} colunas, mas você passou ${r[3]} valores. Liste as colunas no INSERT ou passe todos os valores.`;
    if (/misuse of aggregate/i.test(m)) return "Função de grupo (COUNT, AVG, SUM...) no lugar errado. Para filtrar pelo resultado dela, use HAVING (depois do GROUP BY), não WHERE.";
    return "Erro: " + esc(m);
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }

  // ---------------------------------------------------------------- executar
  // db: adaptador { exec(sql) -> [{columns, values}] }. Devolve {sets, notes, error, use}.
  // onUse(nome) (opcional, só na Área de rascunho): troca de banco no meio do script e devolve o novo adaptador.
  function run(db, sql, dbName, onUse) {
    const res = { sets: [], notes: [], error: null, use: null, count: 0 };
    let stmts;
    try { stmts = splitStatements(sql); } catch (e) { res.error = errorPt(e.message); return res; }
    if (!stmts.length) { res.error = "Escreva um comando primeiro."; return res; }
    for (let k = 0; k < stmts.length; k++) {
      const st = stmts[k];
      res.count++;
      let m;
      try {
        if (/^SHOW\s+DATABASES$/i.test(st)) {
          res.sets.push({ columns: ["Database"], values: [["escola"], ["loja"]] }); continue;
        }
        if ((m = st.match(/^USE\s+(\S+)$/i))) {
          const want = ident(m[1]).toLowerCase();
          if (want !== "escola" && want !== "loja") throw new Error(`__pt:O banco <b>${esc(want)}</b> não existe. Os bancos aqui são <b>escola</b> e <b>loja</b> (veja <code>SHOW DATABASES;</code>).`);
          res.use = want;
          if (onUse) { if (want !== dbName) { db = onUse(want); dbName = want; } }
          else if (want !== dbName) res.notes.push(`Neste exercício o banco é <b>${dbName}</b>; o USE para trocar de banco funciona na Área de rascunho.`);
          continue;
        }
        if (/^(CREATE|DROP)\s+(DATABASE|SCHEMA)\b/i.test(st)) {
          res.notes.push("CREATE DATABASE / DROP DATABASE: no laboratório, rode e depois <code>USE nome;</code>. Aqui o banco já está pronto, então esse comando foi ignorado.");
          continue;
        }
        if (/^SHOW\s+(FULL\s+)?TABLES$/i.test(st)) {
          const r = db.exec(`SELECT name AS Tables_in_${dbName} FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name`);
          res.sets.push(r[0] || { columns: ["Tables_in_" + dbName], values: [] }); continue;
        }
        if ((m = st.match(/^(?:DESCRIBE|DESC|EXPLAIN)\s+(\S+)$/i)) || (m = st.match(/^SHOW\s+(?:FULL\s+)?COLUMNS\s+(?:FROM|IN)\s+(\S+)$/i))) {
          const t = ident(m[1]).replace(/'/g, "");
          const ex = db.exec(`SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND lower(name)=lower('${t}')`);
          if (!ex[0] || !ex[0].values[0][0]) throw new Error(`no such table: ${t}`);
          const r = db.exec(`SELECT name AS Field, type AS Type, CASE WHEN "notnull"=1 OR pk>0 THEN 'NO' ELSE 'YES' END AS "Null", CASE WHEN pk>0 THEN 'PRI' WHEN name IN (SELECT "from" FROM pragma_foreign_key_list('${t}')) THEN 'MUL' ELSE '' END AS "Key" FROM pragma_table_info('${t}') ORDER BY cid`);
          res.sets.push(r[0]); continue;
        }
        const r = db.exec(mysqlToSqlite(st));
        for (const set of r) res.sets.push(set);
      } catch (e) {
        const msg = String(e && e.message || e);
        res.error = (stmts.length > 1 ? `No ${k + 1}º comando: ` : "") + (msg.startsWith("__pt:") ? msg.slice(5) : errorPt(msg));
        return res;
      }
    }
    return res;
  }

  // ---------------------------------------------------------------- comparar
  function norm(v, dec) {
    if (v === null || v === undefined) return "∅";
    if (typeof v === "number" || typeof v === "bigint") return Number(v).toFixed(dec);
    const s = String(v).trim();
    if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s).toFixed(dec);
    return s.toLowerCase();
  }
  function rowKey(row, dec) { return row.map((v) => norm(v, dec)).join("\u0001"); }
  function sameMultiset(a, b, dec) {
    if (a.length !== b.length) return false;
    const cnt = new Map();
    for (const r of a) { const k = rowKey(r, dec); cnt.set(k, (cnt.get(k) || 0) + 1); }
    for (const r of b) { const k = rowKey(r, dec); const c = cnt.get(k); if (!c) return false; cnt.set(k, c - 1); }
    return true;
  }
  function permutations(n) {
    const out = [];
    const rec = (p, used) => {
      if (p.length === n) { out.push(p.slice()); return; }
      for (let i = 0; i < n; i++) if (!used[i]) { used[i] = true; p.push(i); rec(p, used); p.pop(); used[i] = false; }
    };
    rec([], []);
    return out;
  }

  // exp, got: {columns, values}. order: índices nas colunas de exp.
  function compareSets(exp, got, order) {
    const nc = exp.columns.length;
    if (!got) return { ok: false, msg: "O comando rodou, mas não mostrou nenhum resultado. Faltou o SELECT?" };
    if (got.columns.length !== nc) {
      return { ok: false, msg: `Seu resultado tem <b>${got.columns.length}</b> coluna(s); o pedido tem <b>${nc}</b>. Releia quais informações o enunciado pede.` };
    }
    const ev = exp.values, gv = got.values;
    if (ev.length !== gv.length) {
      const more = gv.length > ev.length;
      return { ok: false, msg: `Seu resultado tem <b>${gv.length}</b> linha(s); o esperado tem <b>${ev.length}</b>. ` +
        (more ? "Vieram linhas a mais: confira o WHERE (faltou alguma condição?)." : "Vieram linhas a menos: confira o WHERE (o texto está igual ao do banco? AND no lugar de OR?).") };
    }
    const perms = nc <= 5 ? permutations(nc) : [Array.from({ length: nc }, (_, i) => i)];
    for (const dec of [2, 1]) {
      for (const p of perms) {
        // p[i] = coluna do aluno que corresponde à coluna i do esperado
        const proj = gv.map((r) => p.map((j) => r[j]));
        if (!sameMultiset(ev, proj, dec)) continue;
        const notes = [];
        if (p.some((j, i) => j !== i)) notes.push("As colunas vieram em outra ordem. Foi aceito, mas na prova siga a ordem do enunciado.");
        if (order && order.length) {
          const ks = (rows) => rows.map((r) => order.map((i) => norm(r[i], dec)).join("|")).join("\n");
          if (ks(ev) !== ks(proj)) return { ok: false, msg: "As linhas estão certas, mas a <b>ordem</b> não. Confira o ORDER BY (e o DESC, se for do maior para o menor)." };
        }
        return { ok: true, notes };
      }
    }
    return { ok: false, msg: "A quantidade de linhas e colunas está certa, mas os valores não batem. Compare com o resultado esperado abaixo." };
  }

  // ---------------------------------------------------------------- corrigir um exercício
  // newDb(nome) -> adaptador novo, já com os dados originais.
  function grade(ex, userSql, newDb) {
    const dbName = PARTS.find((p) => p.id === ex.part).db;
    const out = { ok: false, run: null, msg: "", notes: [], expected: [] };

    const udb = newDb(dbName);
    const ur = run(udb, userSql, dbName);
    out.run = ur;
    out.notes.push(...ur.notes);
    if (ur.error) { out.msg = ur.error; return out; }

    const sdb = newDb(dbName);
    const sr = run(sdb, ex.solution, dbName);
    if (sr.error) { out.msg = "Erro interno na solução deste exercício: " + sr.error; return out; }

    if (ex.type === "select") {
      const exp = sr.sets[sr.sets.length - 1];
      out.expected = [{ label: "Resultado esperado", set: exp }];
      const c = compareSets(exp, ur.sets[ur.sets.length - 1], ex.order);
      out.ok = c.ok; out.msg = c.msg || ""; if (c.notes) out.notes.push(...c.notes);
      return out;
    }

    // tipo "estado": roda as conferências nos dois bancos
    const checks = splitStatements(ex.check);
    for (let i = 0; i < checks.length; i++) {
      const label = (ex.checkLabels && ex.checkLabels[i]) || `conferência ${i + 1}`;
      let e, g;
      try { e = sdb.exec(checks[i])[0] || { columns: [], values: [] }; } catch (err) { out.msg = "Erro interno na conferência: " + esc(err.message); return out; }
      try { g = udb.exec(checks[i])[0] || { columns: e.columns, values: [] }; }
      catch (err) { out.msg = `Conferindo <b>${label}</b>: ${errorPt(err.message)}`; return out; }
      const c = compareSets(e, g, e.columns.map((_, j) => j));
      if (!c.ok) {
        out.msg = `Conferindo <b>${label}</b>: o resultado não ficou como deveria.`;
        out.expected = [{ label: `Esperado (${label})`, set: e }, { label: `Como ficou com o seu código`, set: g }];
        return out;
      }
    }
    out.ok = true;
    return out;
  }

  const API = { SEEDS, PARTS, EXERCISES, splitStatements, mysqlToSqlite, run, compareSets, grade, errorPt, esc };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  else root.TreinoSQL = API;
})(typeof window !== "undefined" ? window : globalThis);
