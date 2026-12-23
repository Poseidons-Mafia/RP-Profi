// Linie 7: Gleiswechsel über die Dächer fahrender Hochbahnen, zwischen Reklametafeln und Werbezügen hindurch
import { zuege } from '../mech/zug.js';

export default {
  id: 'zug', cat: 'zuege', name: 'Linie 7', info: 'Gleiswechsel auf fahrenden Zügen, links und rechts',
  // Gewitterlicht: schwefelgelber Horizont unter schiefergrünen Wolken, in den Fenstern brennt schon Licht
  sky: { low: 0xe8d9c8, rim: 0xb9bfce, mid: 0x6f7f9c, top: 0x37435f, disc: 0xfff4dc, glow: 0x3a2c1c, sun: [0.34, 0.15, -0.93], fog: 0xb3b9c8,
    hemi: [0xd2dcf0, 0x8c8a92, 1.9], light: [0xffecd0, 2.3], cloud: 0x8e98b0, city: [0xc3c4cc, 0x929bb0, 0x74809a], night: 0.5 },
  goal: { s: 619, x: 0, y: 4 },
  build(tools) {
    const { roof, deck, plate, mech } = tools;
    // Slalom: Linie 1 endet im Tunnel, rechts fährt Linie 2 los. Auch sie endet, und links kommt Linie 1 wieder
    // aus ihrem Tunnel hervor. Die Reklame an den Tunnelhäusern gibt Schub zur richtigen Seite
    roof(0, 0, 1.5, 26, 12);
    roof(18, 0, 52, 74, 11);
    deck(0, 15, 84, 106, 9);
    plate(4.8, 6.5, 84.5, 105.5, 11, -1);
    deck(18, 15, 140, 162, 9);
    plate(13.2, 6.5, 140.5, 161.5, 11, 1);
    roof(0, 0, 172, 192, 12);
    // Straße der Reklame: kein Boden, nur Tafeln links und rechts
    for (let i = 0; i < 6; i++) plate(i % 2 ? 7 : -7, 7, 198 + i * 15.5, 208 + i * 15.5, 12);
    roof(0, -2, 289, 311, 16);
    // Drei Züge quer: Sie tragen nach rechts, weiter geht es links
    roof(-20, -3, 355, 381, 12);
    // Linie 3 unter der Signalbrücke, dann rechts hinüber auf den Express
    deck(-18, 11, 453, 475, 9);
    roof(0, -3, 385, 407, 10);
    roof(0, -3, 485, 507, 12);
    // Zwischen Werbezügen: erst rechts, dann links eine ganze Zugseite voll Licht
    roof(0, -3, 585, 607, 16);
    mech(zuege(tools, [
      { x: 0, top: -0.25, s0: 26, s1: 84, v: 11, tunnel: 1 },
      { x: 18, top: -0.25, s0: 74, s1: 140, v: 12, tunnel: -1 },
      { x: 0, top: -0.25, s0: 106, s1: 172, v: 11 },
      { across: true, x0: -46, x1: 44, top: -2.25, s0: 311.5, s1: 320.5, v: 14 },
      { across: true, x0: -46, x1: 44, top: -2.25, s0: 321, s1: 330, v: 14 },
      { across: true, x0: -46, x1: 44, top: -2.25, s0: 330.5, s1: 339.5, v: 14 },
      { x: -18, top: -3.25, s0: 381, s1: 453, v: 12, tunnel: 1 },
      { x: 0, top: -3.25, s0: 407, s1: 485, v: 20, at: 369 },
      { ad: 1, x: 7, top: 5, h: 12, s0: 513, s1: 545, v: 9 },
      { ad: -1, x: -12, top: 5, h: 12, s0: 541, s1: 581, v: 9 },
    ], [[403, -18, -3.25]]));
  },
  hints: [
    { s: -9, t: ['Lauf auf den Zug: Er trägt dich, und sein Tempo kommt zu deinem dazu'] },
    { s: 34, t: ['Vorn ist ein Tunnel: Spring rechts ab und schieß nach links, das schiebt dich hinüber'] },
    { s: 92, t: ['Und zurück: links abspringen und nach rechts schießen'] },
    { s: 168, t: ['Kein Boden: Schieß auf die blauen Tafeln, links, rechts, links'] },
    { s: 287, t: ['Diese Züge tragen dich nach rechts, du musst nach links: Schieß nach rechts'] },
    { s: 371, t: ['Umschalt halten: unter der Signalbrücke durchrutschen', 'Rutschen halten: unter der Signalbrücke durch'] },
    { s: 407, t: ['Der nächste Tunnel: rechts hinüber auf den schnelleren Zug'] },
    { s: 479, t: ['Werbezüge: erst rechts auf die blaue Flanke schießen, dann links'] },
    { s: 552, t: [''] },
  ],
};
