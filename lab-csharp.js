/* Laboratório de C# — passos, exemplos e exercícios. Usado por lab-csharp.html.
   Tipos: saida (o que aparece na tela), completar (lacunas [[n]]), escolha, ordenar (linhas), programa (escrever no dotnetfiddle e colar a saída).
   As saídas são conferidas por fonte/verificar_lab_csharp.mjs (gera um .md e roda fonte/verificar_csharp.py). */
(function (root) {
  "use strict";

  const STEPS = [
    {
      id: "c1", title: "Estrutura do programa e saída na tela", time: "15 min",
      learn: [
        { t: "Todo programa de console em C# tem este esqueleto. O código que você escreve fica <b>dentro do <code>Main</code></b>, entre as chaves. <code>Console.WriteLine</code> escreve e <b>pula linha</b>; <code>Console.Write</code> escreve <b>sem pular</b>. Toda instrução termina com <b><code>;</code></b>.",
          code: `using System;

class Program
{
    static void Main(string[] args)
    {
        Console.WriteLine("Olá, Etec!");
        Console.Write("Sem pular ");
        Console.WriteLine("linha.");
    }
}`, out: "Olá, Etec!\nSem pular linha." },
        { t: "Para juntar texto com variável: com <code>+</code> (concatenação) ou com <code>$\"...{variavel}...\"</code> (interpolação, o jeito mais fácil). <i>Daqui para baixo, os exemplos mostram só o que vai dentro do Main.</i>",
          code: `string nome = "Rafa";
int idade = 16;
Console.WriteLine("Nome: " + nome);
Console.WriteLine($"{nome} tem {idade} anos.");`, out: "Nome: Rafa\nRafa tem 16 anos." },
      ],
      ex: [
        { id: "c1a", type: "saida", title: "Write ou WriteLine?",
          code: `Console.Write("A");
Console.WriteLine("B");
Console.WriteLine("C");
Console.Write("D");`, out: "AB\nC\nD",
          explain: "Write não pula linha, então o B fica colado no A. Depois do WriteLine(\"B\") a próxima saída começa na linha de baixo." },
        { id: "c1b", type: "completar", title: "Complete o programa",
          code: `using System;

class Program
{
    static void [[0]](string[] args)
    {
        string curso = "DS";
        Console.[[1]]("Olá!");
        Console.WriteLine([[2]]"Curso: {curso}");
    }
}`, answers: [["Main"], ["WriteLine", "Write"], ["$"]],
          explain: "O programa começa no Main. WriteLine escreve na tela. O $ antes das aspas permite usar {curso} dentro do texto." },
        { id: "c1c", type: "escolha", title: "Por que não compila?",
          code: `Console.WriteLine("Oi")
Console.WriteLine("Tudo bem?");`,
          q: "O Visual Studio mostra erro na primeira linha. Por quê?",
          options: ["Faltou o ; no fim da primeira linha (erro CS1002: ; esperado)", "WriteLine só aceita uma linha por programa", "\"Oi\" deveria estar entre aspas simples", "Faltou o $ antes das aspas"], correct: 0,
          explain: "Toda instrução termina com ponto e vírgula. O erro CS1002 diz exatamente isso: \"; esperado\"." },
      ],
    },
    {
      id: "c2", title: "Variáveis, tipos e leitura do teclado", time: "20 min",
      learn: [
        { t: "Tipos mais usados: <code>int</code> (inteiro: 16), <code>double</code> (com vírgula: 7.5), <code>string</code> (texto: \"Ana\"), <code>bool</code> (true/false), <code>char</code> (uma letra: 'A').<br><b>Cuidado com a divisão:</b> <code>int / int</code> dá inteiro (corta o resto). O <code>%</code> dá o resto da divisão.",
          code: `int a = 7;
int b = 2;
Console.WriteLine(a / b);
Console.WriteLine(a % b);
Console.WriteLine(7.0 / 2);`, out: "3\n1\n3.5" },
        { t: "<code>Console.ReadLine()</code> lê o que a pessoa digitou, <b>sempre como texto</b>. Para virar número: <code>int.Parse(...)</code> ou <code>double.Parse(...)</code>.<br>⚠️ No Windows em português, ao <b>digitar</b> um número decimal use <b>vírgula</b> (7,5); no <b>código</b> use <b>ponto</b> (7.5). E a tela mostra 3,5 em vez de 3.5.",
          code: `Console.Write("Digite sua idade: ");
int idade = int.Parse(Console.ReadLine());
Console.WriteLine($"Ano que vem você terá {idade + 1} anos.");`, input: "16", out: "Digite sua idade: Ano que vem você terá 17 anos.", outNote: "No console de verdade, o 16 que você digita aparece depois de \"Digite sua idade:\" e a resposta vai para a linha de baixo." },
      ],
      ex: [
        { id: "c2a", type: "saida", title: "Contas com int",
          code: `int a = 7;
int b = 2;
Console.WriteLine(a + b);
Console.WriteLine(a / b);
Console.WriteLine(a % b);
Console.WriteLine("a" + a + b);`, out: "9\n3\n1\na72",
          explain: "7 / 2 com int dá 3 (corta o 0,5). 7 % 2 é o resto: 1. Na última linha, \"a\" é texto, então o + vira junção de texto: \"a\" + 7 + 2 = \"a72\"." },
        { id: "c2b", type: "escolha", title: "Qual tipo usar?",
          q: "Para guardar o preço de um lanche (R$ 12,50), qual tipo de variável usar?",
          options: ["int", "double", "bool", "char"], correct: 1,
          explain: "Preço tem casas decimais: double (ou decimal). int corta a parte depois da vírgula." },
        { id: "c2c", type: "completar", title: "Ler uma nota",
          code: `Console.Write("Nota: ");
double nota = [[0]].Parse(Console.[[1]]());
Console.WriteLine($"Você tirou {nota}");`, answers: [["double"], ["ReadLine"]],
          explain: "Console.ReadLine() lê o texto digitado e double.Parse transforma em número com vírgula." },
        { id: "c2d", type: "escolha", title: "Texto não é número",
          code: `string x = Console.ReadLine();   // a pessoa digita 16
Console.WriteLine(x + 1);`,
          q: "O que aparece na tela?",
          options: ["17", "161", "Erro de compilação", "16 + 1"], correct: 1,
          explain: "x é string, então x + 1 junta texto: \"16\" + 1 = \"161\". Para somar, converta: int.Parse(x) + 1." },
      ],
    },
    {
      id: "c3", title: "Decisão: if, else e switch", time: "30 min",
      learn: [
        { t: "<code>if</code> testa uma condição; <code>else if</code> testa outra se a primeira falhou; <code>else</code> pega todo o resto. Comparações: <code>==</code> (igual), <code>!=</code> (diferente), <code>&gt;</code>, <code>&gt;=</code>, <code>&lt;</code>, <code>&lt;=</code>. Juntar condições: <code>&amp;&amp;</code> (E: as duas) e <code>||</code> (OU: basta uma).",
          code: `double media = 5.5;
if (media >= 6)
{
    Console.WriteLine("Aprovado");
}
else if (media >= 4)
{
    Console.WriteLine("Recuperação");
}
else
{
    Console.WriteLine("Reprovado");
}`, out: "Recuperação" },
        { t: "O <code>switch</code> escolhe pelo valor exato. Cada <code>case</code> termina com <code>break</code>; o <code>default</code> é o \"nenhum dos anteriores\".",
          code: `int opcao = 3;
switch (opcao)
{
    case 1:
        Console.WriteLine("Somar");
        break;
    case 2:
        Console.WriteLine("Dobrar");
        break;
    default:
        Console.WriteLine("Opção inválida");
        break;
}`, out: "Opção inválida" },
      ],
      ex: [
        { id: "c3a", type: "saida", title: "Teste de mesa com if",
          code: `int idade = 15;
if (idade >= 16)
{
    Console.WriteLine("Pode votar");
}
else
{
    Console.WriteLine("Ainda não vota");
}
if (idade > 10 && idade < 18)
{
    Console.WriteLine("Adolescente");
}`, out: "Ainda não vota\nAdolescente",
          explain: "15 >= 16 é falso, então vai para o else. No segundo if, 15 > 10 e 15 < 18 são verdadeiros, e com && as duas precisam ser." },
        { id: "c3b", type: "completar", title: "Aprovado com nota e frequência",
          code: `// aprovado se a nota for 6 ou mais E as faltas forem no máximo 10
if (nota [[0]] 6 [[1]] faltas [[2]] 10)
{
    Console.WriteLine("Aprovado");
}
[[3]]
{
    Console.WriteLine("Reprovado");
}`, answers: [[">="], ["&&"], ["<="], ["else"]],
          explain: "\"6 ou mais\" é >= 6; \"no máximo 10\" é <= 10; as duas ao mesmo tempo: &&. O caso contrário vai no else." },
        { id: "c3c", type: "ordenar", title: "Monte o programa da maioridade",
          q: "Coloque as linhas na ordem certa: o programa lê a idade e diz se é maior ou menor de idade.",
          lines: [
            "Console.Write(\"Idade: \");",
            "int idade = int.Parse(Console.ReadLine());",
            "if (idade >= 18)",
            "{",
            "    Console.WriteLine(\"Maior de idade\");",
            "}",
            "else",
            "{",
            "    Console.WriteLine(\"Menor de idade\");",
            "}",
          ],
          explain: "Primeiro pergunta, depois lê e converte, e só então testa. O bloco do if e o do else ficam entre chaves." },
        { id: "c3d", type: "programa", title: "Escreva: maioridade com nome",
          task: "Faça um programa que leia o <b>nome</b> e a <b>idade</b> e mostre <code>Olá, NOME! Você é maior de idade.</code> ou <code>Olá, NOME! Você é menor de idade.</code> (18 anos ou mais é maior).",
          input: "Ana\n15", inputShow: "Ana (Enter) e depois 15 (Enter)",
          expect: [{ re: /Olá, Ana! Você é menor de idade\./, t: "a linha \"Olá, Ana! Você é menor de idade.\"" }],
          sol: `using System;

class Program
{
    static void Main(string[] args)
    {
        Console.Write("Nome: ");
        string nome = Console.ReadLine();
        Console.Write("Idade: ");
        int idade = int.Parse(Console.ReadLine());

        if (idade >= 18)
        {
            Console.WriteLine($"Olá, {nome}! Você é maior de idade.");
        }
        else
        {
            Console.WriteLine($"Olá, {nome}! Você é menor de idade.");
        }
    }
}` },
      ],
    },
    {
      id: "c4", title: "Repetição: for, while e do/while", time: "30 min",
      learn: [
        { t: "<code>for</code> repete um número conhecido de vezes: <code>for (início; condição; passo)</code>. <code>i++</code> soma 1 no i.",
          code: `for (int i = 1; i <= 3; i++)
{
    Console.WriteLine($"Volta {i}");
}`, out: "Volta 1\nVolta 2\nVolta 3" },
        { t: "<code>while</code> repete <b>enquanto</b> a condição for verdadeira (testa antes). <code>do { } while</code> executa <b>pelo menos uma vez</b> e testa no fim: é o ideal para menus. Para somar dentro do laço, comece a soma com 0 antes dele.",
          code: `int contador = 5;
int soma = 0;
while (contador > 0)
{
    soma = soma + contador;
    contador--;
}
Console.WriteLine($"Soma: {soma}");`, out: "Soma: 15" },
      ],
      ex: [
        { id: "c4a", type: "saida", title: "Tabuada com for",
          code: `for (int i = 1; i <= 4; i++)
{
    Console.WriteLine($"3 x {i} = {3 * i}");
}`, out: "3 x 1 = 3\n3 x 2 = 6\n3 x 3 = 9\n3 x 4 = 12",
          explain: "O i vale 1, 2, 3 e 4 (para quando i chega a 5, porque 5 <= 4 é falso)." },
        { id: "c4b", type: "saida", title: "Teste de mesa com while",
          code: `int soma = 0;
int i = 1;
while (i <= 5)
{
    soma = soma + i;
    i = i + 2;
}
Console.WriteLine(soma);
Console.WriteLine(i);`, out: "9\n7",
          explain: "Faça a tabelinha: i=1 → soma 1, i 3; i=3 → soma 4, i 5; i=5 → soma 9, i 7; 7 <= 5 é falso e o laço para. Mostra 9 e 7." },
        { id: "c4c", type: "escolha", title: "Quantas vezes?",
          code: `for (int i = 0; i < 5; i++)
{
    Console.WriteLine("Oi");
}`,
          q: "Quantas vezes \"Oi\" aparece?", options: ["4", "5", "6", "Infinitas"], correct: 1,
          explain: "i vale 0, 1, 2, 3 e 4: cinco voltas. Com i <= 5 seriam seis." },
        { id: "c4d", type: "ordenar", title: "Monte: somar até digitar zero",
          q: "Coloque as linhas na ordem: o programa lê números até a pessoa digitar 0 e mostra a soma.",
          lines: [
            "int soma = 0;",
            "int numero = int.Parse(Console.ReadLine());",
            "while (numero != 0)",
            "{",
            "    soma = soma + numero;",
            "    numero = int.Parse(Console.ReadLine());",
            "}",
            "Console.WriteLine($\"Soma: {soma}\");",
          ],
          explain: "A soma começa em 0 antes do laço. Lê o primeiro número antes do while; dentro, soma e lê o próximo. O resultado é mostrado depois que o laço termina." },
        { id: "c4e", type: "programa", title: "Escreva: tabuada",
          task: "Faça um programa que leia um número e mostre a tabuada dele de 1 a 10, no formato <code>7 x 3 = 21</code>.",
          input: "7", inputShow: "7 (Enter)",
          expect: [{ re: /7 x 1 = 7\b/, t: "a linha \"7 x 1 = 7\"" }, { re: /7 x 5 = 35/, t: "a linha \"7 x 5 = 35\"" }, { re: /7 x 10 = 70/, t: "a linha \"7 x 10 = 70\"" }, { re: /^(?![\s\S]*7 x 11 =)/, t: "parar no 10 (não mostrar 7 x 11)" }],
          sol: `using System;

class Program
{
    static void Main(string[] args)
    {
        Console.Write("Número: ");
        int n = int.Parse(Console.ReadLine());
        for (int i = 1; i <= 10; i++)
        {
            Console.WriteLine($"{n} x {i} = {n * i}");
        }
    }
}` },
      ],
    },
    {
      id: "c5", title: "Vetores e matrizes", time: "25 min",
      learn: [
        { t: "O <b>vetor</b> guarda vários valores do mesmo tipo. As posições começam em <b>0</b> e vão até <code>Length - 1</code>. Para percorrer, use um for de 0 até <code>&lt; v.Length</code>.",
          code: `int[] notas = new int[3];
notas[0] = 7;
notas[1] = 9;
notas[2] = 5;
for (int i = 0; i < notas.Length; i++)
{
    Console.WriteLine($"Posição {i}: {notas[i]}");
}`, out: "Posição 0: 7\nPosição 1: 9\nPosição 2: 5" },
        { t: "A <b>matriz</b> tem linhas e colunas: <code>int[,] m = new int[2, 3];</code> (2 linhas, 3 colunas). Acesso: <code>m[linha, coluna]</code>. Percorre-se com um for dentro de outro.",
          code: `int[,] m = new int[2, 2];
m[0, 0] = 1;
m[0, 1] = 2;
m[1, 0] = 3;
m[1, 1] = 4;
Console.WriteLine(m[0, 0] + m[1, 1]);`, out: "5" },
      ],
      ex: [
        { id: "c5a", type: "saida", title: "Percorrendo um vetor",
          code: `int[] v = { 4, 8, 15, 16 };
Console.WriteLine(v[0]);
Console.WriteLine(v[2]);
Console.WriteLine(v.Length);
int soma = 0;
for (int i = 0; i < v.Length; i++)
{
    soma += v[i];
}
Console.WriteLine(soma);`, out: "4\n15\n4\n43",
          explain: "v[0] é o primeiro (4) e v[2] é o terceiro (15). Length é a quantidade: 4. A soma é 4 + 8 + 15 + 16 = 43." },
        { id: "c5b", type: "completar", title: "Percorra o vetor",
          code: `double[] precos = { 2.5, 4.0, 3.5 };
double total = 0;
for (int i = 0; i [[0]] precos.[[1]]; i++)
{
    total = total + precos[[[2]]];
}`, answers: [["<"], ["Length"], ["i"]],
          explain: "De 0 até menor que Length (0, 1, 2). Dentro do laço, a posição atual é precos[i]." },
        { id: "c5c", type: "escolha", title: "A última posição",
          code: "int[] v = new int[5];",
          q: "Qual é a última posição válida desse vetor?", options: ["v[5]", "v[4]", "v[6]", "v[0]"], correct: 1,
          explain: "5 posições: 0, 1, 2, 3 e 4. Acessar v[5] dá IndexOutOfRangeException ao rodar." },
        { id: "c5d", type: "saida", title: "Preenchendo uma matriz",
          code: `int[,] m = new int[2, 3];
int k = 1;
for (int l = 0; l < 2; l++)
{
    for (int c = 0; c < 3; c++)
    {
        m[l, c] = k;
        k++;
    }
}
Console.WriteLine(m[1, 0]);
Console.WriteLine(m[0, 2] + m[1, 2]);`, out: "4\n9",
          explain: "A matriz fica linha 0: 1 2 3 e linha 1: 4 5 6. m[1,0] = 4; m[0,2] + m[1,2] = 3 + 6 = 9." },
        { id: "c5e", type: "programa", title: "Escreva: soma e maior do vetor",
          task: "Faça um programa que leia <b>5 números inteiros</b> e guarde num vetor. Depois mostre <code>Soma: X</code> e <code>Maior: Y</code>.",
          input: "3\n9\n4\n7\n1", inputShow: "3, 9, 4, 7 e 1 (um por linha)",
          expect: [{ re: /Soma:\s*24\b/, t: "a linha \"Soma: 24\"" }, { re: /Maior:\s*9\b/, t: "a linha \"Maior: 9\"" }],
          sol: `using System;

class Program
{
    static void Main(string[] args)
    {
        int[] v = new int[5];
        for (int i = 0; i < v.Length; i++)
        {
            Console.Write($"Número {i + 1}: ");
            v[i] = int.Parse(Console.ReadLine());
        }

        int soma = 0;
        int maior = v[0];
        for (int i = 0; i < v.Length; i++)
        {
            soma += v[i];
            if (v[i] > maior)
            {
                maior = v[i];
            }
        }
        Console.WriteLine($"Soma: {soma}");
        Console.WriteLine($"Maior: {maior}");
    }
}` },
      ],
    },
    {
      id: "c6", title: "Erros e try/catch", time: "15 min",
      learn: [
        { t: "Os erros mais comuns no Visual Studio (Lista de Erros, embaixo): <b>CS1002 ; esperado</b> (faltou ponto e vírgula); <b>CS1513 } esperado</b> (faltou fechar chave); <b>CS0103 o nome não existe</b> (variável não declarada ou com maiúscula diferente); <b>CS0029 não é possível converter string em int</b> (faltou o int.Parse). Conserte o <b>primeiro</b> erro e compile de novo.<br>Erro <b>ao rodar</b> (exceção), como digitar letra onde se espera número, se trata com <code>try/catch</code>:",
          code: `try
{
    int idade = int.Parse("abc");
    Console.WriteLine(idade);
}
catch (FormatException)
{
    Console.WriteLine("Digite só números.");
}`, out: "Digite só números." },
      ],
      ex: [
        { id: "c6a", type: "escolha", title: "Qual é o erro?",
          code: `int idade = Console.ReadLine();`,
          q: "Essa linha não compila. Qual é o problema e o conserto?",
          options: ["CS1002: faltou ;", "CS0029: ReadLine devolve texto; use int.Parse(Console.ReadLine())", "CS0103: idade não existe", "Nenhum, está certa"], correct: 1,
          explain: "Console.ReadLine() devolve string, e não dá para guardar texto em int sem converter." },
        { id: "c6b", type: "escolha", title: "E este?",
          code: `int idade = 16;
Console.WriteLine(Idade);`,
          q: "Qual erro aparece?", options: ["CS0103: o nome 'Idade' não existe no contexto atual", "CS1002: ; esperado", "FormatException", "IndexOutOfRangeException"], correct: 0,
          explain: "C# diferencia maiúsculas: idade e Idade são nomes diferentes." },
        { id: "c6c", type: "completar", title: "Complete o tratamento de erro",
          code: `[[0]]
{
    int n = int.Parse(Console.ReadLine());
    Console.WriteLine(n * 2);
}
[[1]] (FormatException)
{
    Console.WriteLine("Isso não é um número.");
}`, answers: [["try"], ["catch"]],
          explain: "O código que pode dar erro vai no try; o que fazer se der erro vai no catch." },
      ],
    },
  ];

  const FINAL = {
    id: "cf", title: "Teste final de programação", time: "35 min", minutes: 35,
    ex: [
      { id: "f1", type: "saida", title: "Teste de mesa 1",
        code: `int x = 10;
int y = 3;
if (x % y == 0)
{
    Console.WriteLine("divisível");
}
else
{
    Console.WriteLine($"resto {x % y}");
}
for (int i = y; i > 0; i--)
{
    Console.Write(i);
}
Console.WriteLine();
Console.WriteLine(x / y * y);`, out: "resto 1\n321\n9",
        explain: "10 % 3 = 1, então vai para o else. O for conta 3, 2, 1 com Write (mesma linha). 10 / 3 = 3 (int) e 3 * 3 = 9." },
      { id: "f2", type: "saida", title: "Teste de mesa 2",
        code: `int[] n = { 5, 2, 9, 1 };
int maior = n[0];
int pares = 0;
for (int i = 0; i < n.Length; i++)
{
    if (n[i] > maior)
    {
        maior = n[i];
    }
    if (n[i] % 2 == 0)
    {
        pares++;
    }
}
Console.WriteLine($"Maior: {maior}");
Console.WriteLine($"Pares: {pares}");`, out: "Maior: 9\nPares: 1",
        explain: "O maior começa com 5 e troca para 9. Só o 2 é par." },
      { id: "f3", type: "completar", title: "Complete a média",
        code: `double n1 = double.Parse(Console.ReadLine());
double n2 = double.Parse(Console.ReadLine());
double media = (n1 + n2) [[0]] 2;
if (media [[1]] 6)
{
    Console.WriteLine("Aprovado");
}`, answers: [["/"], [">="]],
        explain: "Média = soma dividida pela quantidade, com parênteses. Aprovado com 6 ou mais: >=." },
      { id: "f4", type: "escolha", title: "Erro ao rodar",
        code: `int[] v = { 1, 2, 3 };
for (int i = 0; i <= v.Length; i++)
{
    Console.WriteLine(v[i]);
}`,
        q: "O programa compila, mas dá erro ao rodar. Por quê?",
        options: ["i <= v.Length faz o i chegar a 3, e v[3] não existe (IndexOutOfRangeException)", "Faltou o ; depois do for", "Vetor não pode ter valores entre chaves", "WriteLine não aceita números"], correct: 0,
        explain: "O certo é i < v.Length. As posições vão de 0 a 2." },
      { id: "f5", type: "ordenar", title: "Monte o menu",
        q: "Coloque na ordem: um menu que repete até a pessoa digitar 0.",
        lines: [
          "int opcao;",
          "do",
          "{",
          "    Console.WriteLine(\"1 - Jogar  0 - Sair\");",
          "    opcao = int.Parse(Console.ReadLine());",
          "} while (opcao != 0);",
          "Console.WriteLine(\"Até mais!\");",
        ],
        explain: "No do/while, o bloco roda pelo menos uma vez e a condição fica no fim, depois da chave." },
      { id: "f6", type: "programa", title: "Escreva o programa",
        task: "Faça um programa que leia a <b>idade de 4 pessoas</b> e mostre <code>Maiores de idade: X</code> (18 ou mais) e <code>Média: Y</code> (média das idades).",
        input: "15\n20\n18\n31", inputShow: "15, 20, 18 e 31 (uma por linha)",
        expect: [{ re: /Maiores de idade:\s*3\b/i, t: "a linha \"Maiores de idade: 3\"" }, { re: /Média:\s*21([.,]0+)?\b/i, t: "a linha \"Média: 21\"" }],
        sol: `using System;

class Program
{
    static void Main(string[] args)
    {
        int maiores = 0;
        int soma = 0;
        for (int i = 1; i <= 4; i++)
        {
            Console.Write($"Idade {i}: ");
            int idade = int.Parse(Console.ReadLine());
            soma += idade;
            if (idade >= 18)
            {
                maiores++;
            }
        }
        double media = soma / 4.0;
        Console.WriteLine($"Maiores de idade: {maiores}");
        Console.WriteLine($"Média: {media}");
    }
}` },
    ],
  };

  // ---------- correção (sem DOM)
  const normOut = (s) => String(s).replace(/\r/g, "").split("\n").map((l) => l.replace(/\s+$/g, "").replace(/(\d),(\d)/g, "$1.$2")).join("\n").replace(/^\n+|\n+$/g, "");
  const normCode = (s) => String(s).replace(/\s+/g, "").replace(/;$/, "");

  function grade(ex, answer) {
    if (ex.type === "saida") {
      const got = normOut(answer), exp = normOut(ex.out);
      if (got === exp) return { ok: true };
      const gl = got.split("\n"), el = exp.split("\n");
      for (let i = 0; i < Math.max(gl.length, el.length); i++) {
        if (gl[i] !== el[i]) return { ok: false, msg: gl[i] === undefined ? `Faltou linha: a tela tem ${el.length} linha(s) e você escreveu ${gl.length}.` : el[i] === undefined ? `Sobrou linha: a tela tem só ${el.length} linha(s).` : `A linha ${i + 1} não está certa. Refaça o teste de mesa a partir dela.` };
      }
    }
    if (ex.type === "completar") {
      const wrong = ex.answers.map((alts, i) => alts.some((a) => normCode(a) === normCode(answer[i] || "")) ? -1 : i).filter((i) => i >= 0);
      return wrong.length ? { ok: false, wrong, msg: `${wrong.length} lacuna(s) ainda não estão certas (marcadas em vermelho).` } : { ok: true };
    }
    if (ex.type === "escolha") return answer === ex.correct ? { ok: true } : { ok: false, msg: "Não é essa. Leia o código de novo com calma." };
    if (ex.type === "ordenar") {
      const got = answer.map((i) => ex.lines[i].trim()), exp = ex.lines.map((l) => l.trim());
      const first = got.findIndex((l, i) => l !== exp[i]);
      return first < 0 ? { ok: true } : { ok: false, msg: `As ${first} primeira(s) linha(s) estão no lugar certo; a partir da linha ${first + 1}, não.` };
    }
    if (ex.type === "programa") {
      const txt = String(answer || "");
      if (!txt.trim()) return { ok: false, msg: "Cole aqui o que apareceu na tela quando você rodou o programa." };
      const miss = ex.expect.filter((e) => !e.re.test(txt.replace(/\r/g, "")));
      return miss.length ? { ok: false, msg: "Ainda não apareceu: " + miss.map((m) => m.t).join("; ") + "." } : { ok: true };
    }
    return { ok: false, msg: "?" };
  }

  // ordem embaralhada fixa (a mesma em todo aparelho), nunca igual à certa
  function shuffled(ex) {
    const n = ex.lines.length, idx = Array.from({ length: n }, (_, i) => i);
    let seed = [...ex.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) % 1000) / 1000;
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    if (idx.every((v, i) => ex.lines[v].trim() === ex.lines[i].trim())) idx.reverse();
    return idx;
  }

  const API = { STEPS, FINAL, grade, shuffled, normOut };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  else root.LabCSharp = API;
})(typeof window !== "undefined" ? window : globalThis);
