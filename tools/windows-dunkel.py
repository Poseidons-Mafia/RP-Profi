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
- Schrift: dunkle Grautöne werden hell (#000 → #fff, #333 → #d4d4d4), dunkle farbige Schrift wird aufgehellt.
- Die Farbwerte (Tokens) des Blocks `html.win { … }` werden ebenso übersetzt; einige setzt
  MANUELL unten gezielt auf Outlook-Werte (Akzent #479ef5, Hauptknopf #0f6cbd …).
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
DUNKEL = 'html.win' + DUNKEL_WO
DUNKEL_VOR = ':where(html.win[data-theme="dark"])'

# Von Hand: Stellen, die die Regeln oben nicht treffen (dunkle Striche, Farben aus anderen Dateien)
EXTRA = """
  /* ---- Von Hand (tools/windows-dunkel.py, EXTRA) ---- */
  html.win:where([data-theme="dark"]) {
    /* Rechtsgebiete: kräftige Farben mit weißer Schrift wie im hellen Design */
    --rg-straf: #6b4aa3; --rg-ziv: #2f64b5; --rg-verk: #237f87; --rg-arb: #8a6a00;
    --rg-vert: #3f7d3b; --rg-verw: #5d636b; --rg-sonst: #6e747c; --rg-text: #ffffff;
  }
  :where(html.win[data-theme="dark"]) .baum-schalter::before, :where(html.win[data-theme="dark"]) .baum-schalter::after { background: #d6d6d6; }
  .win:where([data-theme="dark"]) .btn.discord { background: linear-gradient(#6b77f5, #5865f2); }
  .win:where([data-theme="dark"]) .btn.discord:hover { background: linear-gradient(#5f6af0, #4752c4); }
  .win:where([data-theme="dark"]) :focus-visible { outline-color: #fff; }
  .win:where([data-theme="dark"]) ::selection { background: #0f6cbd; color: #fff; }
  .win:where([data-theme="dark"]) img.win-sym, .win:where([data-theme="dark"]) .win-sym { filter: brightness(1.05); }
"""

# Feste Outlook-Werte für einzelne Tokens (überschreiben die automatische Übersetzung)
MANUELL = {
    "--win-blau": "#479ef5",
    "--win-blau-tief": "#62abf5",
    "--win-markiert": "#479ef5",
    "--win-link": "#62abf5",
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
    "--status-danger": "#f1707b",
    "--status-warning": "#fce100",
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
SCHRIFT_PROPS = {"color", "-webkit-text-fill-color", "caret-color", "text-decoration-color", "accent-color"}
FLAECHEN_PROPS = ("background", "border", "outline", "box-shadow", "scrollbar-color", "column-rule", "fill", "stroke")


def rgb(h):
    h = h[1:]
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def hexa(r, g, b):
    return "#" + "".join(f"{round(max(0, min(1, x)) * 255):02x}" for x in (r, g, b))


def flaeche(h):
    r, g, b = rgb(h)
    hh, l, s = colorsys.rgb_to_hls(r, g, b)
    if l < 0.6:  # kräftige oder dunkle Farben (Blau, Rot, Discord …) bleiben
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


def uebersetzen(prop, wert):
    p = prop.strip().lower()
    if p in SCHRIFT_PROPS:
        fn = schrift
    elif p.startswith(FLAECHEN_PROPS):
        fn = flaeche
    else:
        return None
    neu = FARBE.sub(lambda m: fn(m.group(0)), wert)
    return neu if neu != wert else None


def selektor_dunkel(sel):
    teile = []
    for s in sel.split(","):
        s = s.strip()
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
    for teil in re.split(r";(?![^(]*\))", inhalt):
        if ":" in teil:
            prop, wert = teil.split(":", 1)
            yield prop.strip(), wert.strip()


def tokens_dunkel(inhalt):
    zeilen = []
    for prop, wert in deklarationen(inhalt):
        if not prop.startswith("--"):
            continue
        if prop in MANUELL:
            zeilen.append(f"    {prop}: {MANUELL[prop]};")
            continue
        fn = schrift if re.search(r"text|link", prop) else flaeche
        neu = FARBE.sub(lambda m: fn(m.group(0)), wert)
        if neu != wert:
            zeilen.append(f"    {prop}: {neu};")
    return zeilen


def regeln(css, einrueckung="  "):
    aus = []
    for kopf, inhalt in bloecke(css):
        if kopf.startswith("@keyframes"):
            continue
        if kopf.startswith("@media") or kopf.startswith("@supports"):
            innen = regeln(inhalt, einrueckung + "  ")
            if innen:
                aus.append(f"{einrueckung}{kopf} {{\n" + "\n".join(innen) + f"\n{einrueckung}}}")
            continue
        if kopf == "html.win":
            zeilen = ["    color-scheme: dark;"] + tokens_dunkel(inhalt)
            aus.append(f"{einrueckung}{DUNKEL} {{\n" + "\n".join(zeilen) + f"\n{einrueckung}}}")
            continue
        neu = []
        for prop, wert in deklarationen(inhalt):
            if prop.startswith("--"):
                continue
            w = uebersetzen(prop, wert)
            if w is not None:
                neu.append(f"{prop}: {w}")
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
