// =============================================================
//  Wiwang Law – Schatzkammer ✦ (Glitzer, Spielstand, Ausrüstung)
//  Seite: js/boxen.js, js/boxen-sonder.js · Katalog: js/kawaii-katalog*.js
//  Gestaltung: css/12-boxen.css, css/13-kawaii-designs.css, css/14-boxen-sonder.css
//
//  Reiner Zeitvertreib ohne echtes Geld: Glitzer (✦) gibt es fürs Benutzen
//  der Website (Tagesbonus, Glücksherzen, Sticker, Mochi, Seitenwechsel,
//  Anlegen …). Damit öffnet man Überraschungsboxen.
//  Spielstand liegt nur in der Datenbank (kawaii_schatz). Seit Update 32 rechnet
//  ausschließlich der Server: Boxen, Bonus, Verdienen, Ausrüsten, Brauen
//  sind Datenbankfunktionen (würfeln, prüfen, begrenzen). Der Browser zeigt nur an.
//  Aufladungen der Verwaltung (Recht „glitzer_schreiben“) wirken sofort.
//
//  Doppelte gibt es als Glitzer zurück. Nach 40 Boxen ohne Legendär ist
//  die nächste mindestens Legendär (Glücksgarantie).
// =============================================================

const TAGESBONUS = [50, 80, 120, 160, 220, 300, 500];

// ---------- Spielstand: kommt vom Server (Update 32) ----------
// Der Browser rechnet nichts mehr selbst: Jede Änderung (Box,
// Bonus, Verdienen, Ausrüsten) ist ein Aufruf einer Datenbankfunktion, die würfelt,
// prüft und den neuen Stand zurückgibt. Hier liegt nur die Anzeige-Kopie.
const SCHATZ_LEER = () => ({ glitzer: 0, besitz: {}, aus: {}, gutscheine: {}, stats: {}, mitleid: 0, willkommen: true, sticker: [],
  bonus_offen: false, bonus_serie: 0, bonus_naechster: 1, passiv_heute: 0,
  // seit Update 36 (regeln: 36): Scherben, Glanz, Wachstum, Rezepte, Alben, Gemeinschaft
  regeln: 0, scherben: {}, schillernd: {}, wachstum: {}, rezepte: {}, alben: {}, aus_seit: {}, wahl: null, kapsel: null, kanzlei: {}, unikate: {},
  // Wanderpokale (wer sie gerade hat), Geschenke zum Weitergeben, ungeöffnete Post, Zähler für die Orden
  pokale: {}, geschenke: {}, post: [], zaehler: {} });
// Kennt der Server die neuen Boxen und Grade schon? (Solange nicht, zeigt die Seite nur die vier alten Boxen.)
const schatzNeu = () => (schatz().regeln || 0) >= 36;
let schatzCache = SCHATZ_LEER();
let schatzNutzer = null;
let schatzDbBereit = false;
const schatzIch = () => (typeof state === "object" && state.me && state.me.id) || "";
function schatz() {
  if (schatzNutzer !== schatzIch()) { schatzNutzer = schatzIch(); schatzCache = SCHATZ_LEER(); schatzDbBereit = false; }
  return schatzCache;
}
function schatzUebernehmen(z) {
  if (!z || typeof z !== "object") return;
  schatzCache = Object.assign(SCHATZ_LEER(), z);
  for (const k of ["besitz", "aus", "gutscheine", "stats", "scherben", "schillernd", "wachstum", "rezepte", "alben", "aus_seit", "kanzlei", "unikate", "pokale", "geschenke", "zaehler"]) if (!schatzCache[k] || typeof schatzCache[k] !== "object" || Array.isArray(schatzCache[k])) schatzCache[k] = {};
  if (!Array.isArray(schatzCache.post)) schatzCache.post = [];
  schatzAnzeige();
  schatzAnwenden();
}
// Datenbankfunktion aufrufen; der neue Stand wird übernommen. Fehler kommen als Error.
async function schatzRpc(name, args = {}) {
  if (typeof db === "undefined" || !db || !schatzIch()) throw new Error("Nicht angemeldet.");
  const { data, error } = await db.rpc(name, args);
  if (error) throw new Error(error.message || "Fehler bei den Glücksboxen.");
  if (data && data.zustand) schatzUebernehmen(data.zustand);
  else if (data && "glitzer" in data) schatzUebernehmen(data);
  return data;
}
async function schatzLaden() {
  const id = schatzIch();
  if (!id) return;
  try {
    await schatzRpc("kawaii_zustand");
    if (schatzIch() !== id) return;
    schatzDbBereit = true;
    // Einmalige, vom Server freigegebene Wiederherstellung der Sammlung aus dem alten Browser-Spielstand
    if (schatz().import_erlaubt) {
      let alt = null;
      try { alt = JSON.parse(localStorage.getItem(`wiwang-kawaii-schatz:${id}`) || localStorage.getItem("wiwang-kawaii-schatz") || "null"); } catch {}
      if (alt && alt.besitz && Object.keys(alt.besitz).length) {
        const d = await schatzRpc("kawaii_import", { p_besitz: alt.besitz, p_aus: alt.aus || {} });
        toast(`Deine Sammlung wurde wiederhergestellt (${d.anzahl} Gegenstände) ✦`);
      }
    }
    await schatzAbholen();
    if (typeof parseRoute === "function" && parseRoute().page === "boxen" && typeof render === "function") render();
  } catch (e) { console.warn("Glücksboxen:", e.message); }
}

// Benachrichtigungen über Aufladungen der Verwaltung (gutgeschrieben hat schon der Server)
let schatzHoltAb = false;
async function schatzAbholen() {
  if (!schatzDbBereit || schatzHoltAb || typeof db === "undefined" || !db || !schatzIch()) return;
  schatzHoltAb = true;
  try {
    const { data, error } = await db.rpc("kawaii_abholen");
    if (error || !Array.isArray(data) || !data.length) return;
    await schatzRpc("kawaii_zustand");
    const summe = data.reduce((a, b) => a + (Number(b.betrag) || 0), 0);
    const von = [...new Set(data.map((b) => (b.von ? personName(b.von, "der Verwaltung") : "der Verwaltung")))].join(", ");
    const gruende = [...new Set(data.map((b) => b.grund).filter(Boolean))].join(", ");
    if (summe >= 0) {
      toast(`Du hast ${glitzerText(summe)} ✦ Glitzer bekommen – von ${von}${gruende ? ` („${gruende}“)` : ""}! 🎁`, "ok", { dauer: 7000 });
      if (typeof kawaiiTon === "function") kawaiiTon("enthuell_legendaer", { trotzdem: typeof kawaiiToeneAn === "function" && kawaiiToeneAn() });
      if (typeof bxKonfetti === "function") { bxKonfetti(70); bxKonfetti(20, ["🪙", "✦"]); }
      if (typeof mochiSagt === "function" && kawaiiAn()) mochiSagt(`Glitzer-Geschenk! +${glitzerText(summe)} ✦ (ﾉ◕ヮ◕)ﾉ*:･ﾟ✧`, 4200);
    } else {
      toast(`${glitzerText(-summe)} ✦ Glitzer wurden abgezogen – von ${von}${gruende ? ` („${gruende}“)` : ""}.`, "error", { dauer: 7000 });
    }
    if (typeof parseRoute === "function" && parseRoute().page === "boxen" && typeof render === "function") render();
  } finally { schatzHoltAb = false; }
}

const glitzerText = (n) => Number(n || 0).toLocaleString("de-DE");
function schatzBesitzt(id) { return !!schatz().besitz[id]; }
function schatzAusgeruestet(typ) { return schatz().aus[typ] || ""; }
function schatzSchillert(id) { return !!id && !!schatz().schillernd[id]; }

// ---------- Nebenbei verdienen: der Server entscheidet, wie viel es gibt ----------
// art: seite, herz, streicheln, fuettern, freund, freund_selten, nigel, angelegt, bezahlt, sticker (detail = Sticker-ID)
async function kawaiiGlitzer(art, detail = "", { x, y } = {}) {
  if (!schatzDbBereit || !kawaiiAn()) return 0;
  try {
    const data = await schatzRpc("kawaii_verdienen", { p_art: art, p_detail: detail || "" });
    const n = (data && data.betrag) || 0;
    if (n > 0) schatzPlus(`+${glitzerText(n)} ✦`, x, y);
    return n;
  } catch (e) { console.warn("Glitzer:", e.message); return 0; }
}

// Schwebendes „+15 ✦“
function schatzPlus(text, x, y) {
  if (typeof animationenAn === "function" && !animationenAn()) return;
  const pille = document.getElementById("kw-glitzer");
  if (x == null) {
    const ziel = pille && pille.getClientRects().length ? pille : (typeof mochiEl !== "undefined" && mochiEl && mochiEl.getClientRects().length ? mochiEl : null);
    if (ziel) { const r = ziel.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + (ziel === pille ? r.height + 8 : 10); }
    else { x = innerWidth / 2; y = innerHeight - 90; }
  }
  const el = document.createElement("span");
  el.className = "bx-plus";
  el.setAttribute("aria-hidden", "true");
  el.textContent = text;
  el.style.left = x + "px";
  el.style.top = y + "px";
  document.body.append(el);
  el.addEventListener("animationend", () => el.remove(), { once: true });
  if (pille) { pille.classList.remove("hops"); void pille.offsetWidth; pille.classList.add("hops"); }
}

// Nur für die Anzeige im Band (die echten Gewinne würfelt der Server)
function schatzSeltenheitWuerfeln(chancen) {
  const summe = Object.values(chancen).reduce((a, b) => a + b, 0);
  let r = Math.random() * summe;
  for (const [s, w] of Object.entries(chancen)) { if ((r -= w) <= 0) return s; }
  return Object.keys(chancen)[0];
}
const schatzWochentag = () => (new Date(berlinZeit()).getUTCDay() + 6) % 7; // 0 = Montag
function schatzFueller(boxId, thema = "") {
  const box = boxNachId(boxId) || BOXEN[0];
  const typen = box.typen && box.typen[schatzWochentag()], nurNeu = box.regel === "neu" || box.regel === "tausch";
  for (let i = 0; i < 6; i++) {
    const st = schatzSeltenheitWuerfeln(box.chancen);
    const pool = BELOHNUNGEN.filter((b) => b.s === st && (!thema || b.thema === thema) && (!typen || typen.includes(b.typ)) && !(nurNeu && (b.typ === "glitzer" || schatzBesitzt(b.id))));
    if (pool.length) return pool[Math.floor(Math.random() * pool.length)];
  }
  return BELOHNUNGEN[Math.floor(Math.random() * BELOHNUNGEN.length)];
}

// ---------- Ausrüsten (prüft der Server) ----------
async function schatzAusruesten(id) {
  const b = belohnung(id);
  if (!b || !SCHATZ_TYPEN[b.typ].ausruestbar || !schatzBesitzt(id)) return false;
  const neu = schatzAusgeruestet(b.typ) === id ? "" : id;
  await schatzRpc("kawaii_ausruesten", { p_typ: b.typ, p_id: neu });
  if (b.typ === "design" && neu && typeof kawaiiAn === "function" && !kawaiiAn()) kawaiiSetzen(true);
  return true;
}
async function schatzAblegen(typ) { await schatzRpc("kawaii_ausruesten", { p_typ: typ, p_id: "" }); }
function schatzAnwenden() {
  if (!katalogBereit()) { if (kawaiiAn()) katalogHolen().catch((e) => console.warn("Glücksboxen:", e.message)); return; } // ruft sich danach selbst wieder auf
  designAnwenden();
  tapeteAnwenden();
  zeigerAnwenden();
  if (typeof mochiAccessoire === "function") mochiAccessoire();
  begleiterZeigen();
  if (typeof himmel === "function" && typeof kawaiiBewegung === "function") himmel(kawaiiBewegung());
  if (typeof themeFarbeSetzen === "function") themeFarbeSetzen();
}
// Für js/kawaii.js (Klick-Funken und Funkelspur)
function kawaiiEffekt() {
  const b = belohnung(schatzAusgeruestet("effekt"));
  if (!b || !b.zeichen) return null;
  return schatzSchillert(b.id) ? { ...b, extra: (b.extra || 0) + 5, farben: [...b.farben, "#ff3d6e", "#ffd93d", "#3ddc97", "#3d9dff", "#a35cff"] } : b;
}
function schatzTitel() { const b = belohnung(schatzAusgeruestet("titel")); return b ? b.name : ""; }
// Verfluchtes, das heute Schmerzensgeld bringt (mindestens seit gestern angelegt, höchstens fünf Teile)
function schatzSchmerzensgeld() {
  const heute = new Date(berlinZeit()).toISOString().slice(0, 10);
  const teile = Object.entries(schatz().aus).filter(([, id]) => id && (belohnung(id) || {}).s === "verflucht");
  const reif = teile.filter(([typ]) => String(schatz().aus_seit[typ] || "9999") < heute);
  return { getragen: teile.length, reif: reif.length, betrag: Math.min(5, reif.length) * 30 };
}

// Wanderpokale zahlen Preisgeld, solange sie bei einem stehen
function schatzPreisgeld() {
  const n = Object.values(schatz().pokale).filter((p) => p && p.ich).length;
  return { pokale: n, betrag: Math.min(5, n) * 40 };
}
// Womit man in der Tauschkiste bezahlt: alles, was man mehr als einmal hat
const schatzDoppelte = () => Object.values(schatz().besitz).reduce((a, n) => a + Math.max(0, n - 1), 0);
// Was Lückenfüller und Tauschkiste noch liefern können
const schatzLuecken = () => BELOHNUNGEN.filter((b) => b.typ !== "glitzer" && !seltenheit(b.s).sonder && !schatzBesitzt(b.id)).length;
// Orden, deren Aufgabe geschafft ist
const schatzOrdenOffen = () => (schatzNeu() ? BELOHNUNGEN.filter((b) => b.s === "orden" && !schatzBesitzt(b.id) && (schatz().zaehler[b.aufgabe] || 0) >= b.teile) : []);
// Wandelbares wechselt von allein die Gestalt, auch mitten bei der Arbeit
function schatzVerwandeln() {
  if (!katalogBereit()) return;
  const an = Object.values(schatz().aus), neu = wandeln().filter((id) => an.includes(id));
  if (!neu.length) return;
  schatzAnwenden();
  // Offene Boxen-Seite: Titel und Garderobe zeigen (nicht, solange dort gerade etwas eingegeben wird)
  const el = document.activeElement;
  if (typeof parseRoute === "function" && parseRoute().page === "boxen" && !document.querySelector("dialog[open], .bx-buehne") && !(el && /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName))) render();
  if (!kawaiiAn() || typeof mochiSagt !== "function") return;
  const sichtbar = neu.map(belohnung).find((b) => !["titel", "klick", "melodie", "spruch"].includes(b.typ)), titel = neu.map(belohnung).find((b) => b.typ === "titel");
  if (sichtbar) mochiSagt(`Huch! „${sichtbar.name}“ sieht plötzlich anders aus! 🎭`, 3600);
  else if (titel) mochiSagt(`Dein Titel hat sich verwandelt: ${titel.name}! 🎭`, 3600);
}

// ---------- Tagesbonus und Willkommensgeschenk (Server) ----------
function schatzTagesbonusOffen() { return schatzDbBereit && !!schatz().bonus_offen; }
async function schatzTagesbonus() { return schatzRpc("kawaii_tagesbonus"); }
async function schatzWillkommen() { const d = await schatzRpc("kawaii_willkommen"); return !!(d && d.neu); }

// ---------- Glitzer-Anzeige in der Kopfzeile (Kawaii-Modus) ----------
function schatzAnzeige() {
  let pille = document.getElementById("kw-glitzer");
  const leiste = document.getElementById("topbar-actions");
  if (!pille && leiste) {
    pille = document.createElement("a");
    pille.id = "kw-glitzer";
    pille.className = "kw-glitzer-pille";
    pille.href = "#/boxen";
    pille.innerHTML = `<span class="kw-glitzer-zeichen" aria-hidden="true">✦</span><span class="kw-glitzer-zahl"></span>`;
    leiste.insertBefore(pille, leiste.querySelector(".kawaii-btn") || leiste.firstChild);
  }
  if (!pille) return;
  const s = schatz();
  pille.querySelector(".kw-glitzer-zahl").textContent = glitzerText(s.glitzer);
  const konto = document.querySelector(".bx-glitzer strong"); // großer Zähler auf der Seite „Glücksboxen“
  if (konto) konto.textContent = glitzerText(s.glitzer);
  const offen = schatzTagesbonusOffen();
  pille.classList.toggle("bonus", offen);
  pille.title = `${glitzerText(s.glitzer)} Glitzer – zu den Glücksboxen${offen ? " (Tagesbonus wartet!)" : ""}`;
  pille.setAttribute("aria-label", pille.title);
}

if (BELOHNUNGEN.length) { katalogFertig(); freundeAnmelden(); } // im Kawaii-Modus schon da (index.html), sonst später: katalogHolen()

(function () {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", schatzAnzeige); else schatzAnzeige();

  // Account gewechselt (Anmelden, Charakter wechseln): Spielstand laden und abgleichen
  let verbundenFuer = null;
  if (typeof RENDER_HOOKS !== "undefined") RENDER_HOOKS.push(() => {
    const id = schatzIch();
    if (!id || id === verbundenFuer) return;
    verbundenFuer = id;
    schatz();
    schatzAnzeige();
    schatzLaden();
  });
  const nachsehen = () => { schatzVerwandeln(); schatzAbholen(); };
  setInterval(nachsehen, 60000);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") nachsehen(); });

  // Nebenbei verdienen (nur im Kawaii-Modus, höchstens 400 ✦ am Tag)
  window.addEventListener("hashchange", () => kawaiiGlitzer("seite"));
  document.addEventListener("nigel-fertig", () => kawaiiGlitzer("nigel"));
  const toasts = document.getElementById("toasts");
  if (toasts) {
    new MutationObserver((liste) => {
      for (const m of liste) for (const n of m.addedNodes) {
        if (!(n instanceof HTMLElement) || !n.classList.contains("toast") || n.classList.contains("error")) continue;
        const text = n.textContent || "";
        if (/bezahlt/i.test(text)) kawaiiGlitzer("bezahlt");
        else if (/angelegt|erstellt|hinzugefügt/i.test(text)) kawaiiGlitzer("angelegt");
      }
    }).observe(toasts, { childList: true });
  }

  // Mochi erinnert einmal am Tag an den Tagesbonus
  setTimeout(() => {
    if (typeof kawaiiAn === "function" && kawaiiAn() && schatzTagesbonusOffen() && typeof mochiSagt === "function") {
      mochiSagt("Dein Tagesbonus wartet in den Glücksboxen! ✦🎁", 4200);
    }
  }, 9000);
})();
