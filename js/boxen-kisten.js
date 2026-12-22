// =============================================================
//  Wiwang Law – Zeichnungen für die Glücksboxen ✦ (Kisten, Zeitkapsel, Teekessel, Ordensverleihung)
//  Seite: js/boxen.js · Bewegung und Farben: css/12-boxen.css, css/14-boxen-sonder.css
//
//  Jede Kiste liegt auf 120 × 112 und hat eine Gruppe .bx-k-deckel-g,
//  die beim Öffnen aufspringt. Die vier ersten Kisten teilen sich eine
//  Zeichnung (Farben im CSS), alle anderen sind einzeln gezeichnet.
// =============================================================

const BX_TEXT = `font-family="Nunito, Quicksand, system-ui, sans-serif" font-weight="900" text-anchor="middle"`;
const BX_KISTEN = {
  kosmos: (n) => `<defs><linearGradient id="bxk${n}" x2="1" y2="1"><stop stop-color="#1a1147"/><stop offset=".55" stop-color="#4b2a9b"/><stop offset="1" stop-color="#12315e"/></linearGradient></defs>
    <path d="M16 50h88v44q0 8-8 8H24q-8 0-8-8z" fill="url(#bxk${n})" stroke="#ffd36b" stroke-width="2.6"/>
    <g fill="#fff"><circle cx="27" cy="64" r="1.4"/><circle cx="93" cy="68" r="1.6"/><circle cx="35" cy="93" r="1.2"/><circle cx="84" cy="94" r="1.3"/><circle cx="25" cy="80" r="1.1"/><circle cx="97" cy="84" r="1.1"/><circle cx="42" cy="60" r="1"/><circle cx="79" cy="60" r="1"/></g>
    <circle cx="60" cy="78" r="13" fill="#ff9ad5"/><path d="M49 74q11 5 22 0M48 81q12 5 24 0" stroke="#ff74bf" stroke-width="2.4" fill="none"/><ellipse cx="60" cy="78" rx="21" ry="5.5" fill="none" stroke="#ffe680" stroke-width="2.6" transform="rotate(-18 60 78)"/>
    <path d="M16 62V50h10M104 62V50H94M16 90v4q0 8 8 8h6M104 90v4q0 8-8 8h-6" fill="none" stroke="#fff3b0" stroke-width="4" stroke-linecap="round"/>
    <g class="bx-k-deckel-g"><path d="M12 53V42q0-16 16-16h64q16 0 16 16v11z" fill="url(#bxk${n})" stroke="#ffd36b" stroke-width="2.6"/>${kwStern(33, 40, 6, "#ffe680")}${kwStern(87, 38, 5, "#ffe680")}<circle cx="24" cy="46" r="1.2" fill="#fff"/><circle cx="98" cy="47" r="1.3" fill="#fff"/><path d="M53 26h14v27H53z" fill="#ffd36b"/><circle cx="60" cy="47" r="5.5" fill="#fff3b0" stroke="#e0a800" stroke-width="2"/></g>
    <g class="bx-k-funkeln">${kwStern(18, 18, 4, "#ffd36b")}${kwStern(103, 14, 5, "#ff9ad5")}${kwStern(64, 11, 3.5, "#9cc7ff")}</g>`,

  fahndung: () => `<rect x="14" y="50" width="92" height="52" rx="8" fill="#eaf2ff" stroke="#1e4fa8" stroke-width="2.5"/>
    <path d="M15 86h90v7q0 8-8 8H23q-8 0-8-8z" fill="#2f6fd6"/><path d="M20 86h8v7h-8zM88 86h8v7h-8zM28 93h8v7h-8zM80 93h8v7h-8z" fill="#fff"/>
    <g transform="rotate(-4 60 76)"><rect x="40" y="53" width="40" height="45" rx="2.5" fill="#fff3d1" stroke="#c9a46b" stroke-width="1.6"/><text x="60" y="61.5" font-size="7.2" fill="#8a5a2b" ${BX_TEXT}>GESUCHT</text><circle cx="60" cy="74" r="8" fill="#57476b"/><path d="M46 94q0-12 14-12t14 12z" fill="#57476b"/><text x="60" y="78.5" font-size="12" fill="#fff" ${BX_TEXT}>?</text></g>
    <g class="bx-k-deckel-g"><rect x="9" y="37" width="102" height="17" rx="8" fill="#2f6fd6" stroke="#1e4fa8" stroke-width="2.5"/><g class="bx-k-sirene"><path d="M60 13a16 16 0 0 0-16 16v7h16z" fill="#ff4d5e"/><path d="M60 13a16 16 0 0 1 16 16v7H60z" fill="#4d9dff"/><path d="M50 21q-2 3-2 8" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".8"/></g><rect x="40" y="33" width="40" height="6.5" rx="3" fill="#394b63"/><path class="bx-k-strahl" d="M35 16l-7-5M31 27h-9M85 16l7-5M89 27h9" stroke="#ffc93d" stroke-width="3.2" stroke-linecap="round"/></g>`,

  asservat: () => `<path d="M16 50h88l-4 52H20z" fill="#dcb486" stroke="#a9794b" stroke-width="2.4"/>
    <rect x="26" y="57" width="33" height="24" rx="2" fill="#fff" stroke="#c9b199" stroke-width="1.4"/><text x="33" y="67" font-size="9" fill="#a03f28" ${BX_TEXT}>§</text><path d="M39 64h15M31 71h23M31 76h16" stroke="#a89a8a" stroke-width="2" stroke-linecap="round"/>
    <g transform="translate(81 69)"><path d="M-8-12H8l-3 6q9 5 6 13-3 7-11 7t-11-7q-3-8 6-13z" fill="#e8875c" stroke="#9c4a28" stroke-width="2"/><path d="M-9 1h5l3-3 3 3 3-3h5" stroke="#ffe3c9" stroke-width="1.8" fill="none"/><path d="M-1-11l3 6-4 5 5 5-2 8" stroke="#7a3216" stroke-width="1.8" fill="none"/></g>
    <path d="M17 88l86-5 -.8 11-84.4 5z" fill="#ffd93d"/><path d="M26 87.5l5 11M42 86.5l5 11.5M58 85.6l5 11.5M74 84.6l5 11.5M90 83.7l5 11.5" stroke="#3a3244" stroke-width="4.5"/>
    <g class="bx-k-deckel-g"><path d="M13 33h94q3 0 3 3v14q0 3-3 3H13q-3 0-3-3V36q0-3 3-3z" fill="#cc9d6b" stroke="#a9794b" stroke-width="2.4"/><rect x="47" y="39" width="26" height="8" rx="4" fill="#8a5a2b"/><path d="M16 38h16" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45"/></g>`,

  pandora: () => `<path d="M28 100l-7 8h15zM92 100l7 8H84z" fill="#b98a2e"/>
    <path class="bx-k-rauch" d="M31 50q-9-8-1-16t-2-15M89 50q9-8 1-16t3-15" stroke="#8dff9f" stroke-width="4.5" opacity=".6" fill="none" stroke-linecap="round"/>
    <path d="M19 52h82l-6 50H25z" fill="#5a3380" stroke="#2e1548" stroke-width="2.5"/>
    <path d="M27 97v-7h8v4h-4M41 97v-7h8v4h-4M55 97v-7h8v4h-4M69 97v-7h8v4h-4M83 97v-7h8v4h-4" stroke="#ffd36b" stroke-width="1.9" fill="none" stroke-linejoin="round"/>
    <g class="bx-k-augen"><path d="M37 65q9-8 17 2-9 6-17-2zM83 65q-9-8-17 2 9 6 17-2z" fill="#8dff9f"/><circle cx="47" cy="65.5" r="2.3" fill="#1d3b26"/><circle cx="73" cy="65.5" r="2.3" fill="#1d3b26"/></g>
    <path d="M45 77l5 5 5-5 5 5 5-5 5 5 5-5" stroke="#8dff9f" stroke-width="2.6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
    <g class="bx-k-deckel-g"><path d="M13 53q2-22 27-24h40q25 2 27 24z" fill="#7a49ab" stroke="#2e1548" stroke-width="2.5"/><path d="M20 47h80" stroke="#ffd36b" stroke-width="2.6" stroke-dasharray="5 4"/><circle cx="60" cy="37" r="7" fill="#ff5c8a" stroke="#ffd36b" stroke-width="2.6"/><circle cx="58" cy="35" r="2" fill="#fff" opacity=".8"/></g>`,

  nest: () => `<ellipse cx="60" cy="79" rx="48" ry="14" fill="#7d5730"/>
    <g transform="rotate(-14 34 66)"><ellipse cx="34" cy="66" rx="13" ry="17" fill="#c4f0e0" stroke="#7cc9ae" stroke-width="2"/><g fill="#7cc9ae"><circle cx="30" cy="58" r="2"/><circle cx="38" cy="64" r="1.6"/><circle cx="31" cy="69" r="1.4"/></g></g>
    <g transform="rotate(14 86 66)"><ellipse cx="86" cy="66" rx="13" ry="17" fill="#ffd3e6" stroke="#f29cc4" stroke-width="2"/><g fill="#f29cc4"><circle cx="89" cy="57" r="2"/><circle cx="82" cy="63" r="1.6"/><circle cx="90" cy="68" r="1.4"/></g></g>
    <path d="M57 38q-3-6 1-9 1 4 3 5 1-4 5-4-1 5-3 8z" fill="#ffc93d"/><circle cx="60" cy="52" r="15" fill="#ffe066" stroke="#e8b400" stroke-width="1.8"/><circle cx="54" cy="51" r="2.5" fill="#4a2a44"/><circle cx="66" cy="51" r="2.5" fill="#4a2a44"/><path d="M57 55h6l-3 4z" fill="#ff8a3d"/>
    <path d="M42 62l6 5 6-6 6 6 6-6 6 6 6-5q2 26-18 26T42 62z" fill="#fff6e0" stroke="#dfc58e" stroke-width="2"/>
    <g class="bx-k-deckel-g"><path d="M42 62q1-34 18-36 17 2 18 36l-6 5-6-6-6 6-6-6-6 6z" fill="#fff6e0" stroke="#dfc58e" stroke-width="2"/><g fill="#ffcf9e"><circle cx="53" cy="44" r="3"/><circle cx="66" cy="38" r="2.4"/><circle cx="67" cy="52" r="2.8"/></g><path d="M50 40q2-7 6-9" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/></g>
    <path d="M9 77q51 15 102 0 3 26-51 28Q6 103 9 77z" fill="#a87a48" stroke="#6f4a28" stroke-width="2.4"/><path d="M15 87q42 10 90-2M22 96q38 7 76-2M19 82l15 13M42 87l9 14M66 87l-8 14M86 85l-10 14M102 81l-10 13" stroke="#6f4a28" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M12 80q-9-3-9-12 10 1 9 12zM108 80q9-3 9-12-10 1-9 12z" fill="#7ac74f" stroke="#4c8f2a" stroke-width="1.6"/>`,

  tresor: () => `<path d="M26 100h14v8H26zM80 100h14v8H80z" fill="#4c5f73"/>
    <rect x="14" y="20" width="92" height="83" rx="11" fill="#9fb3c7" stroke="#4c5f73" stroke-width="2.6"/>
    <rect x="25" y="31" width="70" height="61" rx="6" fill="#20304a"/><g fill="#ffd36b" stroke="#c98f00" stroke-width="1.5"><path d="M33 89l4-10h15l4 10zM60 89l4-10h15l4 10zM47 78l4-10h15l4 10z"/></g>${kwStern(40, 48, 4, "#fff3b0")}${kwStern(80, 52, 3.5, "#fff3b0")}
    <g class="bx-k-deckel-g"><rect x="25" y="31" width="70" height="61" rx="6" fill="#c9d7e4" stroke="#4c5f73" stroke-width="2.4"/><path d="M60 41v42M39 62h42M45 47l30 30M75 47L45 77" stroke="#4c5f73" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="62" r="13" fill="#e8f0f7" stroke="#4c5f73" stroke-width="2.6"/>${kwHerz(60, 62, 6.5, "#ff6fb0")}<g fill="#7d92a8"><circle cx="31" cy="37" r="2"/><circle cx="89" cy="37" r="2"/><circle cx="31" cy="86" r="2"/><circle cx="89" cy="86" r="2"/></g></g>
    <rect x="19" y="41" width="9" height="11" rx="2.5" fill="#4c5f73"/><rect x="19" y="71" width="9" height="11" rx="2.5" fill="#4c5f73"/>
    <rect x="30" y="8" width="60" height="16" rx="8" fill="#ffd36b" stroke="#c98f00" stroke-width="2"/><text x="60" y="19.7" font-size="10" fill="#6b4a00" ${BX_TEXT}>FÜR ALLE</text>`,

  prisma: (n) => `<defs><linearGradient id="bxk${n}" x2="1" y2="1"><stop stop-color="#ff6f9f"/><stop offset=".25" stop-color="#ffc56b"/><stop offset=".45" stop-color="#fff59a"/><stop offset=".62" stop-color="#7ee0b3"/><stop offset=".8" stop-color="#7cc0ff"/><stop offset="1" stop-color="#b58cff"/></linearGradient></defs>
    <path d="M36 90h48l9 15H27z" fill="#e0ad2b" stroke="#96700a" stroke-width="2.2"/><ellipse cx="60" cy="90" rx="26" ry="6" fill="#ffd36b" stroke="#96700a" stroke-width="2"/>
    <g class="bx-k-funkeln">${kwStern(60, 47, 9, "#fff")}${kwStern(44, 42, 5, "#ffe680")}${kwStern(76, 41, 5, "#9cf0ff")}</g>
    <path d="M22 53a38 38 0 0 0 76 0z" fill="url(#bxk${n})" stroke="#fff" stroke-width="2.6"/><path d="M22 53l22 34M44 53l16 38M76 53L60 91M98 53L76 87M44 53l-8 25M76 53l8 25" stroke="#fff" stroke-width="1.5" opacity=".6" fill="none"/>
    <g class="bx-k-deckel-g"><path d="M22 53a38 38 0 0 1 76 0z" fill="url(#bxk${n})" stroke="#fff" stroke-width="2.6"/><path d="M22 53l24-31M44 53l16-38M76 53L60 15M98 53L74 22M44 53l-9-19M76 53l9-19M46 22h28" stroke="#fff" stroke-width="1.5" opacity=".6" fill="none"/><path d="M34 40q5-11 15-15" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".85"/></g>
    <circle cx="60" cy="53" r="38.5" fill="none" stroke="#c9b8ff" stroke-width="1.5" opacity=".7"/>`,

  wunder: () => `<g><path d="M44 34L36 8" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="35" cy="12" r="10" fill="#7ee0c3" stroke="#3fae8e" stroke-width="2"/><path d="M35 12m-5 0a5 5 0 1 1 5 5" fill="none" stroke="#fff" stroke-width="2.4"/>${kwStern(62, 18, 10, "#ffb84d")}<path d="M80 34q-4-18 6-24" stroke="#9b51ff" stroke-width="5" fill="none" stroke-linecap="round"/></g>
    <path d="M24 36h72l6 61q.5 5-4.5 5h-75Q17.5 102 18 97z" fill="#ffd93d" stroke="#dba100" stroke-width="2.4"/><path d="M39 37l-5 64h13l3-64zM70 37l3 64h13l-5-64z" fill="#ff9ac7"/>
    <circle cx="60" cy="71" r="18" fill="#fff" stroke="#9b51ff" stroke-width="3.2"/><text x="60" y="80.5" font-size="27" fill="#9b51ff" ${BX_TEXT}>?</text>
    <g class="bx-k-deckel-g"><path d="M19 40l5-24 9 8 9-9 9 9 9-9 9 9 9-9 9 9 9-8 5 24z" fill="#fff0a8" stroke="#dba100" stroke-width="2.4" stroke-linejoin="round"/><path d="M19 36h82" stroke="#ff4f9a" stroke-width="6" stroke-linecap="round"/><path d="M60 36c-7-11-20-12-20-5s12 8 20 5zm0 0c7-11 20-12 20-5s-12 8-20 5z" fill="#ff4f9a" stroke="#fff" stroke-width="1.6"/></g>`,

  thema: () => `<rect x="24" y="22" width="76" height="82" rx="6" fill="#1f7a68"/><rect x="28" y="26" width="69" height="74" rx="3" fill="#fffaf0" stroke="#e0d4b8" stroke-width="1.5"/>
    ${kwStern(46, 44, 8, "#ffc93d")}${kwHerz(72, 45, 7, "#ff6fb0")}${kwBlume(46, 70, 8, "#9cc7ff")}<circle cx="72" cy="70" r="8" fill="none" stroke="#c9bfa8" stroke-width="2" stroke-dasharray="3 3"/><circle cx="46" cy="90" r="5" fill="none" stroke="#c9bfa8" stroke-width="2" stroke-dasharray="3 3"/><circle cx="72" cy="90" r="5" fill="none" stroke="#c9bfa8" stroke-width="2" stroke-dasharray="3 3"/>
    <g class="bx-k-deckel-g"><rect x="20" y="22" width="76" height="82" rx="6" fill="#3bbf9f" stroke="#1f7a68" stroke-width="2.4"/><path d="M26 22h7v82h-7q-6 0-6-6V28q0-6 6-6z" fill="#2a9279"/><rect x="40" y="36" width="49" height="22" rx="5" fill="#fff3c9" stroke="#1f7a68" stroke-width="1.6"/><text x="64.5" y="51" font-size="11.5" fill="#1f7a68" ${BX_TEXT}>ALBUM</text>${kwStern(50, 78, 8, "#ffe066")}${kwHerz(79, 78, 7, "#ffb3d4")}<circle cx="64.5" cy="92" r="3" fill="#fff" opacity=".7"/></g>
    <path d="M85 98v13l-5-4-5 4V98z" fill="#ff6fb0"/>`,

  wahl: () => `<path d="M5 98h110l-6 8H11z" fill="#8a6136" stroke="#6f4a28" stroke-width="2"/>
    ${[[7, "#ffb3d4", "#e0568f"], [43, "#a9d1ff", "#3d7fd6"], [79, "#ffe28a", "#cf9a00"]].map(([x, f, r]) => `<rect x="${x + 1}" y="58" width="32" height="40" rx="5" fill="${f}" stroke="${r}" stroke-width="2.2"/><circle cx="${x + 17}" cy="80" r="10.5" fill="#fff"/><text x="${x + 17}" y="86" font-size="16" fill="${r}" ${BX_TEXT}>?</text>`).join("")}
    <g class="bx-k-deckel-g">${[[7, "#ff8cc6", "#e0568f"], [43, "#7cb4ff", "#3d7fd6"], [79, "#ffd04d", "#cf9a00"]].map(([x, f, r]) => `<rect x="${x - 1.5}" y="48" width="37" height="13" rx="5" fill="${f}" stroke="${r}" stroke-width="2.2"/><path d="M${x + 17} 48c-4-8-13-8-12-3s8 5 12 3zm0 0c4-8 13-8 12-3s-8 5-12 3z" fill="${f}" stroke="${r}" stroke-width="1.8"/>`).join("")}</g>
    <g transform="translate(60 27)"><path d="M0-14V9M-24-6h48" stroke="#b98a2e" stroke-width="3" stroke-linecap="round"/><circle cy="-15" r="3.5" fill="#ffd36b" stroke="#b98a2e" stroke-width="1.5"/><path d="M-24-6l-7 12h14zM24-6l-7 12h14z" fill="none" stroke="#b98a2e" stroke-width="1.6"/><path d="M-32 6h16q-1 6-8 6t-8-6zM16 6h16q-1 6-8 6t-8-6z" fill="#ffd36b" stroke="#b98a2e" stroke-width="1.6"/></g>`,

  verwandlung: () => `<g transform="rotate(-10 33 28)"><path d="M17 10q16-6 32 0 2 25-16 32-18-7-16-32z" fill="#ffe28a" stroke="#cf9a00" stroke-width="2.2"/><path d="M22 20q4-4 8 0M36 20q4-4 8 0" stroke="#4a2a44" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M24 26q9 10 18 0z" fill="#4a2a44"/></g>
    <g transform="rotate(10 87 28)"><path d="M71 10q16-6 32 0 2 25-16 32-18-7-16-32z" fill="#a9d1ff" stroke="#3d7fd6" stroke-width="2.2"/><path d="M76 18q4 4 8 0M90 18q4 4 8 0" stroke="#4a2a44" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M79 31q8-8 16 0" stroke="#4a2a44" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M78 22q-3 5 0 6 3-1 0-6z" fill="#3d7fd6"/></g>
    <rect x="13" y="50" width="94" height="52" rx="9" fill="#8f4f30" stroke="#5c2e18" stroke-width="2.6"/><path d="M13 88v5q0 9 9 9h9q-2-14-18-14zM107 88v5q0 9-9 9h-9q2-14 18-14z" fill="#d9a441" stroke="#5c2e18" stroke-width="1.6"/>
    <path d="M30 51h9v50h-9zM81 51h9v50h-9z" fill="#6e3820"/><path d="M28.5 66h12v8h-12zM79.5 66h12v8h-12z" fill="none" stroke="#ffd36b" stroke-width="2.4"/>
    <g transform="rotate(-7 60 72)"><rect x="43" y="63" width="34" height="13" rx="2.5" fill="#fff3d1" stroke="#c9a46b" stroke-width="1.3"/><text x="60" y="72.6" font-size="8.6" fill="#a03f28" ${BX_TEXT}>POKUS</text></g><circle cx="58" cy="89" r="8" fill="#9b51ff" stroke="#fff" stroke-width="1.8"/><text x="58" y="93.2" font-size="12" fill="#fff" ${BX_TEXT}>?</text>
    <g class="bx-k-deckel-g"><path d="M52 31v-6q0-5 5-5h6q5 0 5 5v6" fill="none" stroke="#5c2e18" stroke-width="4.6"/><path d="M13 55V42q0-12 12-12h70q12 0 12 12v13z" fill="#a9613c" stroke="#5c2e18" stroke-width="2.6"/><path d="M30 31h9v23h-9zM81 31h9v23h-9z" fill="#6e3820"/><path d="M13 44V42q0-12 12-12h3q-1 13-15 14zM107 44V42q0-12-12-12h-3q1 13 15 14z" fill="#d9a441" stroke="#5c2e18" stroke-width="1.6"/><g transform="rotate(5 60 43)"><rect x="42" y="36" width="36" height="13" rx="2.5" fill="#ffd3e6" stroke="#e0568f" stroke-width="1.3"/><text x="60" y="45.6" font-size="8.6" fill="#b0306a" ${BX_TEXT}>HOKUS</text></g></g>`,

  pokal: (n) => `<defs><linearGradient id="bxk${n}" x2="1"><stop stop-color="#eda800"/><stop offset=".42" stop-color="#fff2b3"/><stop offset="1" stop-color="#d48e00"/></linearGradient></defs>
    <path d="M19 88h82l7 15q1 4-3 4H15q-4 0-3-4z" fill="#6b3a24" stroke="#3f2012" stroke-width="2.4"/><ellipse cx="60" cy="88" rx="41.5" ry="6.5" fill="#8a5233" stroke="#3f2012" stroke-width="1.8"/>
    <rect x="40" y="94" width="40" height="10" rx="2" fill="#ffd36b" stroke="#a87400" stroke-width="1.4"/><text x="60" y="101.8" font-size="7.6" fill="#6b4a00" ${BX_TEXT}>WER? ICH!</text>
    <path d="M43 37q-15-2-14 9 1 11 18 13M77 37q15-2 14 9-1 11-18 13" fill="none" stroke="#e0a100" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M55 66h10v10H55z" fill="#d48e00"/><path d="M45 86q1-9 10-10h10q9 1 10 10z" fill="url(#bxk${n})" stroke="#a87400" stroke-width="2"/>
    <path d="M41 32h38v14q0 21-19 23-19-2-19-23z" fill="url(#bxk${n})" stroke="#a87400" stroke-width="2.2"/><ellipse cx="60" cy="32" rx="19" ry="4" fill="#c98f00" stroke="#a87400" stroke-width="1.6"/>${kwStern(60, 51, 9, "#fff", `stroke="#d48e00" stroke-width="1.2"`)}
    <g class="bx-k-deckel-g"><path d="M23 87V47q0-35 37-35t37 35v40q-37 9-74 0z" fill="#bfe3ff" fill-opacity=".3" stroke="#8fbfe0" stroke-width="2.4"/><path d="M32 72V46q0-17 13-24" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/><circle cx="60" cy="9" r="4.6" fill="#ffd36b" stroke="#a87400" stroke-width="1.8"/></g>
    <g class="bx-k-funkeln">${kwStern(13, 30, 5, "#ffd36b")}${kwStern(108, 22, 6, "#ffd36b")}${kwStern(110, 62, 4, "#fff3b0")}</g>`,

  paeckchen: () => `<path d="M19 38q15 9 30 0 3 22-15 32-18-10-15-32z" fill="#fff" stroke="#d9cfe0" stroke-width="1.8"/><path d="M13 34Q18 10 42 2q1 17 13 32-21-9-42 0z" fill="#e23b4e" stroke="#9c1f30" stroke-width="2.2" stroke-linejoin="round"/><circle cx="42" cy="4" r="5" fill="#fff" stroke="#d9cfe0" stroke-width="1.5"/><path d="M12 32q22-9 44 0 3 5-1 7-21-8-42 0-4-2-1-7z" fill="#fff" stroke="#d9cfe0" stroke-width="1.6"/><circle cx="34" cy="40" r="5" fill="#ffc2a0" stroke="#e08f66" stroke-width="1.5"/>
    <rect x="14" y="54" width="92" height="48" rx="5" fill="#dcae78" stroke="#9c7040" stroke-width="2.4"/><path d="M15 62l15 9-15 11M105 62l-15 9 15 11" fill="none" stroke="#b98a55" stroke-width="1.6"/>
    <path d="M60 55v46M15 80h90" stroke="#fff" stroke-width="5"/><path d="M60 55v46M15 80h90" stroke="#e23b4e" stroke-width="5" stroke-dasharray="4.5 4.5"/>
    <g transform="rotate(7 84 93)"><path d="M66 86h31l6 6.5-6 6.5H66z" fill="#fff8e6" stroke="#b98a55" stroke-width="1.5"/><circle cx="98" cy="92.5" r="1.5" fill="#b98a55"/><text x="80.5" y="95.2" font-size="7.2" fill="#9c1f30" ${BX_TEXT}>FÜR …?</text></g>
    <g class="bx-k-deckel-g"><rect x="9" y="43" width="102" height="16" rx="5" fill="#ebc592" stroke="#9c7040" stroke-width="2.4"/><path d="M60 44v14" stroke="#fff" stroke-width="5"/><path d="M60 44v14" stroke="#e23b4e" stroke-width="5" stroke-dasharray="4.5 4.5"/><path d="M60 44C51 30 35 33 38 40s15 7 22 4zm0 0c9-14 25-11 22-4s-15 7-22 4z" fill="#ff6f7f" stroke="#9c1f30" stroke-width="1.8"/><circle cx="60" cy="43" r="4.5" fill="#e23b4e" stroke="#9c1f30" stroke-width="1.6"/></g>`,

  tag: () => { const i = schatzWochentag(); return `<rect x="18" y="26" width="88" height="79" rx="8" fill="#d9cfe6"/><rect x="14" y="22" width="88" height="80" rx="8" fill="#fff" stroke="#a794bd" stroke-width="2.4"/>
    <text x="58" y="84" font-size="32" text-anchor="middle">${SCHATZ_TYPEN[boxNachId("tag").typen[i][0]].zeichen}</text><g class="bx-k-funkeln">${kwStern(30, 58, 5, "#ffd36b")}${kwStern(87, 60, 6, "#ffd36b")}${kwStern(84, 90, 4, "#ff9ad5")}</g>
    <g class="bx-k-deckel-g"><path d="M14 42h88v44L86 102H22q-8 0-8-8z" fill="#fffaf2" stroke="#a794bd" stroke-width="2"/><path d="M102 86H90q-4 0-4 4v12z" fill="#e8dcf2" stroke="#a794bd" stroke-width="2" stroke-linejoin="round"/><text x="57" y="84" font-size="33" fill="#e0406f" ${BX_TEXT}>${["MO", "DI", "MI", "DO", "FR", "SA", "SO"][i]}</text><path d="M30 92h40" stroke="#d9cfe6" stroke-width="3" stroke-linecap="round"/></g>
    <path d="M22 16h72q8 0 8 8v19H14V24q0-8 8-8z" fill="#ff6f8f" stroke="#c23a5e" stroke-width="2.4"/><text x="58" y="36" font-size="13" fill="#fff" ${BX_TEXT}>HEUTE</text>
    <path d="M34 9v13M82 9v13" stroke="#7d6a8c" stroke-width="5.5" stroke-linecap="round"/><path d="M34 9v5M82 9v5" stroke="#cbbdd9" stroke-width="2" stroke-linecap="round"/>`; },

  luecke: () => { const teil = "M43 60h11q-3-3-3-6a9 9 0 0 1 18 0q0 3-3 6h11v11q3-3 6-3a9 9 0 0 1 0 18q-3 0-6-3v11H43V83q3 3 6 3a9 9 0 0 0 0-18q-3 0-6 3z"; return `<rect x="12" y="38" width="96" height="66" rx="9" fill="#5cc3e8" stroke="#2577a3" stroke-width="2.6"/>
    <path d="M13 79q24-16 47-3t47-6v26q0 7-7 7H20q-7 0-7-7z" fill="#7ac74f"/><circle cx="92" cy="54" r="7" fill="#ffe066"/><path d="M20 54q0-6 7-6 3-5 8-1 7 0 6 7z" fill="#fff"/>${kwHerz(24, 92, 5, "#ff6fb0")}${kwBlume(94, 91, 6, "#ffb3d4")}
    <g fill="none" stroke="#fff" stroke-width="2" opacity=".8"><path d="M13 71h8q-3-3-3-5a6 6 0 0 1 12 0q0 2-3 5h16M77 71h12q-3-3-3-5a6 6 0 0 1 12 0q0 2-3 5h12M60 39v6M60 94v9"/></g>
    <path d="${teil}" fill="#1f3f57" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/><text x="60" y="87" font-size="22" fill="#5cc3e8" ${BX_TEXT}>?</text>
    <g class="bx-k-deckel-g"><path d="${teil}" fill="#ff8cc6" stroke="#c23a7e" stroke-width="2.4" stroke-linejoin="round"/>${kwHerz(60, 79, 8, "#fff")}<path d="M56 50q4-4 8 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/></g>`; },

  tausch: () => `<g transform="rotate(-13 46 28)"><rect x="32" y="8" width="28" height="36" rx="4.5" fill="#fff" stroke="#cbbdd9" stroke-width="2"/>${kwStern(46, 25, 9.5, "#ff9ac7")}</g><g transform="rotate(9 72 26)"><rect x="58" y="6" width="28" height="36" rx="4.5" fill="#fff" stroke="#cbbdd9" stroke-width="2"/>${kwStern(72, 23, 9.5, "#ff9ac7")}</g>
    <rect x="14" y="50" width="92" height="52" rx="7" fill="#57bfa3" stroke="#23725e" stroke-width="2.6"/><path d="M15 67h91M15 85h91" stroke="#3d9c84" stroke-width="2"/><path d="M22 57h.1M98 57h.1M22 95h.1M98 95h.1" stroke="#23725e" stroke-width="4" stroke-linecap="round"/>
    <circle cx="60" cy="77" r="21" fill="#fffdf5" stroke="#23725e" stroke-width="2.4"/><path d="M47.5 74a13 13 0 0 1 22-7" stroke="#2fb784" stroke-width="4.6" fill="none"/><path d="M75 72.5l-10-1.5 8-8.5z" fill="#2fb784"/><path d="M72.5 80a13 13 0 0 1-22 7" stroke="#ff9f43" stroke-width="4.6" fill="none"/><path d="M45 81.5l10 1.5-8 8.5z" fill="#ff9f43"/>${kwHerz(60, 80, 5, "#ff6fb0")}
    <g class="bx-k-deckel-g"><rect x="9" y="36" width="102" height="18" rx="7" fill="#7fd6bf" stroke="#23725e" stroke-width="2.6"/><rect x="34" y="42" width="52" height="6" rx="3" fill="#1f5a4b"/><path d="M17 41h10" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".6"/></g>`,

  // Kein Kauf, sondern die Ordensverleihung: Nigel serviert unter der Silberhaube
  orden: () => `<ellipse cx="60" cy="92" rx="54" ry="11" fill="#b9c6d2" stroke="#7d8fa0" stroke-width="2.4"/><ellipse cx="60" cy="89" rx="47" ry="8" fill="#e6edf3"/>
    <path d="M26 87q-3-13 4-16 30-7 60 0 7 3 4 16-34 8-68 0z" fill="#b3203a" stroke="#7a1022" stroke-width="2.2"/><path d="M28 78q32 8 64 0" stroke="#ffd36b" stroke-width="2" fill="none"/>
    <path d="M49 40h22l-5 22H54z" fill="#3d7fd6" stroke="#23508f" stroke-width="1.8"/><path d="M57 40h6v22h-6z" fill="#fff"/>${kwStern(60, 68, 13, "#ffd36b", `stroke="#b98a2e" stroke-width="1.8"`)}<circle cx="60" cy="68" r="4.5" fill="#fff3b0" stroke="#b98a2e" stroke-width="1.3"/>
    <g class="bx-k-deckel-g"><path d="M12 89q-1-58 48-58t48 58q-48 11-96 0z" fill="#dbe5ed" stroke="#7d8fa0" stroke-width="2.6"/><path d="M24 78q2-30 24-37" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".9"/><path d="M95 80q1-20-10-31" stroke="#a9b9c7" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="60" cy="25" r="6.5" fill="#ffd36b" stroke="#b98a2e" stroke-width="2"/></g>
    <g class="bx-k-funkeln">${kwStern(18, 32, 5, "#ffd36b")}${kwStern(104, 30, 6, "#ffd36b")}</g>`,

  kapsel: () => `<path d="M8 104q6-16 24-17 28-6 56 0 18 1 24 17z" fill="#a87447" stroke="#6f4a28" stroke-width="2.2"/><path d="M14 98q4-8 10-10M100 90q5 3 7 9M30 101q6-4 12-1M78 101q7-4 13 0" stroke="#6f4a28" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M35 57h50v21q0 21-25 21T35 78z" fill="#8fa8c0" stroke="#4c5f73" stroke-width="2.4"/><circle cx="60" cy="77" r="13" fill="#fffdf5" stroke="#4c5f73" stroke-width="2.2"/><path d="M60 69v8l6 4" stroke="#e0568f" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M41 63v14" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".55"/>
    <g class="bx-k-deckel-g"><path d="M35 57V40q0-22 25-22t25 22v17z" fill="#c9d7e4" stroke="#4c5f73" stroke-width="2.4"/><rect x="31" y="51" width="58" height="9" rx="4.5" fill="#ffd36b" stroke="#b98a2e" stroke-width="2"/>${kwHerz(60, 36, 7, "#ff6fb0")}<path d="M42 44V38q0-10 8-14" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".7"/><path d="M60 18v-7" stroke="#4c5f73" stroke-width="3"/><circle cx="60" cy="9" r="4" fill="#ff6fb0" stroke="#4c5f73" stroke-width="1.8"/></g>
    <path d="M16 91q-2-8 3-12 1 7 0 12M104 91q2-8-3-12-1 7 0 12" fill="#7ac74f" stroke="#4c8f2a" stroke-width="1.5"/>`,
};

// Zeitkapsel in der Erde: Je länger sie liegt, desto schöner die Blume darüber
function bxKapselBeet(tage) {
  const stufe = tage >= 14 ? 4 : tage >= 7 ? 3 : tage >= 3 ? 2 : tage >= 1 ? 1 : 0;
  const stiel = (h) => `<path d="M60 72q-3-${h * 0.5} 0-${h}" stroke="#4c8f2a" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  const blatt = (y, s = 1) => `<path d="M60 ${y}q${-15 * s}-2 ${-16 * s}-13q${14 * s} 0 ${16 * s} 13zM60 ${y - 4}q${15 * s}-2 ${16 * s}-13q${-14 * s} 0 ${-16 * s} 13z" fill="#7ac74f" stroke="#4c8f2a" stroke-width="1.6"/>`;
  const pflanze = [
    `<path d="M60 70q-1-4 0-7" stroke="#7ac74f" stroke-width="4" stroke-linecap="round"/>`,
    stiel(18) + blatt(62, 0.7),
    stiel(34) + blatt(60, 0.9) + `<path d="M52 38q0-13 8-15 8 2 8 15-3 6-8 6t-8-6z" fill="#ff9ac7" stroke="#e0568f" stroke-width="1.8"/>`,
    stiel(40) + blatt(60) + kwBlume(60, 27, 15, "#ff8cc6"),
    stiel(42) + blatt(60) + kwBlume(60, 25, 18, "#ffd36b", "#ff8cc6") + `<g class="bx-k-funkeln">${kwStern(33, 24, 5, "#ffd36b")}${kwStern(88, 20, 6, "#ffd36b")}${kwStern(84, 44, 4, "#fff3b0")}</g>`,
  ][stufe];
  return new SafeHtml(`<svg class="bx-kiste kiste-kapsel vergraben" viewBox="0 0 120 112" aria-hidden="true"><g class="bx-k-pflanze">${pflanze}</g>
    <path d="M5 104q8-35 55-35t55 35z" fill="#a87447" stroke="#6f4a28" stroke-width="2.4"/><path d="M24 92q5-8 13-10M82 82q9 3 13 10M50 98q8-5 18-1M40 80q3-2 6-3" stroke="#6f4a28" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M12 96q-4-9 1-14 3 7 3 11 1-8 6-10-1 9-4 13zM108 96q4-9-1-14-3 7-3 11-1-8-6-10 1 9 4 13z" fill="#7ac74f" stroke="#4c8f2a" stroke-width="1.5"/>
    <path d="M82 80V62" stroke="#8a6136" stroke-width="3.5" stroke-linecap="round"/><rect x="70" y="50" width="26" height="15" rx="3" fill="#fff3d1" stroke="#8a6136" stroke-width="2"/><path d="M77 54l5 7M82 54l-5 7" stroke="#e0568f" stroke-width="2.4" stroke-linecap="round" transform="translate(3.5 0)"/></svg>`);
}

function bxKiste(id) {
  const n = ++kwBildNr;
  if (BX_KISTEN[id]) return new SafeHtml(`<svg class="bx-kiste kiste-${id}" viewBox="0 0 120 112" aria-hidden="true"><ellipse class="bx-k-schatten" cx="60" cy="106" rx="48" ry="5"/>${BX_KISTEN[id](n)}</svg>`);
  return new SafeHtml(`<svg class="bx-kiste kiste-${id}" viewBox="0 0 120 112" aria-hidden="true">
    <ellipse class="bx-k-schatten" cx="60" cy="106" rx="44" ry="5"/>
    <g class="bx-k-unten">
      <rect class="bx-k-koerper" x="14" y="50" width="92" height="52" rx="9"/>
      <g class="bx-k-deko">
        <path class="d-holz" d="M20 64h28M72 64h28M20 78h28M72 78h28M20 92h28M72 92h28"/>
        <path class="d-bonbon" d="M20 58l14 40M34 52l14 46M78 52l14 46M92 52l10 30"/>
        <path class="d-sterne" d="M30 70l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM90 82l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6zM84 60l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z"/>
        <g class="d-mythos"><circle cx="30" cy="76" r="5"/><circle cx="90" cy="76" r="5"/><circle cx="30" cy="76" r="2" fill="#fff"/><circle cx="90" cy="76" r="2" fill="#fff"/></g>
      </g>
      <rect class="bx-k-band" x="53" y="50" width="14" height="52"/>
    </g>
    <g class="bx-k-deckel-g">
      <rect class="bx-k-deckel" x="9" y="30" width="102" height="24" rx="9"/>
      <rect class="bx-k-band" x="53" y="30" width="14" height="24"/>
      <path class="bx-k-schleife" d="M60 30c-6-10-18-12-18-5s10 7 18 5zm0 0c6-10 18-12 18-5s-10 7-18 5z"/>
    </g>
    <path class="bx-k-schloss" d="M60 62s-6-3.6-6-7.4a3.2 3.2 0 0 1 6-1.6 3.2 3.2 0 0 1 6 1.6c0 3.8-6 7.4-6 7.4z"/>
    <path class="bx-k-glanz" d="M20 36h22" stroke-linecap="round"/>
  </svg>`);
}

// ---------- Nigels Teekessel ----------
// stand: "" (wartet) | kalt | lau | warm | neu
function bxKessel(stand = "") {
  const wange = { kalt: "#a9c8ff", lau: "#ffc9a8", warm: "#ff8f7a", neu: "#ff9ec6" }[stand] || "#ffc6df";
  const mund = { kalt: "M92 103q8-6 16 0", lau: "M93 101h14", warm: "M91 99q9 8 18 0", neu: "M90 98q10 13 20 0z" }[stand] || "M92 99q8 5 16 0";
  const auge = (x) => (stand === "neu" ? `<path d="M${x - 6} 88q6-8 12 0" stroke="${KW_TINTE}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`
    : stand === "kalt" ? `<path d="M${x - 6} 87h12" stroke="${KW_TINTE}" stroke-width="3.4" stroke-linecap="round"/>`
    : `<ellipse cx="${x}" cy="87" rx="4.5" ry="6" fill="${KW_TINTE}"/><circle cx="${x + 1.6}" cy="84.6" r="1.7" fill="#fff"/>`);
  return new SafeHtml(`<svg class="bx-kessel stand-${stand || "leer"}" viewBox="0 0 200 160" aria-hidden="true">
    <ellipse cx="100" cy="150" rx="62" ry="6" fill="rgba(0,0,0,.12)"/>
    <g class="bx-dampf" fill="none" stroke-width="5" stroke-linecap="round"><path d="M84 28q-8-8 0-16"/><path d="M101 24q-8-9 0-18"/><path d="M118 28q-8-8 0-16"/></g>
    <path d="M44 92Q22 86 20 62q-1-8-8-10 14-7 20 5 4 14 20 16z" fill="#fff" stroke="#e59abf" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M154 74q30-8 30 18t-34 22" fill="none" stroke="#e59abf" stroke-width="14" stroke-linecap="round"/><path d="M154 74q30-8 30 18t-34 22" fill="none" stroke="#fff" stroke-width="7.5" stroke-linecap="round"/>
    <path d="M40 94q0-44 60-44t60 44q0 50-60 50T40 94z" fill="#fff" stroke="#e59abf" stroke-width="3.5"/>
    <path d="M45 114q55 16 110 0-6 30-55 30t-55-30z" fill="#ffe3f0"/><g>${kwBlume(62, 126, 6, "#ff8cc6")}${kwBlume(100, 132, 6, "#b69cff")}${kwBlume(138, 126, 6, "#7ee0c3")}</g>
    <g class="bx-kessel-deckel"><path d="M66 56q6-22 34-22t34 22q-34 10-68 0z" fill="#ffb3d4" stroke="#e59abf" stroke-width="3.5"/><circle cx="100" cy="31" r="7.5" fill="#ffd36b" stroke="#d99a00" stroke-width="2.6"/></g>
    ${auge(80)}${auge(120)}<ellipse cx="68" cy="98" rx="8" ry="4.5" fill="${wange}"/><ellipse cx="132" cy="98" rx="8" ry="4.5" fill="${wange}"/>
    <path d="${mund}" fill="${stand === "neu" ? "#c9446f" : "none"}" stroke="${KW_TINTE}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    ${stand === "neu" ? kwStern(30, 24, 8, "#ffd36b") + kwStern(168, 34, 10, "#ffd36b") + kwHerz(150, 14, 6, "#ff6fb0") : ""}</svg>`);
}
