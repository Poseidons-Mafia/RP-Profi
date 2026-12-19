// =============================================================
//  Wiwang Law – Animationen (Gestaltung in css/09-animationen.css)
//
//  • Seitenwechsel: kurz .seite-rein (neue Seite) bzw. .seite-sanft
//    (anderer Reiter derselben Seite) auf #main / #portal – nur wenn sich
//    die Adresse ändert, nicht bei Live-Updates.
//  • Zahlen in Kennzahl-Kacheln zählen beim Seitenwechsel hoch.
//  • Welle beim Klicken auf Knöpfe und Menüpunkte.
//  • Goldene Funken bei Erfolgsmeldungen.
//  • Hell/Dunkel: kreisförmiges Aufdecken vom Knopf aus.
//  • Schalter in Einstellungen → Darstellung: <html data-animationen="aus">.
// =============================================================

const ANIMATIONEN_KEY = "wiwang-animationen";

function animationenAn() {
  if (document.documentElement.getAttribute("data-animationen") === "aus") return false;
  return !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
}

function animationenSetzen(an) {
  if (an) {
    document.documentElement.removeAttribute("data-animationen");
    try { localStorage.removeItem(ANIMATIONEN_KEY); } catch {}
  } else {
    document.documentElement.setAttribute("data-animationen", "aus");
    try { localStorage.setItem(ANIMATIONEN_KEY, "aus"); } catch {}
  }
}

(function () {
  // ---------- Seitenwechsel ----------
  const zuletzt = new WeakMap(); // Bereich → zuletzt animierte Adresse
  const timer = new WeakMap();

  function adresse() {
    return (location.hash || "#/").replace(/^#\/?/, "").split("?")[0];
  }

  function klasseKurz(el, klasse, ms) {
    clearTimeout(timer.get(el));
    el.classList.remove("seite-rein", "seite-sanft");
    void el.offsetWidth; // Animation neu starten
    el.classList.add(klasse);
    timer.set(el, setTimeout(() => el.classList.remove(klasse), ms));
  }

  function bereichNeu(bereich) {
    const jetzt = adresse();
    const vorher = zuletzt.get(bereich);
    if (vorher === jetzt) return;
    zuletzt.set(bereich, jetzt);
    if (!animationenAn()) return;
    // Gleiche Seite und gleiche Akte, nur anderer Reiter → sanft überblenden
    const a = jetzt.split("/"), b = (vorher || "").split("/");
    const nurReiter = vorher != null && a[0] === b[0] && a[1] && a[1] === b[1];
    klasseKurz(bereich, nurReiter ? "seite-sanft" : "seite-rein", nurReiter ? 500 : 1700);
    if (!nurReiter) {
      hochzaehlen(bereich);
      menuePlopp();
    }
  }

  ["main", "portal"].forEach((id) => {
    const bereich = document.getElementById(id);
    if (!bereich) return;
    new MutationObserver(() => { if (!bereich.hidden) bereichNeu(bereich); }).observe(bereich, { childList: true });
    // Wird der Bereich erst nach dem Zeichnen sichtbar (Anmeldung), trotzdem einblenden
    new MutationObserver(() => {
      if (bereich.hidden) { zuletzt.delete(bereich); return; }
      bereichNeu(bereich);
      if (id === "main") menueErstesMal();
    }).observe(bereich, { attributes: true, attributeFilter: ["hidden"] });
  });

  // Aktiver Menüpunkt hüpft kurz
  function menuePlopp() {
    requestAnimationFrame(() => {
      document.querySelectorAll("#nav .nav-item.active, #tabbar .nav-item.active, #portal-nav .active").forEach((el) => {
        el.classList.add("ani-neu");
        setTimeout(() => el.classList.remove("ani-neu"), 700);
      });
    });
  }

  // Menüleiste beim ersten Erscheinen von oben nach unten aufbauen
  let menueGezeigt = false;
  function menueErstesMal() {
    if (menueGezeigt || !animationenAn()) return;
    menueGezeigt = true;
    ["nav", "tabbar"].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.add("ani-nav-rein");
      setTimeout(() => el.classList.remove("ani-nav-rein"), 1000);
    });
  }

  // ---------- Zahlen hochzählen ----------
  function hochzaehlen(bereich) {
    const els = bereich.querySelectorAll(".kpi-wert, .lage-kachel b, .zaehler-gross");
    els.forEach((el) => {
      const text = el.textContent.trim();
      if (!/^\d{1,5}$/.test(text)) return;
      const ziel = Number(text);
      if (ziel < 2) return;
      const dauer = Math.min(1100, 450 + ziel * 25);
      const start = performance.now() + 150;
      el.textContent = "0";
      const schritt = (t) => {
        if (!el.isConnected) return;
        const p = Math.min(1, Math.max(0, (t - start) / dauer));
        const e = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(ziel * e));
        if (p < 1) requestAnimationFrame(schritt);
      };
      requestAnimationFrame(schritt);
    });
  }

  // ---------- Welle beim Klicken ----------
  const WELLE_ZIEL = ".btn, .nav-item, .seg-tab, .nav-kachel, .kpi-kachel, .mappe-reiter > button";
  document.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || !animationenAn()) return;
    const el = e.target.closest(WELLE_ZIEL);
    if (!el || el.disabled) return;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    if (getComputedStyle(el).position === "static") el.style.position = "relative";
    let box = el.querySelector(":scope > .ani-wellen");
    if (!box) {
      box = document.createElement("span");
      box.className = "ani-wellen";
      box.setAttribute("aria-hidden", "true");
      el.append(box);
    }
    const welle = document.createElement("span");
    welle.className = "ani-welle";
    const d = Math.hypot(r.width, r.height) * 2;
    welle.style.width = welle.style.height = d + "px";
    welle.style.left = e.clientX - r.left + "px";
    welle.style.top = e.clientY - r.top + "px";
    box.append(welle);
    welle.addEventListener("animationend", () => welle.remove(), { once: true });
  }, { passive: true });

  // ---------- Funken bei Erfolgsmeldungen ----------
  function funken(x, y, anzahl = 14) {
    for (let i = 0; i < anzahl; i++) {
      const f = document.createElement("span");
      f.className = "ani-funke" + (i % 3 === 0 ? " stern" : "");
      const winkel = (Math.PI * 2 * i) / anzahl + Math.random() * 0.5;
      const weite = 30 + Math.random() * 46;
      f.style.left = x + (Math.random() - 0.5) * 40 + "px";
      f.style.top = y + "px";
      f.style.setProperty("--dx", Math.cos(winkel) * weite + "px");
      f.style.setProperty("--dy", Math.sin(winkel) * weite - 18 + "px");
      f.style.setProperty("--dr", (Math.random() * 360 - 180).toFixed(0) + "deg");
      f.style.animationDelay = Math.random() * 120 + "ms";
      document.body.append(f);
      f.addEventListener("animationend", () => f.remove(), { once: true });
    }
  }
  const toasts = document.getElementById("toasts");
  if (toasts) {
    new MutationObserver((liste) => {
      if (!animationenAn()) return;
      for (const m of liste) for (const n of m.addedNodes) {
        if (!(n instanceof HTMLElement) || !n.classList.contains("toast") || n.classList.contains("error")) continue;
        requestAnimationFrame(() => {
          const r = n.getBoundingClientRect();
          funken(r.left + 18, r.top + r.height / 2, 10);
          funken(r.right - 18, r.top + r.height / 2, 10);
        });
      }
    }).observe(toasts, { childList: true });
  }

  // ---------- Hell/Dunkel: kreisförmig aufdecken ----------
  function mitKreis(fn, e) {
    if (!document.startViewTransition || !animationenAn()) return fn();
    const x = e && e.clientX ? e.clientX : innerWidth - 40;
    const y = e && e.clientY ? e.clientY : 30;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const html = document.documentElement;
    html.classList.add("ani-theme");
    const t = document.startViewTransition(() => fn());
    t.ready.then(() => {
      html.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 650, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" }
      );
    }).catch(() => {});
    t.finished.finally(() => html.classList.remove("ani-theme"));
  }
  ["theme-umschalten", "design-waehlen"].forEach((name) => {
    const original = ACTIONS[name];
    if (!original) return;
    ACTIONS[name] = (d, el, e) => mitKreis(() => original(d, el, e), e);
  });

  // ---------- Schalter in den Einstellungen ----------
  ACTIONS["animationen-waehlen"] = (d) => {
    animationenSetzen(d.wert !== "aus");
    render();
    if (d.wert !== "aus") toast("Animationen sind an ✨");
  };
})();
