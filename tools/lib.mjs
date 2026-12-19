// Pustaka bersama untuk skrip pembuat banner: token warna, font Outfit, helper teks, elemen brand, dan pembungkus SVG.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import opentype from "opentype.js";

export const DIR = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(DIR, "..", "assets");
export const SRC = path.join(DIR, "src");

// ---------- token: sama dengan tema gelap website ----------
export const C = {
  bg: "#141414", card: "#181818", line: "#2a2a2a", tone: "#232326",
  white: "#FFFFFF", muted: "#9A9AA3", dim: "#6B6B73", cyan: "#01D2F0", blue: "#0116E9",
};

// ---------- font Outfit: diukur dengan opentype.js, ditanam sebagai woff2 ----------
export async function loadFont(w) {
  const woff = await readFile(path.join(DIR, "fonts", `outfit-latin-${w}-normal.woff`));
  const woff2 = await readFile(path.join(DIR, "fonts", `outfit-latin-${w}-normal.woff2`));
  const ab = woff.buffer.slice(woff.byteOffset, woff.byteOffset + woff.byteLength);
  return { font: opentype.parse(ab), b64: woff2.toString("base64"), weight: w };
}
export const F = { light: await loadFont(300), reg: await loadFont(400), med: await loadFont(500), semi: await loadFont(600) };
export const FAMILY = { light: "OLight", reg: "OReg", med: "OMed", semi: "OSemi" };
export const TRACK = { light: -0.02, reg: -0.005, med: 0, semi: 0 };

export const width = (t, f, size, track = TRACK[f]) => F[f].font.getAdvanceWidth(String(t), size) + track * size * Math.max(0, String(t).length - 1);
export const fit = (t, f, max, maxW, min = 10) => { let s = max; while (s > min && width(t, f, s) > maxW) s -= 1; return s; };
export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export function wrap(t, f, size, maxW) {
  const out = []; let line = "";
  for (const word of String(t).split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (width(next, f, size) <= maxW || !line) line = next; else { out.push(line); line = word; }
  }
  if (line) out.push(line);
  return out;
}
export function text(x, y, str, { f = "reg", size = 18, fill = C.white, anchor = "start", opacity = 1, track = TRACK[f] } = {}) {
  return `<text x="${x}" y="${y}" font-family="${FAMILY[f]}" font-size="${size}" letter-spacing="${(track * size).toFixed(2)}" fill="${fill}"${anchor !== "start" ? ` text-anchor="${anchor}"` : ""}${opacity !== 1 ? ` fill-opacity="${opacity}"` : ""}>${esc(str)}</text>`;
}
export const label = (x, y, str, o = {}) => text(x, y, String(str).toUpperCase(), { f: "med", size: 13, track: 0.14, fill: C.dim, ...o });
export const rect = (x, y, w, h, fill, rx = 0, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"${extra}/>`;

// ---------- elemen brand ----------
export const WM = JSON.parse(await readFile(path.join(SRC, "wordmark.json"), "utf8"));
export const wordmark = (x, y, w, fill) => `<g transform="translate(${x} ${y}) scale(${(w / WM.viewBox[0]).toFixed(5)})" fill="${fill}">${WM.paths.map((d) => `<path d="${d}"/>`).join("")}</g>`;
export const diamondGrad = (x, y, h) => {
  const w = (h * 2) / 3;
  return `<path d="M${x + w / 2} ${y}L${x + w} ${y + h / 2}L${x + w / 2} ${y + h}L${x} ${y + h / 2}Z" fill="url(#dg)"/>`;
};
export async function letter(ch) {
  const s = await readFile(path.join(SRC, "letters", `${ch}.svg`), "utf8");
  return [...s.matchAll(/<path[^>]*\sd="([^"]+)"/g)].map((m) => m[1]);
}
export const LETTER = { d: await letter("d"), i: await letter("i"), m: await letter("m"), a: await letter("a"), s: await letter("s") };
export const letterG = (ch, x, y, size, fill) =>
  `<g transform="translate(${x} ${y}) scale(${(size / 140).toFixed(4)})" fill="${fill}">${LETTER[ch].map((d) => `<path d="${d}"/>`).join("")}</g>`;

export function svg(w, h, body, title, { rx = 28, clipD = "", css = "" } = {}) {
  const faces = Object.entries(FAMILY)
    .map(([k, fam]) => `@font-face{font-family:${fam};font-weight:${F[k].weight};src:url(data:font/woff2;base64,${F[k].b64}) format("woff2");}`)
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<defs>
<linearGradient id="dg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.blue}"/></linearGradient>
<clipPath id="card">${clipD ? `<path d="${clipD}"/>` : `<rect width="${w}" height="${h}" rx="${rx}"/>`}</clipPath>
</defs>
<style>${faces}${css}</style>
<g clip-path="url(#card)">
${rect(0, 0, w, h, C.bg)}
${body}
</g>
</svg>`;
}

