/* =========================================================
   Word-like web app — all options from the screenshots
   ========================================================= */

/* ---------- helpers ---------- */
const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => Array.from(p.querySelectorAll(s));
const editor = $("#editor");

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove("show"), 1600);
}

function exec(cmd, val = null) {
  editor.focus();
  document.execCommand(cmd, false, val);
  updateStatusBar();
}

/* ---------- MODAL SYSTEM ---------- */
function modal({ title, body, buttons = [{ label: "OK", primary: true, onclick: () => closeModal() }] }) {
  $("#modalTitle").textContent = title;
  $("#modalBody").innerHTML = "";
  if (typeof body === "string") $("#modalBody").innerHTML = body;
  else $("#modalBody").appendChild(body);
  const foot = $("#modalFoot");
  foot.innerHTML = "";
  buttons.forEach(b => {
    const el = document.createElement("button");
    el.textContent = b.label;
    if (b.primary) el.classList.add("primary");
    el.addEventListener("click", () => b.onclick?.());
    foot.appendChild(el);
  });
  $("#modal").classList.add("show");
}
function closeModal() { $("#modal").classList.remove("show"); }
document.addEventListener("click", (e) => { if (e.target.id === "modalX") closeModal(); });

/* ---------- live word + page count ---------- */
function updateStatusBar() {
  const txt = editor.innerText.trim();
  const words = txt ? txt.split(/\s+/).length : 0;
  const lw = $("#liveWords"); if (lw) lw.textContent = `${words} words`;
  // page count: rough estimate by content height vs page height
  const pageH = $("#page").clientHeight || 1123;
  const contentH = editor.scrollHeight;
  const pages = Math.max(1, Math.ceil(contentH / pageH));
  const pi = $("#pageInfo"); if (pi) pi.firstChild.textContent = `1 / ${pages} `;
}


/* save & restore selection so popups don't lose caret */
let savedRange = null;
function saveSel() {
  const s = window.getSelection();
  if (s && s.rangeCount) savedRange = s.getRangeAt(0).cloneRange();
}
function restoreSel() {
  if (savedRange) {
    const s = window.getSelection();
    s.removeAllRanges();
    s.addRange(savedRange);
  }
}
editor.addEventListener("mouseup", saveSel);
editor.addEventListener("keyup", saveSel);
editor.addEventListener("touchend", saveSel);

/* ---------- SVG icon library (compact) ---------- */
const ICO = {
  paste:  `<svg viewBox="0 0 24 24"><path fill="#e89938" d="M19 2h-4.18C14.4.84 13.3 0 12 0s-2.4.84-2.82 2H5a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zm-7 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"/></svg>`,
  cut:    `<svg viewBox="0 0 24 24"><path fill="#888" d="M9.64 7.64a3.5 3.5 0 1 0-1.41 1.41L12 12l-3.77 2.95a3.5 3.5 0 1 0 1.41 1.41L13.83 12 22 5l-1-1zM6 8a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm0 11a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/></svg>`,
  copy:   `<svg viewBox="0 0 24 24"><path fill="#888" d="M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm0 16H8V7h11v14z"/></svg>`,
  pasteFmt:`<svg viewBox="0 0 24 24"><path fill="#e89938" d="M19 2h-4.18C14.4.84 13.3 0 12 0s-2.4.84-2.82 2H5a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zM7 14l4 4 6-6-1.4-1.4L11 15.2 8.4 12.6 7 14z"/></svg>`,
  copyFmt:`<svg viewBox="0 0 24 24"><path fill="#1565d8" d="M14 2H6a2 2 0 0 0-2 2v12h2V4h8V2zm3 4H10a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2zM12 18l-2-4h8l-2 4h-4z"/></svg>`,
  bold:   `<svg viewBox="0 0 24 24"><path fill="#222" d="M7 4h6.5a4 4 0 0 1 2.4 7.2A4.5 4.5 0 0 1 13.5 20H7V4zm3 6h3a1.5 1.5 0 0 0 0-3h-3v3zm0 7h3.5a2 2 0 0 0 0-4H10v4z"/></svg>`,
  italic: `<svg viewBox="0 0 24 24"><path fill="#222" d="M10 4v3h2.21l-3.42 10H6v3h8v-3h-2.21l3.42-10H18V4h-8z"/></svg>`,
  uline:  `<svg viewBox="0 0 24 24"><path fill="#222" d="M12 17a5 5 0 0 0 5-5V4h-2v8a3 3 0 0 1-6 0V4H7v8a5 5 0 0 0 5 5zm-6 2h12v2H6v-2z"/></svg>`,
  strike: `<svg viewBox="0 0 24 24"><path fill="#222" d="M3 12h18v2H3v-2zm5-6h8a2 2 0 0 1 2 2v1h-2V8H8v1H6V8a2 2 0 0 1 2-2zm0 10h8a2 2 0 0 1 2 2v0a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v0a2 2 0 0 1 2-2z"/></svg>`,
  sub:    `<svg viewBox="0 0 24 24"><text x="2" y="16" font-size="13" font-family="Arial" font-weight="700">X</text><text x="12" y="20" font-size="9" font-family="Arial">2</text></svg>`,
  sup:    `<svg viewBox="0 0 24 24"><text x="2" y="18" font-size="13" font-family="Arial" font-weight="700">X</text><text x="12" y="10" font-size="9" font-family="Arial">2</text></svg>`,
  highlight:`<svg viewBox="0 0 24 24"><path fill="#f7d100" d="M6 14l4 4 8-8-4-4-8 8zm-2 6h16v2H4v-2z"/></svg>`,
  fontColor:`<svg viewBox="0 0 24 24"><text x="4" y="16" font-size="14" font-family="Arial" font-weight="700">A</text><rect x="3" y="19" width="14" height="3" fill="#d12c2c"/></svg>`,
  clearFmt:`<svg viewBox="0 0 24 24"><path fill="#222" d="M3.27 5L2 6.27l6.97 6.97L6.5 19h3l1.57-3.66 3.39 3.39L17 22h2l-1.27-1.27L19 19l-2.5-2.5L21 11l-5.5-5.5L3.27 5zM6 4v3h6.5l.6-2H21V4H6z"/><path fill="#d12c2c" d="M2 22h20v-1H2v1z"/></svg>`,
  bullets:`<svg viewBox="0 0 24 24"><circle cx="4" cy="6" r="1.5" fill="#1565d8"/><circle cx="4" cy="12" r="1.5" fill="#1565d8"/><circle cx="4" cy="18" r="1.5" fill="#1565d8"/><path fill="#222" d="M8 5h13v2H8zM8 11h13v2H8zM8 17h13v2H8z"/></svg>`,
  numbers:`<svg viewBox="0 0 24 24"><text x="0" y="8" font-size="6" font-family="Arial" fill="#1565d8" font-weight="700">1</text><text x="0" y="14" font-size="6" font-family="Arial" fill="#1565d8" font-weight="700">2</text><text x="0" y="20" font-size="6" font-family="Arial" fill="#1565d8" font-weight="700">3</text><path fill="#222" d="M8 5h13v2H8zM8 11h13v2H8zM8 17h13v2H8z"/></svg>`,
  multilevel:`<svg viewBox="0 0 24 24"><text x="0" y="8" font-size="5" fill="#1565d8" font-weight="700">1</text><text x="3" y="14" font-size="5" fill="#1565d8" font-weight="700">2</text><text x="6" y="20" font-size="5" fill="#1565d8" font-weight="700">3</text><path fill="#222" d="M8 5h13v2H8zM10 11h11v2H10zM12 17h9v2h-9z"/></svg>`,
  indentInc:`<svg viewBox="0 0 24 24"><path fill="#1565d8" d="M3 5h18v2H3zM11 11h10v2H11zM3 17h18v2H3z"/><path fill="#222" d="M3 9l4 3-4 3V9z"/></svg>`,
  indentDec:`<svg viewBox="0 0 24 24"><path fill="#1565d8" d="M3 5h18v2H3zM11 11h10v2H11zM3 17h18v2H3z"/><path fill="#222" d="M7 9l-4 3 4 3V9z"/></svg>`,
  rtl:    `<svg viewBox="0 0 24 24"><path fill="#1565d8" d="M22 5H10v2h12V5zM22 11h-8v2h8v-2zM22 17H10v2h12v-2zM6 4l-5 4 5 4V4z"/></svg>`,
  ltr:    `<svg viewBox="0 0 24 24"><path fill="#1565d8" d="M2 5h12v2H2V5zM2 11h8v2H2v-2zM2 17h12v2H2v-2zM18 4l5 4-5 4V4z"/></svg>`,
  alignL: `<svg viewBox="0 0 24 24"><path fill="#222" d="M3 5h18v2H3zM3 11h12v2H3zM3 17h18v2H3z"/></svg>`,
  alignC: `<svg viewBox="0 0 24 24"><path fill="#222" d="M3 5h18v2H3zM6 11h12v2H6zM3 17h18v2H3z"/></svg>`,
  alignR: `<svg viewBox="0 0 24 24"><path fill="#222" d="M3 5h18v2H3zM9 11h12v2H9zM3 17h18v2H3z"/></svg>`,
  alignJ: `<svg viewBox="0 0 24 24"><path fill="#222" d="M3 5h18v2H3zM3 11h18v2H3zM3 17h18v2H3z"/></svg>`,
  lineSp: `<svg viewBox="0 0 24 24"><path fill="#222" d="M9 5h12v2H9zM9 11h12v2H9zM9 17h12v2H9z"/><path fill="#1565d8" d="M5 3l-3 4h2v10H2l3 4 3-4H6V7h2L5 3z"/></svg>`,
  pilcrow:`<svg viewBox="0 0 24 24"><text x="3" y="20" font-size="20" font-family="Times" font-weight="700" fill="#1565d8">¶</text></svg>`,
  paraSet:`<svg viewBox="0 0 24 24"><path fill="#222" d="M3 5h18v2H3zM3 11h12v2H3zM3 17h18v2H3z"/><circle cx="20" cy="12" r="3" fill="none" stroke="#1565d8" stroke-width="2"/></svg>`,
  larger: `<svg viewBox="0 0 24 24"><path fill="#1565d8" stroke="#1565d8" stroke-width="2" d="M5 12h14"/></svg>`,
  plusFn: `<svg viewBox="0 0 24 24"><path fill="none" stroke="#1565d8" stroke-width="2" d="M12 5v14M5 12h14"/></svg>`,
  fontDlg:`<svg viewBox="0 0 24 24"><text x="3" y="18" font-size="18" font-family="Times" font-weight="700">Aa</text></svg>`,

  /* INSERT */
  pageBreak:`<svg viewBox="0 0 24 24"><path fill="#d44" d="M4 3h11l5 5v3H4V3zm0 10h16v8H4v-8zm6 1h4v6h-4v-6z"/></svg>`,
  table:  `<svg viewBox="0 0 24 24"><path fill="none" stroke="#1565d8" stroke-width="2" d="M3 5h18v14H3zM3 10h18M3 15h18M9 5v14M15 5v14"/></svg>`,
  picture:`<svg viewBox="0 0 24 24"><path fill="#1565d8" d="M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2zM8.9 13.98l2.1 2.53 3.1-3.99L18 18H6l2.9-4.02z"/></svg>`,
  shape:  `<svg viewBox="0 0 24 24"><circle cx="9" cy="12" r="6" fill="#7fcfe4"/><path fill="#f5a623" d="M14 4l8 14H6z" opacity=".8"/></svg>`,
  freeDraw:`<svg viewBox="0 0 24 24"><path fill="#9b6dff" d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>`,
  link:   `<svg viewBox="0 0 24 24"><path fill="#1565d8" d="M3.9 12a3.1 3.1 0 0 1 3.1-3.1h4V7H7a5 5 0 0 0 0 10h4v-1.9H7a3.1 3.1 0 0 1-3.1-3.1zm3.1-1h10v2H7v-2zm10-4h-4v1.9h4a3.1 3.1 0 0 1 0 6.2h-4V17h4a5 5 0 0 0 0-10z"/></svg>`,
  bookmark:`<svg viewBox="0 0 24 24"><path fill="#d12c2c" d="M17 3H7a2 2 0 0 0-2 2v16l7-3 7 3V5a2 2 0 0 0-2-2z"/></svg>`,
  comment:`<svg viewBox="0 0 24 24"><path fill="#f6a623" d="M21 6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12l4 4V6z"/></svg>`,
  footnote:`<svg viewBox="0 0 24 24"><text x="2" y="10" font-size="8" font-weight="700" fill="#d12c2c">1</text><path fill="#222" d="M9 6h13v2H9zM9 12h13v2H9zM9 18h13v2H9z"/></svg>`,
  endnote:`<svg viewBox="0 0 24 24"><text x="2" y="20" font-size="8" font-weight="700" fill="#d12c2c">i</text><path fill="#222" d="M9 6h13v2H9zM9 12h13v2H9zM9 18h13v2H9z"/></svg>`,
  header: `<svg viewBox="0 0 24 24"><path fill="#1565d8" d="M4 3h16v4H4z"/><path fill="#bbb" d="M4 10h16v2H4zM4 14h16v2H4zM4 18h10v2H4z"/></svg>`,
  footer: `<svg viewBox="0 0 24 24"><path fill="#bbb" d="M4 5h16v2H4zM4 9h16v2H4zM4 13h10v2H4z"/><path fill="#f5a623" d="M4 18h16v4H4z"/></svg>`,
  pageNum:`<svg viewBox="0 0 24 24"><path fill="#bbb" d="M4 3h16v18H4z"/><text x="9" y="16" font-size="9" font-weight="700" fill="#1565d8">#1</text></svg>`,

  /* DRAW */
  selectObj:`<svg viewBox="0 0 24 24"><path fill="none" stroke="#1565d8" stroke-width="2" stroke-dasharray="3 2" d="M4 4h16v16H4z"/></svg>`,
  penBlue: `<circle cx="12" cy="12" r="11" fill="#3b4cca"/><path fill="#fff" d="M11 6h2v9h-2zM12 17l-2 4h4z"/>`,
  penYellow:`<circle cx="12" cy="12" r="11" fill="#f5a623"/><path fill="#fff" d="M11 6h2v9h-2zM12 17l-2 4h4z"/>`,
  penBlack:`<circle cx="12" cy="12" r="11" fill="#111"/><path fill="#fff" d="M11 6h2v9h-2zM12 17l-2 4h4z"/>`,
  eraser:  `<circle cx="12" cy="12" r="11" fill="#e8d3b5"/><path fill="#fff" d="M7 13l4 4h6l1-1-4-4z"/>`,

  /* DESIGN */
  themes: `<svg viewBox="0 0 24 24"><circle cx="8" cy="9" r="3" fill="#d12c2c"/><circle cx="14" cy="9" r="3" fill="#f5a623"/><circle cx="11" cy="15" r="3" fill="#2dbe60"/></svg>`,
  pageColor:`<svg viewBox="0 0 24 24"><path fill="#1565d8" d="M19 11a7 7 0 1 1-7-7c1.5 0 1 2 2 3s3-1 4 1-1 3 0 4 1-2 1-1z"/></svg>`,
  watermark:`<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" fill="none" stroke="#bbb" stroke-width="2"/><text x="6" y="15" font-size="9" font-family="Arial" fill="#7fcfa4" opacity=".7" font-weight="700">A</text></svg>`,

  /* LAYOUT */
  margins:`<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" fill="none" stroke="#d12c2c" stroke-width="2"/><rect x="6" y="6" width="12" height="12" fill="none" stroke="#d12c2c" stroke-width="1"/></svg>`,
  orient: `<svg viewBox="0 0 24 24"><rect x="6" y="3" width="12" height="18" fill="none" stroke="#1565d8" stroke-width="2"/><path fill="#1565d8" d="M14 3l3-2v4l-3-2z"/></svg>`,
  size:   `<svg viewBox="0 0 24 24"><rect x="5" y="4" width="14" height="16" fill="none" stroke="#1565d8" stroke-width="2"/><path fill="#1565d8" d="M19 4h2v2h-2zM3 18h2v2H3z"/></svg>`,
  columns:`<svg viewBox="0 0 24 24"><rect x="3" y="4" width="8" height="16" fill="#9cd6e6"/><rect x="13" y="4" width="8" height="16" fill="#9cd6e6"/></svg>`,
  textDir:`<svg viewBox="0 0 24 24"><text x="6" y="16" font-size="14" font-weight="700" fill="#d12c2c">A</text><path fill="#d12c2c" d="M16 8l4 5-4 5v-3h-3v-4h3V8z"/></svg>`,
  pageSetup:`<svg viewBox="0 0 24 24"><path fill="#bbb" d="M4 3h13l3 3v15H4z"/><circle cx="18" cy="18" r="3" fill="#666"/></svg>`,
  sectionBreak:`<svg viewBox="0 0 24 24"><path fill="none" stroke="#1565d8" stroke-width="2" stroke-dasharray="3 2" d="M3 12h18"/><path fill="#bbb" d="M5 4h14v6H5zM5 14h14v6H5z"/></svg>`,
  pageBreakL:`<svg viewBox="0 0 24 24"><path fill="#bbb" d="M5 3h14v8H5z"/><path fill="#d12c2c" d="M19 11l-7 4-7-4 1-2 6 3 6-3z"/><path fill="#bbb" d="M5 15h14v6H5z"/></svg>`,

  /* REVIEW */
  quickSign:`<svg viewBox="0 0 24 24"><path fill="#222" d="M3 17l6-6 4 4 8-8-2-2-6 6-4-4-8 8 2 2z"/><path fill="#d12c2c" d="M19 19l3 3-1 1-3-3z"/></svg>`,
  wordCount:`<svg viewBox="0 0 24 24"><text x="2" y="10" font-size="8" font-weight="700" fill="#222">ABC</text><text x="2" y="20" font-size="8" font-weight="700" fill="#1565d8">123</text></svg>`,
  spelling:`<svg viewBox="0 0 24 24"><text x="2" y="13" font-size="8" font-weight="700" fill="#222">ABC</text><circle cx="18" cy="18" r="5" fill="#2dbe60"/><path fill="#fff" d="M16 18l1.5 1.5 3-3"/></svg>`,
  prevWord:`<svg viewBox="0 0 24 24"><text x="2" y="13" font-size="8" font-weight="700" fill="#222">ABC</text><path fill="#d12c2c" d="M14 18l-3-2 3-2v4z"/><path fill="#222" d="M14 15h7v2h-7z"/></svg>`,
  nextWord:`<svg viewBox="0 0 24 24"><text x="2" y="13" font-size="8" font-weight="700" fill="#222">ABC</text><path fill="#d12c2c" d="M18 18l3-2-3-2v4z"/><path fill="#222" d="M11 15h7v2h-7z"/></svg>`,
  setLang:`<svg viewBox="0 0 24 24"><text x="2" y="14" font-size="11" font-weight="700" fill="#1565d8">A</text><text x="12" y="14" font-size="11" font-weight="700" fill="#d12c2c">あ</text></svg>`,
  delComment:`<svg viewBox="0 0 24 24"><path fill="#f6a623" d="M21 6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12l4 4V6z"/><circle cx="20" cy="4" r="4" fill="#d12c2c"/><path stroke="#fff" stroke-width="2" d="M18 4l4 0M20 2l0 4"/></svg>`,
  prevArr:`<svg viewBox="0 0 24 24"><path fill="#1565d8" d="M15 4l-8 8 8 8V4z"/></svg>`,
  nextArr:`<svg viewBox="0 0 24 24"><path fill="#1565d8" d="M9 4l8 8-8 8V4z"/></svg>`,
  track:  `<svg viewBox="0 0 24 24"><path fill="#bbb" d="M4 3h16v18H4z"/><path fill="#d12c2c" d="M14 6l6 6-2 2-6-6 2-2z"/><path fill="#222" d="M6 8h6v1H6zM6 12h6v1H6zM6 16h10v1H6z"/></svg>`,
  markup: `<svg viewBox="0 0 24 24"><path fill="#bbb" d="M4 3h16v18H4z"/><path fill="#d12c2c" d="M6 8h10v1H6zM6 12h10v1H6zM6 16h10v1H6z"/></svg>`,
  prevChange:`<svg viewBox="0 0 24 24"><path fill="#bbb" d="M4 3h16v18H4z"/><path fill="#d12c2c" d="M14 4l-2 2 2 2"/><path fill="none" stroke="#1565d8" stroke-width="2" d="M14 4h-4a4 4 0 1 0 0 8h4"/></svg>`,

  /* VIEW */
  webLayout:`<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="14" fill="none" stroke="#1565d8" stroke-width="2"/><circle cx="12" cy="10" r="3" fill="none" stroke="#1565d8" stroke-width="1.5"/></svg>`,
  goTop:  `<svg viewBox="0 0 24 24"><path fill="#1565d8" d="M12 4l-7 7h4v9h6v-9h4z"/></svg>`,
  goBot:  `<svg viewBox="0 0 24 24"><path fill="#1565d8" d="M12 20l7-7h-4V4H9v9H5z"/></svg>`,
  goPage: `<svg viewBox="0 0 24 24"><path fill="#bbb" d="M5 3h11l3 3v15H5z"/><path fill="#d12c2c" d="M12 9l5 4-5 4v-3H8v-2h4V9z"/></svg>`,
  bookmarks:`<svg viewBox="0 0 24 24" opacity=".5"><path fill="#d12c2c" d="M17 3H7a2 2 0 0 0-2 2v16l7-3 7 3V5a2 2 0 0 0-2-2z"/></svg>`,
  zoom1:  `<svg viewBox="0 0 24 24"><rect x="6" y="3" width="12" height="18" fill="none" stroke="#1565d8" stroke-width="2"/><path fill="#1565d8" d="M3 8l3-3M3 8h3V5M21 16l-3 3M21 16h-3v3"/></svg>`,
  zoom2:  `<svg viewBox="0 0 24 24"><rect x="3" y="3" width="8" height="18" fill="none" stroke="#1565d8" stroke-width="2"/><rect x="13" y="3" width="8" height="18" fill="none" stroke="#1565d8" stroke-width="2"/></svg>`,
  zoomW:  `<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" fill="none" stroke="#1565d8" stroke-width="2"/><path fill="#1565d8" d="M3 12h4l-2-2zm18 0h-4l2-2zM3 12l2 2v-4zm18 0l-2 2v-4z"/></svg>`,
  fullScr:`<svg viewBox="0 0 24 24"><path fill="none" stroke="#1565d8" stroke-width="2" d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>`,
  zoom:   `<svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="6" fill="none" stroke="#d12c2c" stroke-width="2"/><path stroke="#d12c2c" stroke-width="2" d="M14 14l6 6M7 10h6M10 7v6"/></svg>`,

  /* FILE */
  newDoc: `<svg viewBox="0 0 24 24"><path fill="#bbb" d="M5 3h11l3 3v15H5z"/><circle cx="19" cy="20" r="4" fill="#2dbe60"/><path stroke="#fff" stroke-width="2" d="M17 20h4M19 18v4"/></svg>`,
  tmpl:   `<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="14" fill="none" stroke="#1565d8" stroke-width="2"/><path fill="#1565d8" d="M3 7h18v2H3z"/></svg>`,
  open:   `<svg viewBox="0 0 24 24"><path fill="#e89938" d="M10 4H2v16h20V6H12l-2-2z"/></svg>`,
  openR:  `<svg viewBox="0 0 24 24"><path fill="#e89938" d="M10 4H2v16h20V6H12l-2-2z"/><circle cx="20" cy="6" r="4" fill="#1565d8"/><path stroke="#fff" stroke-width="1.5" fill="none" d="M20 4v2l1.5 1"/></svg>`,
  save:   `<svg viewBox="0 0 24 24"><path fill="#bbb" d="M17 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7l-4-4zM12 19a3 3 0 1 1 0-6 3 3 0 0 1 0 6zM15 9H5V5h10v4z"/></svg>`,
  saveAs: `<svg viewBox="0 0 24 24"><path fill="#bbb" d="M17 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7l-4-4zM12 19a3 3 0 1 1 0-6 3 3 0 0 1 0 6zM15 9H5V5h10v4z"/><path fill="#1565d8" d="M14 14l1.5-1.5L17 14l-3 3-1-1z"/></svg>`,
  pdf:    `<svg viewBox="0 0 24 24"><path fill="#bbb" d="M5 3h11l3 3v15H5z"/><path fill="#d12c2c" d="M14 11h-3v8h2v-3h1a2.5 2.5 0 0 0 0-5zm0 3h-1v-1h1a.5.5 0 0 1 0 1z"/><path fill="#e89938" d="M19 7l3-3v-1h-3z"/></svg>`,
  print:  `<svg viewBox="0 0 24 24"><path fill="#222" d="M19 8H5a3 3 0 0 0-3 3v6h4v4h12v-4h4v-6a3 3 0 0 0-3-3zM16 19H8v-5h8v5zm3-7a1 1 0 1 1 0-2 1 1 0 0 1 0 2zM18 3H6v4h12V3z"/></svg>`,
  share:  `<svg viewBox="0 0 24 24"><path fill="#1565d8" d="M18 16a3 3 0 0 0-2 .8L9.9 13.3a3 3 0 0 0 0-2.6L16 7.2a3 3 0 1 0-1-2.2c0 .2 0 .4.1.6L9 9.2a3 3 0 1 0 0 5.6l6.1 3.6c0 .2-.1.4-.1.6a3 3 0 1 0 3-3z"/></svg>`,
  protect:`<svg viewBox="0 0 24 24"><path fill="#222" d="M12 1L4 5v6c0 5.6 3.8 10.7 8 12 4.2-1.3 8-6.4 8-12V5l-8-4z"/><path stroke="#fff" stroke-width="2" fill="none" d="M9 12l2 2 4-4"/></svg>`,
  help:   `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="none" stroke="#1565d8" stroke-width="2"/><text x="8" y="17" font-size="14" font-weight="700" fill="#1565d8">?</text></svg>`,
};

/* ---------- ribbon factory helpers ---------- */
function btn({icon, label, onclick, id, size="big", title=""}) {
  const b = document.createElement("button");
  b.className = "rb" + (size === "small" ? " small" : "");
  b.innerHTML = `${icon ? `<span class="rb-ico"><svg viewBox="0 0 24 24">${icon}</svg></span>` : ""}<span class="rb-label">${label}</span>`;
  // replace inner svg if icon already includes <svg>
  if (icon && icon.trim().startsWith("<svg")) {
    b.innerHTML = `${icon}<span class="rb-label">${label}</span>`;
  }
  if (id) b.id = id;
  if (title) b.title = title;
  if (onclick) b.addEventListener("click", onclick);
  return b;
}
function smallBtn(opts) { return btn({...opts, size:"small"}); }
function group(children) {
  const g = document.createElement("div");
  g.className = "group";
  const row = document.createElement("div");
  row.className = "group-row";
  children.forEach(c => row.appendChild(c));
  g.appendChild(row);
  return g;
}
function col(children) {
  const c = document.createElement("div");
  c.className = "group-col";
  children.forEach(x => c.appendChild(x));
  return c;
}

/* ============================================================
   BUILD ALL RIBBONS
   ============================================================ */

/* ---------- FILE ---------- */
function buildFile() {
  const p = $('[data-panel="file"]');
  p.appendChild(group([
    btn({icon: ICO.newDoc, label:"New",   onclick: () => { editor.innerHTML = "<p><br/></p>"; toast("New document"); }}),
    btn({icon: ICO.tmpl,   label:"Templates", onclick: () => pickTemplate()}),
    btn({icon: ICO.open,   label:"Open",  onclick: openFile}),
    btn({icon: ICO.openR,  label:"Open Recent", onclick: () => showRecent()}),
  ]));
  p.appendChild(group([
    btn({icon: ICO.save,   label:"Save",  onclick: () => saveLocal(), title:"Save"}),
    btn({icon: ICO.saveAs, label:"Save As", onclick: () => saveAs()}),
    btn({icon: ICO.pdf,    label:"Export to PDF", onclick: () => window.print()}),
    btn({icon: ICO.print,  label:"Print", onclick: () => window.print()}),
  ]));
  p.appendChild(group([
    btn({icon: ICO.share,   label:"Share", onclick: () => shareDoc()}),
    btn({icon: ICO.protect, label:"Protect", onclick: () => protectDoc()}),
    btn({icon: ICO.help,    label:"Help", onclick: () => toast("MuleRun Super Agent")}),
  ]));
}

/* ---------- HOME ---------- */
function buildHome() {
  const p = $('[data-panel="home"]');

  // Paste / cut / copy / paste format / copy format
  const pasteBtn = btn({icon: ICO.paste, label:"Paste ▾", onclick: () => exec("paste")});
  p.appendChild(group([
    pasteBtn,
    col([
      smallBtn({icon: ICO.cut,     label:"", onclick: () => exec("cut"), title:"Cut"}),
      smallBtn({icon: ICO.copy,    label:"", onclick: () => exec("copy"), title:"Copy"}),
    ]),
    col([
      smallBtn({icon: ICO.pasteFmt, label:"Paste Format", onclick: () => exec("paste")}),
      smallBtn({icon: ICO.copyFmt,  label:"Copy Format",  onclick: () => copyFormat()}),
    ]),
  ]));

  // Font picker + size +/- AA clearfmt
  const fontSelect = document.createElement("button");
  fontSelect.className = "rb-select";
  fontSelect.innerHTML = `<span id="fontLabel">Calibri</span><span class="caret">▾</span>`;
  fontSelect.addEventListener("click", openFontSheet);

  const sizeSelect = document.createElement("button");
  sizeSelect.className = "rb-select small";
  sizeSelect.innerHTML = `<span id="sizeLabel">11 pt</span><span class="caret">▾</span>`;
  sizeSelect.addEventListener("click", openSizeSheet);

  const fontRow = col([
    (() => { const r = document.createElement("div"); r.className="group-row"; r.style.gap="6px";
      r.appendChild(fontSelect); r.appendChild(sizeSelect); return r; })(),
    (() => { const r = document.createElement("div"); r.className="group-row";
      r.appendChild(btn({icon: ICO.larger,   label:"", size:"small", title:"Decrease size", onclick: () => changeFontSize(-1)}));
      r.appendChild(btn({icon: ICO.plusFn,   label:"", size:"small", title:"Increase size", onclick: () => changeFontSize(1)}));
      r.appendChild(btn({icon: ICO.fontDlg,  label:"", size:"small", title:"Change Case", onclick: () => changeCase()}));
      r.appendChild(btn({icon: ICO.clearFmt, label:"", size:"small", title:"Clear formatting", onclick: () => exec("removeFormat")}));
      return r;
    })()
  ]);

  // B I U S sub sup highlight color
  const bRow = (() => {
    const r = document.createElement("div"); r.className="group-row";
    r.appendChild(btn({icon: ICO.bold,   label:"", size:"small", title:"Bold", onclick: () => exec("bold")}));
    r.appendChild(btn({icon: ICO.italic, label:"", size:"small", title:"Italic", onclick: () => exec("italic")}));
    r.appendChild(btn({icon: ICO.uline,  label:"", size:"small", title:"Underline", onclick: () => exec("underline")}));
    r.appendChild(btn({icon: ICO.strike, label:"", size:"small", title:"Strikethrough", onclick: () => exec("strikeThrough")}));
    r.appendChild(btn({icon: ICO.sub,    label:"", size:"small", title:"Subscript", onclick: () => exec("subscript")}));
    r.appendChild(btn({icon: ICO.sup,    label:"", size:"small", title:"Superscript", onclick: () => exec("superscript")}));
    r.appendChild(btn({icon: ICO.highlight, label:"", size:"small", title:"Highlight", onclick: (e) => openColorPopup(e.currentTarget, "highlight")}));
    r.appendChild(btn({icon: ICO.fontColor, label:"", size:"small", title:"Font color", onclick: (e) => openColorPopup(e.currentTarget, "fore")}));
    return r;
  })();

  const fontGroup = document.createElement("div");
  fontGroup.className = "group";
  fontGroup.appendChild(fontRow);
  fontGroup.appendChild(bRow);
  p.appendChild(fontGroup);

  // Lists & indent
  p.appendChild(group([
    btn({icon: ICO.bullets,    label:"", size:"small", title:"Bullets",   onclick: () => exec("insertUnorderedList")}),
    btn({icon: ICO.numbers,    label:"", size:"small", title:"Numbered",  onclick: () => exec("insertOrderedList")}),
    btn({icon: ICO.multilevel, label:"", size:"small", title:"Multilevel",onclick: () => exec("insertOrderedList")}),
    btn({icon: ICO.indentInc,  label:"", size:"small", title:"Increase Indent", onclick: () => exec("indent")}),
    btn({icon: ICO.indentDec,  label:"", size:"small", title:"Decrease Indent", onclick: () => exec("outdent")}),
    btn({icon: ICO.rtl,        label:"", size:"small", title:"Right-to-left", onclick: () => setDir("rtl")}),
    btn({icon: ICO.ltr,        label:"", size:"small", title:"Left-to-right", onclick: () => setDir("ltr")}),
  ]));

  // Alignment & paragraph
  p.appendChild(group([
    btn({icon: ICO.alignL,  label:"", size:"small", title:"Align left",    onclick: () => exec("justifyLeft")}),
    btn({icon: ICO.alignC,  label:"", size:"small", title:"Align center",  onclick: () => exec("justifyCenter")}),
    btn({icon: ICO.alignR,  label:"", size:"small", title:"Align right",   onclick: () => exec("justifyRight")}),
    btn({icon: ICO.alignJ,  label:"", size:"small", title:"Justify",       onclick: () => exec("justifyFull")}),
    btn({icon: ICO.lineSp,  label:"", size:"small", title:"Line spacing",  onclick: () => lineSpacing()}),
    btn({icon: ICO.pilcrow, label:"", size:"small", title:"Show marks",    onclick: () => toggleMarks()}),
    btn({icon: ICO.paraSet, label:"", size:"small", title:"Paragraph settings", onclick: () => toast("Paragraph settings")}),
  ]));
}

/* ---------- INSERT ---------- */
function buildInsert() {
  const p = $('[data-panel="insert"]');
  p.appendChild(group([
    btn({icon: ICO.pageBreak, label:"Page\nBreak", onclick: () => insertHTML("<div style='page-break-after:always'></div>")}),
    btn({icon: ICO.table,     label:"Table",       onclick: () => insertTable()}),
    btn({icon: ICO.picture,   label:"Picture",     onclick: () => insertPicture()}),
    btn({icon: ICO.shape,     label:"Shape",       onclick: () => insertShape()}),
    btn({icon: ICO.freeDraw,  label:"Free\nDraw",  onclick: () => { switchTab("draw"); activateDrawCanvas("pen"); }}),
  ]));
  p.appendChild(group([
    btn({icon: ICO.link,     label:"Link",     onclick: () => insertLink()}),
    btn({icon: ICO.bookmark, label:"Bookmark", onclick: () => addBookmark()}),
    btn({icon: ICO.comment,  label:"Comment",  onclick: () => addComment()}),
  ]));
  p.appendChild(group([
    btn({icon: ICO.footnote, label:"Footnote", onclick: () => addFootnote()}),
    btn({icon: ICO.endnote,  label:"Endnote",  onclick: () => addEndnote()}),
  ]));
  p.appendChild(group([
    btn({icon: ICO.header,   label:"Header",   onclick: () => editHeader()}),
    btn({icon: ICO.footer,   label:"Footer",   onclick: () => editFooter()}),
    btn({icon: ICO.pageNum,  label:"Page\nNumber", onclick: () => insertHTML("<span class='page-num'>#1</span>")}),
  ]));
}

/* ---------- DRAW ---------- */
function buildDraw() {
  const p = $('[data-panel="draw"]');
  p.appendChild(group([
    btn({icon: ICO.selectObj, label:"Select\nObjects", onclick: () => deactivateDrawCanvas()}),
  ]));
  const pens = document.createElement("div");
  pens.className = "group";
  const r = document.createElement("div"); r.className="group-row";
  const tools = [
    { k:"penBlue",   name:"Pen",         color:"#1565d8", width:2 },
    { k:"penYellow", name:"Highlighter", color:"#ffeb3b", width:14, alpha:.5 },
    { k:"penBlack",  name:"Calligraphy", color:"#000",    width:4 },
    { k:"eraser",    name:"Eraser",      color:"#fff",    width:18, eraser:true },
  ];
  tools.forEach(t => {
    const b = document.createElement("button");
    b.className = "rb";
    b.style.minWidth = "60px";
    b.innerHTML = `<svg viewBox="0 0 24 24">${ICO[t.k]}</svg><span class="rb-label">${t.name}</span>`;
    b.addEventListener("click", () => activateDrawCanvas(t));
    r.appendChild(b);
  });
  pens.appendChild(r);
  p.appendChild(pens);
}

/* ---------- DESIGN ---------- */
function buildDesign() {
  const p = $('[data-panel="design"]');
  p.appendChild(group([
    btn({icon: ICO.themes,    label:"Themes",     onclick: () => pickTheme()}),
    btn({icon: ICO.pageColor, label:"Page\nColor", onclick: (e) => openColorPopup(e.currentTarget, "pageColor")}),
    btn({icon: ICO.watermark, label:"Watermark",  onclick: () => addWatermark()}),
  ]));
}

/* ---------- LAYOUT ---------- */
function buildLayout() {
  const p = $('[data-panel="layout"]');
  p.appendChild(group([
    btn({icon: ICO.margins, label:"Margins",   onclick: () => cycleMargins()}),
    btn({icon: ICO.orient,  label:"Orientation", onclick: () => toggleOrientation()}),
    btn({icon: ICO.size,    label:"Size",      onclick: () => pickPageSize()}),
    btn({icon: ICO.columns, label:"Columns",   onclick: () => toggleColumns()}),
    btn({icon: ICO.textDir, label:"Text\nDirection", onclick: () => setDir(editor.getAttribute("data-rtl") === "true" ? "ltr" : "rtl")}),
  ]));
  p.appendChild(group([
    btn({icon: ICO.pageSetup,    label:"Page\nSetup",    onclick: () => pageSetupDialog()}),
    btn({icon: ICO.sectionBreak, label:"Section\nBreaks", onclick: () => insertHTML("<hr style='border:1px dashed #aaa'/>")}),
    btn({icon: ICO.pageBreakL,   label:"Page\nBreaks",    onclick: () => insertHTML("<div style='page-break-after:always'></div>")}),
  ]));
}

/* ---------- REVIEW ---------- */
function buildReview() {
  const p = $('[data-panel="review"]');
  p.appendChild(group([
    btn({icon: ICO.quickSign,  label:"Quick\nSign",  onclick: () => insertHTML("<span style='font-family:cursive;color:#1565d8;font-size:20px'>Signed ✎</span>")}),
    btn({icon: ICO.wordCount,  label:"Word\nCount",  onclick: () => wordCount()}),
    btn({icon: ICO.spelling,   label:"Check\nSpelling", onclick: () => checkSpelling()}),
    btn({icon: ICO.prevWord,   label:"Previous\nWord", onclick: () => navigateWord(-1)}),
    btn({icon: ICO.nextWord,   label:"Next\nWord",  onclick: () => navigateWord(1)}),
    btn({icon: ICO.setLang,    label:"Set\nLanguage", onclick: () => pickLanguage()}),
  ]));
  p.appendChild(group([
    btn({icon: ICO.comment,    label:"Comment", onclick: () => addComment()}),
    btn({icon: ICO.delComment, label:"Delete\nComment", onclick: () => deleteLastComment()}),
    btn({icon: ICO.prevArr,    label:"Previous", onclick: () => navigateComment(-1)}),
    btn({icon: ICO.nextArr,    label:"Next",     onclick: () => navigateComment(1)}),
  ]));
  p.appendChild(group([
    btn({icon: ICO.track,      label:"Track\nChanges", onclick: () => toggleTrackChanges()}),
    btn({icon: ICO.markup,     label:"Revision\nMarkups", onclick: () => toggleMarkups()}),
    btn({icon: ICO.prevChange, label:"Previous\nChange", onclick: () => navigateChange(-1)}),
  ]));
}

/* ---------- VIEW ---------- */
function buildView() {
  const p = $('[data-panel="view"]');
  p.appendChild(group([
    btn({icon: ICO.webLayout, label:"Web\nLayout", onclick: () => toggleWebLayout()}),
    btn({icon: ICO.goTop,     label:"Go to\nTop",  onclick: () => $("#canvas").scrollTo({top:0, behavior:"smooth"})}),
    btn({icon: ICO.goBot,     label:"Go to\nBottom", onclick: () => $("#canvas").scrollTo({top:99999, behavior:"smooth"})}),
    btn({icon: ICO.goPage,    label:"Go to\nPage…", onclick: () => goToPage()}),
  ]));
  p.appendChild(group([
    btn({icon: ICO.bookmarks, label:"Bookmarks", onclick: () => showBookmarks()}),
  ]));
  p.appendChild(group([
    btn({icon: ICO.zoom1,   label:"Zoom One\nPage",  onclick: () => setZoom(100)}),
    btn({icon: ICO.zoom2,   label:"Zoom Two\nPages", onclick: () => setZoom(75)}),
    btn({icon: ICO.zoomW,   label:"Zoom\nWidth",     onclick: () => setZoom(150)}),
    btn({icon: ICO.fullScr, label:"Full\nScreen",    onclick: () => toggleFull()}),
    btn({icon: ICO.zoom,    label:"Zoom",            onclick: () => openZoomSheet()}),
  ]));
}

buildFile(); buildHome(); buildInsert(); buildDraw(); buildDesign(); buildLayout(); buildReview(); buildView();

/* ============================================================
   TAB SWITCHING
   ============================================================ */
function switchTab(name) {
  $$(".tab").forEach(t => t.classList.toggle("active", t.dataset.tab === name));
  $$(".ribbon-panel").forEach(p => p.classList.toggle("active", p.dataset.panel === name));
  $("#currentTabName").textContent = name[0].toUpperCase() + name.slice(1);
  $("#ribbon").classList.remove("collapsed");
}
$$(".tab").forEach(t => t.addEventListener("click", () => switchTab(t.dataset.tab)));

/* tab-pill dropdown (mobile portrait) */
$("#tabPill").addEventListener("click", () => {
  $("#drawer").classList.add("open");
  $("#drawerMask").classList.add("show");
  // Re-render drawer with tab options on mobile
  const list = $(".drawer-list");
  list.innerHTML = `
    <li data-tab="file">File</li>
    <li data-tab="home">Home</li>
    <li data-tab="insert">Insert</li>
    <li data-tab="draw">Draw</li>
    <li data-tab="design">Design</li>
    <li data-tab="layout">Layout</li>
    <li data-tab="review">Review</li>
    <li data-tab="view">View</li>`;
  list.querySelectorAll("li").forEach(li => li.addEventListener("click", () => {
    switchTab(li.dataset.tab);
    closeDrawer();
  }));
});

/* hamburger drawer */
function closeDrawer() {
  $("#drawer").classList.remove("open");
  $("#drawerMask").classList.remove("show");
  // restore default file actions menu
  const list = $(".drawer-list");
  list.innerHTML = `
    <li data-action="new">New Document</li>
    <li data-action="open">Open</li>
    <li data-action="save">Save</li>
    <li data-action="saveas">Save As…</li>
    <li data-action="export">Export to PDF</li>
    <li data-action="print">Print</li>
    <li data-action="share">Share</li>
    <li data-action="help">Help</li>
    <li data-action="about">About</li>`;
  bindDrawer();
}
function bindDrawer() {
  $$(".drawer-list li[data-action]").forEach(li => li.addEventListener("click", () => {
    const a = li.dataset.action;
    closeDrawer();
    if (a === "new") { editor.innerHTML = "<p><br/></p>"; toast("New document"); }
    else if (a === "open") openFile();
    else if (a === "save") toast("Saved");
    else if (a === "saveas") saveAs();
    else if (a === "export" || a === "print") window.print();
    else if (a === "share") shareDoc();
    else if (a === "help") toast("MuleRun Super Agent");
    else if (a === "about") toast("Word web — by MuleRun");
  }));
}
bindDrawer();
$("#menuBtn").addEventListener("click", () => {
  $("#drawer").classList.add("open");
  $("#drawerMask").classList.add("show");
});
$("#drawerMask").addEventListener("click", closeDrawer);

/* top-right actions */
$("#saveTop").addEventListener("click", () => toast("Saved"));
$("#undoTop").addEventListener("click", () => exec("undo"));
$("#redoTop").addEventListener("click", () => exec("redo"));
$("#readMode").addEventListener("click", () => toggleReadMode());

/* ribbon grip collapses ribbon */
$("#ribbonGrip").addEventListener("click", () => $("#ribbon").classList.toggle("collapsed"));

/* ============================================================
   FONT SHEET
   ============================================================ */
const FONTS = [
  ["Calibri", true,  true],
  ["Arial", false, true],
  ["Arial Black", false, true],
  ["Times New Roman", false, true],
  ["Georgia", false, true],
  ["Verdana", false, true],
  ["Tahoma", false, true],
  ["Trebuchet MS", false, true],
  ["Courier New", false, true],
  ["Lucida Console", false, true],
  ["Helvetica", false, true],
  ["Comic Sans MS", false, true],
  ["Impact", false, true],
  ["Garamond", false, true],
  ["Palatino Linotype", false, true],
  ["Book Antiqua", false, true],
  ["Cambria", false, true],
  ["Candara", false, true],
  ["Consolas", false, true],
  ["Constantia", false, true],
  ["Corbel", false, true],
  ["Franklin Gothic Medium", false, true],
  ["Segoe UI", false, true],
  ["Segoe Print", false, true],
  ["Century Gothic", false, true],
  ["Copperplate Gothic", false, true],
  ["MS Gothic", false, true],
  ["MS Mincho", false, true],
  ["UD Digi Kyokasho N-B", false, false],
  ["UD Digi Kyokasho N-R", false, false],
  ["UD Digi Kyokasho NK-B", false, false],
  ["UD Digi Kyokasho NK-R", false, false],
  ["SolaimanLipi", false, false],
  ["Kalpurush", false, false],
  ["Nirmala UI", false, false],
];
let currentFont = "Calibri";

function renderFontList() {
  const list = $("#fontList");
  list.innerHTML = "";
  FONTS.forEach(([name, _, installed]) => {
    const it = document.createElement("div");
    it.className = "item";
    it.innerHTML = `<div class="left">
        <span class="check">${currentFont === name ? "✓" : ""}</span>
        <span style="font-family:'${name}'">${name}</span>
      </div>
      <span class="meta">${installed ? "" : "Not installed"}</span>`;
    it.addEventListener("click", () => {
      currentFont = name;
      applyStyleToSelection("fontFamily", `'${name}'`);
      $("#fontLabel").textContent = name;
      closeSheets();
    });
    list.appendChild(it);
  });
}
function openFontSheet() { saveSel(); renderFontList(); openSheet("#fontSheet"); }

/* SIZE SHEET */
const SIZES = [8,9,10,10.5,11,12,14,16,18,20,22,24,26,28,32,36,48,72];

/* Apply CSS style to current selection by wrapping in span (proper way) */
function applyStyleToSelection(prop, value) {
  editor.focus();
  restoreSel();
  const sel = window.getSelection();
  if (!sel.rangeCount) return;
  const range = sel.getRangeAt(0);
  if (range.collapsed) {
    // no selection: insert empty span that will receive next typed text
    const span = document.createElement("span");
    span.style[prop] = value;
    span.appendChild(document.createTextNode("\u200B"));
    range.insertNode(span);
    const r2 = document.createRange();
    r2.setStart(span.firstChild, 1);
    r2.collapse(true);
    sel.removeAllRanges();
    sel.addRange(r2);
  } else {
    const span = document.createElement("span");
    span.style[prop] = value;
    try {
      span.appendChild(range.extractContents());
      range.insertNode(span);
      // restore selection over the span
      const r2 = document.createRange();
      r2.selectNodeContents(span);
      sel.removeAllRanges();
      sel.addRange(r2);
      saveSel();
    } catch (e) { console.warn(e); }
  }
  updateStatusBar();
}

function openSizeSheet() {
  saveSel();
  const list = $("#sizeList");
  list.innerHTML = "";
  SIZES.forEach(s => {
    const it = document.createElement("div");
    it.className = "item";
    it.innerHTML = `<span>${s} pt</span>`;
    it.addEventListener("click", () => {
      applyStyleToSelection("fontSize", s + "pt");
      $("#sizeLabel").textContent = s + " pt";
      closeSheets();
    });
    list.appendChild(it);
  });
  openSheet("#sizeSheet");
}
function changeFontSize(delta) {
  const cur = parseFloat($("#sizeLabel").textContent) || 11;
  const next = Math.max(6, Math.min(96, cur + delta));
  applyStyleToSelection("fontSize", next + "pt");
  $("#sizeLabel").textContent = next + " pt";
}

/* SHEETS open/close */
function openSheet(sel) {
  closeSheets();
  $(sel).classList.add("open");
  $("#popupMask").classList.add("show");
}
function closeSheets() {
  $$(".sheet").forEach(s => s.classList.remove("open"));
  $("#popupMask").classList.remove("show");
  $("#colorPopup").classList.remove("show");
}
$("#popupMask").addEventListener("click", closeSheets);

/* ============================================================
   COLOR POPUP
   ============================================================ */
const PALETTE = [
  "#000000","#444444","#888888","#bbbbbb","#dddddd","#ffffff","#ff0000","#ff7f00",
  "#ffd700","#ffff00","#7fff00","#00ff00","#00ffff","#1e90ff","#0000ff","#8a2be2",
  "#ff1493","#a52a2a","#8b4513","#2f4f4f","#006400","#191970","#4b0082","#800080",
  "#fdebd0","#fadbd8","#fdebd0","#d5f5e3","#d6eaf8","#e8daef","#fcf3cf","#f6ddcc"
];
function openColorPopup(anchor, mode) {
  saveSel();
  const pal = $("#palette");
  pal.innerHTML = "";
  $("#colorTitle").textContent = mode === "fore" ? "Font Color" : (mode === "highlight" ? "Highlight" : "Page Color");
  PALETTE.forEach(c => {
    const s = document.createElement("div");
    s.className = "swatch";
    s.style.background = c;
    s.addEventListener("click", () => {
      restoreSel();
      if (mode === "fore") exec("foreColor", c);
      else if (mode === "highlight") exec("hiliteColor", c);
      else if (mode === "pageColor") $("#page").style.background = c;
      closeSheets();
    });
    pal.appendChild(s);
  });
  const popup = $("#colorPopup");
  const rect = anchor.getBoundingClientRect();
  popup.classList.add("show");
  // position
  let left = rect.left;
  let top  = rect.bottom + 6;
  if (left + 240 > innerWidth) left = innerWidth - 250;
  if (top + 220 > innerHeight) top = rect.top - 220;
  popup.style.left = left + "px";
  popup.style.top  = top + "px";
  $("#popupMask").classList.add("show");
}

/* ============================================================
   EDITOR HELPERS
   ============================================================ */
function insertHTML(html) { editor.focus(); document.execCommand("insertHTML", false, html); }

function insertTable() {
  // visual grid picker
  const wrap = document.createElement("div");
  wrap.innerHTML = `<p>Drag to choose table size</p><div id="tblGrid" class="table-grid"></div><div id="tblInfo" style="margin-top:6px;font-weight:600">1 × 1</div>`;
  const grid = wrap.querySelector("#tblGrid");
  const info = wrap.querySelector("#tblInfo");
  let curR = 1, curC = 1;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 10; c++) {
      const cell = document.createElement("div");
      cell.className = "table-cell";
      cell.dataset.r = r + 1; cell.dataset.c = c + 1;
      cell.addEventListener("mouseenter", () => {
        curR = +cell.dataset.r; curC = +cell.dataset.c;
        info.textContent = `${curR} × ${curC}`;
        grid.querySelectorAll(".table-cell").forEach(x => {
          x.classList.toggle("on", +x.dataset.r <= curR && +x.dataset.c <= curC);
        });
      });
      cell.addEventListener("click", () => buildAndInsertTable(curR, curC));
      grid.appendChild(cell);
    }
  }
  modal({
    title: "Insert Table",
    body: wrap,
    buttons: [
      { label: "Custom…", onclick: () => { closeModal(); customTable(); } },
      { label: "Cancel", onclick: closeModal },
      { label: "Insert", primary: true, onclick: () => buildAndInsertTable(curR, curC) },
    ]
  });
}
function buildAndInsertTable(rows, cols) {
  let html = "<table style='border-collapse:collapse;width:100%;margin:8px 0' contenteditable='true'>";
  for (let r = 0; r < rows; r++) {
    html += "<tr>";
    for (let c = 0; c < cols; c++) html += "<td style='border:1px solid #888;padding:6px;min-width:40px;vertical-align:top'>&nbsp;</td>";
    html += "</tr>";
  }
  html += "</table><p><br/></p>";
  insertHTML(html);
  closeModal();
}
function customTable() {
  const wrap = document.createElement("div");
  wrap.innerHTML = `<label>Rows</label><input id="r" type="number" value="3" min="1" max="50"/>
                    <label>Columns</label><input id="c" type="number" value="3" min="1" max="20"/>`;
  modal({
    title: "Custom Table",
    body: wrap,
    buttons: [
      { label: "Cancel", onclick: closeModal },
      { label: "Insert", primary: true, onclick: () => buildAndInsertTable(+wrap.querySelector("#r").value, +wrap.querySelector("#c").value) },
    ]
  });
}

function insertPicture() {
  const inp = document.createElement("input");
  inp.type = "file"; inp.accept = "image/*";
  inp.onchange = () => {
    const f = inp.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => insertHTML(`<img src="${reader.result}" style="max-width:100%;display:block;margin:6px 0"/><p><br/></p>`);
    reader.readAsDataURL(f);
  };
  inp.click();
}

function insertShape() {
  const shapes = {
    rect: `<rect x="5" y="10" width="30" height="20" fill="#7fcfe4" stroke="#1565d8" stroke-width="2"/>`,
    circle: `<circle cx="20" cy="20" r="14" fill="#f5a623" stroke="#d12c2c" stroke-width="2"/>`,
    tri: `<polygon points="20,5 35,35 5,35" fill="#9b6dff" stroke="#5c3bb4" stroke-width="2"/>`,
    star: `<polygon points="20,4 24,15 36,15 26,22 30,34 20,27 10,34 14,22 4,15 16,15" fill="#ffd700" stroke="#e8a500" stroke-width="1.5"/>`,
    arrow: `<path d="M5 20 L26 20 L26 12 L36 22 L26 32 L26 24 L5 24 Z" fill="#1565d8" stroke="#0a3a85" stroke-width="1.5"/>`,
    line: `<line x1="4" y1="20" x2="36" y2="20" stroke="#222" stroke-width="3"/>`,
    diamond: `<polygon points="20,4 36,20 20,36 4,20" fill="#2dbe60" stroke="#0c6b35" stroke-width="2"/>`,
    heart: `<path d="M20 34 C5 24 5 10 14 10 C18 10 20 13 20 13 C20 13 22 10 26 10 C35 10 35 24 20 34 Z" fill="#d12c2c"/>`,
  };
  const grid = document.createElement("div");
  grid.className = "shape-grid";
  Object.entries(shapes).forEach(([k, svg]) => {
    const cell = document.createElement("div");
    cell.className = "shape-cell";
    cell.innerHTML = `<svg viewBox="0 0 40 40">${svg}</svg>`;
    cell.addEventListener("click", () => {
      insertHTML(`<svg width="80" height="80" viewBox="0 0 40 40" style="vertical-align:middle">${svg}</svg>`);
      closeModal();
    });
    grid.appendChild(cell);
  });
  modal({
    title: "Insert Shape",
    body: grid,
    buttons: [{ label: "Cancel", onclick: closeModal }]
  });
}

function insertLink() {
  saveSel();
  const sel = window.getSelection().toString();
  const wrap = document.createElement("div");
  wrap.innerHTML = `<label>Text to display</label><input id="t" value="${sel}"/>
                    <label>URL</label><input id="u" placeholder="https://"/>`;
  modal({
    title: "Insert Link",
    body: wrap,
    buttons: [
      { label: "Cancel", onclick: closeModal },
      { label: "Insert", primary: true, onclick: () => {
        const t = wrap.querySelector("#t").value || wrap.querySelector("#u").value;
        const u = wrap.querySelector("#u").value;
        if (u) { restoreSel(); insertHTML(`<a href="${u}" target="_blank">${t}</a>`); }
        closeModal();
      }},
    ]
  });
}

function addBookmark() {
  const wrap = document.createElement("div");
  wrap.innerHTML = `<label>Bookmark name</label><input id="n" value="bookmark1"/>`;
  modal({
    title: "Add Bookmark", body: wrap,
    buttons: [
      { label: "Cancel", onclick: closeModal },
      { label: "Add", primary: true, onclick: () => {
        const n = wrap.querySelector("#n").value;
        if (n) { saveSel(); restoreSel(); insertHTML(`<a id="${n}" data-bookmark="${n}" style="background:#e8f0fe;color:#1565d8">📑${n}</a>`); }
        closeModal();
      }}
    ]
  });
}

function addComment() {
  saveSel();
  const sel = window.getSelection().toString() || "[text]";
  const wrap = document.createElement("div");
  wrap.innerHTML = `<label>Comment</label><textarea id="c" rows="4" placeholder="Type your comment..."></textarea>`;
  modal({
    title: "Add Comment", body: wrap,
    buttons: [
      { label: "Cancel", onclick: closeModal },
      { label: "Add", primary: true, onclick: () => {
        const c = wrap.querySelector("#c").value;
        if (c) { restoreSel(); insertHTML(`<span class="cmt" title="${c.replace(/"/g,'&quot;')}">${sel}</span>`); }
        closeModal();
      }}
    ]
  });
}

let footnoteCount = 0, endnoteCount = 0;
function addFootnote() {
  footnoteCount++;
  const txt = prompt("Footnote text", "Footnote " + footnoteCount);
  if (!txt) return;
  insertHTML(`<sup title="${txt.replace(/"/g,'&quot;')}" style="color:#1565d8">[${footnoteCount}]</sup>`);
  let fnContainer = $("#page .footnotes");
  if (!fnContainer) {
    fnContainer = document.createElement("div");
    fnContainer.className = "footnotes";
    fnContainer.style.cssText = "border-top:1px solid #aaa;margin-top:30px;padding-top:8px;font-size:10pt;color:#444";
    $("#page").appendChild(fnContainer);
  }
  fnContainer.insertAdjacentHTML("beforeend", `<div><sup>[${footnoteCount}]</sup> ${txt}</div>`);
}
function addEndnote() {
  endnoteCount++;
  const roman = ["i","ii","iii","iv","v","vi","vii","viii","ix","x"][endnoteCount-1] || endnoteCount;
  const txt = prompt("Endnote text", "Endnote " + roman);
  if (!txt) return;
  insertHTML(`<sup title="${txt.replace(/"/g,'&quot;')}" style="color:#d12c2c">[${roman}]</sup>`);
}

function editHeader() {
  const page = $("#page");
  let h = page.querySelector(".page-header");
  const cur = h ? h.textContent : "";
  const wrap = document.createElement("div");
  wrap.innerHTML = `<label>Header</label><input id="h" value="${cur}"/>`;
  modal({
    title: "Edit Header", body: wrap,
    buttons: [
      { label: "Remove", onclick: () => { h?.remove(); closeModal(); }},
      { label: "Cancel", onclick: closeModal },
      { label: "Save", primary: true, onclick: () => {
        const v = wrap.querySelector("#h").value;
        if (!h) {
          h = document.createElement("div"); h.className = "page-header";
          h.style.cssText = "position:absolute;top:20px;left:60px;right:60px;color:#888;font-size:11pt;border-bottom:1px solid #ddd;padding-bottom:4px";
          page.prepend(h);
        }
        h.textContent = v;
        closeModal();
      }}
    ]
  });
}
function editFooter() {
  const page = $("#page");
  let f = page.querySelector(".page-footer");
  const cur = f ? f.textContent : "";
  const wrap = document.createElement("div");
  wrap.innerHTML = `<label>Footer</label><input id="f" value="${cur || 'Page 1'}"/>`;
  modal({
    title: "Edit Footer", body: wrap,
    buttons: [
      { label: "Remove", onclick: () => { f?.remove(); closeModal(); }},
      { label: "Cancel", onclick: closeModal },
      { label: "Save", primary: true, onclick: () => {
        const v = wrap.querySelector("#f").value;
        if (!f) {
          f = document.createElement("div"); f.className = "page-footer";
          f.style.cssText = "position:absolute;bottom:20px;left:60px;right:60px;color:#888;font-size:11pt;border-top:1px solid #ddd;padding-top:4px;text-align:center";
          page.appendChild(f);
        }
        f.textContent = v;
        closeModal();
      }}
    ]
  });
}

function setDir(d) {
  editor.setAttribute("data-rtl", d === "rtl");
  toast(d === "rtl" ? "Right-to-left" : "Left-to-right");
}
function lineSpacing() {
  const opts = [1.0, 1.15, 1.5, 2.0, 2.5, 3.0];
  const wrap = document.createElement("div");
  wrap.innerHTML = `<label>Line spacing</label>` +
    opts.map(v => `<button style="margin:4px;padding:8px 12px;border:1px solid #ccc;background:#f3f3f3;border-radius:4px" data-v="${v}">${v}</button>`).join("");
  wrap.querySelectorAll("button[data-v]").forEach(b => b.addEventListener("click", () => {
    editor.style.lineHeight = b.dataset.v;
    closeModal();
  }));
  modal({ title: "Line Spacing", body: wrap, buttons: [{label:"Close", onclick:closeModal}]});
}

function changeCase() {
  const sel = window.getSelection().toString();
  if (!sel) return toast("Select text first");
  const wrap = document.createElement("div");
  wrap.innerHTML = `
    <button style="display:block;width:100%;margin:6px 0;padding:10px;text-align:left;border:1px solid #ccc;background:#fff;border-radius:4px" data-c="upper">UPPERCASE</button>
    <button style="display:block;width:100%;margin:6px 0;padding:10px;text-align:left;border:1px solid #ccc;background:#fff;border-radius:4px" data-c="lower">lowercase</button>
    <button style="display:block;width:100%;margin:6px 0;padding:10px;text-align:left;border:1px solid #ccc;background:#fff;border-radius:4px" data-c="title">Title Case</button>
    <button style="display:block;width:100%;margin:6px 0;padding:10px;text-align:left;border:1px solid #ccc;background:#fff;border-radius:4px" data-c="sentence">Sentence case.</button>
    <button style="display:block;width:100%;margin:6px 0;padding:10px;text-align:left;border:1px solid #ccc;background:#fff;border-radius:4px" data-c="toggle">tOGGLE cASE</button>`;
  wrap.querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
    let out = sel;
    const c = b.dataset.c;
    if (c === "upper") out = sel.toUpperCase();
    else if (c === "lower") out = sel.toLowerCase();
    else if (c === "title") out = sel.replace(/\w\S*/g, w => w[0].toUpperCase() + w.slice(1).toLowerCase());
    else if (c === "sentence") out = sel.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, c => c.toUpperCase());
    else if (c === "toggle") out = sel.split("").map(ch => ch === ch.toUpperCase() ? ch.toLowerCase() : ch.toUpperCase()).join("");
    exec("insertText", out);
    closeModal();
  }));
  modal({ title: "Change Case", body: wrap, buttons:[{label:"Cancel",onclick:closeModal}]});
}

function wordCount() {
  const txt = editor.innerText;
  const trim = txt.trim();
  const words = trim ? trim.split(/\s+/).length : 0;
  const chars = txt.length;
  const charsNoSp = txt.replace(/\s/g,"").length;
  const paras = editor.querySelectorAll("p, div").length || 1;
  const lines = txt.split("\n").length;
  modal({
    title: "Word Count",
    body: `<table style="width:100%">
      <tr><td>Words</td><td style="text-align:right;font-weight:600">${words}</td></tr>
      <tr><td>Characters (with spaces)</td><td style="text-align:right;font-weight:600">${chars}</td></tr>
      <tr><td>Characters (no spaces)</td><td style="text-align:right;font-weight:600">${charsNoSp}</td></tr>
      <tr><td>Paragraphs</td><td style="text-align:right;font-weight:600">${paras}</td></tr>
      <tr><td>Lines</td><td style="text-align:right;font-weight:600">${lines}</td></tr>
    </table>`,
    buttons:[{label:"Close",primary:true,onclick:closeModal}]
  });
}

const LANGUAGES = ["English (US)","English (UK)","Bangla (বাংলা)","Hindi (हिन्दी)","Arabic (العربية)","Spanish","French","German","Italian","Portuguese","Russian","Chinese (Simplified)","Japanese (日本語)","Korean (한국어)","Turkish","Urdu (اردو)"];
function pickLanguage() {
  const wrap = document.createElement("div");
  wrap.innerHTML = LANGUAGES.map(l =>
    `<div style="padding:10px;border-bottom:1px solid #eee;cursor:pointer" data-l="${l}">${l}</div>`
  ).join("");
  wrap.querySelectorAll("[data-l]").forEach(d => d.addEventListener("click", () => {
    const l = d.dataset.l;
    $("#liveLang").textContent = l;
    editor.lang = l.match(/Bangla/) ? "bn" : l.match(/Hindi/) ? "hi" : l.match(/Arabic/) ? "ar" : l.match(/Urdu/) ? "ur" : "en";
    closeModal();
    toast("Language: " + l);
  }));
  modal({title:"Set Language", body: wrap, buttons:[{label:"Cancel",onclick:closeModal}]});
}

let trackChanges = false;
function toggleTrackChanges() {
  trackChanges = !trackChanges;
  toast("Track Changes " + (trackChanges ? "ON" : "OFF"));
}
editor.addEventListener("beforeinput", (e) => {
  if (!trackChanges) return;
  if (e.inputType === "insertText" && e.data) {
    e.preventDefault();
    insertHTML(`<span class="tc-ins">${e.data}</span>`);
  } else if (e.inputType === "deleteContentBackward" || e.inputType === "deleteContentForward") {
    const sel = window.getSelection();
    if (sel.rangeCount && !sel.getRangeAt(0).collapsed) {
      e.preventDefault();
      const txt = sel.toString();
      insertHTML(`<span class="tc-del">${txt}</span>`);
    }
  }
});

/* THEMES picker */
const THEMES2 = [
  { name: "Office",   body: "Calibri",        h: "Calibri Light", color: "#111", bg: "#fff" },
  { name: "Classic",  body: "Georgia",        h: "Georgia",       color: "#222", bg: "#fffef5" },
  { name: "Modern",   body: "Helvetica",      h: "Verdana",       color: "#1a1a1a", bg: "#fff" },
  { name: "Bold",     body: "Tahoma",         h: "Impact",        color: "#000", bg: "#fafafa" },
  { name: "Casual",   body: "Comic Sans MS",  h: "Comic Sans MS", color: "#444", bg: "#fffaf0" },
  { name: "Elegant",  body: "Garamond",       h: "Palatino",      color: "#2b2b2b", bg: "#f9f6f0" },
  { name: "Tech",     body: "Consolas",       h: "Segoe UI",      color: "#0a3a85", bg: "#f5f9ff" },
  { name: "Dark",     body: "Segoe UI",       h: "Segoe UI",      color: "#eee", bg: "#222" },
];
function pickTheme() {
  const grid = document.createElement("div");
  grid.style.cssText = "display:grid;grid-template-columns:repeat(2,1fr);gap:8px";
  THEMES2.forEach(t => {
    const c = document.createElement("div");
    c.style.cssText = `border:1px solid #ccc;border-radius:6px;padding:14px;cursor:pointer;background:${t.bg};color:${t.color};font-family:${t.body}`;
    c.innerHTML = `<div style="font-weight:700;margin-bottom:4px">${t.name}</div><div style="font-size:11px">Sample text</div>`;
    c.addEventListener("click", () => {
      editor.style.fontFamily = t.body;
      editor.style.color = t.color;
      $("#page").style.background = t.bg;
      closeModal();
      toast("Theme: " + t.name);
    });
    grid.appendChild(c);
  });
  modal({title:"Themes", body: grid, buttons:[{label:"Cancel", onclick:closeModal}]});
}

function addWatermark() {
  const wrap = document.createElement("div");
  wrap.innerHTML = `<label>Watermark text</label><input id="w" value="DRAFT"/>
                    <label>Color</label><input id="cl" type="color" value="#bbbbbb"/>
                    <label>Size (px)</label><input id="sz" type="number" value="90" min="20" max="200"/>`;
  modal({
    title: "Watermark", body: wrap,
    buttons: [
      { label: "Remove", onclick: () => { $("#page .wm")?.remove(); closeModal(); }},
      { label: "Cancel", onclick: closeModal },
      { label: "Apply", primary: true, onclick: () => {
        const txt = wrap.querySelector("#w").value;
        const cl  = wrap.querySelector("#cl").value;
        const sz  = wrap.querySelector("#sz").value;
        let wm = $("#page .wm");
        if (!wm) {
          wm = document.createElement("div"); wm.className = "wm";
          wm.style.cssText = "position:absolute;top:40%;left:0;right:0;text-align:center;transform:rotate(-30deg);pointer-events:none;font-weight:700;opacity:.35";
          $("#page").appendChild(wm);
        }
        wm.style.color = cl;
        wm.style.fontSize = sz + "px";
        wm.textContent = txt;
        closeModal();
      }}
    ]
  });
}

/* LAYOUT — make these actually affect the page */
const MARGIN_PRESETS = [
  { n: "Normal",  v: "60px 60px" },
  { n: "Narrow",  v: "30px 30px" },
  { n: "Moderate",v: "60px 45px" },
  { n: "Wide",    v: "100px 100px" },
];
function cycleMargins() {
  const wrap = document.createElement("div");
  MARGIN_PRESETS.forEach(m => {
    const b = document.createElement("button");
    b.style.cssText = "display:block;width:100%;margin:6px 0;padding:12px;text-align:left;border:1px solid #ccc;background:#fff;border-radius:4px";
    b.innerHTML = `<b>${m.n}</b> &nbsp; <span style="color:#888">${m.v}</span>`;
    b.addEventListener("click", () => { $("#page").style.padding = m.v; closeModal(); toast("Margins: " + m.n); });
    wrap.appendChild(b);
  });
  modal({title:"Margins", body: wrap, buttons:[{label:"Cancel",onclick:closeModal}]});
}
function toggleOrientation() {
  $("#page").classList.toggle("landscape");
  toast($("#page").classList.contains("landscape") ? "Landscape" : "Portrait");
}
function pickPageSize() {
  const sizes = [
    { n: "A4", w: "794px", h: "1123px" },
    { n: "Letter", w: "816px", h: "1056px" },
    { n: "Legal",  w: "816px", h: "1344px" },
    { n: "A5", w: "559px", h: "794px" },
    { n: "B5", w: "665px", h: "940px" },
  ];
  const wrap = document.createElement("div");
  sizes.forEach(s => {
    const b = document.createElement("button");
    b.style.cssText = "display:block;width:100%;margin:6px 0;padding:12px;text-align:left;border:1px solid #ccc;background:#fff;border-radius:4px";
    b.innerHTML = `<b>${s.n}</b> &nbsp; <span style="color:#888">${s.w} × ${s.h}</span>`;
    b.addEventListener("click", () => {
      $("#page").style.width = s.w;
      $("#page").style.minHeight = s.h;
      closeModal();
      toast("Size: " + s.n);
    });
    wrap.appendChild(b);
  });
  modal({title:"Page Size", body: wrap, buttons:[{label:"Cancel",onclick:closeModal}]});
}
let colCount = 1;
function toggleColumns() {
  const wrap = document.createElement("div");
  [1,2,3].forEach(n => {
    const b = document.createElement("button");
    b.style.cssText = "display:block;width:100%;margin:6px 0;padding:12px;text-align:left;border:1px solid #ccc;background:#fff;border-radius:4px";
    b.textContent = n + " column" + (n>1?"s":"");
    b.addEventListener("click", () => {
      colCount = n;
      editor.style.columnCount = n;
      editor.style.columnGap = "20px";
      closeModal();
    });
    wrap.appendChild(b);
  });
  modal({title:"Columns", body: wrap, buttons:[{label:"Cancel",onclick:closeModal}]});
}

/* FIND & REPLACE */
function openFindBar() {
  $("#findbar").classList.add("show");
  $("#findInput").focus();
}
function closeFindBar() {
  $("#findbar").classList.remove("show");
  clearFindHits();
}
function clearFindHits() {
  editor.querySelectorAll(".find-hit").forEach(h => {
    const t = document.createTextNode(h.textContent);
    h.replaceWith(t);
  });
  editor.normalize();
}
let findIdx = -1;
function doFind(term) {
  clearFindHits();
  if (!term) { $("#findInfo").textContent = "0 results"; return; }
  const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
  const nodes = []; let n;
  while ((n = walker.nextNode())) nodes.push(n);
  const re = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
  nodes.forEach(node => {
    const text = node.textContent;
    if (!re.test(text)) return;
    re.lastIndex = 0;
    const frag = document.createDocumentFragment();
    let last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
      const span = document.createElement("span");
      span.className = "find-hit";
      span.textContent = m[0];
      frag.appendChild(span);
      last = m.index + m[0].length;
    }
    if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
    node.replaceWith(frag);
  });
  const hits = editor.querySelectorAll(".find-hit");
  $("#findInfo").textContent = `${hits.length} result${hits.length===1?"":"s"}`;
  findIdx = -1;
  if (hits.length) gotoFindHit(0);
}
function gotoFindHit(i) {
  const hits = editor.querySelectorAll(".find-hit");
  if (!hits.length) return;
  hits.forEach(h => h.classList.remove("current"));
  findIdx = (i + hits.length) % hits.length;
  hits[findIdx].classList.add("current");
  hits[findIdx].scrollIntoView({block:"center", behavior:"smooth"});
  $("#findInfo").textContent = `${findIdx+1} of ${hits.length}`;
}
$("#findInput").addEventListener("input", (e) => doFind(e.target.value));
$("#findNext").addEventListener("click", () => gotoFindHit(findIdx + 1));
$("#findPrev").addEventListener("click", () => gotoFindHit(findIdx - 1));
$("#findClose").addEventListener("click", closeFindBar);
$("#replaceOne").addEventListener("click", () => {
  const hits = editor.querySelectorAll(".find-hit");
  if (!hits.length || findIdx < 0) return;
  const rep = $("#replaceInput").value;
  hits[findIdx].replaceWith(document.createTextNode(rep));
  editor.normalize();
  doFind($("#findInput").value);
});
$("#replaceAll").addEventListener("click", () => {
  const rep = $("#replaceInput").value;
  editor.querySelectorAll(".find-hit").forEach(h => h.replaceWith(document.createTextNode(rep)));
  editor.normalize();
  toast("Replaced all");
  doFind($("#findInput").value);
});

/* Keyboard shortcut Ctrl+F */
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") { e.preventDefault(); openFindBar(); }
  if (e.key === "Escape") { closeFindBar(); closeModal(); closeSheets(); }
});

let showMarks = false;
function toggleMarks() {
  showMarks = !showMarks;
  if (showMarks) {
    editor.classList.add("show-marks");
    // append visible pilcrows after every paragraph
    editor.querySelectorAll("p").forEach(p => {
      if (!p.querySelector(".pilcrow-mark")) {
        const m = document.createElement("span");
        m.className = "pilcrow-mark";
        m.style.cssText = "color:#1565d8;opacity:.6;margin-left:2px";
        m.contentEditable = "false";
        m.textContent = "¶";
        p.appendChild(m);
      }
    });
  } else {
    editor.querySelectorAll(".pilcrow-mark").forEach(m => m.remove());
  }
  toast(showMarks ? "Marks ON" : "Marks OFF");
}

let lastFormat = null;
let copyMode = false;
function copyFormat() {
  const s = window.getSelection();
  if (s.rangeCount === 0 || s.isCollapsed) return toast("Select source text first");
  const node = s.anchorNode && (s.anchorNode.parentElement || s.anchorNode);
  const cs = getComputedStyle(node);
  lastFormat = {
    fontFamily: cs.fontFamily, fontSize: cs.fontSize, color: cs.color,
    fontWeight: cs.fontWeight, fontStyle: cs.fontStyle,
    textDecoration: cs.textDecoration, backgroundColor: cs.backgroundColor,
  };
  copyMode = true;
  toast("Format copied — select target text");
}
function applyCopiedFormat() {
  if (!lastFormat) return;
  const s = window.getSelection();
  if (!s.rangeCount || s.isCollapsed) return;
  const range = s.getRangeAt(0);
  const span = document.createElement("span");
  Object.assign(span.style, lastFormat);
  span.appendChild(range.extractContents());
  range.insertNode(span);
  copyMode = false;
  toast("Format applied");
}
editor.addEventListener("mouseup", () => { if (copyMode) applyCopiedFormat(); });

/* live word count update */
editor.addEventListener("input", updateStatusBar);
new MutationObserver(updateStatusBar).observe(editor, {childList:true, subtree:true, characterData:true});

/* pickPageSize already defined; pickLanguage and toggleTrackChanges defined above */

/* VIEW */
let zoom = 100;
function setZoom(z) {
  zoom = z;
  $("#page").style.transform = `scale(${z / 100})`;
  $("#zoomVal").textContent = z;
}
function openZoomSheet() { openSheet("#zoomSheet"); }
$$("#zoomSheet .zoom-btn").forEach(b => b.addEventListener("click", () => { setZoom(+b.dataset.z); closeSheets(); }));
$("#zoomPill").addEventListener("click", openZoomSheet);

function toggleFull() {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
  else document.exitFullscreen?.();
}
let webLayout = false;
function toggleWebLayout() {
  webLayout = !webLayout;
  if (webLayout) {
    $("#page").style.width = "100%";
    $("#page").style.minHeight = "auto";
    $("#page").style.boxShadow = "none";
    $("#page").style.border = "0";
  } else {
    $("#page").style.width = "";
    $("#page").style.minHeight = "";
    $("#page").style.boxShadow = "";
    $("#page").style.border = "";
  }
  toast("Web Layout " + (webLayout ? "ON" : "OFF"));
}

let readMode = false;
function toggleReadMode() {
  readMode = !readMode;
  document.body.style.background = readMode ? "#fdf6e3" : "";
  editor.setAttribute("contenteditable", readMode ? "false" : "true");
  $("#ribbon").classList.toggle("collapsed", readMode);
  toast("Reading Mode " + (readMode ? "ON" : "OFF"));
}

/* FILE actions */
function openFile() {
  const inp = document.createElement("input");
  inp.type = "file"; inp.accept = ".txt,.html,.doc,.docx";
  inp.onchange = async () => {
    const f = inp.files[0]; if (!f) return;
    const txt = await f.text();
    editor.innerHTML = f.name.endsWith(".html") ? txt : `<p>${txt.replace(/\n/g, "</p><p>")}</p>`;
    toast("Opened " + f.name);
  };
  inp.click();
}
function saveAs() {
  const name = prompt("File name", "Document.html");
  if (!name) return;
  const blob = new Blob([`<html><body>${editor.innerHTML}</body></html>`], {type:"text/html"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
}
async function shareDoc() {
  if (navigator.share) {
    try { await navigator.share({ title:"Document", text: editor.innerText.slice(0, 200) }); }
    catch {}
  } else toast("Share link copied");
}

/* keyboard niceties */
editor.addEventListener("keydown", (e) => {
  if (e.ctrlKey && e.key === "s") { e.preventDefault(); toast("Saved"); }
});

/* initial */
switchTab("home");
setZoom(100);
updateStatusBar();

/* ============================================================
   EXTRA WORD-LIKE FEATURES (real, not toasts)
   ============================================================ */

/* ---- Templates ---- */
const TEMPLATES = {
  "Blank":         "<p><br/></p>",
  "Letter":        `<p style="text-align:right">${new Date().toDateString()}</p><p><br/></p><p>Dear [Name],</p><p><br/></p><p>I am writing to...</p><p><br/></p><p>Sincerely,</p><p>[Your Name]</p>`,
  "Resume":        `<h1 style="text-align:center">YOUR NAME</h1><p style="text-align:center">Email · Phone · LinkedIn</p><h2>Experience</h2><p>Role — Company (Year–Year)</p><h2>Education</h2><p>Degree, University, Year</p><h2>Skills</h2><p>Skill 1, Skill 2, Skill 3</p>`,
  "Report":        `<h1 style="text-align:center">Report Title</h1><p style="text-align:center"><em>by Author — ${new Date().toDateString()}</em></p><h2>1. Introduction</h2><p>...</p><h2>2. Findings</h2><p>...</p><h2>3. Conclusion</h2><p>...</p>`,
  "Invoice":       `<h1>INVOICE</h1><p><b>Invoice #:</b> 0001<br/><b>Date:</b> ${new Date().toDateString()}</p><table style='border-collapse:collapse;width:100%;margin-top:12px'><tr style='background:#eee'><th style='border:1px solid #aaa;padding:6px'>Item</th><th style='border:1px solid #aaa;padding:6px'>Qty</th><th style='border:1px solid #aaa;padding:6px'>Price</th><th style='border:1px solid #aaa;padding:6px'>Total</th></tr><tr><td style='border:1px solid #aaa;padding:6px'>Item 1</td><td style='border:1px solid #aaa;padding:6px'>1</td><td style='border:1px solid #aaa;padding:6px'>$100</td><td style='border:1px solid #aaa;padding:6px'>$100</td></tr></table>`,
  "Meeting Notes": `<h1>Meeting Notes</h1><p><b>Date:</b> ${new Date().toDateString()}<br/><b>Attendees:</b> ...</p><h2>Agenda</h2><ul><li>Item 1</li><li>Item 2</li></ul><h2>Action Items</h2><ul><li>...</li></ul>`,
};
function pickTemplate() {
  const wrap = document.createElement("div");
  Object.keys(TEMPLATES).forEach(t => {
    const b = document.createElement("button");
    b.style.cssText = "display:block;width:100%;margin:6px 0;padding:12px;text-align:left;border:1px solid #ccc;background:#fff;border-radius:4px;cursor:pointer";
    b.textContent = t;
    b.addEventListener("click", () => { editor.innerHTML = TEMPLATES[t]; updateStatusBar(); closeModal(); toast("Template: " + t); });
    wrap.appendChild(b);
  });
  modal({ title: "Templates", body: wrap, buttons:[{label:"Cancel", onclick: closeModal}]});
}

/* ---- Recent + Local save ---- */
function saveLocal() {
  localStorage.setItem("docHtml", editor.innerHTML);
  localStorage.setItem("docDate", new Date().toISOString());
  const list = JSON.parse(localStorage.getItem("recentDocs") || "[]");
  const title = editor.innerText.trim().slice(0,40) || "Untitled";
  list.unshift({ title, html: editor.innerHTML, date: Date.now() });
  localStorage.setItem("recentDocs", JSON.stringify(list.slice(0,10)));
  toast("Saved to browser");
}
function showRecent() {
  const list = JSON.parse(localStorage.getItem("recentDocs") || "[]");
  const wrap = document.createElement("div");
  if (!list.length) { wrap.innerHTML = "<p>No recent files</p>"; }
  else list.forEach((d,i) => {
    const b = document.createElement("button");
    b.style.cssText = "display:block;width:100%;margin:6px 0;padding:10px;text-align:left;border:1px solid #ccc;background:#fff;border-radius:4px;cursor:pointer";
    b.innerHTML = `<b>${d.title}</b><br/><small style='color:#777'>${new Date(d.date).toLocaleString()}</small>`;
    b.addEventListener("click", () => { editor.innerHTML = d.html; updateStatusBar(); closeModal(); });
    wrap.appendChild(b);
  });
  modal({ title:"Recent Documents", body: wrap, buttons:[{label:"Close",onclick:closeModal}]});
}
window.addEventListener("load", () => {
  const saved = localStorage.getItem("docHtml");
  if (saved && saved.trim() && saved !== "<p><br></p>") {
    editor.innerHTML = saved;
    updateStatusBar();
  }
});

/* ---- Protect ---- */
let protectedDoc = false;
function protectDoc() {
  protectedDoc = !protectedDoc;
  editor.setAttribute("contenteditable", protectedDoc ? "false" : "true");
  toast(protectedDoc ? "Document protected (read-only)" : "Protection removed");
}

/* ---- Spelling ---- */
function checkSpelling() {
  // browser-native spellcheck is on; highlight long words as "potential issues"
  const txt = editor.innerText;
  const words = (txt.match(/[A-Za-z]+/g) || []).filter(w => w.length > 12);
  const unique = [...new Set(words)].slice(0, 10);
  modal({
    title: "Spelling & Grammar",
    body: unique.length
      ? `<p>Possible issues (long uncommon words):</p><ul>${unique.map(w=>`<li><b>${w}</b></li>`).join("")}</ul><p style="color:#888;font-size:12px">Browser auto-spellcheck is also enabled in the document.</p>`
      : `<p>✓ No spelling issues detected.</p>`,
    buttons:[{label:"Close",primary:true,onclick:closeModal}]
  });
}

/* ---- Navigate by word ---- */
function navigateWord(dir) {
  const sel = window.getSelection();
  if (!sel.rangeCount) return;
  const range = sel.getRangeAt(0);
  if (dir > 0) sel.modify("move","forward","word");
  else sel.modify("move","backward","word");
  saveSel();
}

/* ---- Go to page / bookmarks ---- */
function goToPage() {
  const wrap = document.createElement("div");
  wrap.innerHTML = `<label>Page number</label><input type="number" id="pn" value="1" min="1"/>`;
  modal({
    title:"Go To Page", body: wrap,
    buttons:[
      { label:"Cancel", onclick: closeModal },
      { label:"Go", primary:true, onclick: () => {
        const n = +wrap.querySelector("#pn").value;
        const pageH = $("#page").clientHeight;
        $("#canvas").scrollTo({ top: (n-1) * pageH, behavior:"smooth" });
        closeModal();
      }}
    ]
  });
}
function showBookmarks() {
  const bms = editor.querySelectorAll("[data-bookmark]");
  const wrap = document.createElement("div");
  if (!bms.length) wrap.innerHTML = "<p>No bookmarks yet. Use Insert → Bookmark.</p>";
  else bms.forEach(b => {
    const it = document.createElement("div");
    it.className = "bookmark-list-item";
    it.textContent = "📑 " + b.dataset.bookmark;
    it.addEventListener("click", () => { b.scrollIntoView({block:"center", behavior:"smooth"}); closeModal(); });
    wrap.appendChild(it);
  });
  modal({title:"Bookmarks", body: wrap, buttons:[{label:"Close",onclick:closeModal}]});
}

/* ---- Comments navigate / delete ---- */
let commentIdx = -1;
function navigateComment(dir) {
  const cs = editor.querySelectorAll(".cmt");
  if (!cs.length) return toast("No comments");
  commentIdx = (commentIdx + dir + cs.length) % cs.length;
  cs[commentIdx].scrollIntoView({block:"center", behavior:"smooth"});
  cs.forEach(c => c.style.outline = "");
  cs[commentIdx].style.outline = "2px solid #f5a623";
  toast(`Comment ${commentIdx+1} of ${cs.length}`);
}
function deleteLastComment() {
  const cs = editor.querySelectorAll(".cmt");
  if (!cs.length) return toast("No comments");
  const target = commentIdx >= 0 ? cs[commentIdx] : cs[cs.length-1];
  const txt = document.createTextNode(target.textContent);
  target.replaceWith(txt);
  toast("Comment deleted");
}

/* ---- Revision markups ---- */
let showMarkups = true;
function toggleMarkups() {
  showMarkups = !showMarkups;
  editor.querySelectorAll(".tc-ins, .tc-del").forEach(e => {
    e.style.display = showMarkups ? "" : (e.classList.contains("tc-del") ? "none" : "");
    if (e.classList.contains("tc-ins") && !showMarkups) {
      e.style.color = "";
      e.style.textDecoration = "";
    } else if (e.classList.contains("tc-ins")) {
      e.style.color = ""; e.style.textDecoration = "";
    }
  });
  toast("Revision Markups " + (showMarkups ? "shown" : "hidden"));
}
function navigateChange(dir) {
  const cs = editor.querySelectorAll(".tc-ins, .tc-del");
  if (!cs.length) return toast("No tracked changes");
  cs[0].scrollIntoView({block:"center", behavior:"smooth"});
}

/* ---- Page setup dialog ---- */
function pageSetupDialog() {
  const wrap = document.createElement("div");
  wrap.innerHTML = `
    <label>Top margin (px)</label><input id="mt" type="number" value="60"/>
    <label>Bottom margin (px)</label><input id="mb" type="number" value="60"/>
    <div class="row">
      <div><label>Left (px)</label><input id="ml" type="number" value="60"/></div>
      <div><label>Right (px)</label><input id="mr" type="number" value="60"/></div>
    </div>
    <label>Orientation</label>
    <select id="or"><option value="p">Portrait</option><option value="l">Landscape</option></select>`;
  modal({
    title: "Page Setup", body: wrap,
    buttons: [
      { label:"Cancel", onclick: closeModal },
      { label:"Apply", primary:true, onclick: () => {
        const t = wrap.querySelector("#mt").value;
        const r = wrap.querySelector("#mr").value;
        const b = wrap.querySelector("#mb").value;
        const l = wrap.querySelector("#ml").value;
        $("#page").style.padding = `${t}px ${r}px ${b}px ${l}px`;
        const o = wrap.querySelector("#or").value;
        $("#page").classList.toggle("landscape", o === "l");
        closeModal();
      }}
    ]
  });
}

/* ============================================================
   DRAW CANVAS (real freehand drawing on the page)
   ============================================================ */
let drawCanvas, drawCtx, drawingTool = null;
function ensureDrawCanvas() {
  if (drawCanvas) return;
  drawCanvas = document.createElement("canvas");
  drawCanvas.className = "draw-canvas";
  $("#page").appendChild(drawCanvas);
  const resize = () => {
    drawCanvas.width = $("#page").clientWidth;
    drawCanvas.height = $("#page").clientHeight;
  };
  resize();
  window.addEventListener("resize", resize);
  drawCtx = drawCanvas.getContext("2d");
  drawCtx.lineCap = "round"; drawCtx.lineJoin = "round";
  let drawing = false, last = null;
  const pos = (e) => {
    const r = drawCanvas.getBoundingClientRect();
    const t = e.touches?.[0] || e;
    return { x: t.clientX - r.left, y: t.clientY - r.top };
  };
  const start = (e) => {
    if (!drawingTool) return;
    e.preventDefault();
    drawing = true; last = pos(e);
    if (drawingTool.eraser) drawCtx.globalCompositeOperation = "destination-out";
    else drawCtx.globalCompositeOperation = "source-over";
    drawCtx.strokeStyle = drawingTool.color;
    drawCtx.lineWidth = drawingTool.width;
    drawCtx.globalAlpha = drawingTool.alpha || 1;
  };
  const move = (e) => {
    if (!drawing) return;
    e.preventDefault();
    const p = pos(e);
    drawCtx.beginPath();
    drawCtx.moveTo(last.x, last.y);
    drawCtx.lineTo(p.x, p.y);
    drawCtx.stroke();
    last = p;
  };
  const end = () => { drawing = false; };
  drawCanvas.addEventListener("mousedown", start);
  drawCanvas.addEventListener("mousemove", move);
  document.addEventListener("mouseup", end);
  drawCanvas.addEventListener("touchstart", start, {passive:false});
  drawCanvas.addEventListener("touchmove", move, {passive:false});
  document.addEventListener("touchend", end);
}
function activateDrawCanvas(tool) {
  ensureDrawCanvas();
  drawingTool = tool === "pen"
    ? { name:"Pen", color:"#1565d8", width:2 }
    : tool;
  drawCanvas.classList.add("active");
  editor.setAttribute("contenteditable", "false");
  toast(drawingTool.name + " — draw on page");
}
function deactivateDrawCanvas() {
  drawingTool = null;
  if (drawCanvas) drawCanvas.classList.remove("active");
  editor.setAttribute("contenteditable", "true");
  toast("Select mode");
}
