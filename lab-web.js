/* Laboratório de Web — passos, exemplos, exercícios e conferências (HTML + CSS). Usado por lab-web.html. */
(function (root) {
  "use strict";

  const SKEL = (title, body) => `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
${body}
</body>
</html>`;

  // c = contexto: { doc, raw, css, q(sel), qa(sel), linked, rule(re) }
  const C = {
    doctype: { t: "Começa com <!DOCTYPE html>", f: (c) => /^\s*<!DOCTYPE\s+html\s*>/i.test(c.raw) },
    lang: { t: "<html lang=\"pt-BR\">", f: (c) => (c.doc.documentElement.getAttribute("lang") || "").toLowerCase() === "pt-br" },
    charset: { t: "<meta charset=\"UTF-8\"> (acentos funcionam)", f: (c) => /utf-?8/i.test((c.q("meta[charset]") || {}).getAttribute?.("charset") || "") },
    viewport: { t: "<meta name=\"viewport\" ...> (funciona no celular)", f: (c) => !!c.q('meta[name="viewport"]') },
    title: { t: "<title> com texto", f: (c) => !!(c.q("title") && c.q("title").textContent.trim()) },
    link: { t: "CSS externo ligado: <link rel=\"stylesheet\" href=\"style.css\">", f: (c) => c.linked },
  };
  const has = (sel, t) => ({ t, f: (c) => !!c.q(sel) });
  const count = (sel, n, t) => ({ t, f: (c) => c.qa(sel).length >= n });
  const css = (re, t) => ({ t, f: (c) => c.linked && re.test(c.css) });

  const STEPS = [
    {
      id: "w1", title: "O esqueleto da página", time: "15 min",
      learn: [
        { t: "Toda página começa com o mesmo <b>esqueleto</b>. No VS Code, digite <code>!</code> e aperte <b>Tab</b> que ele aparece pronto; depois troque <code>lang=\"en\"</code> por <code>lang=\"pt-BR\"</code>. O que aparece na página fica dentro do <code>&lt;body&gt;</code>; o <code>&lt;head&gt;</code> guarda as informações (acentos, celular, título da aba, CSS).",
          html: SKEL("Minha primeira página", "  <h1>Olá, Etec!</h1>\n  <p>Esta é a minha primeira página.</p>"), css: "h1 { color: #2563eb; }" },
        { t: "A linha <code>&lt;link rel=\"stylesheet\" href=\"style.css\"&gt;</code> liga o arquivo de CSS. <b>Sem ela, o CSS não funciona</b>: é o erro número 1 no laboratório. Aqui, o editor da direita é o arquivo <code>style.css</code>.", html: "", css: "" },
      ],
      ex: [
        { id: "w1a", title: "Monte o esqueleto do zero",
          task: "Escreva o esqueleto completo de uma página com o título (da aba) <b>Feira de Ciências</b>, ligada ao <code>style.css</code>, e um <code>&lt;h1&gt;</code> com o texto <b>Feira de Ciências da Etec</b>. Tente sem copiar do exemplo.",
          html: "", css: "h1 {\n  color: darkgreen;\n}",
          checks: [C.doctype, C.lang, C.charset, C.viewport, C.title, C.link, { t: "<h1> dentro do <body>", f: (c) => !!c.q("body h1") }],
          hint: "Ordem: <!DOCTYPE html> → <html lang=\"pt-BR\"> → <head> (meta charset, meta viewport, title, link) → </head> → <body> (h1) → </body> → </html>.",
          sol: SKEL("Feira de Ciências", "  <h1>Feira de Ciências da Etec</h1>") },
      ],
    },
    {
      id: "w2", title: "Textos e estrutura (header, nav, main, footer)", time: "20 min",
      learn: [
        { t: "Títulos vão de <code>h1</code> (o principal, um por página) até <code>h6</code>. Parágrafo é <code>p</code>; destaque é <code>strong</code>. As <b>tags semânticas</b> dividem a página em partes com nome: <code>header</code> (topo), <code>nav</code> (menu), <code>main</code> (conteúdo), <code>section</code> (um bloco do conteúdo) e <code>footer</code> (rodapé).",
          html: SKEL("Estrutura", `  <header>
    <h1>Clube de Robótica</h1>
    <nav>
      <a href="#sobre">Sobre</a>
      <a href="#contato">Contato</a>
    </nav>
  </header>
  <main>
    <section id="sobre">
      <h2>Sobre o clube</h2>
      <p>Encontros toda <strong>quarta-feira</strong>, às 14h.</p>
    </section>
  </main>
  <footer>
    <p>Etec de Taboão da Serra</p>
  </footer>`), css: "header { background: #1e3a8a; color: white; padding: 10px; }\nheader a { color: white; margin-right: 12px; }\nfooter { color: gray; }" },
        { t: "O link <code>href=\"#sobre\"</code> leva até o elemento com <code>id=\"sobre\"</code> na mesma página. Para outro site: <code>href=\"https://...\"</code>.", html: "", css: "" },
      ],
      ex: [
        { id: "w2a", title: "Página de uma lanchonete",
          task: "Dentro do <code>body</code>, crie: um <code>header</code> com um <code>h1</code> (nome da lanchonete) e um <code>nav</code> com <b>2 links</b>; um <code>main</code> com uma <code>section</code> que tenha um <code>h2</code> e um parágrafo com uma palavra em <code>strong</code>; e um <code>footer</code>.",
          html: SKEL("Lanchonete", "  <!-- escreva aqui -->"), css: "header { background: #b45309; color: white; padding: 10px; }\nnav a { color: white; margin-right: 10px; }",
          checks: [has("header h1", "header com h1"), count("nav a[href]", 2, "nav com 2 links (com href)"), has("main section", "main com section"), has("section h2", "h2 dentro da section"), has("p strong", "parágrafo com strong"), has("footer", "footer"), C.link],
          hint: "Estrutura: <header> <h1>..</h1> <nav> <a href=\"#\">..</a> <a href=\"#\">..</a> </nav> </header> <main> <section> <h2>..</h2> <p>.. <strong>..</strong> ..</p> </section> </main> <footer>..</footer>",
          sol: SKEL("Lanchonete", `  <header>
    <h1>Lanchonete do Zé</h1>
    <nav>
      <a href="#cardapio">Cardápio</a>
      <a href="#contato">Contato</a>
    </nav>
  </header>
  <main>
    <section id="cardapio">
      <h2>Cardápio</h2>
      <p>O lanche mais pedido é o <strong>X-Salada</strong>.</p>
    </section>
  </main>
  <footer>
    <p>Rua da Etec, 135</p>
  </footer>`) },
      ],
    },
    {
      id: "w3", title: "Listas, imagens e links", time: "20 min",
      learn: [
        { t: "<code>ul</code> = lista com marcadores; <code>ol</code> = lista numerada; cada item é um <code>li</code>. A imagem é <code>&lt;img src=\"...\" alt=\"...\"&gt;</code>: o <b>alt</b> descreve a imagem (aparece se ela não carregar e é lido por quem não enxerga). <b>Sempre coloque alt.</b>",
          html: SKEL("Listas", `  <h2>Materiais</h2>
  <ul>
    <li>Caderno</li>
    <li>Caneta azul</li>
  </ul>
  <h2>Passo a passo</h2>
  <ol>
    <li>Abrir o VS Code</li>
    <li>Criar o index.html</li>
  </ol>
  <img src="https://placehold.co/300x120" alt="Imagem de exemplo">
  <p><a href="https://www.cps.sp.gov.br" target="_blank">Site do Centro Paula Souza</a></p>`), css: "img { border-radius: 10px; }" },
      ],
      ex: [
        { id: "w3a", title: "Página de um jogo",
          task: "Crie uma página sobre um jogo de que você gosta com: um <code>h1</code>; uma <b>imagem com alt</b> (use <code>https://placehold.co/400x200</code>); uma lista <code>ul</code> com <b>3 personagens</b>; uma lista <code>ol</code> com <b>2 passos</b> para começar a jogar; e um <b>link</b> que abra em outra aba (<code>target=\"_blank\"</code>).",
          html: SKEL("Meu jogo", "  "), css: "body { font-family: Arial, sans-serif; }",
          checks: [has("h1", "h1"), { t: "img com src e alt preenchido", f: (c) => c.qa("img").some((i) => i.getAttribute("src") && (i.getAttribute("alt") || "").trim()) }, count("ul > li", 3, "ul com 3 li"), count("ol > li", 2, "ol com 2 li"), has('a[href][target="_blank"]', "link com href e target=\"_blank\"")],
          hint: "<img src=\"https://placehold.co/400x200\" alt=\"Tela do jogo\"> · <ul><li>..</li> x3</ul> · <ol><li>..</li> x2</ol> · <a href=\"https://...\" target=\"_blank\">..</a>",
          sol: SKEL("Meu jogo", `  <h1>Minecraft</h1>
  <img src="https://placehold.co/400x200" alt="Tela inicial do jogo">
  <h2>Personagens</h2>
  <ul>
    <li>Steve</li>
    <li>Alex</li>
    <li>Creeper</li>
  </ul>
  <h2>Como começar</h2>
  <ol>
    <li>Crie um mundo novo</li>
    <li>Junte madeira</li>
  </ol>
  <p><a href="https://www.minecraft.net" target="_blank">Site oficial</a></p>`) },
      ],
    },
    {
      id: "w4", title: "Tabelas", time: "15 min",
      learn: [
        { t: "A tabela é montada <b>linha por linha</b>: <code>table</code> → <code>tr</code> (linha) → <code>th</code> (célula de título) ou <code>td</code> (célula comum). A borda vem do CSS.",
          html: SKEL("Tabela", `  <table>
    <tr>
      <th>Horário</th>
      <th>Aula</th>
    </tr>
    <tr>
      <td>13h00</td>
      <td>Banco de Dados</td>
    </tr>
    <tr>
      <td>14h40</td>
      <td>Programação Web</td>
    </tr>
  </table>`), css: "table { border-collapse: collapse; }\nth, td { border: 1px solid #333; padding: 6px 12px; }\nth { background: #dbeafe; }" },
      ],
      ex: [
        { id: "w4a", title: "Cardápio da cantina",
          task: "Faça uma tabela com o cabeçalho <b>Produto</b> e <b>Preço</b> (em <code>th</code>) e <b>pelo menos 3 produtos</b>. No CSS, coloque borda nas células (<code>border</code>), junte as bordas (<code>border-collapse: collapse</code>) e dê espaço interno (<code>padding</code>).",
          html: SKEL("Cantina", "  <h1>Cantina da Etec</h1>\n  "), css: "",
          checks: [count("table th", 2, "2 th (Produto e Preço)"), { t: "pelo menos 3 linhas com td", f: (c) => c.qa("table tr").filter((r) => r.querySelector("td")).length >= 3 }, css(/border\s*:/i, "CSS com border"), css(/border-collapse\s*:\s*collapse/i, "CSS com border-collapse: collapse"), css(/padding\s*:/i, "CSS com padding"), C.link],
          hint: "Cada linha: <tr><td>Coxinha</td><td>R$ 6,00</td></tr>. No CSS: table { border-collapse: collapse; } th, td { border: 1px solid black; padding: 6px; }",
          sol: SKEL("Cantina", `  <h1>Cantina da Etec</h1>
  <table>
    <tr>
      <th>Produto</th>
      <th>Preço</th>
    </tr>
    <tr>
      <td>Coxinha</td>
      <td>R$ 6,00</td>
    </tr>
    <tr>
      <td>Suco</td>
      <td>R$ 5,00</td>
    </tr>
    <tr>
      <td>Pão de queijo</td>
      <td>R$ 4,00</td>
    </tr>
  </table>`), solCss: "table {\n  border-collapse: collapse;\n}\nth, td {\n  border: 1px solid #333;\n  padding: 6px 12px;\n}" },
      ],
    },
    {
      id: "w5", title: "Formulários", time: "25 min",
      learn: [
        { t: "O <code>form</code> junta os campos. <code>method=\"post\"</code> envia os dados escondidos (o certo para cadastro e senha). Cada campo tem um <code>label</code>: o <code>for</code> do label é igual ao <code>id</code> do campo (clicar no texto põe o cursor no campo). O <code>type</code> do input muda o campo: <code>text</code>, <code>email</code>, <code>number</code>, <code>password</code>, <code>date</code>. Para escolher numa lista, use <code>select</code> com <code>option</code>. <code>required</code> deixa o campo obrigatório.",
          html: SKEL("Formulário", `  <form action="#" method="post">
    <label for="nome">Nome:</label>
    <input type="text" id="nome" name="nome" required>

    <label for="email">E-mail:</label>
    <input type="email" id="email" name="email">

    <label for="turma">Turma:</label>
    <select id="turma" name="turma">
      <option>1º DS</option>
      <option>2º DS</option>
    </select>

    <button type="submit">Enviar</button>
  </form>`), css: "form { display: flex; flex-direction: column; gap: 6px; max-width: 300px; }" },
      ],
      ex: [
        { id: "w5a", title: "Inscrição no campeonato",
          task: "Crie um formulário com <code>method=\"post\"</code> e os campos: <b>nome</b> (text, obrigatório), <b>e-mail</b> (email), <b>idade</b> (number) e <b>jogo</b> (select com 2 opções), <b>cada um com label ligado pelo for/id</b>, e um <b>botão de enviar</b>.",
          html: SKEL("Inscrição", "  <h1>Inscrição</h1>\n  "), css: "form { display: flex; flex-direction: column; gap: 6px; max-width: 320px; }",
          checks: [{ t: "form com method=\"post\"", f: (c) => (c.q("form")?.getAttribute("method") || "").toLowerCase() === "post" }, has('input[type="text"][required]', "input text com required"), has('input[type="email"]', "input type=\"email\""), has('input[type="number"]', "input type=\"number\""), count("select option", 2, "select com 2 option"), { t: "todo label tem for igual ao id de um campo (4 labels)", f: (c) => { const ls = c.qa("label[for]"); return ls.length >= 4 && ls.every((l) => c.doc.getElementById(l.getAttribute("for"))); } }, { t: "botão de enviar (type=\"submit\")", f: (c) => !!c.q('button[type="submit"], input[type="submit"]') || c.qa("form button").some((b) => !b.getAttribute("type")) }],
          hint: "<label for=\"idade\">Idade:</label> <input type=\"number\" id=\"idade\" name=\"idade\"> — o for e o id precisam ser iguais.",
          sol: SKEL("Inscrição", `  <h1>Inscrição</h1>
  <form action="#" method="post">
    <label for="nome">Nome:</label>
    <input type="text" id="nome" name="nome" required>

    <label for="email">E-mail:</label>
    <input type="email" id="email" name="email">

    <label for="idade">Idade:</label>
    <input type="number" id="idade" name="idade" min="10" max="99">

    <label for="jogo">Jogo:</label>
    <select id="jogo" name="jogo">
      <option>Xadrez</option>
      <option>FIFA</option>
    </select>

    <button type="submit">Enviar</button>
  </form>`) },
      ],
    },
    {
      id: "w6", title: "CSS: cores, caixa e centralizar", time: "25 min",
      learn: [
        { t: "Regra de CSS: <code>seletor { propriedade: valor; }</code>. Seletor pode ser a tag (<code>p</code>), a classe (<code>.cartao</code>, no HTML <code>class=\"cartao\"</code>) ou o id (<code>#topo</code>).<br><b>Modelo de caixa:</b> <code>padding</code> = espaço <b>dentro</b> da borda; <code>border</code> = a borda; <code>margin</code> = espaço <b>fora</b> da borda. Para centralizar um bloco: <code>max-width</code> + <code>margin: 0 auto</code>.",
          html: SKEL("Caixa", `  <div class="cartao">
    <h2>Cartão</h2>
    <p>Padding é dentro, margin é fora.</p>
  </div>`), css: `body {
  font-family: Arial, sans-serif;
  background: #f1f5f9;
}
.cartao {
  max-width: 300px;
  margin: 20px auto;
  padding: 16px;
  background: white;
  border: 2px solid #2563eb;
  border-radius: 12px;
  text-align: center;
}` },
      ],
      ex: [
        { id: "w6a", title: "Cartão de perfil",
          task: "Já está pronto o HTML de um cartão (<code>class=\"cartao\"</code>). Escreva o CSS: fonte no <code>body</code> (<code>font-family</code>), cor de fundo no <code>body</code>, e no <code>.cartao</code>: largura máxima (<code>max-width</code>), centralizado (<code>margin</code> com <code>auto</code>), <code>padding</code>, <code>border-radius</code>, fundo branco e texto centralizado (<code>text-align: center</code>). A imagem deve ficar redonda (<code>border-radius: 50%</code>).",
          html: SKEL("Perfil", `  <div class="cartao">
    <img src="https://placehold.co/120" alt="Foto de perfil">
    <h1>Seu nome</h1>
    <p>Estudante de Desenvolvimento de Sistemas.</p>
  </div>`), css: "body {\n  \n}\n.cartao {\n  \n}\n",
          checks: [css(/body\s*{[^}]*font-family\s*:/i, "body com font-family"), css(/body\s*{[^}]*background(-color)?\s*:/i, "body com cor de fundo"), css(/\.cartao\s*{[^}]*max-width\s*:/i, ".cartao com max-width"), css(/\.cartao\s*{[^}]*margin[^;]*auto/i, ".cartao centralizado (margin com auto)"), css(/\.cartao\s*{[^}]*padding\s*:/i, ".cartao com padding"), css(/\.cartao\s*{[^}]*border-radius\s*:/i, ".cartao com border-radius"), css(/\.cartao\s*{[^}]*text-align\s*:\s*center/i, ".cartao com text-align: center"), css(/img\s*{[^}]*border-radius\s*:\s*50%/i, "img com border-radius: 50%")],
          hint: ".cartao { max-width: 320px; margin: 40px auto; padding: 20px; background: white; border-radius: 16px; text-align: center; }  .cartao img { border-radius: 50%; }",
          solCss: `body {
  font-family: Arial, sans-serif;
  background: #e2e8f0;
}
.cartao {
  max-width: 320px;
  margin: 40px auto;
  padding: 20px;
  background: white;
  border-radius: 16px;
  text-align: center;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.15);
}
.cartao img {
  border-radius: 50%;
}` },
      ],
    },
    {
      id: "w7", title: "Flexbox e celular (@media)", time: "25 min",
      learn: [
        { t: "<code>display: flex</code> no <b>pai</b> coloca os filhos <b>lado a lado</b>. <code>justify-content</code> distribui na horizontal (<code>center</code>, <code>space-between</code>); <code>align-items</code> alinha na vertical; <code>gap</code> dá espaço entre eles. Com <code>@media (max-width: 600px)</code>, as regras de dentro só valem em tela pequena: aí <code>flex-direction: column</code> empilha os itens. <b>Diminua a largura da janela para ver.</b>",
          html: SKEL("Flex", `  <div class="cards">
    <div class="card">Curso 1</div>
    <div class="card">Curso 2</div>
    <div class="card">Curso 3</div>
  </div>`), css: `.cards {
  display: flex;
  justify-content: center;
  gap: 12px;
}
.card {
  background: #dbeafe;
  padding: 20px;
  border-radius: 10px;
}
@media (max-width: 600px) {
  .cards {
    flex-direction: column;
  }
}` },
      ],
      ex: [
        { id: "w7a", title: "Menu e três cards",
          task: "O HTML já tem um <code>nav</code> com links e uma <code>div class=\"cursos\"</code> com 3 cards. No CSS: (1) o <code>nav</code> com <code>display: flex</code> e <code>justify-content</code>; (2) a <code>.cursos</code> com <code>display: flex</code> e <code>gap</code>; (3) os <code>.curso</code> com <code>padding</code> e <code>border</code>; (4) um <code>@media (max-width: 600px)</code> que deixa a <code>.cursos</code> com <code>flex-direction: column</code>.",
          html: SKEL("Cursos", `  <header>
    <nav>
      <a href="#">Início</a>
      <a href="#">Cursos</a>
      <a href="#">Contato</a>
    </nav>
  </header>
  <main>
    <div class="cursos">
      <div class="curso"><h2>DS</h2><p>Desenvolvimento de Sistemas</p></div>
      <div class="curso"><h2>INF</h2><p>Informática</p></div>
      <div class="curso"><h2>IPI</h2><p>Informática para Internet</p></div>
    </div>
  </main>`), css: "",
          checks: [css(/nav\s*{[^}]*display\s*:\s*flex/i, "nav com display: flex"), css(/nav\s*{[^}]*justify-content\s*:/i, "nav com justify-content"), css(/\.cursos\s*{[^}]*display\s*:\s*flex/i, ".cursos com display: flex"), css(/\.cursos\s*{[^}]*gap\s*:/i, ".cursos com gap"), css(/\.curso\s*{[^}]*padding\s*:/i, ".curso com padding"), css(/\.curso\s*{[^}]*border\s*:/i, ".curso com border"), css(/@media\s*\(\s*max-width\s*:\s*\d+px\s*\)\s*{[\s\S]*flex-direction\s*:\s*column/i, "@media (max-width) com flex-direction: column")],
          hint: "nav { display: flex; justify-content: center; gap: 16px; }  .cursos { display: flex; gap: 12px; }  .curso { padding: 16px; border: 1px solid #ccc; }  @media (max-width: 600px) { .cursos { flex-direction: column; } }",
          solCss: `nav {
  display: flex;
  justify-content: center;
  gap: 16px;
  background: #0f172a;
  padding: 10px;
}
nav a {
  color: white;
}
.cursos {
  display: flex;
  gap: 12px;
  padding: 12px;
}
.curso {
  flex: 1;
  padding: 16px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
}
@media (max-width: 600px) {
  .cursos {
    flex-direction: column;
  }
}` },
      ],
    },
  ];

  const FINAL = {
    id: "wf", title: "Teste final: página completa", time: "40 min", minutes: 40,
    task: `<p><b>Enunciado (no estilo da prova):</b> crie a página do <b>Campeonato de Xadrez da Etec</b> com:</p>
<ol>
  <li>esqueleto completo (DOCTYPE, <code>lang="pt-BR"</code>, charset, viewport, title) e o CSS externo <code>style.css</code> ligado;</li>
  <li>um <code>header</code> com o título (<code>h1</code>) e um <code>nav</code> com 2 links;</li>
  <li>um <code>main</code> com uma <code>section</code> "Sobre": um parágrafo e uma imagem com <code>alt</code> (<code>https://placehold.co/400x200</code>);</li>
  <li>uma lista com 3 regras;</li>
  <li>uma tabela com a programação: cabeçalho <b>Horário</b> e <b>Atividade</b> (<code>th</code>) e 3 linhas;</li>
  <li>um formulário de inscrição com <code>method="post"</code>: nome (text, obrigatório), e-mail (email), idade (number), categoria (select com 2 opções), cada um com <code>label</code> ligado pelo <code>for</code>/<code>id</code>, e botão de enviar;</li>
  <li>um <code>footer</code>;</li>
  <li>no CSS: fonte no <code>body</code>; conteúdo centralizado (<code>max-width</code> + <code>margin</code> com <code>auto</code>); o menu com <code>display: flex</code>; o formulário como cartão (<code>padding</code> + <code>border-radius</code>); e um <code>@media (max-width: ...)</code>.</li>
</ol>
<p class="muted">Na prova não tem conferência automática: confira você mesmo pela pré-visualização. A lista do que foi conferido aparece quando você terminar.</p>`,
    checks: [C.doctype, C.lang, C.charset, C.viewport, C.title, C.link,
      has("header h1", "header com h1"), count("nav a[href]", 2, "nav com 2 links"), has("main section", "main com section"),
      { t: "imagem com alt preenchido", f: (c) => c.qa("img").some((i) => i.getAttribute("src") && (i.getAttribute("alt") || "").trim()) },
      { t: "lista (ul ou ol) com 3 itens", f: (c) => c.qa("ul, ol").some((l) => l.querySelectorAll(":scope > li").length >= 3) },
      { t: "tabela com 2 th e 3 linhas de td", f: (c) => c.qa("table th").length >= 2 && c.qa("table tr").filter((r) => r.querySelector("td")).length >= 3 },
      { t: "form com method=\"post\"", f: (c) => (c.q("form")?.getAttribute("method") || "").toLowerCase() === "post" },
      { t: "campos text (required), email e number", f: (c) => !!(c.q('input[type="text"][required]') && c.q('input[type="email"]') && c.q('input[type="number"]')) },
      count("select option", 2, "select com 2 opções"),
      { t: "labels ligados pelo for/id (4)", f: (c) => { const ls = c.qa("label[for]"); return ls.length >= 4 && ls.every((l) => c.doc.getElementById(l.getAttribute("for"))); } },
      { t: "botão de enviar", f: (c) => !!c.q('form button, form input[type="submit"]') },
      has("footer", "footer"),
      css(/body\s*{[^}]*font-family\s*:/i, "CSS: body com font-family"),
      css(/max-width\s*:[^;]+;[\s\S]*?margin[^;]*auto|margin[^;]*auto[^}]*max-width\s*:/i, "CSS: conteúdo centralizado (max-width + margin auto)"),
      css(/nav[^{]*{[^}]*display\s*:\s*flex/i, "CSS: menu com display: flex"),
      css(/form[^{]*{[^}]*(padding[^}]*border-radius|border-radius[^}]*padding)/i, "CSS: formulário como cartão (padding + border-radius)"),
      css(/@media\s*\([^)]*max-width/i, "CSS: @media (max-width: ...)")],
  };

  root.LabWeb = { STEPS, FINAL };
})(window);
