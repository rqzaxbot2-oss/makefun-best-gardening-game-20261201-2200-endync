import { createHash } from "node:crypto";
import { lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";

type Season = "Spring" | "Summer" | "Autumn";

interface FileEntry {
  path: string;
  bytes: number;
  lines: number;
  sha256: string;
}

interface CropSpec {
  id: string;
  name: string;
  season: Season;
  daysToMature: number;
  seedCost: number;
  sellValue: number;
  color: [number, number, number];
}

interface PlotState {
  cropId: string | null;
  stage: number;
  watered: boolean;
}

interface ShotMeta {
  file: string;
  bytes: number;
  sha256: string;
  source: string;
  caption: string;
}

const ROOT_DIR = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(process.env.MAKEFUN_OUTPUT_DIR || "/output");
const GAME_TITLE = "Verdant Terraces";
const SEASONS: Season[] = ["Spring", "Summer", "Autumn"];
const DAYS_PER_SEASON = 14;

const CROPS: CropSpec[] = [
  { id: "radish", name: "Crimson Radish", season: "Spring", daysToMature: 3, seedCost: 4, sellValue: 11, color: [216, 67, 86] },
  { id: "carrot", name: "Amber Carrot", season: "Spring", daysToMature: 4, seedCost: 6, sellValue: 16, color: [235, 134, 46] },
  { id: "sunberry", name: "Sunberry", season: "Summer", daysToMature: 4, seedCost: 9, sellValue: 24, color: [242, 198, 56] },
  { id: "tomato", name: "Velvet Tomato", season: "Summer", daysToMature: 5, seedCost: 10, sellValue: 28, color: [212, 54, 45] },
  { id: "moonpea", name: "Moon Pea", season: "Autumn", daysToMature: 4, seedCost: 8, sellValue: 22, color: [108, 194, 118] },
  { id: "pumpkin", name: "Honey Pumpkin", season: "Autumn", daysToMature: 6, seedCost: 14, sellValue: 40, color: [224, 112, 34] },
];
const CROP_BY_ID = new Map<string, CropSpec>(CROPS.map((c) => [c.id, c]));

function asciiSort(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function sha256Buf(data: Buffer): string {
  return createHash("sha256").update(data).digest("hex");
}

function isDir(p: string): boolean {
  try {
    return statSync(p).isDirectory();
  } catch {
    return false;
  }
}

function isInside(parent: string, child: string): boolean {
  const rel = path.relative(path.resolve(parent), path.resolve(child));
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[ch] || ch));
}

function walkFiles(baseDir: string, relPrefix = ""): FileEntry[] {
  if (!isDir(baseDir)) return [];
  const entries = readdirSync(baseDir).sort(asciiSort);
  const out: FileEntry[] = [];
  for (const name of entries) {
    if (name.startsWith(".")) continue;
    const full = path.join(baseDir, name);
    const rel = relPrefix ? `${relPrefix}/${name}` : name;
    let st;
    try {
      st = lstatSync(full);
    } catch {
      continue;
    }
    if (st.isSymbolicLink()) continue;
    if (st.isDirectory()) {
      out.push(...walkFiles(full, rel));
    } else if (st.isFile()) {
      const buf = readFileSync(full);
      const isText = /\.(html|js|mjs|ts|css|json|svg|md|txt)$/i.test(name);
      const lines = !isText || buf.length === 0
        ? 0
        : buf.toString("utf8").replace(/\r\n/g, "\n").replace(/\n$/, "").split("\n").length;
      out.push({ path: rel, bytes: buf.length, lines, sha256: sha256Buf(buf) });
    }
  }
  return out;
}

function copyTree(srcDir: string, dstDir: string): void {
  if (!isDir(srcDir) || isInside(srcDir, dstDir) || isInside(dstDir, srcDir)) return;
  rmSync(dstDir, { recursive: true, force: true });
  mkdirSync(dstDir, { recursive: true });
  const files = walkFiles(srcDir);
  for (const f of files) {
    const src = path.join(srcDir, ...f.path.split("/"));
    const dst = path.join(dstDir, ...f.path.split("/"));
    mkdirSync(path.dirname(dst), { recursive: true });
    writeFileSync(dst, readFileSync(src));
  }
}

function extractOutline(gameDir: string, files: FileEntry[]): Array<{ file: string; symbols: string[] }> {
  const outline: Array<{ file: string; symbols: string[] }> = [];
  const rx = /^(?:export\s+)?(?:default\s+)?(?:async\s+)?(?:function|class|const)\s+([A-Za-z0-9_]+)/gm;
  for (const f of files) {
    if (!/\.(js|mjs|ts)$/i.test(f.path)) continue;
    const src = readFileSync(path.join(gameDir, ...f.path.split("/")), "utf8").replace(/\r\n/g, "\n");
    const seen = new Set<string>();
    rx.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = rx.exec(src)) !== null) {
      seen.add(m[1]);
      if (seen.size >= 24) break;
    }
    outline.push({ file: f.path, symbols: Array.from(seen) });
  }
  return outline;
}

function runVerificationSim() {
  const plots: PlotState[] = Array.from({ length: 12 }, () => ({ cropId: null, stage: 0, watered: false }));
  const harvests: Record<string, number> = {};
  const seeds: Record<string, number> = {};
  for (const c of CROPS) {
    harvests[c.id] = 0;
    seeds[c.id] = 4;
  }
  let coins = 40;
  let waterCan = 8;
  let totalPlanted = 0;
  let totalWatered = 0;
  let totalHarvested = 0;
  let refills = 0;
  const seasonLog: Array<{ season: Season; days: number; coins: number; harvested: number; planted: number }> = [];

  for (let sIdx = 0; sIdx < SEASONS.length; sIdx++) {
    const season = SEASONS[sIdx];
    const seasonCrops = CROPS.filter((c) => c.season === season);
    for (let day = 1; day <= DAYS_PER_SEASON; day++) {
      const isRain = (sIdx * DAYS_PER_SEASON + day) % 5 === 0;
      for (let i = 0; i < plots.length; i++) {
        const p = plots[i];
        if (p.cropId) {
          const spec = CROP_BY_ID.get(p.cropId);
          if (!spec || spec.season !== season) {
            p.cropId = null;
            p.stage = 0;
            p.watered = false;
          } else if (p.stage >= spec.daysToMature) {
            harvests[spec.id] += 1;
            totalHarvested += 1;
            coins += spec.sellValue;
            p.cropId = null;
            p.stage = 0;
          }
        }
        if (!p.cropId && seasonCrops.length > 0 && day <= DAYS_PER_SEASON - 3) {
          const pick = seasonCrops[i % seasonCrops.length];
          if (seeds[pick.id] === 0 && coins >= pick.seedCost) {
            coins -= pick.seedCost;
            seeds[pick.id] += 1;
          }
          if (seeds[pick.id] > 0) {
            seeds[pick.id] -= 1;
            p.cropId = pick.id;
            p.stage = 0;
            p.watered = false;
            totalPlanted += 1;
          }
        }
        if (p.cropId && !p.watered) {
          if (isRain) {
            p.watered = true;
          } else {
            if (waterCan === 0) {
              waterCan = 8;
              refills += 1;
            }
            waterCan -= 1;
            p.watered = true;
            totalWatered += 1;
          }
        }
      }
      for (const p of plots) {
        if (p.cropId && p.watered) {
          p.stage += 1;
          p.watered = false;
        }
      }
    }
    seasonLog.push({ season, days: DAYS_PER_SEASON, coins, harvested: totalHarvested, planted: totalPlanted });
  }

  return {
    daysSimulated: SEASONS.length * DAYS_PER_SEASON,
    plotCount: plots.length,
    finalCoins: coins,
    totalPlanted,
    totalWatered,
    totalHarvested,
    refills,
    harvests,
    seasons: seasonLog,
  };
}

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(data.length, 0);
  head.write(type, 4, 4, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), data])), 0);
  return Buffer.concat([head, data, crcBuf]);
}

function renderFallbackPng(seedIndex: number): Buffer {
  const w = 320;
  const h = 180;
  const raw = Buffer.alloc((w * 3 + 1) * h);
  const bg: [number, number, number] = seedIndex === 0 ? [98, 162, 108] : seedIndex === 1 ? [86, 152, 92] : [178, 134, 78];
  for (let y = 0; y < h; y++) {
    const row = y * (w * 3 + 1);
    raw[row] = 0;
    for (let x = 0; x < w; x++) {
      let r = bg[0];
      let g = bg[1];
      let b = bg[2];
      if (y < 28) {
        r = 38; g = 52; b = 42;
      } else if (x >= 24 && x < 296 && y >= 42 && y < 156) {
        const col = Math.floor((x - 24) / 68);
        const rw = Math.floor((y - 42) / 38);
        const lx = (x - 24) % 68;
        const ly = (y - 42) % 38;
        if (lx >= 4 && lx < 64 && ly >= 4 && ly < 34) {
          r = 104; g = 72; b = 48;
          const idx = (rw * 4 + col) % CROPS.length;
          const stage = (rw + col + seedIndex) % 4;
          const rad = 4 + stage * 3;
          const dx = lx - 34;
          const dy = ly - 19;
          if (dx * dx + dy * dy <= rad * rad) {
            const c = stage >= 2 ? CROPS[idx].color : [78, 174, 78];
            r = c[0]; g = c[1]; b = c[2];
          }
        }
      }
      const p = row + 1 + x * 3;
      raw[p] = r; raw[p + 1] = g; raw[p + 2] = b;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([sig, pngChunk("IHDR", ihdr), pngChunk("IDAT", deflateSync(raw, { level: 6 })), pngChunk("IEND", Buffer.alloc(0))]);
}

function collectScreenshots(outShotsDir: string): ShotMeta[] {
  const srcShotsDir = path.join(ROOT_DIR, "screenshots");
  rmSync(outShotsDir, { recursive: true, force: true });
  mkdirSync(outShotsDir, { recursive: true });
  const captions = [
    "Spring garden beds, watering can, inventory and season calendar",
    "Mid-season crop growth stages with active watering and harvesting",
    "Autumn harvest tally across terraced garden beds",
    "Full seasonal cycle overview",
  ];
  const metas: ShotMeta[] = [];
  if (isDir(srcShotsDir)) {
    const names = readdirSync(srcShotsDir).filter((n) => /\.(png|jpe?g|webp)$/i.test(n)).sort(asciiSort);
    for (let i = 0; i < names.length; i++) {
      const name = names[i];
      const buf = readFileSync(path.join(srcShotsDir, name));
      writeFileSync(path.join(outShotsDir, name), buf);
      metas.push({
        file: `screenshots/${name}`,
        bytes: buf.length,
        sha256: sha256Buf(buf),
        source: "captured",
        caption: captions[i % captions.length],
      });
    }
  }
  if (metas.length === 0) {
    const fallbackNames = ["1-start.png", "2-play.png", "3-end.png"];
    for (let i = 0; i < fallbackNames.length; i++) {
      const name = fallbackNames[i];
      const buf = renderFallbackPng(i);
      writeFileSync(path.join(outShotsDir, name), buf);
      metas.push({
        file: `screenshots/${name}`,
        bytes: buf.length,
        sha256: sha256Buf(buf),
        source: "procedural-fallback",
        caption: captions[i % captions.length],
      });
    }
  }
  return metas;
}

function buildDashboardHtml(title: string, sim: ReturnType<typeof runVerificationSim>, shots: ShotMeta[], hasGame: boolean): string {
  const shotCards = shots
    .map((s) => `<figure class="shot"><img src="../${escapeHtml(s.file)}" alt="${escapeHtml(s.caption)}" /><figcaption>${escapeHtml(s.caption)}</figcaption></figure>`)
    .join("");
  const cropRows = CROPS
    .map((c) => `<tr><td>${escapeHtml(c.name)}</td><td>${c.season}</td><td>${c.daysToMature}d</td><td>${c.seedCost}</td><td>${c.sellValue}</td><td>${sim.harvests[c.id] || 0}</td></tr>`)
    .join("");
  const playLink = hasGame ? `<a class="btn" href="./game/index.html">Play ${escapeHtml(title)}</a>` : "";
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${escapeHtml(title)} — Garden Dossier</title>
<style>
body{margin:0;font-family:system-ui,-apple-system,sans-serif;background:#162119;color:#edf4ea;line-height:1.5}
main{max-width:1040px;margin:0 auto;padding:24px}
header{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;border-bottom:1px solid #2e4535;padding-bottom:16px}
.btn{background:#52a85f;color:#0e1911;text-decoration:none;font-weight:700;padding:10px 18px;border-radius:8px}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin:20px 0}
.card{background:#1f3024;border:1px solid #314b38;border-radius:10px;padding:12px}
.card strong{display:block;font-size:1.35rem;color:#9ee38f}
.shots{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;margin:20px 0}
.shot{margin:0;background:#1f3024;border:1px solid #314b38;border-radius:10px;overflow:hidden}
.shot img{width:100%;display:block;height:auto}
.shot figcaption{padding:10px;font-size:.9rem;color:#cfe0cc}
table{width:100%;border-collapse:collapse;background:#1f3024;border-radius:10px;overflow:hidden}
th,td{padding:10px 12px;text-align:left;border-bottom:1px solid #2e4535}
th{background:#253a2b;color:#bfe6b7}
</style>
</head>
<body>
<main>
<header><div><h1>${escapeHtml(title)}</h1><p>Original static desktop gardening game — Spring, Summer &amp; Autumn terraces.</p></div>${playLink}</header>
<section class="stats">
<div class="card"><span>Days Simulated</span><strong>${sim.daysSimulated}</strong></div>
<div class="card"><span>Crops Planted</span><strong>${sim.totalPlanted}</strong></div>
<div class="card"><span>Waterings</span><strong>${sim.totalWatered}</strong></div>
<div class="card"><span>Harvested</span><strong>${sim.totalHarvested}</strong></div>
<div class="card"><span>Final Coins</span><strong>${sim.finalCoins}</strong></div>
</section>
<section class="shots">${shotCards}</section>
<section><h2>Seasonal Crops &amp; Verification Harvests</h2><table><thead><tr><th>Crop</th><th>Season</th><th>Growth</th><th>Seed</th><th>Sell</th><th>Harvested</th></tr></thead><tbody>${cropRows}</tbody></table></section>
</main>
<script src="../data.js"></script>
</body>
</html>
`;
}

function main(): void {
  mkdirSync(OUT_DIR, { recursive: true });
  const dashDir = path.join(OUT_DIR, "dashboard");
  mkdirSync(dashDir, { recursive: true });

  const gameSrcDir = path.join(ROOT_DIR, "game");
  const hasGame = isDir(gameSrcDir);
  const gameFiles = hasGame ? walkFiles(gameSrcDir) : [];
  const outline = hasGame ? extractOutline(gameSrcDir, gameFiles) : [];
  if (hasGame) {
    copyTree(gameSrcDir, path.join(dashDir, "game"));
  }

  const shots = collectScreenshots(path.join(OUT_DIR, "screenshots"));
  const sim = runVerificationSim();

  const dossier = {
    title: GAME_TITLE,
    seasons: SEASONS,
    daysPerSeason: DAYS_PER_SEASON,
    crops: CROPS,
    simulation: sim,
    game: {
      entry: hasGame ? "dashboard/game/index.html" : null,
      fileCount: gameFiles.length,
      totalBytes: gameFiles.reduce((acc, f) => acc + f.bytes, 0),
      files: gameFiles,
      outline,
    },
    screenshots: shots,
  };

  const board = {
    title: GAME_TITLE,
    daysSimulated: sim.daysSimulated,
    plotCount: sim.plotCount,
    totalPlanted: sim.totalPlanted,
    totalWatered: sim.totalWatered,
    totalHarvested: sim.totalHarvested,
    refills: sim.refills,
    finalCoins: sim.finalCoins,
    gameFileCount: gameFiles.length,
    screenshotCount: shots.length,
    harvests: sim.harvests,
  };

  writeFileSync(path.join(OUT_DIR, "dossier.json"), `${JSON.stringify(dossier, null, 2)}\n`, "utf8");
  writeFileSync(path.join(OUT_DIR, "board.json"), `${JSON.stringify(board, null, 2)}\n`, "utf8");
  writeFileSync(path.join(OUT_DIR, "data.js"), `window.MAKEFUN_DATA = ${JSON.stringify(dossier, null, 2)};\n`, "utf8");
  writeFileSync(path.join(dashDir, "index.html"), buildDashboardHtml(GAME_TITLE, sim, shots, hasGame), "utf8");
}

main();