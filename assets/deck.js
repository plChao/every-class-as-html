/* ============================================================
   課堂投影片：播放引擎
   用法：<main class="deck" data-footer="頁尾文字" data-home="../../">
           <section class="slide" data-title="清單上的名稱">…</section>
         </main>
   ============================================================ */

(() => {
  const deck = document.querySelector(".deck");
  if (!deck) return;

  const slides = Array.from(deck.querySelectorAll(":scope > .slide"));
  const total = slides.length;
  let current = 0;

  /* ---------- 縮放 ---------- */
  const fit = () => {
    const scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    document.documentElement.style.setProperty("--scale", scale);
  };
  fit();
  window.addEventListener("resize", fit);

  /* ---------- 頁尾 ---------- */
  const footer = deck.dataset.footer;
  slides.forEach((slide, i) => {
    if (slide.classList.contains("cover") || slide.classList.contains("section") || slide.dataset.nofoot !== undefined) return;
    const foot = document.createElement("div");
    foot.className = "slide-foot";
    foot.innerHTML = `<span>${footer || ""}</span><span class="pn">${i + 1} / ${total}</span>`;
    slide.appendChild(foot);
  });

  /* ---------- 操作介面 ---------- */
  const progress = document.createElement("div");
  progress.className = "progress";

  const home = deck.dataset.home;
  const hud = document.createElement("div");
  hud.className = "hud";
  hud.innerHTML = `
    ${home ? `<a href="${home}" title="回課程目錄">⌂</a>` : ""}
    <button data-act="toc" title="頁面清單（O）">☰</button>
    <button data-act="prev" title="上一步（←）">‹</button>
    <span class="count"></span>
    <button data-act="next" title="下一步（→）">›</button>
    <button data-act="full" title="全螢幕（F）">⛶</button>`;

  const toc = document.createElement("nav");
  toc.className = "toc";
  const titleOf = (slide, i) =>
    slide.dataset.title ||
    (slide.querySelector("h1, h2") && slide.querySelector("h1, h2").textContent.trim()) ||
    `第 ${i + 1} 頁`;
  toc.innerHTML = `
    <h2>頁面清單</h2>
    <ol>${slides.map((s, i) => `<li><button data-go="${i}"><span class="n">${i + 1}</span><span>${titleOf(s, i)}</span></button></li>`).join("")}</ol>
    <div class="keys">
      <kbd>→</kbd><kbd>空白</kbd> 下一步　<kbd>←</kbd> 上一步<br>
      <kbd>Home</kbd><kbd>End</kbd> 第一頁／最後一頁<br>
      <kbd>F</kbd> 全螢幕　<kbd>O</kbd> 頁面清單　<kbd>B</kbd> 黑屏
    </div>`;

  const blank = document.createElement("div");
  blank.className = "blank-screen";

  document.body.append(progress, hud, toc, blank);

  const countEl = hud.querySelector(".count");
  const tocButtons = Array.from(toc.querySelectorAll("[data-go]"));

  /* ---------- 換頁與逐步出現 ---------- */
  const stepsOf = (i) => Array.from(slides[i].querySelectorAll(".step"));

  const render = () => {
    countEl.textContent = `${current + 1} / ${total}`;
    progress.style.width = total > 1 ? `${(current / (total - 1)) * 100}%` : "100%";
    tocButtons.forEach((b, i) => b.classList.toggle("current", i === current));
    history.replaceState(null, "", `#${current + 1}`);
  };

  const go = (i, showAllSteps = false) => {
    current = Math.max(0, Math.min(total - 1, i));
    slides.forEach((s, k) => {
      s.classList.toggle("active", k === current);
      s.setAttribute("aria-hidden", k === current ? "false" : "true");
    });
    stepsOf(current).forEach((el) => el.classList.toggle("shown", showAllSteps));
    render();
  };

  const next = () => {
    const hidden = stepsOf(current).filter((el) => !el.classList.contains("shown"));
    if (hidden.length) hidden[0].classList.add("shown");
    else if (current < total - 1) go(current + 1);
  };

  const prev = () => {
    const shown = stepsOf(current).filter((el) => el.classList.contains("shown"));
    if (shown.length) shown[shown.length - 1].classList.remove("shown");
    else if (current > 0) go(current - 1, true);
  };

  const toggleFull = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(() => {});
  };

  const toggleToc = (open) => document.body.classList.toggle("toc-open", open);

  /* ---------- 事件 ---------- */
  hud.addEventListener("click", (e) => {
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (act === "next") next();
    if (act === "prev") prev();
    if (act === "full") toggleFull();
    if (act === "toc") toggleToc();
  });

  toc.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-go]");
    if (!btn) return;
    go(Number(btn.dataset.go), true);
    toggleToc(false);
  });

  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest("input, textarea, [contenteditable]")) return;

    if (document.body.classList.contains("blank") && !["b", "B", "."].includes(e.key)) {
      document.body.classList.remove("blank");
      return;
    }

    switch (e.key) {
      case "ArrowRight": case "ArrowDown": case "PageDown": case " ": case "Enter":
        e.preventDefault(); next(); break;
      case "ArrowLeft": case "ArrowUp": case "PageUp": case "Backspace":
        e.preventDefault(); prev(); break;
      case "Home": go(0); break;
      case "End": go(total - 1, true); break;
      case "f": case "F": toggleFull(); break;
      case "o": case "O": case "m": case "M": toggleToc(); break;
      case "b": case "B": case ".": document.body.classList.toggle("blank"); break;
      case "Escape": toggleToc(false); break;
    }
  });

  // 點畫面：右側下一步、左側四分之一上一步（點連結、按鈕或正在選字時不動作）
  deck.addEventListener("click", (e) => {
    if (e.target.closest("a, button, input, textarea, .no-advance")) return;
    if (String(window.getSelection())) return;
    if (document.body.classList.contains("toc-open")) { toggleToc(false); return; }
    if (e.clientX < window.innerWidth / 4) prev();
    else next();
  });

  // 觸控滑動
  let touchX = null;
  deck.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  deck.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
    touchX = null;
  });

  // 滑鼠移動時暫時顯示操作列
  let hudTimer;
  document.addEventListener("mousemove", () => {
    document.body.classList.add("show-hud");
    clearTimeout(hudTimer);
    hudTimer = setTimeout(() => document.body.classList.remove("show-hud"), 1800);
  });

  /* ---------- 網址 #頁碼 ---------- */
  const fromHash = () => {
    const n = parseInt(location.hash.slice(1), 10);
    return Number.isFinite(n) ? n - 1 : 0;
  };
  window.addEventListener("hashchange", () => {
    const i = fromHash();
    if (i !== current) go(i, true);
  });

  go(fromHash(), fromHash() > 0);
})();
