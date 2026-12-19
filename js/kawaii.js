// =============================================================
//  Wiwang Law – Kawaii-Modus ♡ (Gestaltung in css/10-kawaii.css)
//
//  An/aus: Einstellungen → Darstellung, Ich-Menü, „Mehr“-Menü (Handy),
//  Herz-Knopf in der Kopfzeile, Befehlsleiste („Kawaii“).
//  Gemerkt im Browser (<html data-kawaii>, schon im <head> gesetzt).
//
//  Mit Bewegung (Animationen an, kein „Bewegung reduzieren“):
//  schwebende Herzchen im Hintergrund, Herzchen beim Klicken,
//  Funkelspur hinter der Maus, Funken bei Meldungen, Maskottchen Mochi.
//  Süße Töne nur, wenn man sie ausdrücklich einschaltet.
// =============================================================

const KAWAII_KEY = "wiwang-kawaii";
const KAWAII_TOENE_KEY = "wiwang-kawaii-toene";
const KAWAII_HERZ = "M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.4 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z";
const KAWAII_FARBEN = ["#ff8cc6", "#ff6fb0", "#b69cff", "#7ee0c3", "#ffd36b", "#9cc7ff"];

function kawaiiAn() { return document.documentElement.hasAttribute("data-kawaii"); }
function kawaiiToeneAn() { try { return localStorage.getItem(KAWAII_TOENE_KEY) === "an"; } catch { return false; } }
function kawaiiBewegung() { return kawaiiAn() && (typeof animationenAn !== "function" || animationenAn()); }

function kawaiiSetzen(an) {
  if (an) document.documentElement.setAttribute("data-kawaii", "");
  else document.documentElement.removeAttribute("data-kawaii");
  try { if (an) localStorage.setItem(KAWAII_KEY, "an"); else localStorage.removeItem(KAWAII_KEY); } catch {}
  kawaiiAktualisieren();
}

function kawaiiIcon() {
  return new SafeHtml(`<svg class="nav-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${KAWAII_HERZ}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
}
function kawaiiLabel() { return kawaiiAn() ? "Kawaii-Modus ausschalten" : "Kawaii-Modus ♡"; }
// Zeile für Menüs (Ich-Menü: "pop-zeile", „Mehr“-Menü: "sheet-zeile")
function kawaiiZeile(klasse = "sheet-zeile") {
  const rolle = klasse === "pop-zeile" ? html` role="menuitem"` : "";
  return html`<button type="button" class="${klasse}"${rolle} data-action="kawaii-umschalten" aria-pressed="${kawaiiAn()}">${kawaiiIcon()}<span class="kawaii-label">${kawaiiLabel()}</span></button>`;
}
// Alle Schalter auf den aktuellen Stand bringen
function kawaiiKnoepfe() {
  document.querySelectorAll("[data-action='kawaii-umschalten']").forEach((el) => {
    el.setAttribute("aria-pressed", kawaiiAn() ? "true" : "false");
    const label = el.querySelector(".kawaii-label");
    if (label) label.textContent = kawaiiLabel();
    if (el.classList.contains("kawaii-btn")) {
      const text = kawaiiAn() ? "Kawaii-Modus ausschalten" : "Kawaii-Modus einschalten";
      el.title = text;
      el.setAttribute("aria-label", text);
    }
  });
}

// ---------- Funken (Herzchen, Sterne, Blümchen) ----------
function kawaiiFunken(x, y, { anzahl = 8, zeichen = ["♥", "♡", "✦", "✿", "★"], weite = 60, farben = KAWAII_FARBEN, oben = 20 } = {}) {
  if (!kawaiiBewegung()) return;
  for (let i = 0; i < anzahl; i++) {
    const f = document.createElement("span");
    f.className = "kw-funke";
    f.setAttribute("aria-hidden", "true");
    f.textContent = zeichen[Math.floor(Math.random() * zeichen.length)];
    const winkel = (Math.PI * 2 * i) / anzahl + Math.random() * 0.6;
    const w = weite * (0.5 + Math.random() * 0.7);
    f.style.left = x + "px";
    f.style.top = y + "px";
    f.style.setProperty("--dx", (Math.cos(winkel) * w).toFixed(1) + "px");
    f.style.setProperty("--dy", (Math.sin(winkel) * w - oben).toFixed(1) + "px");
    f.style.setProperty("--dr", (Math.random() * 120 - 60).toFixed(0) + "deg");
    f.style.setProperty("--s", (11 + Math.random() * 11).toFixed(0) + "px");
    f.style.setProperty("--c", farben[Math.floor(Math.random() * farben.length)]);
    f.style.setProperty("--t", (0.7 + Math.random() * 0.5).toFixed(2) + "s");
    document.body.append(f);
    f.addEventListener("animationend", () => f.remove(), { once: true });
  }
}

// ---------- Süße Töne (nur, wenn eingeschaltet) ----------
let kawaiiAudio = null;
function kawaiiTon(art) {
  if (!kawaiiAn() || !kawaiiToeneAn()) return;
  try { kawaiiAudio = kawaiiAudio || new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  if (kawaiiAudio.state === "suspended") kawaiiAudio.resume();
  const t = kawaiiAudio.currentTime;
  const NOTEN = {
    pop: [[740, 0, 0.07, 1.7]],
    bling: [[1047, 0, 0.14], [1568, 0.08, 0.26]],
    traurig: [[523, 0, 0.2], [415, 0.15, 0.32]],
    hallo: [[784, 0, 0.1], [988, 0.09, 0.1], [1319, 0.18, 0.24]],
  };
  for (const [frequenz, start, dauer, hoch] of NOTEN[art] || []) {
    const o = kawaiiAudio.createOscillator();
    const g = kawaiiAudio.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(frequenz, t + start);
    if (hoch) o.frequency.exponentialRampToValueAtTime(frequenz * hoch, t + start + dauer);
    g.gain.setValueAtTime(0.0001, t + start);
    g.gain.exponentialRampToValueAtTime(0.09, t + start + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + start + dauer);
    o.connect(g).connect(kawaiiAudio.destination);
    o.start(t + start);
    o.stop(t + start + dauer + 0.03);
  }
}

// ---------- Maskottchen Mochi ----------
const MOCHI_SPRUECHE = [
  "Du schaffst das! (ง •̀_•́)ง",
  "Kaffeepause? ☕ (っ˘ω˘ς )",
  "Gut gemacht! ✧٩(ˊωˋ*)و✧",
  "Die Akten haben dich lieb ♡",
  "Einspruch? Abgelehnt – du bist zu süß! (◕‿◕✿)",
  "Fristen im Blick behalten! ⏰ (•̀ᴗ•́)و",
  "Hihi, das kitzelt! (≧▽≦)",
  "Trink was! 💧 (｡•̀ᴗ-)✧",
  "Du bist großartig ✨",
  "Mochi glaubt an dich! ₍ᐢ•ﻌ•ᐢ₎",
  "Pause machen ist auch Arbeit (´｡• ω •｡`)",
  "Ein Paragraph am Tag … ✿",
  "Gerechtigkeit, aber in süß ♡",
  "Nigel hat mir ein Schleifchen geschenkt 🎀",
];
const MOCHI_SVG = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <g class="kw-ohr links"><ellipse cx="40" cy="34" rx="12" ry="27" fill="#fff" stroke="#f2b3d1" stroke-width="3"/><ellipse cx="40" cy="36" rx="5.5" ry="18" fill="#ffc6df"/></g>
  <g class="kw-ohr rechts"><ellipse cx="80" cy="34" rx="12" ry="27" fill="#fff" stroke="#f2b3d1" stroke-width="3"/><ellipse cx="80" cy="36" rx="5.5" ry="18" fill="#ffc6df"/></g>
  <g class="kw-koerper">
    <ellipse cx="60" cy="82" rx="46" ry="36" fill="#fff" stroke="#f2b3d1" stroke-width="3"/>
    <g class="kw-augen"><ellipse cx="45" cy="78" rx="5" ry="6.5" fill="#4a2a44"/><circle cx="46.8" cy="75.6" r="1.9" fill="#fff"/><ellipse cx="75" cy="78" rx="5" ry="6.5" fill="#4a2a44"/><circle cx="76.8" cy="75.6" r="1.9" fill="#fff"/></g>
    <ellipse cx="34" cy="90" rx="7.5" ry="4.2" fill="#ffb3d1" opacity=".85"/><ellipse cx="86" cy="90" rx="7.5" ry="4.2" fill="#ffb3d1" opacity=".85"/>
    <path d="M54 88q3 4 6 0q3 4 6 0" fill="none" stroke="#4a2a44" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M92 52c-5-6-13-6-12 0 1 5 8 6 12 0zm0 0c5-6 13-6 12 0-1 5-8 6-12 0z" fill="#ff6fb0" stroke="#fff" stroke-width="1.6"/><circle cx="92" cy="52" r="3" fill="#ff8cc6" stroke="#fff" stroke-width="1.4"/>
  </g>
</svg>`;

let mochiEl = null;
let mochiTimer = null;
function mochi() {
  if (mochiEl) return mochiEl;
  mochiEl = document.createElement("button");
  mochiEl.type = "button";
  mochiEl.className = "kw-mochi";
  mochiEl.setAttribute("aria-label", "Mochi, das Kawaii-Maskottchen – für einen lieben Spruch klicken");
  mochiEl.innerHTML = MOCHI_SVG + `<span class="kw-sprechblase" aria-live="polite"></span>`;
  mochiEl.addEventListener("click", () => {
    const spruch = MOCHI_SPRUECHE[Math.floor(Math.random() * MOCHI_SPRUECHE.length)];
    mochiSagt(spruch);
    if (kawaiiBewegung()) {
      mochiEl.classList.remove("huepft");
      void mochiEl.offsetWidth;
      mochiEl.classList.add("huepft");
      const r = mochiEl.getBoundingClientRect();
      kawaiiFunken(r.left + r.width / 2, r.top + 20, { anzahl: 10, zeichen: ["♥", "♡", "✦"], weite: 70, oben: 40 });
    }
    kawaiiTon("hallo");
  });
  mochiEl.addEventListener("animationend", (e) => { if (e.animationName === "kw-mochi-hopser") mochiEl.classList.remove("huepft"); });
  document.body.append(mochiEl);
  return mochiEl;
}
function mochiSagt(text, dauer = 3400) {
  if (!kawaiiAn()) return;
  const el = mochi();
  el.querySelector(".kw-sprechblase").textContent = text;
  el.classList.add("spricht");
  clearTimeout(mochiTimer);
  mochiTimer = setTimeout(() => el.classList.remove("spricht"), dauer);
}

// ---------- Schwebende Herzchen im Hintergrund ----------
let himmelEl = null;
function himmel(an) {
  if (!an) { if (himmelEl) { himmelEl.remove(); himmelEl = null; } return; }
  if (himmelEl) return;
  himmelEl = document.createElement("div");
  himmelEl.className = "kw-himmel";
  himmelEl.setAttribute("aria-hidden", "true");
  const zeichen = ["♡", "✿", "☆", "✦", "❀", "♥", "⋆", "♡", "✧"];
  const anzahl = window.innerWidth < 768 ? 10 : 18;
  for (let i = 0; i < anzahl; i++) {
    const s = document.createElement("span");
    s.textContent = zeichen[i % zeichen.length];
    const dauer = 16 + Math.random() * 16;
    s.style.setProperty("--x", (Math.random() * 100).toFixed(1) + "%");
    s.style.setProperty("--s", (12 + Math.random() * 18).toFixed(0) + "px");
    s.style.setProperty("--c", KAWAII_FARBEN[i % KAWAII_FARBEN.length]);
    s.style.setProperty("--d", dauer.toFixed(1) + "s");
    s.style.setProperty("--v", (-Math.random() * dauer).toFixed(1) + "s");
    s.style.setProperty("--w", (Math.random() * 120 - 60).toFixed(0) + "px");
    s.style.setProperty("--o", (0.35 + Math.random() * 0.35).toFixed(2));
    himmelEl.append(s);
  }
  document.body.prepend(himmelEl);
}

// ---------- Tab-Titel mit Herz ----------
function kawaiiTitel() {
  const t = document.title;
  if (kawaiiAn() && !t.startsWith("♡ ")) document.title = "♡ " + t;
  else if (!kawaiiAn() && t.startsWith("♡ ")) document.title = t.slice(2);
}

// Alles an den aktuellen Zustand anpassen (Kawaii an/aus, Animationen an/aus)
function kawaiiAktualisieren() {
  himmel(kawaiiBewegung());
  if (kawaiiAn()) mochi();
  else if (mochiEl) mochiEl.classList.remove("spricht");
  if (typeof themeFarbeSetzen === "function") themeFarbeSetzen();
  kawaiiTitel();
  kawaiiKnoepfe();
}

(function () {
  // Browserleiste (Handy) im Kawaii-Rosa
  if (typeof themeFarbeSetzen === "function") {
    const original = themeFarbeSetzen;
    themeFarbeSetzen = function () {
      original();
      if (!kawaiiAn()) return;
      const meta = document.querySelector('meta[name="theme-color"]');
      const dunkel = typeof themeAktuell === "function" && themeAktuell() === "dark";
      const buehne = document.body && document.body.classList.contains("auf-buehne");
      if (meta) meta.setAttribute("content", dunkel ? (buehne ? "#5f2f86" : "#24152b") : (buehne ? "#e8559c" : "#fff0f7"));
    };
  }

  // Herz-Symbol für die Befehlsleiste
  if (typeof SHELL_ICON === "object") SHELL_ICON.herz = KAWAII_HERZ;

  // Titel beobachten (die Seiten setzen ihn bei jedem Zeichnen neu)
  const titelEl = document.querySelector("title");
  if (titelEl) new MutationObserver(kawaiiTitel).observe(titelEl, { childList: true, characterData: true, subtree: true });

  // ---------- Herzchen beim Klicken + Pop-Ton ----------
  document.addEventListener("pointerdown", (e) => {
    if (!kawaiiAn() || e.button !== 0) return;
    const ziel = e.target instanceof Element ? e.target : null;
    if (ziel && ziel.closest("input, textarea, select, [contenteditable='true'], .kw-mochi")) return;
    kawaiiFunken(e.clientX, e.clientY, { anzahl: 6, zeichen: ["♥", "♡", "♥", "✦"], weite: 42, oben: 16 });
    if (ziel && ziel.closest(".btn, .nav-item, [data-action], a[href], button, summary")) kawaiiTon("pop");
  }, { passive: true });

  // ---------- Funkelspur hinter der Maus ----------
  const feinZeiger = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
  let letzte = { x: 0, y: 0, t: 0 };
  let spuren = 0;
  if (feinZeiger) {
    document.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || !kawaiiBewegung()) return;
      const jetzt = performance.now();
      if (jetzt - letzte.t < 45 || Math.hypot(e.clientX - letzte.x, e.clientY - letzte.y) < 26 || spuren > 24) return;
      letzte = { x: e.clientX, y: e.clientY, t: jetzt };
      const s = document.createElement("span");
      s.className = "kw-spur";
      s.setAttribute("aria-hidden", "true");
      s.textContent = Math.random() < 0.5 ? "✦" : Math.random() < 0.5 ? "⋆" : "♡";
      s.style.left = e.clientX + 8 + "px";
      s.style.top = e.clientY + 10 + "px";
      s.style.setProperty("--c", KAWAII_FARBEN[Math.floor(Math.random() * KAWAII_FARBEN.length)]);
      s.style.setProperty("--s", (9 + Math.random() * 7).toFixed(0) + "px");
      document.body.append(s);
      spuren++;
      s.addEventListener("animationend", () => { s.remove(); spuren--; }, { once: true });
    }, { passive: true });
  }

  // ---------- Meldungen: Funken und Töne ----------
  const toasts = document.getElementById("toasts");
  if (toasts) {
    new MutationObserver((liste) => {
      if (!kawaiiAn()) return;
      for (const m of liste) for (const n of m.addedNodes) {
        if (!(n instanceof HTMLElement) || !n.classList.contains("toast")) continue;
        const fehler = n.classList.contains("error");
        kawaiiTon(fehler ? "traurig" : "bling");
        requestAnimationFrame(() => {
          const r = n.getBoundingClientRect();
          if (fehler) {
            kawaiiFunken(r.left + r.width / 2, r.top + 6, { anzahl: 6, zeichen: ["💧", "｡", "˚"], farben: ["#9cc7ff", "#b69cff"], weite: 40, oben: -10 });
          } else {
            kawaiiFunken(r.left + 22, r.top + r.height / 2, { anzahl: 9, weite: 64 });
            kawaiiFunken(r.right - 22, r.top + r.height / 2, { anzahl: 9, weite: 64 });
          }
        });
      }
    }).observe(toasts, { childList: true });
  }

  // ---------- Begrüßung nach dem Anmelden ----------
  let begruesst = false;
  ["main", "portal"].forEach((id) => {
    const bereich = document.getElementById(id);
    if (!bereich) return;
    new MutationObserver(() => {
      if (begruesst || bereich.hidden || !kawaiiAn()) return;
      begruesst = true;
      let name = "";
      try {
        if (id === "main" && typeof myName === "function" && state.me) name = myName();
        else if (typeof portal === "object" && portal && portal.daten) name = portal.daten.name || "";
      } catch {}
      const vorname = String(name || "").split(" ")[0];
      setTimeout(() => mochiSagt(vorname ? `Hallo ${vorname}! Schön, dass du da bist ♡` : "Hallo! Schön, dass du da bist ♡", 4200), 900);
    }).observe(bereich, { attributes: true, attributeFilter: ["hidden"] });
  });

  // ---------- Aktionen ----------
  function neuZeichnen() {
    const main = document.getElementById("main");
    if (typeof state === "object" && state.loaded && main && !main.hidden && typeof render === "function") render();
  }
  function umschalten(an, e) {
    const wechsel = () => { kawaiiSetzen(an); neuZeichnen(); };
    if (typeof mitKreis === "function") mitKreis(wechsel, e); else wechsel();
    if (an) {
      setTimeout(() => {
        const x = e && e.clientX ? e.clientX : innerWidth / 2;
        const y = e && e.clientY ? e.clientY : innerHeight / 2;
        kawaiiFunken(x, y, { anzahl: 18, weite: 130, oben: 30 });
        mochiSagt("Yay! Kawaii-Modus ist an ♡ (ﾉ◕ヮ◕)ﾉ*:･ﾟ✧");
        kawaiiTon("hallo");
      }, 350);
    } else {
      toast("Kawaii-Modus aus – bis bald!");
    }
  }
  ACTIONS["kawaii-umschalten"] = (d, el, e) => umschalten(!kawaiiAn(), e);
  ACTIONS["kawaii-waehlen"] = (d, el, e) => { if ((d.wert === "an") !== kawaiiAn()) umschalten(d.wert === "an", e); };
  ACTIONS["kawaii-toene"] = (d) => {
    try { if (d.wert === "an") localStorage.setItem(KAWAII_TOENE_KEY, "an"); else localStorage.removeItem(KAWAII_TOENE_KEY); } catch {}
    kawaiiTon("bling");
    neuZeichnen();
  };

  if (typeof RENDER_HOOKS !== "undefined") RENDER_HOOKS.push(kawaiiKnoepfe);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", kawaiiAktualisieren);
  else kawaiiAktualisieren();
})();
