#!/usr/bin/env python3
"""
Erzeugt css/10-windows-dunkel.css – den Dunkelmodus des „Klassischen Designs“ – aus css/09-windows.css.

Warum ein Skript: 09-windows.css enthält viele feste Farben (Fenstergrau, Weiß, Hover-Blau …).
Statt jede Regel von Hand doppelt zu pflegen, übersetzt dieses Skript jede Farbe nach festen Regeln
in die Outlook-Dunkelpalette und schreibt passende Regeln, die nur bei html.win mit data-theme="dark" greifen.

  python3 tools/windows-dunkel.py      # nach jeder Änderung an css/09-windows.css ausführen
                                       # (Ergebnis: css/10-windows-dunkel.css, mit einbinden/committen)

Regeln:
- Flächen, Ränder, Schatten-Lichter: helle Farben werden dunkel (Weiß → #202020, Fenstergrau → #2d2d2d),
  Farbton bleibt erhalten, Sättigung wird halbiert. Kräftige Farben (Blau, Rot, Discord …) bleiben.
  Vertikale Verläufe behalten ihre Lichtrichtung (oben heller, unten dunkler).
- Schrift & SVG-Pfeile (%23…): dunkle Grautöne werden hell (#000 → #fff, #333 → #d4d4d4), dunkle farbige Schrift wird aufgehellt.
- Die Farbwerte (Tokens) von `html.win { … }` und Komponenten-Variablen (`--nw-*`) werden ebenso übersetzt;
  einige setzt MANUELL unten gezielt auf Outlook-Werte (Akzent #479ef5, Hauptknopf #0f6cbd …).
- Zustandsregeln (:hover, :focus, :active, .active, .aktiv, .offen) mit var(--…) behalten ihre Reihenfolge,
  damit frühere Regeln (z. B. Zebra-Zeilen) sie im Dunkelmodus nicht überdecken.
"""
import colorsys
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
QUELLE = ROOT / "css" / "09-windows.css"
ZIEL = ROOT / "css" / "10-windows-dunkel.css"
# Gleiche Spezifität wie die helle Regel (Dunkel-Bedingung in :where), damit Zustände wie
# „.win-led.an“ oder „.chip.active“ aus 09-windows.css weiter gewinnen; diese Datei steht danach.
DUNKEL_WO = ':where([data-theme="dark"])'
DUNKEL = "html.win" + DUNKEL_WO
DUNKEL_VOR = ':where(html.win[data-theme="dark"])'

# Von Hand: Stellen, die die Regeln oben nicht treffen (dunkle Striche, Farben aus anderen Dateien)
EXTRA = """
  /* ---- Von Hand (tools/windows-dunkel.py, EXTRA) ---- */
  html.win:where([data-theme="dark"]) {
    /* Rechtsgebiete: kräftige Farben mit weißer Schrift wie im hellen Design */
    --rg-straf: #6b4aa3; --rg-ziv: #2f64b5; --rg-verk: #237f87; --rg-arb: #8a6a00;
    --rg-vert: #3f7d3b; --rg-verw: #5d636b; --rg-sonst: #6e747c; --rg-text: #ffffff;
  }
  :where(html.win[data-theme="dark"]) .baum-schalter::before,
  :where(html.win[data-theme="dark"]) .baum-schalter::after { background: #d6d6d6; }
  .win:where([data-theme="dark"]) :focus-visible { outline-color: #fff; }
  .win:where([data-theme="dark"]) ::selection { background: #0f6cbd; color: #fff; }
  .win:where([data-theme="dark"]) img.win-sym, .win:where([data-theme="dark"]) .win-sym { filter: brightness(1.05); }
  .win:where([data-theme="dark"]) dialog { border-color: #3b7cc0; box-shadow: 0 10px 36px rgba(0, 0, 0, 0.72); }
  .win:where([data-theme="dark"]) dialog::backdrop { background: rgba(0, 0, 0, 0.55); }
  .win:where([data-theme="dark"]) .toast { background: #2d2d2d; border: 1px solid #5a5a5a; color: #f0f0f0; }
  .win:where([data-theme="dark"]) .anmelde-buehne {
    background: radial-gradient(ellipse at 30% 20%, #1b4375 0%, #0e2a4d 55%, #08182e 100%);
  }
  .win:where([data-theme="dark"]) .nw-segment button.aktiv {
    background: var(--win-auswahl); color: #ffffff; box-shadow: inset 0 0 0 1px var(--win-auswahl-rand);
  }
  .win:where([data-theme="dark"]) .m-gutachten {
    --nw-m: #9ab4d0; --nw-m-soft: rgba(154, 180, 208, 0.16); --nw-m-text: #d6e4f2;
  }
"""

# Feste Outlook-Werte für einzelne Tokens (überschreiben die automatische Übersetzung)
MANUELL = {
    "--win-blau": "#479ef5",
    "--win-blau-tief": "#62abf5",
    "--win-markiert": "#479ef5",
    "--win-link": "#62abf5",
    "--win-band-oben": "#283545",
    "--win-band-unten": "#1f2a37",
    "--brand-primary": "#0f6cbd",
    "--brand-primary-hover": "#2886de",
    "--brand-primary-soft": "#1a3550",
    "--on-primary": "#ffffff",
    "--brand-gold-text": "#6cb8f6",
    "--brand-gold-accent": "#479ef5",
    "--text-primary": "#e6e6e6",
    "--text-secondary": "#c8c8c8",
    "--text-muted": "#a6a6a6",
    "--text-inverse": "#1b1b1b",
    "--brand-text": "#e6e6e6",
    "--link-line": "rgba(255, 255, 255, 0.35)",
    # Kräftiges Signalrot für rote Zähler/Notruf mit weißer Schrift (#fff); helle Koralle für rote Schrift auf Dunkel
    "--status-danger": "#d13438",
    "--status-danger-text": "#f47c84",
    "--status-warning": "#f0a53a",
    "--status-success": "#54b054",
    "--status-info": "#6cb8f6",
    "--lack": "#1f3f66",
    "--lack-tief": "#16304f",
    "--lack-hell": "#2a5282",
    "--win-knopf-oben": "#3a3a3a",
    "--win-knopf-unten": "#303030",
    "--win-knopf-rand": "#5c5c5c",
    "--shadow-md": "2px 3px 10px rgba(0, 0, 0, 0.55)",
    "--shadow-lg": "3px 4px 18px rgba(0, 0, 0, 0.65)",
    "--backdrop": "rgba(0, 0, 0, 0.6)",
}

FARBE = re.compile(r"#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b")
FARBE_URL = re.compile(r"%23([0-9a-fA-F]{6}\b|[0-9a-fA-F]{3}\b)")
VERLAUF_2 = re.compile(r"linear-gradient\(\s*(#[0-9a-fA-F]{3,6})\s*,\s*(#[0-9a-fA-F]{3,6})\s*\)")
SCHRIFT_PROPS = {"color", "-webkit-text-fill-color", "caret-color", "text-decoration-color", "accent-color"}
FLAECHEN_PROPS = ("background", "border", "outline", "box-shadow", "scrollbar-color", "column-rule", "fill", "stroke")
GEOMETRIE_PROPS = (
    "border-radius", "border-collapse", "border-spacing", "border-width", "border-style",
    "outline-offset", "outline-width", "outline-style",
    "background-repeat", "background-position", "background-size", "background-clip", "background-origin", "background-attachment",
)
ZUSTAND_RE = re.compile(r":hover|:focus|:active|\.active\b|\.aktiv\b|\.offen\b|\[open\]|\[aria-selected=\"true\"\]|\.nw-eingabe-feld\s+textarea")


def rgb(h):
    h = h[1:]
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def helligkeit(h):
    return colorsys.rgb_to_hls(*rgb(h))[1]


def hexa(r, g, b):
    return "#" + "".join(f"{round(max(0, min(1, x)) * 255):02x}" for x in (r, g, b))


def flaeche(h):
    r, g, b = rgb(h)
    hh, l, s = colorsys.rgb_to_hls(r, g, b)
    # Kräftige oder dunkle Farben (Blau, Rot, Discord-Violett …) bleiben unverändert
    if l < 0.6 or (l < 0.72 and s > 0.75):
        return h
    l2 = 0.125 + (1 - l) * 0.9
    return hexa(*colorsys.hls_to_rgb(hh, l2, s * 0.5))


def schrift(h):
    r, g, b = rgb(h)
    hh, l, s = colorsys.rgb_to_hls(r, g, b)
    if s < 0.12:  # Grautöne: hell ↔ dunkel tauschen
        if l >= 0.5:
            return h
        return hexa(*colorsys.hls_to_rgb(hh, 1 - l * 0.85, s))
    if l >= 0.55:  # helle farbige Schrift bleibt
        return h
    return hexa(*colorsys.hls_to_rgb(hh, max(0.68, 1 - l), min(1, s)))


def verlauf_licht_oben(orig, neu):
    """Hält vertikale 2-Farb-Verläufe oben heller als unten (wie im hellen Design)."""
    m_orig = VERLAUF_2.search(orig)
    m_neu = VERLAUF_2.search(neu)
    if not m_orig or not m_neu:
        return neu
    o1, o2 = m_orig.group(1), m_orig.group(2)
    n1, n2 = m_neu.group(1), m_neu.group(2)
    if helligkeit(o1) > helligkeit(o2) and helligkeit(n1) < helligkeit(n2):
        neu = neu[:m_neu.start()] + f"linear-gradient({n2}, {n1})" + neu[m_neu.end():]
    return neu


def ist_farb_prop(p):
    return not p.startswith(GEOMETRIE_PROPS) and (p in SCHRIFT_PROPS or p.startswith(FLAECHEN_PROPS))


def uebersetzen(prop, wert):
    p = prop.strip().lower()
    if p.startswith("--"):
        fn = schrift if re.search(r"text|link|licht|leise", p) else flaeche
        neu = FARBE.sub(lambda m: fn(m.group(0)), wert)
        return neu if neu != wert else None
    if not ist_farb_prop(p):
        return None
    fn = schrift if p in SCHRIFT_PROPS else flaeche
    neu = FARBE.sub(lambda m: fn(m.group(0)), wert)
    # Eingebettete SVG-Symbole (z. B. Auswahlpfeil fill='%23333' in select) aufhellen
    neu = FARBE_URL.sub(lambda m: "%23" + schrift("#" + m.group(1))[1:], neu)
    if neu != wert:
        neu = verlauf_licht_oben(wert, neu)
        return neu
    return None


def spalten(text, trenner):
    """Teilt an `trenner` nur außerhalb von Klammern und Anführungszeichen (auch verschachtelt)."""
    teile, start, tiefe, quote = [], 0, 0, None
    for i, ch in enumerate(text):
        if quote:
            if ch == quote and (i == 0 or text[i - 1] != "\\"):
                quote = None
        elif ch in ('"', "'"):
            quote = ch
        elif ch == "(":
            tiefe += 1
        elif ch == ")":
            tiefe = max(0, tiefe - 1)
        elif ch == trenner and tiefe == 0:
            teile.append(text[start:i])
            start = i + 1
    teile.append(text[start:])
    return teile


def selektor_dunkel(sel):
    teile = []
    for s in spalten(sel, ","):
        s = re.sub(r"\s+", " ", s).strip()
        if not s:
            continue
        if s.startswith("html.win"):
            teile.append(DUNKEL + s[len("html.win"):])
        elif s.startswith(".win") and (len(s) == 4 or not (s[4].isalnum() or s[4] in "-_")):
            teile.append(".win" + DUNKEL_WO + s[4:])
        else:
            teile.append(f"{DUNKEL_VOR} {s}")
    return ", ".join(teile)


def ohne_kommentare(css):
    return re.sub(r"/\*.*?\*/", "", css, flags=re.S)


def bloecke(css):
    """Zerlegt CSS in (Kopf, Inhalt)-Paare der obersten Ebene."""
    i, n = 0, len(css)
    while i < n:
        a = css.find("{", i)
        if a < 0:
            return
        kopf = css[i:a].strip()
        tiefe, j = 1, a + 1
        while j < n and tiefe:
            if css[j] == "{":
                tiefe += 1
            elif css[j] == "}":
                tiefe -= 1
            j += 1
        yield kopf, css[a + 1:j - 1]
        i = j


def deklarationen(inhalt):
    for teil in spalten(inhalt, ";"):
        if ":" in teil:
            prop, wert = teil.split(":", 1)
            yield prop.strip(), wert.strip()


def tokens_dunkel(inhalt, mit_manuell=True):
    zeilen = []
    for prop, wert in deklarationen(inhalt):
        if not prop.startswith("--"):
            continue
        if mit_manuell and prop in MANUELL:
            zeilen.append(f"    {prop}: {MANUELL[prop]};")
            continue
        fn = schrift if re.search(r"text|link", prop) else flaeche
        neu = FARBE.sub(lambda m: fn(m.group(0)), wert)
        if neu != wert:
            zeilen.append(f"    {prop}: {neu};")
    return zeilen


def ueberschreibt_kurzform(prop_low, gesetzte_kurzformen):
    if "border" in gesetzte_kurzformen and prop_low.startswith(("border-top", "border-right", "border-bottom", "border-left", "border-color", "border-style", "border-width")):
        return True
    if "border-color" in gesetzte_kurzformen and prop_low in ("border-top-color", "border-right-color", "border-bottom-color", "border-left-color"):
        return True
    if "background" in gesetzte_kurzformen and prop_low.startswith("background-"):
        return True
    if "outline" in gesetzte_kurzformen and prop_low.startswith("outline-"):
        return True
    return False


def regeln(css, einrueckung="  ", oberste_ebene=True):
    aus = []
    for kopf, inhalt in bloecke(css):
        if kopf.startswith("@keyframes"):
            continue
        if kopf.startswith("@media") or kopf.startswith("@supports"):
            innen = regeln(inhalt, einrueckung + "  ", oberste_ebene=False)
            if innen:
                aus.append(f"{einrueckung}{kopf} {{\n" + "\n".join(innen) + f"\n{einrueckung}}}")
            continue
        if kopf == "html.win":
            tok = tokens_dunkel(inhalt, mit_manuell=oberste_ebene)
            if oberste_ebene or tok:
                zeilen = (["    color-scheme: dark;"] if oberste_ebene else []) + tok
                aus.append(f"{einrueckung}{DUNKEL} {{\n" + "\n".join(zeilen) + f"\n{einrueckung}}}")
            continue
        neu = []
        kurzformen = set()
        ist_zustand = bool(ZUSTAND_RE.search(kopf))
        for prop, wert in deklarationen(inhalt):
            p_low = prop.strip().lower()
            w = uebersetzen(prop, wert)
            if w is not None:
                neu.append(f"{prop}: {w}")
                if p_low in ("border", "border-color", "background", "outline"):
                    kurzformen.add(p_low)
            elif ueberschreibt_kurzform(p_low, kurzformen):
                # Nachfolgende Teil-Eigenschaften (z. B. border-top: 0 nach border: …, border-top-color: var(…) nach border-color: …) bewahren
                neu.append(f"{prop}: {wert}")
            elif ist_zustand and ist_farb_prop(p_low) and ("var(--" in wert or wert in ("none", "transparent", "inherit", "0")):
                # Zustandsregeln (:hover, :focus, .active …) mit Variablen in der Kaskade halten
                neu.append(f"{prop}: {wert}")
        if neu:
            aus.append(f"{einrueckung}{selektor_dunkel(kopf)} {{ " + "; ".join(neu) + "; }")
    return aus


def main():
    css = ohne_kommentare(QUELLE.read_text(encoding="utf-8"))
    kopf, inhalt = next(b for b in bloecke(css) if b[0] == "@layer win")
    ausgabe = regeln(inhalt)
    text = (
        "/* =============================================================\n"
        "   Wiwang Law – „Klassisches Design“ im Dunkelmodus (Outlook-Dunkelpalette)\n"
        "   AUTOMATISCH ERZEUGT aus css/09-windows.css mit tools/windows-dunkel.py –\n"
        "   nicht von Hand ändern. Eigene Ergänzungen im Skript unter EXTRA.\n"
        "   ============================================================= */\n\n"
        "@layer win {\n" + "\n".join(ausgabe) + "\n" + EXTRA + "}\n"
    )
    ZIEL.write_text(text, encoding="utf-8")
    print(f"{ZIEL.relative_to(ROOT)}: {len(ausgabe)} Regeln")


if __name__ == "__main__":
    main()
