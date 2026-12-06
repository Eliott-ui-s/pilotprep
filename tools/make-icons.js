// Fabrique les icônes PNG sans aucune bibliothèque : on calcule la couleur de
// chaque pixel, puis on écrit le format PNG à la main (zlib est fourni par Node).
// Dessin : un cube isométrique (3 losanges) sur fond ardoise, avec un point orange.
// Lancer : node tools/make-icons.js
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';

// CRC32, exigé par le format PNG pour chaque bloc.
const T = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = b => { let c = ~0; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return (~c) >>> 0; };
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const c = Buffer.alloc(4); c.writeUInt32BE(crc(td));
  return Buffer.concat([len, td, c]);
}
function png(size, color) {
  const raw = Buffer.alloc((size * 3 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0; // filtre « aucun »
    for (let x = 0; x < size; x++) {
      // Sur-échantillonnage 3×3 pour adoucir les bords.
      let r = 0, g = 0, b = 0;
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
        const c = color((x + (i + .5) / 3) / size, (y + (j + .5) / 3) / size); r += c[0]; g += c[1]; b += c[2];
      }
      const o = y * (size * 3 + 1) + 1 + x * 3;
      raw[o] = r / 9; raw[o + 1] = g / 9; raw[o + 2] = b / 9;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

// Point dans un polygone (règle du nombre de croisements).
function inPoly(px, py, P) {
  let inside = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
// Cube isométrique centré : sommet du haut, deux côtés.
const c = .5, s = .22, k = Math.cos(Math.PI / 6) * s;
const top = [[c, c - s], [c + k, c - s / 2], [c, c], [c - k, c - s / 2]];
const right = [[c, c], [c + k, c - s / 2], [c + k, c + s / 2], [c, c + s]];
const left = [[c, c], [c, c + s], [c - k, c + s / 2], [c - k, c - s / 2]];
const color = (x, y) => {
  if (inPoly(x, y, top)) return [255, 255, 255];
  if (inPoly(x, y, right)) return [196, 204, 213];
  if (inPoly(x, y, left)) return [141, 153, 166];
  if (Math.hypot(x - .78, y - .24) < .055) return [255, 79, 31];
  return [18, 21, 25];
};

mkdirSync('icons', { recursive: true });
for (const [name, n] of [['icon-192.png', 192], ['icon-512.png', 512], ['apple-touch-icon.png', 180]]) {
  writeFileSync('icons/' + name, png(n, color));
  console.log('icons/' + name);
}
