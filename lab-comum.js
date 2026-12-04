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

  // Progresso: { ok: {id: true}, tries: {id: n}, draft: {id: texto}, final: {startedAt, finishedAt, score, total} }
  function store(key) {
    let data;
    try { data = JSON.parse(localStorage.getItem(key) || "{}"); } catch (e) { data = {}; }
    data.ok = data.ok || {}; data.tries = data.tries || {}; data.draft = data.draft || {}; data.final = data.final || {};
    let t = null;
    const api = {
      data,
      save() { clearTimeout(t); t = setTimeout(() => { try { localStorage.setItem(key, JSON.stringify(data)); } catch (e) {} }, 150); },
      saveNow() { try { localStorage.setItem(key, JSON.stringify(data)); } catch (e) {} },
      mark(id, ok) { data.tries[id] = (data.tries[id] || 0) + 1; if (ok) data.ok[id] = true; api.save(); },
      reset(ids) { for (const id of ids) { delete data.ok[id]; delete data.tries[id]; delete data.draft[id]; } api.saveNow(); },
    };
    return api;
  }

  // Editor: Tab = 2 espaços, Ctrl/Cmd+Enter = executar.
  function editor(ta, onRun) {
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

  window.Lab = { esc, initTheme, store, editor, timer, tableHtml, h };
})();
