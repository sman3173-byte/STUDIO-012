/* STUDIO 012 — 웹북 (10장 포트폴리오 PDF → 20쪽 책, 외부 라이브러리 없이 CSS 3D로 넘김)
   페이지 이미지: assets/book/page-01.jpg ~ page-20.jpg
   PDF가 바뀌면 tools/make_book.py 를 다시 실행하고 아래 TOTAL 을 쪽수에 맞추세요.   */
(function () {
  /* 책 목록 — 주소 book.html?b=yeoji 로 다른 책을 엽니다.
     pages: 앞뒤 빈 쪽(null)을 포함한 쪽 목록 (반드시 짝수). ratio: 한 쪽 가로/세로 */
  const num = (dir, n) => `assets/book/${dir}page-${String(n).padStart(2, "0")}.jpg`;
  const BOOKS = {
    main:  { label: "Portfolio", note: "2024 – 2025", title: "Touching Emotions, Selected Works 2024 – 2025", ratio: 1323 / 1871,
             pages: Array.from({ length: 20 }, (_, i) => num("", i + 1)) },
    // 여지: A3 세로 60쪽 단면 PDF. 1쪽(표지)은 오른쪽에 혼자, 2–3쪽부터 펼침면
    yeoji: { label: "여지 餘地", note: "2026 · Studio 6", title: "여지 餘地 — The Margin, A 21st Century Monastery · 2026", ratio: 1331 / 1901,
             pages: [null, ...Array.from({ length: 60 }, (_, i) => num("yeoji/", i + 1)), null] }
  };
  const key = BOOKS[new URLSearchParams(location.search).get("b")] ? new URLSearchParams(location.search).get("b") : "main";
  const B = BOOKS[key];
  /* 책 카테고리 탭 — BOOKS 에 책을 추가하면 탭도 자동으로 생깁니다 */
  const tabs = document.getElementById("book-tabs");
  if (tabs) tabs.innerHTML = Object.entries(BOOKS).map(([k, b]) =>
    `<a href="book.html${k === "main" ? "" : "?b=" + k}"${k === key ? ' aria-current="page"' : ""}>${b.label}<small>${b.note}</small></a>`).join("");
  const head = document.querySelector(".book-head h1"); if (head) head.textContent = B.title;
  if (B !== BOOKS.main) document.title = B.title.split(" — ")[0] + " — STUDIO 012";
  const PAGES = B.pages, TOTAL = PAGES.length;   // 반드시 짝수
  const pg = n => PAGES[n - 1];
  const el = document.getElementById("book"), count = document.getElementById("book-count");
  const SHEETS = TOTAL / 2 - 1;                  // 넘어가는 종이 장수
  const REAL = PAGES.map((u, i) => u ? i + 1 : 0).filter(Boolean);   // 한 쪽씩 볼 때는 빈 쪽 제외
  let spread = 0, single = 0, mode = null;

  function face(n, cls) { if (!pg(n)) return `<div class="face blank ${cls}"></div>`; return `<div class="face ${cls}"><img src="${pg(n)}" alt="포트폴리오 ${n}쪽" draggable="false" ${n > 4 ? 'loading="lazy"' : ""}></div>`; }

  function buildSpread() {
    let h = `<div class="base left">${face(1, "")}</div><div class="base right">${face(TOTAL, "")}</div>`;
    for (let i = 0; i < SHEETS; i++) h += `<div class="sheet" data-i="${i}">${face(2 * i + 2, "front")}${face(2 * i + 3, "back")}</div>`;
    el.innerHTML = h + `<div class="spine"></div>`;
    el.className = "book is-spread";
  }
  function buildSingle() {
    el.innerHTML = `<div class="track">${REAL.map(n => `<div class="leaf">${face(n, "")}</div>`).join("")}</div>`;
    el.className = "book is-single";
  }

  function render() {
    if (mode === "spread") {
      el.querySelectorAll(".sheet").forEach(s => {
        const i = +s.dataset.i, flipped = i < spread;
        s.classList.toggle("flipped", flipped);
        s.style.zIndex = flipped ? 10 + i : 10 + (SHEETS - i);
      });
      const shown = [2 * spread + 1, 2 * spread + 2].filter(n => pg(n)).map(n => REAL.indexOf(n) + 1);
      count.textContent = `${shown.join("–")} / ${REAL.length}`;
    } else {
      el.querySelector(".track").style.transform = `translateX(${-single * 100}%)`;
      count.textContent = `${single + 1} / ${REAL.length}`;
    }
  }
  function go(d) {
    if (mode === "spread") spread = Math.max(0, Math.min(SHEETS, spread + d));
    else single = Math.max(0, Math.min(REAL.length - 1, single + d));
    render();
  }

  function layout() {
    const m = innerWidth > 820 ? "spread" : "single";
    const availH = innerHeight - 250, availW = Math.min(1500, el.parentElement.clientWidth - 2 * parseFloat(getComputedStyle(el.parentElement).paddingLeft));
    const ratio = B.ratio;
    if (m !== mode) {
      if (m === "single") single = mode === "spread" ? Math.max(0, REAL.findIndex(n => n >= 2 * spread + 1)) : 0;
      else spread = Math.floor((REAL[single] - 1) / 2);
      mode = m; m === "spread" ? buildSpread() : buildSingle();
    }
    const pageW = Math.min(mode === "spread" ? availW / 2 : availW, availH * ratio);
    el.style.width = (mode === "spread" ? pageW * 2 : pageW) + "px";
    el.style.height = pageW / ratio + "px";
    render();
  }

  document.getElementById("book-prev").onclick = () => go(-1);
  document.getElementById("book-next").onclick = () => go(1);
  addEventListener("keydown", e => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); });
  el.addEventListener("click", e => { const r = el.getBoundingClientRect(); go(e.clientX - r.left > r.width / 2 ? 1 : -1); });
  let sx = null;
  el.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
  el.addEventListener("touchend", e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); sx = null; });
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(layout, 100); });
  layout();
})();
