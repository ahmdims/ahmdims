// Heatmap kontribusi 12 bulan terakhir, bergaya brand DIMAS. Diperbarui tiap hari oleh .github/workflows/contrib.yml.
// Pakai:  GITHUB_TOKEN=... node contrib.mjs        data asli dari GitHub GraphQL API
//         node contrib.mjs --demo                  data contoh untuk menyetel desain tanpa token
//         CONTRIB_STATIC=1 node contrib.mjs ...    matikan animasi (untuk screenshot)
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { OUT, C, width, text, label, rect, svg, anim, resetAnim } from "./lib.mjs";

const LOGIN = "ahmdims";
const DEMO = process.argv.includes("--demo");
const fmt = (n) => Number(n).toLocaleString("en-US");
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// ---------- data ----------
async function fetchCalendar() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("Set GITHUB_TOKEN (atau jalankan dengan --demo).");
  const query = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount weekday}}}}}}`;
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json", "User-Agent": "ahmdims-contrib" },
    body: JSON.stringify({ query, variables: { login: LOGIN } }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(`GitHub API error: ${JSON.stringify(json.errors || json)}`);
  return json.data.user.contributionsCollection.contributionCalendar;
}
function demoCalendar() {
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const end = new Date(Date.UTC(2026, 11, 19)), start = new Date(end); start.setUTCDate(start.getUTCDate() - 364);
  start.setUTCDate(start.getUTCDate() - start.getUTCDay());
  const weeks = []; let week = [], total = 0;
  for (const t = new Date(start); t <= end; t.setUTCDate(t.getUTCDate() + 1)) {
    const wd = t.getUTCDay(), c = rnd() < (wd === 0 || wd === 6 ? 0.25 : 0.7) ? Math.round(rnd() * 14) : 0;
    total += c; week.push({ date: t.toISOString().slice(0, 10), contributionCount: c, weekday: wd });
    if (wd === 6) { weeks.push({ contributionDays: week }); week = []; }
  }
  if (week.length) weeks.push({ contributionDays: week });
  return { totalContributions: total, weeks };
}

// ---------- warna: dari abu tonal ke Blue lalu Cyan brand ----------
const LEVEL = ["#232326", "#141D7E", C.blue, "#017DED", C.cyan];
const levelOf = (count, q) => (count === 0 ? 0 : count <= q[0] ? 1 : count <= q[1] ? 2 : count <= q[2] ? 3 : 4);

// ---------- kartu ----------
function card(cal) {
  const w = 880, pad = 48, m = 38, n = cal.weeks.length;
  const cell = 11, gap = (w - pad * 2 - n * cell) / (n - 1);
  const gx0 = pad, gy0 = 156, step = cell + gap;
  const days = cal.weeks.flatMap((x) => x.contributionDays);
  const nz = days.map((d) => d.contributionCount).filter((c) => c > 0).sort((a, b) => a - b);
  const pick = (p) => nz[Math.min(nz.length - 1, Math.floor(nz.length * p))] ?? 1;
  const q = [pick(0.25), pick(0.5), pick(0.75)];

  resetAnim();
  let b = anim(label(pad, m + 9, "Contributions", { fill: C.dim }));
  const num = fmt(cal.totalContributions);
  b += anim(text(pad - 2, 112, num, { f: "light", size: 64, fill: C.white }) + text(pad + width(num, "light", 64) + 14, 112, "in the last 12 months", { f: "reg", size: 18, fill: C.muted, track: 0 }));

  // legenda kanan: Less [5 kotak] More
  const lx = w - pad, ly = m + 9;
  let leg = "";
  let x = lx - width("More", "reg", 12, 0);
  leg += text(lx, ly, "More", { f: "reg", size: 12, fill: C.dim, anchor: "end", track: 0 });
  x -= 10;
  for (let i = 4; i >= 0; i--) { x -= cell; leg += rect(x, ly - 10, cell, cell, LEVEL[i], 3); x -= 4; }
  leg += text(x - 6, ly, "Less", { f: "reg", size: 12, fill: C.dim, anchor: "end", track: 0 });
  b += anim(leg);

  // label bulan: di kolom tempat bulan berganti, minimal berjarak 3 kolom
  let lastCol = -9, lastMonth = -1, months = "";
  cal.weeks.forEach((wk, i) => {
    const d = wk.contributionDays[0]; if (!d) return;
    const mo = Number(d.date.slice(5, 7)) - 1;
    if (mo !== lastMonth && i - lastCol >= 3 && !(i === 0 && Number(d.date.slice(8, 10)) > 20)) {
      months += text((gx0 + i * step).toFixed(1), 142, MON[mo], { f: "reg", size: 12, fill: C.dim, track: 0 });
      lastCol = i;
    }
    lastMonth = mo;
  });

  b += anim(months, "fade", 0.25);
  // kotak: satu grup per minggu supaya bisa muncul bertahap dari kiri ke kanan
  cal.weeks.forEach((wk, i) => {
    let g = "";
    for (const d of wk.contributionDays) {
      g += rect((gx0 + i * step).toFixed(1), (gy0 + d.weekday * step).toFixed(1), cell, cell, LEVEL[levelOf(d.contributionCount, q)], 3);
    }
    b += `<g class="col" style="animation-delay:${(0.3 + i * 0.016).toFixed(3)}s">${g}</g>`;
  });

  const gridBottom = gy0 + 6 * step + cell;
  const fy = Math.round(gridBottom + 42), h = fy + m;
  const first = cal.weeks[0].contributionDays[0].date, last = cal.weeks.at(-1).contributionDays.at(-1).date;
  const fmtD = (s) => `${Number(s.slice(8, 10))} ${MON[Number(s.slice(5, 7)) - 1].toUpperCase()} ${s.slice(0, 4)}`;
  b += anim(text(pad, fy, `GITHUB.COM/${LOGIN.toUpperCase()}`, { f: "med", size: 12, track: 0.14, fill: C.dim }) + text(w - pad, fy, `${fmtD(first)} TO ${fmtD(last)}`, { f: "med", size: 12, track: 0.14, fill: C.dim, anchor: "end" }), "rise", 1.2);

  const css = `.col{animation:colin .6s cubic-bezier(.2,.8,.2,1) both}@keyframes colin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){.col{animation:none}}${process.env.CONTRIB_STATIC ? ".col{animation:none}" : ""}`;
  return svg(w, h, b, `GitHub contributions in the last 12 months: ${num}`, { css });
}

const cal = DEMO ? demoCalendar() : await fetchCalendar();
await mkdir(OUT, { recursive: true });
await writeFile(path.join(OUT, "contrib.svg"), card(cal));
console.log(`${DEMO ? "Demo" : "Real"} data: ${cal.totalContributions} contributions, ${cal.weeks.length} weeks -> assets/contrib.svg`);
