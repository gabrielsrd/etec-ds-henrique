/* Funções comuns dos laboratórios: tema, progresso salvo no aparelho, cronômetro do teste final, editor. */
(function () {
  "use strict";
  const THEME_KEY = "etec_theme";

  function esc(s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }

  function initTheme(btn) {
    try { if (localStorage.getItem(THEME_KEY) === "dark") document.documentElement.setAttribute("data-theme", "dark"); } catch (e) {}
    const paint = () => { btn.textContent = document.documentElement.getAttribute("data-theme") === "dark" ? "☀️" : "🌙"; };
    paint();
    btn.addEventListener("click", () => {
      const dark = document.documentElement.getAttribute("data-theme") === "dark";
      if (dark) document.documentElement.removeAttribute("data-theme"); else document.documentElement.setAttribute("data-theme", "dark");
      try { localStorage.setItem(THEME_KEY, dark ? "light" : "dark"); } catch (e) {}
      paint();
    });
  }

  // ---------- nuvem: o mesmo código pessoal da plataforma (etec_sync_code) guarda os laboratórios no servidor
  const SYNC_API = "https://etec-ds-sync.bieldetilu.workers.dev";
  function syncCode() {
    try {
      const u = new URL(location.href), c = (u.searchParams.get("c") || "").trim().toLowerCase();
      if (u.searchParams.has("c")) { u.searchParams.delete("c"); history.replaceState(null, "", u.pathname + u.search + u.hash); }
      if (/^[a-z0-9]{8,32}$/.test(c)) { localStorage.setItem("etec_sync_code", c); return c; }
      const saved = localStorage.getItem("etec_sync_code");
      if (saved && /^[a-z0-9]{8,32}$/.test(saved)) return saved;
      const alphabet = "abcdefghjkmnpqrstuvwxyz23456789", rnd = new Uint8Array(12);
      crypto.getRandomValues(rnd);
      const code = Array.from(rnd, (b) => alphabet[b % alphabet.length]).join("");
      localStorage.setItem("etec_sync_code", code);
      return code;
    } catch (e) { return null; }
  }
  const isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
  const obj = (x) => (isObj(x) ? x : {});
  function newerOlder(a, b) { return (b._t || 0) > (a._t || 0) ? [b, a] : [a, b]; }
  function betterFinal(x, y) {
    const fx = isObj(x) && x.finishedAt ? x : null, fy = isObj(y) && y.finishedAt ? y : null;
    if (!fx) return fy; if (!fy) return fx;
    return (fy.score || 0) > (fx.score || 0) ? fy : fx;
  }
  // Igual ao do servidor (sync-worker/src/index.js): mantenha os dois iguais.
  function mergeLab(a, b) {
    const [n, o] = newerOlder(obj(a), obj(b));
    const out = { ...o, ...n };
    const ts = (v) => (v === true ? 1 : Number(v) || 0);
    const cleared = { ...obj(o.cleared) };
    for (const [k, v] of Object.entries(obj(n.cleared))) cleared[k] = Math.max(ts(v), ts(cleared[k]));
    // "apagado de novo" no aparelho mais novo depois da última mudança do outro: vale o que está no mais novo
    const nWins = (k) => ts(obj(n.cleared)[k]) > (o._t || 0);
    const ok = {};
    for (const k of new Set([...Object.keys(obj(o.ok)), ...Object.keys(obj(n.ok))])) {
      const t = nWins(k) ? ts(obj(n.ok)[k]) : Math.max(ts(obj(o.ok)[k]), ts(obj(n.ok)[k]));
      if (t > ts(cleared[k])) ok[k] = t;
    }
    const tries = { ...obj(o.tries) };
    for (const [k, v] of Object.entries(obj(n.tries))) tries[k] = Math.max(Number(v) || 0, Number(tries[k]) || 0);
    const draft = { ...obj(o.draft), ...obj(n.draft) };
    for (const k of Object.keys(cleared)) if (nWins(k)) {
      if (k in obj(n.tries)) tries[k] = n.tries[k]; else delete tries[k];
      if (k in obj(n.draft)) draft[k] = n.draft[k]; else delete draft[k];
    }
    out.ok = ok; out.tries = tries; out.draft = draft; out.cleared = cleared;
    out.final = obj(n.final);
    const best = betterFinal(betterFinal(o.bestFinal, n.bestFinal), betterFinal(o.final, n.final));
    if (best) out.bestFinal = best; else delete out.bestFinal;
    out._t = Math.max(n._t || 0, o._t || 0);
    return out;
  }
  function stable(x) {
    if (Array.isArray(x)) return "[" + x.map(stable).join(",") + "]";
    if (x && typeof x === "object") return "{" + Object.keys(x).sort().map((k) => JSON.stringify(k) + ":" + stable(x[k])).join(",") + "}";
    return JSON.stringify(x);
  }

  // Progresso: { ok: {id: quando acertou}, tries: {id: n}, draft: {id: texto}, cleared: {id: quando apagou},
  //              final: {startedAt, finishedAt, score, total}, bestFinal, _t: última mudança }
  function store(key) {
    let data;
    try { data = JSON.parse(localStorage.getItem(key) || "{}"); } catch (e) { data = {}; }
    data.ok = data.ok || {}; data.tries = data.tries || {}; data.draft = data.draft || {}; data.final = data.final || {}; data.cleared = data.cleared || {};
    const lab = key.replace(/^etec_lab_/, "");
    const code = syncCode();
    let t = null, ct = null, busy = false, again = false, first = true, touched = false;
    const writeLocal = () => { try { localStorage.setItem(key, JSON.stringify(data)); } catch (e) {} };
    const stamp = () => { data._t = Date.now(); };

    // indicador ☁️ na barra de cima
    let pill = null;
    function cloud(st) {
      if (!pill) {
        const theme = document.getElementById("themeBtn");
        if (!theme || !theme.parentNode) return;
        pill = document.createElement("span"); pill.className = "pill cloud"; theme.parentNode.insertBefore(pill, theme);
      }
      pill.textContent = st === "ok" ? "☁️✓" : st === "syncing" ? "☁️…" : "☁️⚠";
      pill.title = st === "ok" ? "Progresso salvo na nuvem (o mesmo da plataforma)" : st === "syncing" ? "Salvando na nuvem…" : "Sem conexão: fica salvo neste aparelho e sobe quando a internet voltar";
    }
    function banner() {
      if (document.getElementById("cloudBanner")) return;
      const b = h(`<div id="cloudBanner" class="cloud-banner">☁️ Chegou progresso feito em outro aparelho. <button class="btn">Recarregar</button></div>`);
      b.querySelector("button").onclick = () => location.reload();
      document.body.appendChild(b);
    }
    async function push() {
      if (!code || typeof fetch !== "function") return;
      if (busy) { again = true; return; }
      clearTimeout(ct); ct = null; busy = true; cloud("syncing");
      try {
        const res = await fetch(`${SYNC_API}/p/${code}`, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify({ l: { [lab]: data } }), cache: "no-store" });
        if (!res.ok) throw new Error("HTTP " + res.status);
        const remote = ((await res.json()).l || {})[lab];
        if (remote) {
          const merged = mergeLab(remote, data); // junta também o que foi digitado enquanto a resposta vinha
          const view = (x) => stable({ ok: Object.keys(obj(x.ok)).sort(), draft: x.draft, final: x.final });
          const changed = view(merged) !== view(data);
          for (const k of Object.keys(data)) delete data[k];
          Object.assign(data, merged);
          writeLocal();
          if (changed) {
            let recent = false;
            try { recent = Date.now() - Number(sessionStorage.getItem("lab_reload_" + lab) || 0) < 15000; } catch (e) {}
            if (first && !touched && !recent) { try { sessionStorage.setItem("lab_reload_" + lab, String(Date.now())); } catch (e) {} location.reload(); return; }
            banner();
          }
        }
        cloud("ok");
      } catch (e) {
        cloud("off");
      } finally {
        busy = false; first = false;
        if (again) { again = false; schedule(); }
      }
    }
    function schedule() { clearTimeout(ct); ct = setTimeout(push, 15000); }
    function flush() {
      if (!code || !ct) return;
      clearTimeout(ct); ct = null;
      try {
        const body = JSON.stringify({ l: { [lab]: data } });
        if (navigator.sendBeacon && navigator.sendBeacon(`${SYNC_API}/p/${code}`, body)) return;
        fetch(`${SYNC_API}/p/${code}`, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body, keepalive: true }).catch(() => {});
      } catch (e) {}
    }
    if (typeof document !== "undefined") {
      ["keydown", "input", "click"].forEach((ev) => document.addEventListener(ev, () => { touched = true; }, true));
      document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flush(); else push(); });
      window.addEventListener("pagehide", flush);
      window.addEventListener("online", () => push());
      setTimeout(push, 300);
    }

    const api = {
      data,
      save() { stamp(); clearTimeout(t); t = setTimeout(writeLocal, 150); schedule(); },
      saveNow() { stamp(); writeLocal(); schedule(); },
      mark(id, ok) { data.tries[id] = (data.tries[id] || 0) + 1; if (ok) data.ok[id] = Date.now(); api.save(); },
      reset(ids) { const now = Date.now(); for (const id of ids) { delete data.ok[id]; delete data.tries[id]; delete data.draft[id]; data.cleared[id] = now; } api.saveNow(); },
      sync: push,
    };
    return api;
  }

  // ---------- cores de sintaxe (estilo VS Code), sem depender de biblioteca externa
  const SQL_KW = new Set("select from where and or not in is null like between order by asc desc group having limit offset distinct as join inner left right outer full cross on insert into values update set delete create table database drop alter add column primary key foreign references unique default auto_increment check constraint index view if exists use show tables databases describe desc columns union all case when then else end engine cascade modify change rename to truncate".split(" "));
  const SQL_TYPE = new Set("int integer smallint bigint tinyint decimal numeric float double real char varchar text date datetime time timestamp boolean bool enum blob".split(" "));
  const SQL_FN = new Set("count sum avg max min now curdate upper lower length concat round year month day coalesce ifnull substring trim".split(" "));
  const CS_KW = new Set("using namespace class static void public private protected internal new return true false null var const readonly this base struct enum get set out ref params is as typeof".split(" "));
  const CS_CTRL = new Set("if else for foreach in while do switch case default break continue try catch finally throw return".split(" "));
  const CS_TYPE = new Set("int double float decimal string bool char long short byte object".split(" "));

  function span(cls, txt) { return cls ? `<span class="tk-${cls}">${esc(txt)}</span>` : esc(txt); }

  // Percorre o texto com uma lista de [regex, classe ou função(texto, resto) -> classe].
  function scan(code, rules) {
    let out = "", i = 0;
    outer: while (i < code.length) {
      for (const [re, cls] of rules) {
        re.lastIndex = i;
        const m = re.exec(code);
        if (m && m.index === i && m[0].length) {
          const c = typeof cls === "function" ? cls(m[0], code.slice(i + m[0].length)) : cls;
          out += span(c, m[0]); i += m[0].length; continue outer;
        }
      }
      out += esc(code[i]); i++;
    }
    return out;
  }

  function hlSql(code) {
    return scan(code, [
      [/--[^\n]*|#[^\n]*|\/\*[\s\S]*?(\*\/|$)/y, "com"],
      [/'(?:[^'\\]|\\.|'')*'?|"(?:[^"\\]|\\.)*"?/y, "str"],
      [/\d+(?:\.\d+)?/y, "num"],
      [/`[^`]*`?/y, "var"],
      [/[A-Za-z_][\w]*/y, (w, rest) => {
        const l = w.toLowerCase();
        if (SQL_FN.has(l) && /^\s*\(/.test(rest)) return "fn";
        if (SQL_KW.has(l)) return "kw";
        if (SQL_TYPE.has(l)) return "type";
        return "var";
      }],
      [/<>|!=|>=|<=|[=<>*+\-\/%]/y, "op"],
    ]);
  }

  function hlCs(code) {
    return scan(code, [
      [/\/\/[^\n]*|\/\*[\s\S]*?(\*\/|$)/y, "com"],
      [/\$?@?"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?/y, "str"],
      [/\d+(?:\.\d+)?[fFdDmM]?/y, "num"],
      [/[A-Za-z_]\w*/y, (w, rest) => {
        if (CS_CTRL.has(w)) return "ctrl";
        if (CS_KW.has(w) || CS_TYPE.has(w)) return "kw";
        if (/^\s*\(/.test(rest)) return "fn";
        if (/^[A-Z]/.test(w)) return "type";
        return "var";
      }],
    ]);
  }

  function hlCss(code) {
    let out = "", depth = 0, i = 0;
    const inside = [
      [/\/\*[\s\S]*?(\*\/|$)/y, "com"],
      [/"[^"\n]*"?|'[^'\n]*'?/y, "str"],
      [/[a-zA-Z-]+(?=\s*:)/y, "prop"],
      [/#[0-9a-fA-F]{3,8}\b/y, "num"],
      [/-?\d*\.?\d+(?:px|em|rem|%|vh|vw|fr|s|deg)?/y, "num"],
      [/!important/y, "kw"],
      [/[a-zA-Z-]+(?=\()/y, "fn"],
      [/[a-zA-Z-]+/y, "val"],
    ];
    const outside = [
      [/\/\*[\s\S]*?(\*\/|$)/y, "com"],
      [/@[a-zA-Z-]+/y, "kw"],
      [/[.#][\w-]+/y, "sel"],
      [/::?[\w-]+/y, "sel"],
      [/\d+(?:px|em|rem|%)?/y, "num"],
      [/[a-zA-Z][\w-]*(?=\s*:)/y, "prop"],
      [/[a-zA-Z][\w-]*/y, "tag"],
    ];
    outer: while (i < code.length) {
      const ch = code[i];
      if (ch === "{") { depth++; out += "{"; i++; continue; }
      if (ch === "}") { depth = Math.max(0, depth - 1); out += "}"; i++; continue; }
      // dentro de @media { ... } os seletores continuam sendo seletores: só é "declaração" se não houver { antes do próximo ; ou }
      let decl = depth > 0;
      if (decl) { const rest = code.slice(i); const a = rest.search(/[{]/), b = rest.search(/[;}]/); if (a !== -1 && (b === -1 || a < b)) decl = false; }
      for (const [re, cls] of decl ? inside : outside) {
        re.lastIndex = i; const m = re.exec(code);
        if (m && m.index === i && m[0].length) { out += span(cls, m[0]); i += m[0].length; continue outer; }
      }
      out += esc(ch); i++;
    }
    return out;
  }

  function hlHtml(code) {
    let out = "", i = 0;
    while (i < code.length) {
      if (code.startsWith("<!--", i)) { const e = code.indexOf("-->", i); const j = e === -1 ? code.length : e + 3; out += span("com", code.slice(i, j)); i = j; continue; }
      if (code[i] === "<" && /[a-zA-Z!\/]/.test(code[i + 1] || "")) {
        const m = /^<(\/?)([!a-zA-Z][\w-]*)/.exec(code.slice(i));
        out += span("punc", "<" + m[1]) + span("tag", m[2]); i += m[0].length;
        const tagName = m[2].toLowerCase(), closing = !!m[1];
        while (i < code.length && code[i] !== ">" && code[i] !== "<") {
          const rest = code.slice(i);
          let a;
          if ((a = /^\s+/.exec(rest))) { out += esc(a[0]); }
          else if ((a = /^"[^"]*"?|^'[^']*'?/.exec(rest))) { out += span("str", a[0]); }
          else if ((a = /^=/.exec(rest))) { out += span("punc", "="); }
          else if ((a = /^[^\s=>"'<\/]+/.exec(rest))) { out += span("attr", a[0]); }
          else { a = [rest[0]]; out += span("punc", a[0]); }
          i += a[0].length;
        }
        if (code[i] === ">") { out += span("punc", ">"); i++; }
        if (!closing && (tagName === "style" || tagName === "script")) {
          const end = code.toLowerCase().indexOf("</" + tagName, i), j = end === -1 ? code.length : end;
          out += tagName === "style" ? hlCss(code.slice(i, j)) : esc(code.slice(i, j)); i = j;
        }
        continue;
      }
      if (code[i] === "&") { const m = /^&#?\w+;/.exec(code.slice(i)); if (m) { out += span("num", m[0]); i += m[0].length; continue; } }
      const n = code.slice(i).search(/<|&/); const j = n <= 0 ? (n === 0 ? i + 1 : code.length) : i + n;
      out += esc(code.slice(i, j)); i = j;
    }
    return out;
  }

  const HL = { sql: hlSql, cs: hlCs, css: hlCss, html: hlHtml };
  function hl(code, lang) { const f = HL[lang]; return f ? f(String(code)) : esc(code); }

  // Pinta um <pre> estático (exemplos, soluções).
  function paint(pre, lang) { if (!pre || !HL[lang]) return pre; pre.innerHTML = hl(pre.textContent, lang); pre.classList.add("hl"); return pre; }

  // Pinta sozinho todo elemento que aparecer na página e casar com o seletor: { "pre.cs": "cs", ... }.
  // Elementos com outros elementos dentro (ex.: lacunas com <input>) ficam como estão.
  function autoPaint(map) {
    const run = () => {
      for (const sel in map) document.querySelectorAll(sel).forEach((el) => { if (!el.classList.contains("hl") && !el.firstElementChild) paint(el, map[sel]); });
    };
    run();
    let q = false;
    new MutationObserver(() => { if (!q) { q = true; requestAnimationFrame(() => { q = false; run(); }); } }).observe(document.body, { childList: true, subtree: true });
  }

  // ---------- editor do VS Code (Monaco) com Emmet, carregado do CDN só quando precisa
  const MONACO = "https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min";
  const EMMET = "https://cdn.jsdelivr.net/npm/emmet-monaco-es@5.7.0/dist/emmet-monaco.min.js";
  let monacoP = null;
  function loadScript(src) {
    return new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  }
  function loadMonaco() {
    if (monacoP) return monacoP;
    const load = (async () => {
      window.MonacoEnvironment = { getWorkerUrl: () => "data:text/javascript;charset=utf-8," + encodeURIComponent(`self.MonacoEnvironment={baseUrl:"${MONACO}/"};importScripts("${MONACO}/vs/base/worker/workerMain.js");`) };
      await loadScript(MONACO + "/vs/loader.js");
      window.require.config({ paths: { vs: MONACO + "/vs" } });
      const monaco = await new Promise((ok, no) => window.require(["vs/editor/editor.main"], () => ok(window.monaco), no));
      try { await loadScript(EMMET); window.emmetMonaco.emmetHTML(monaco, ["html"], { tokenizer: "standard" }); window.emmetMonaco.emmetCSS(monaco, ["css"], { tokenizer: "standard" }); } catch (e) {}
      return monaco;
    })();
    monacoP = Promise.race([load, new Promise((_, no) => setTimeout(() => no(new Error("tempo esgotado")), 25000))]);
    monacoP.catch(() => {});
    return monacoP;
  }
  // Celular/tablet: o Monaco é ruim com teclado de toque; fica o editor simples com cores.
  const canVs = () => !!window.matchMedia && !matchMedia("(pointer: coarse)").matches && !/[?&]simples\b/.test(location.search);

  // Editor: Tab = 2 espaços, Ctrl/Cmd+Enter = executar. Com lang, ganha cores por trás do texto.
  function editor(ta, onRun, lang, vscode) {
    ta.setAttribute("spellcheck", "false");
    ta.setAttribute("autocapitalize", "off");
    ta.setAttribute("autocomplete", "off");
    ta.setAttribute("translate", "no");
    ta.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); onRun && onRun(); return; }
      if (e.key === "Tab" && !e.shiftKey) {
        e.preventDefault();
        const s = ta.selectionStart, en = ta.selectionEnd;
        ta.value = ta.value.slice(0, s) + "  " + ta.value.slice(en);
        ta.selectionStart = ta.selectionEnd = s + 2;
        ta.dispatchEvent(new Event("input"));
      }
    });
    if (!lang || !HL[lang] || !ta.parentNode) return;
    const wrap = document.createElement("div");
    wrap.className = "cm-wrap";
    const pre = document.createElement("pre");
    pre.className = "cm-hl notranslate " + ta.className.replace(/\bcode\b/, "");
    pre.setAttribute("aria-hidden", "true");
    ta.parentNode.insertBefore(wrap, ta);
    wrap.appendChild(pre); wrap.appendChild(ta);
    ta.classList.add("cm-on");
    const proto = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value");
    const grow = () => {
      ta.style.height = "auto";
      ta.style.height = ta.scrollHeight + (ta.offsetHeight - ta.clientHeight) + "px";
    };
    const render = () => {
      const v = proto.get.call(ta);
      pre.innerHTML = hl(v, lang) + "\n";
      grow();
      pre.scrollLeft = ta.scrollLeft; pre.scrollTop = ta.scrollTop;
    };
    let vs = null, syncing = false;
    // ta.value = "..." feito pelo código (ver solução, recomeçar) também repinta.
    Object.defineProperty(ta, "value", { configurable: true, get() { return proto.get.call(ta); }, set(v) {
      proto.set.call(ta, v); render();
      if (vs && vs.getValue() !== String(v)) { syncing = true; vs.setValue(String(v)); syncing = false; }
    } });
    ta.addEventListener("input", render);
    ta.addEventListener("scroll", () => { pre.scrollLeft = ta.scrollLeft; pre.scrollTop = ta.scrollTop; });
    render();
    // altura certa quando o editor aparece na tela (largura conhecida)
    if (window.ResizeObserver) new ResizeObserver(() => grow()).observe(wrap);

    // Troca pelo editor do VS Code quando o editor aparece na tela. O textarea continua sendo a "fonte da verdade".
    if (!vscode || !canVs() || !window.IntersectionObserver) return;
    const upgrade = () => loadMonaco().then((monaco) => {
      if (vs) return;
      const minH = Math.max(parseInt(getComputedStyle(ta).minHeight, 10) || 110, 110);
      const host = document.createElement("div");
      host.className = "vs-host notranslate";
      host.setAttribute("translate", "no");
      wrap.parentNode.insertBefore(host, wrap);
      wrap.style.display = "none";
      vs = monaco.editor.create(host, {
        value: proto.get.call(ta), language: lang, theme: "vs-dark", placeholder: ta.getAttribute("placeholder") || "",
        fontSize: lang === "sql" ? 15 : 14, tabSize: 2, insertSpaces: true, wordWrap: "on", minimap: { enabled: false },
        scrollBeyondLastLine: false, automaticLayout: true, fixedOverflowWidgets: true, lineNumbersMinChars: 3,
        padding: { top: 8, bottom: 8 }, scrollbar: { alwaysConsumeMouseWheel: false, vertical: "hidden" },
        overviewRulerLanes: 0, hideCursorInOverviewRuler: true, renderLineHighlight: "line", contextmenu: true,
        quickSuggestions: { other: true, comments: false, strings: lang !== "html" }, suggest: { showWords: true },
      });
      const fit = () => { host.style.height = Math.max(minH, Math.min(vs.getContentHeight(), 1200)) + "px"; vs.layout(); };
      vs.onDidContentSizeChange(fit); fit();
      vs.onDidChangeModelContent(() => { if (syncing) return; proto.set.call(ta, vs.getValue()); ta.dispatchEvent(new Event("input")); });
      vs.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => { onRun && onRun(); });
      // Como no VS Code: ao digitar o ">" de uma tag de abertura, a tag de fechamento aparece sozinha.
      if (lang === "html") {
        const VOID = new Set("area base br col embed hr img input link meta source track wbr".split(" "));
        let closing = false;
        vs.onDidChangeModelContent((ev) => {
          if (syncing || closing) return;
          const ch = ev.changes[ev.changes.length - 1];
          if (!ch || ch.text !== ">") return;
          const model = vs.getModel(), pos = vs.getPosition(), ln = pos.lineNumber;
          const line = model.getLineContent(ln), before = line.slice(0, pos.column - 1), after = line.slice(pos.column - 1);
          const m = /<([a-zA-Z][\w-]*)(?:\s[^<>]*)?>$/.exec(before);
          if (!m || /\/>$/.test(before) || VOID.has(m[1].toLowerCase()) || after.startsWith("</" + m[1])) return;
          // fora do evento de mudança (editar dentro dele confunde o Monaco)
          Promise.resolve().then(() => {
            const p2 = vs.getPosition();
            if (!p2 || p2.lineNumber !== ln || p2.column !== pos.column || model.getLineContent(ln).slice(0, pos.column - 1) !== before) return;
            closing = true;
            vs.executeEdits("fecha-tag", [{ range: new monaco.Range(ln, pos.column, ln, pos.column), text: `</${m[1]}>` }], [new monaco.Selection(ln, pos.column, ln, pos.column)]);
            closing = false;
          });
        });
      }
    }).catch(() => { /* sem internet para o CDN: fica o editor simples */ });
    const io = new IntersectionObserver((ents) => { if (ents.some((e) => e.isIntersecting)) { io.disconnect(); upgrade(); } }, { rootMargin: "400px" });
    io.observe(wrap);
  }

  // Cronômetro do teste final (continua contando se a página for recarregada).
  function timer(bar, startedAt, minutes, onEnd) {
    let iv = null;
    function tick() {
      const left = Math.round((startedAt + minutes * 60000 - Date.now()) / 1000);
      const a = Math.abs(left), mm = String(Math.floor(a / 60)).padStart(2, "0"), ss = String(a % 60).padStart(2, "0");
      bar.classList.add("on");
      if (left >= 0) { bar.classList.remove("late"); bar.textContent = `⏱️ Teste final: faltam ${mm}:${ss}`; }
      else { bar.classList.add("late"); bar.textContent = `⏱️ Tempo esgotado há ${mm}:${ss}. Na prova você teria parado aqui. Termine e clique em "Terminar teste".`; if (onEnd) { onEnd(); onEnd = null; } }
    }
    tick(); iv = setInterval(tick, 1000);
    return { stop() { clearInterval(iv); bar.classList.remove("on"); } };
  }

  function tableHtml(set, cap) {
    if (!set) return "";
    const head = set.columns.map((c) => `<th>${esc(c)}</th>`).join("");
    const rows = set.values.slice(0, 200).map((r) => "<tr>" + r.map((v) => v === null || v === undefined ? '<td class="null">NULL</td>' : `<td>${esc(typeof v === "number" ? +v.toFixed(4) : v)}</td>`).join("") + "</tr>").join("");
    const more = set.values.length > 200 ? `<div class="muted">… e mais ${set.values.length - 200} linhas</div>` : "";
    const empty = set.values.length ? "" : `<div class="muted">(nenhuma linha)</div>`;
    return `<div class="res">${cap ? `<div class="cap">${cap}</div>` : ""}<table class="grid"><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table>${empty}${more}</div>`;
  }

  function h(html) { const d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstElementChild; }

  window.Lab = { esc, initTheme, store, editor, timer, tableHtml, h, hl, paint, autoPaint };
})();
