// Membuat banner SVG untuk README profil, bergaya website dimsporf.vercel.app/v2, lengkap dengan animasi masuk.
// Jalankan sekali setelah mengubah teks atau desain:  cd tools && npm install && npm run build
// Hasilnya ke ../assets/*.svg. Heatmap kontribusi dibuat terpisah oleh contrib.mjs (diperbarui tiap hari oleh GitHub Actions).
// BANNER_STATIC=1 node build.mjs  -> tanpa animasi (untuk screenshot).
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { OUT, SRC, C, width, fit, wrap, text, label, rect, wordmark, diamondGrad, letterG, svg, anim, resetAnim } from "./lib.mjs";

// Cappu: SVG animasi (CSS keyframes) dari website; isinya disisipkan apa adanya sebagai <svg> bersarang di hero
const CAPPU = (await readFile(path.join(SRC, "cappu.svg"), "utf8")).replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");

// ---------- hero: mengikuti halaman Home ----------
function hero() {
  resetAnim();
  const w = 880, h = 430;
  let b = anim(wordmark(480, 70, 1000, C.tone), "fade", 0);   // tekstur wordmark raksasa, terpotong tepi kanan
  b += anim(wordmark(48, 40, 104, C.white));
  b += anim(text(48, 124, "UX research  ·  UI design  ·  Web development", { f: "med", size: 15, fill: C.dim, track: 0 }));
  const h1 = ["Research-led", "product design"];
  const s1 = Math.min(...h1.map((l) => fit(l, "light", 66, 470)));
  const base = 188, lh = s1 + 6;
  h1.forEach((l, i) => { b += anim(text(46, base + i * lh, l, { f: "light", size: s1, fill: C.white })); });
  const para = wrap("Good interfaces start with good questions. I research how people actually behave, design the experience around what I learn, and build it in code.", "reg", 18, 440);
  para.forEach((l, i) => { b += anim(text(48, base + lh + 52 + i * 28, l, { f: "reg", size: 18, fill: C.muted })); });
  b += anim(diamondGrad(780, 118, 78), "pop", 0.75);          // diamond gradient brand, tepi kanannya 48 px dari tepi kartu
  // Cappu setengah badan, seperti di website: kanvas 600x600 dengan seperempat bagian bawah terpotong tepi kartu.
  // Ia naik dari tepi bawah ("peek"), lalu animasi lambaiannya sendiri berjalan.
  const cs = 360, lift = 14;
  b += anim(`<svg x="500" y="${h - cs * 0.75 - lift}" width="${cs}" height="${cs}" viewBox="0 0 600 600" fill="none" overflow="visible">${CAPPU}</svg>`, "peek", 0.55);
  return svg(w, h, b, "Ahmad Dimas. Research-led product design: UX research, UI design and web development.");
}

// ---------- judul bagian ----------
function heading(eyebrow, title, alt) {
  resetAnim();
  const w = 880, h = 150;
  // blok teks (eyebrow + judul) setinggi ~75 px dipusatkan vertikal: margin atas = bawah (37,5 px).
  // Diamond sejajar tengah blok, tepi kanannya 48 px dari tepi, sama dengan margin kiri teks.
  let b = anim(label(48, 47, eyebrow, { fill: C.dim }));
  b += anim(text(46, 103, title, { f: "light", size: fit(title, "light", 48, 704), fill: C.white }));
  b += anim(diamondGrad(800, 51, 48), "pop", 0.3);
  return svg(w, h, b, alt || `${eyebrow}. ${title}`);
}

// ---------- kartu karya ----------
// idx: urutan kartu (0..2) supaya ketiga kartu yang berdampingan muncul bergantian
async function workCard(file, title, tags, alt, idx = 0) {
  resetAnim();
  const w = 560, h = 466, d0 = idx * 0.12;
  const img = (await readFile(path.join(SRC, "covers", file))).toString("base64");
  let b = anim(rect(0.5, 0.5, w - 1, h - 1, C.card, 24, ` stroke="${C.line}"`), "fade", d0);
  b += `<clipPath id="ci"><rect x="16" y="16" width="528" height="297" rx="14"/></clipPath>`;
  b += anim(`<image href="data:image/webp;base64,${img}" x="16" y="16" width="528" height="297" clip-path="url(#ci)" preserveAspectRatio="xMidYMid slice"/>`, "rise", d0 + 0.05);
  b += anim(text(28, 376, title, { f: "med", size: fit(title, "med", 38, 504), fill: C.white }), "rise", d0 + 0.2);
  b += anim(text(28, 420, tags, { f: "reg", size: fit(tags, "reg", 23, 504), fill: C.muted, track: 0 }), "rise", d0 + 0.28);
  return svg(w, h, b, alt, { rx: 24 });
}

// ---------- Approach: alur lima langkah, satu huruf logo per langkah ----------
function approach() {
  resetAnim();
  const w = 880, pad = 48, gap = 14, n = 5, m = 38;          // m: margin atas = bawah (sama dengan banner judul)
  const cw = (w - pad * 2 - gap * (n - 1)) / n, ch = 218;
  const lineY = 150, cy = 182, h = cy + ch + m;
  let b = anim(label(pad, m + 9, "Approach", { fill: C.dim }));
  b += anim(text(pad - 2, m + 65, "From question to shipped screen", { f: "light", size: fit("From question to shipped screen", "light", 48, 784), fill: C.white }));
  // garis alur menyapu dari kiri; lalu diamond per langkah muncul berurutan, langkah terakhir ("shipped") bergradient
  b += anim(rect(pad, lineY, w - pad * 2, 1, C.line), "sweep", 0.2);
  const steps = [
    ["d", ["UX", "research"], "Interviews, surveys and usability tests"],
    ["i", ["UX", "design"], "User flows, structure and prototypes"],
    ["m", ["UI", "design"], "Visual systems and polished interfaces"],
    ["a", ["Web", "engineering"], "Laravel, JavaScript and PostgreSQL"],
    ["s", ["Brand", "identity"], "Logo, color and typography systems"],
  ];
  steps.forEach(([lt, lines, kw], i) => {
    const x = pad + i * (cw + gap), last = i === n - 1;
    const dh = 22, dw = (dh * 2) / 3, t0 = 0.4 + i * 0.12;
    const mask = rect(x + 18 - 3, lineY - dh / 2 - 3, dw + 6, dh + 6, C.bg);   // potong garis di belakang diamond
    const mark = last
      ? diamondGrad(x + 18, lineY - dh / 2, dh)
      : `<path d="M${x + 18 + dw / 2} ${lineY - dh / 2}L${x + 18 + dw} ${lineY}L${x + 18 + dw / 2} ${lineY + dh / 2}L${x + 18} ${lineY}Z" fill="${C.dim}"/>`;
    b += anim(mask + mark, "pop", t0);
    b += `<clipPath id="cc${i}"><rect x="${x}" y="${cy}" width="${cw}" height="${ch}" rx="20"/></clipPath>`;
    let card = rect((x + 0.5).toFixed(1), cy + 0.5, (cw - 1).toFixed(1), ch - 1, C.card, 20, ` stroke="${C.line}"`);
    card += `<g clip-path="url(#cc${i})">${letterG(lt, x + cw - 138 * 0.86, cy + ch - 138 + 16, 138, "#292930")}</g>`;
    // kata kunci di atas, judul di bawah
    wrap(kw, "reg", 14, cw - 36).forEach((l, k) => { card += text(x + 18, cy + 36 + k * 20, l, { f: "reg", size: 14, fill: C.muted, track: 0 }); });
    const sz = Math.min(...lines.map((l) => fit(l, "med", 23, cw - 36)));
    lines.forEach((l, k) => { card += text(x + 18, cy + ch - 52 + k * (sz + 6), l, { f: "med", size: sz, fill: C.white }); });
    b += anim(card, "rise", t0 + 0.05);
  });
  return svg(w, h, b, "Approach: from question to shipped screen. UX research, UX design, UI design, web engineering and brand identity.");
}

// ---------- penutup: mengikuti halaman Contact ----------
function contact() {
  resetAnim();
  const w = 880, h = 380, pad = 48;
  let b = anim(wordmark(430, 150, 820, C.tone), "fade", 0);
  b += anim(diamondGrad(800, 30, 70), "pop", 0.5);
  const l1 = "Have a project", l2a = "in m", l2b = "ind?";
  b += anim(text(pad - 2, 112, l1, { f: "light", size: 58, fill: C.white }));
  b += anim(text(pad - 2, 178, l2a, { f: "light", size: 58, fill: C.white }) + text(pad - 2 + width(l2a, "light", 58) + 2, 178, l2b, { f: "light", size: 58, fill: C.dim }));
  b += anim(rect(pad, 226, w - pad * 2, 1, C.line), "sweep", 0.3);
  b += anim(wordmark(pad, 262, 104, C.white), "rise", 0.45);
  const cols = [["Location", "East Java, Indonesia", 300], ["Email", "ahmaddimas.me@gmail.com", 540]];
  cols.forEach(([l, v, x], i) => {
    b += anim(text(x, 276, l, { f: "semi", size: 16, fill: C.white, track: 0 }) + text(x, 308, v, { f: "reg", size: 16, fill: C.muted, track: 0 }), "rise", 0.55 + i * 0.1);
  });
  return svg(w, h, b, "Have a project in mind? Ahmad Dimas, East Java, Indonesia, ahmaddimas.me@gmail.com.");
}

// ---------- tulis ----------
await mkdir(OUT, { recursive: true });
const out = {
  "hero.svg": hero(),
  "h-work.svg": heading("Selected work", "Case studies, not screenshots"),
  "work-sdgs.svg": await workCard("sdgs-litabmas.webp", "SDGs in LITABMAS", "Feature design  ·  Research  ·  UX  ·  UI", "SDGs in LITABMAS: feature design case study", 0),
  "work-redesign.svg": await workCard("redesign-litabmas.webp", "Redesign LITABMAS", "Dashboard redesign  ·  UX  ·  UI", "Redesign LITABMAS: dashboard redesign case study", 1),
  "work-cappu.svg": await workCard("cappu-mascot.webp", "Cappu Mascot Guideline", "Mascot guideline  ·  Brand  ·  UI", "Cappu Mascot Guideline: mascot and brand guideline", 2),
  "approach.svg": approach(),
  "h-about.svg": heading("About me", "Curious first, designer second"),
  "contact.svg": contact(),
};
for (const [name, content] of Object.entries(out)) await writeFile(path.join(OUT, name), content);
console.log(`Dibuat ${Object.keys(out).length} banner -> ${OUT}`);
