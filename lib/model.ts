import { createHash } from "node:crypto";

export type Season = "Spring" | "Summer" | "Autumn" | "Winter";
export type RadarMetricKey =
  | "yield"
  | "resilience"
  | "tempo"
  | "hydration"
  | "value"
  | "vitality";
export type RankingTier = "S" | "A" | "B" | "C";

export interface CultivarRecord {
  id: string;
  name: string;
  family: string;
  preferredSeason: Season;
  stage: number;
  maxStage: number;
  daysToMature: number;
  waterLevel: number;
  waterNeed: number;
  soilFertility: number;
  sunlight: number;
  baseYield: number;
  marketPrice: number;
  hardiness: number;
  flavor: number;
  harvestedCount: number;
  plantedBeds: number;
}

export interface WateringCanState {
  fill: number;
  capacity: number;
  tier: string;
}

export interface GardenInventory {
  coins: number;
  seeds: Record<string, number>;
  harvests: Record<string, number>;
}

export interface GardenSnapshot {
  version: string;
  gardenName: string;
  season: Season;
  year: number;
  day: number;
  weather: string;
  wateringCan: WateringCanState;
  inventory: GardenInventory;
  cultivars: CultivarRecord[];
}

export interface RadarAxis {
  key: RadarMetricKey;
  label: string;
  weight: number;
}

export interface RadarPoint {
  axis: RadarMetricKey;
  value: number;
  x: number;
  y: number;
}

export interface CultivarRanking {
  rank: number;
  id: string;
  name: string;
  family: string;
  preferredSeason: Season;
  inSeason: boolean;
  stage: number;
  stageLabel: string;
  score: number;
  tier: RankingTier;
  metrics: Record<RadarMetricKey, number>;
  points: RadarPoint[];
  polygon: string;
  color: string;
  status: "ready" | "thirsty" | "thriving" | "sprouting";
  projectedValue: number;
}

export interface RadarReport {
  season: Season;
  day: number;
  year: number;
  axes: RadarAxis[];
  center: { x: number; y: number; radius: number };
  entries: CultivarRanking[];
  topCultivar: CultivarRanking | null;
  averageScore: number;
  palette: string[];
}

export interface CalendarMilestone {
  day: number;
  title: string;
  effect: string;
}

export interface BoardAdvisory {
  severity: "info" | "warn" | "harvest";
  cultivarId: string;
  message: string;
}

export interface BoardIssue {
  issueId: string;
  edition: number;
  title: string;
  gardenName: string;
  season: Season;
  year: number;
  day: number;
  daysInSeason: number;
  weather: string;
  wateringCan: WateringCanState;
  inventory: GardenInventory & { seedTotal: number; harvestTotal: number };
  rankings: CultivarRanking[];
  radar: RadarReport;
  advisories: BoardAdvisory[];
  calendar: {
    season: Season;
    currentDay: number;
    daysInSeason: number;
    milestones: CalendarMilestone[];
  };
  summary: {
    cultivarCount: number;
    averageScore: number;
    topCultivarId: string | null;
    topCultivarName: string | null;
    readyToHarvest: number;
    thirstyCount: number;
  };
  digest: string;
}

export interface RadarOptions {
  cx?: number;
  cy?: number;
  radius?: number;
}

export interface BoardOptions extends RadarOptions {
  edition?: number;
  title?: string;
}

export interface DataScriptOptions {
  varName?: string;
  wrap?: boolean;
  id?: string;
}

const SEASONS: readonly Season[] = ["Spring", "Summer", "Autumn", "Winter"];
const STAGE_LABELS: readonly string[] = ["Seed", "Sprout", "Leafing", "Budding", "Ripe"];
const PALETTE: readonly string[] = [
  "#2f8f5b",
  "#d96b38",
  "#4c7ec9",
  "#b8588f",
  "#c9972c",
  "#389999",
  "#7b63c4",
  "#6e9c38",
];

export const RADAR_AXES: readonly RadarAxis[] = [
  { key: "yield", label: "Harvest Yield", weight: 0.22 },
  { key: "resilience", label: "Hardiness", weight: 0.16 },
  { key: "tempo", label: "Growth Tempo", weight: 0.14 },
  { key: "hydration", label: "Water Balance", weight: 0.16 },
  { key: "value", label: "Market Value", weight: 0.18 },
  { key: "vitality", label: "Soil Vitality", weight: 0.14 },
];

export const DEFAULT_CULTIVARS: readonly CultivarRecord[] = [
  {
    id: "sunburst-tomato",
    name: "Sunburst Heirloom Tomato",
    family: "Nightshade",
    preferredSeason: "Summer",
    stage: 4,
    maxStage: 4,
    daysToMature: 7,
    waterLevel: 76,
    waterNeed: 6,
    soilFertility: 84,
    sunlight: 90,
    baseYield: 5,
    marketPrice: 14,
    hardiness: 70,
    flavor: 92,
    harvestedCount: 12,
    plantedBeds: 3,
  },
  {
    id: "dewdrop-pea",
    name: "Dewdrop Snap Pea",
    family: "Legume",
    preferredSeason: "Spring",
    stage: 3,
    maxStage: 4,
    daysToMature: 4,
    waterLevel: 82,
    waterNeed: 5,
    soilFertility: 88,
    sunlight: 78,
    baseYield: 6,
    marketPrice: 9,
    hardiness: 82,
    flavor: 84,
    harvestedCount: 18,
    plantedBeds: 4,
  },
  {
    id: "copperleaf-radish",
    name: "Copperleaf Radish",
    family: "Root",
    preferredSeason: "Spring",
    stage: 4,
    maxStage: 4,
    daysToMature: 3,
    waterLevel: 68,
    waterNeed: 4,
    soilFertility: 79,
    sunlight: 74,
    baseYield: 7,
    marketPrice: 7,
    hardiness: 86,
    flavor: 76,
    harvestedCount: 24,
    plantedBeds: 2,
  },
  {
    id: "moonveil-lavender",
    name: "Moonveil Lavender",
    family: "Herb",
    preferredSeason: "Summer",
    stage: 2,
    maxStage: 4,
    daysToMature: 6,
    waterLevel: 62,
    waterNeed: 3,
    soilFertility: 75,
    sunlight: 88,
    baseYield: 4,
    marketPrice: 16,
    hardiness: 88,
    flavor: 85,
    harvestedCount: 9,
    plantedBeds: 2,
  },
  {
    id: "amber-squash",
    name: "Amber Crown Squash",
    family: "Cucurbit",
    preferredSeason: "Autumn",
    stage: 2,
    maxStage: 4,
    daysToMature: 9,
    waterLevel: 54,
    waterNeed: 7,
    soilFertility: 82,
    sunlight: 76,
    baseYield: 4,
    marketPrice: 20,
    hardiness: 80,
    flavor: 88,
    harvestedCount: 6,
    plantedBeds: 2,
  },
  {
    id: "frostbloom-kale",
    name: "Frostbloom Kale",
    family: "Brassica",
    preferredSeason: "Winter",
    stage: 3,
    maxStage: 4,
    daysToMature: 5,
    waterLevel: 74,
    waterNeed: 5,
    soilFertility: 80,
    sunlight: 66,
    baseYield: 5,
    marketPrice: 11,
    hardiness: 95,
    flavor: 72,
    harvestedCount: 15,
    plantedBeds: 3,
  },
  {
    id: "starlight-berry",
    name: "Starlight Blueberry",
    family: "Berry",
    preferredSeason: "Summer",
    stage: 1,
    maxStage: 4,
    daysToMature: 8,
    waterLevel: 38,
    waterNeed: 6,
    soilFertility: 86,
    sunlight: 84,
    baseYield: 6,
    marketPrice: 15,
    hardiness: 78,
    flavor: 94,
    harvestedCount: 8,
    plantedBeds: 2,
  },
  {
    id: "velvet-mint",
    name: "Velvet Moss Mint",
    family: "Herb",
    preferredSeason: "Autumn",
    stage: 4,
    maxStage: 4,
    daysToMature: 4,
    waterLevel: 80,
    waterNeed: 5,
    soilFertility: 77,
    sunlight: 70,
    baseYield: 6,
    marketPrice: 10,
    hardiness: 90,
    flavor: 82,
    harvestedCount: 20,
    plantedBeds: 2,
  },
];

const SEASON_MILESTONES: Record<Season, readonly CalendarMilestone[]> = {
  Spring: [
    { day: 5, title: "Vernal Rain", effect: "All beds restore +20 water" },
    { day: 14, title: "Seedling Market", effect: "Spring seed packs 15% off" },
    { day: 21, title: "Pollinator Bloom", effect: "Legumes and herbs +10% yield" },
    { day: 28, title: "Spring Almanac Fair", effect: "Top cultivar earns +25 coins" },
  ],
  Summer: [
    { day: 6, title: "High Solstice", effect: "Sunlight peaks for nightshades" },
    { day: 14, title: "Dry Spell Watch", effect: "Watering cans drain faster" },
    { day: 20, title: "Berry Jubilee", effect: "Berry prices rise +20%" },
    { day: 28, title: "Midsummer Judging", effect: "Cultivar rankings locked" },
  ],
  Autumn: [
    { day: 7, title: "Equinox Compost", effect: "Soil fertility improves +12" },
    { day: 15, title: "Gourd Exchange", effect: "Cucurbits and roots +15% value" },
    { day: 22, title: "Early Frost Warning", effect: "Hardiness protects tender plots" },
    { day: 28, title: "Harvest Festival", effect: "Double bonus on ripe beds" },
  ],
  Winter: [
    { day: 4, title: "Cold Frame Seal", effect: "Brassicas gain +15 resilience" },
    { day: 14, title: "hearth Seed Swap", effect: "Rare seed restock at stall" },
    { day: 21, title: "Winter Thaw", effect: "Watering efficiency improves" },
    { day: 28, title: "Year-End Ledger", effect: "Annual almanac edition published" },
  ],
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function toNum(value: unknown, fallback: number, min = -Infinity, max = Infinity): number {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  return Number.isFinite(n) ? clamp(n, min, max) : fallback;
}

function toStr(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : fallback;
}

function normalizeSeason(value: unknown, fallback: Season = "Spring"): Season {
  if (typeof value !== "string") return fallback;
  const lower = value.trim().toLowerCase();
  const match = SEASONS.find((s) => s.toLowerCase() === lower);
  return match ?? fallback;
}

function normalizeCountMap(value: unknown, fallback: Record<string, number>): Record<string, number> {
  if (!isRecord(value)) return { ...fallback };
  const result: Record<string, number> = {};
  for (const key of Object.keys(value).sort()) {
    result[key] = Math.floor(toNum(value[key], 0, 0, 99999));
  }
  return result;
}

function slugify(text: string): string {
  const slug = text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return slug || "cultivar";
}

function normalizeCultivar(raw: unknown, index: number): CultivarRecord {
  const base = DEFAULT_CULTIVARS[index % DEFAULT_CULTIVARS.length];
  if (!isRecord(raw)) return { ...base };
  const name = toStr(raw.name ?? raw.title ?? raw.cultivar, base.name);
  const id = toStr(raw.id ?? raw.key, slugify(name));
  const maxStage = Math.floor(toNum(raw.maxStage ?? raw.stages, 4, 1, 8));
  const stage = Math.floor(toNum(raw.stage ?? raw.growthStage, base.stage, 0, maxStage));
  return {
    id,
    name,
    family: toStr(raw.family ?? raw.category, base.family),
    preferredSeason: normalizeSeason(raw.preferredSeason ?? raw.season, base.preferredSeason),
    stage,
    maxStage,
    daysToMature: Math.floor(toNum(raw.daysToMature ?? raw.growDays, base.daysToMature, 1, 28)),
    waterLevel: round1(toNum(raw.waterLevel ?? raw.water ?? raw.moisture, base.waterLevel, 0, 100)),
    waterNeed: round1(toNum(raw.waterNeed ?? raw.thirst, base.waterNeed, 1, 10)),
    soilFertility: round1(toNum(raw.soilFertility ?? raw.soil ?? raw.fertility, base.soilFertility, 0, 100)),
    sunlight: round1(toNum(raw.sunlight ?? raw.sun, base.sunlight, 0, 100)),
    baseYield: round1(toNum(raw.baseYield ?? raw.yield, base.baseYield, 1, 50)),
    marketPrice: round1(toNum(raw.marketPrice ?? raw.price ?? raw.value, base.marketPrice, 1, 500)),
    hardiness: round1(toNum(raw.hardiness ?? raw.resilience, base.hardiness, 0, 100)),
    flavor: round1(toNum(raw.flavor ?? raw.quality, base.flavor, 0, 100)),
    harvestedCount: Math.floor(toNum(raw.harvestedCount ?? raw.harvested, base.harvestedCount, 0, 99999)),
    plantedBeds: Math.floor(toNum(raw.plantedBeds ?? raw.beds, base.plantedBeds, 0, 999)),
  };
}

function defaultInventory(cultivars: readonly CultivarRecord[]): GardenInventory {
  const seeds: Record<string, number> = {};
  const harvests: Record<string, number> = {};
  for (const c of cultivars) {
    seeds[c.id] = 4 + (c.plantedBeds % 5);
    harvests[c.id] = c.harvestedCount;
  }
  return { coins: 165, seeds, harvests };
}

function stableSortValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stableSortValue);
  if (isRecord(value)) {
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(value).sort()) {
      const v = value[key];
      if (v !== undefined) out[key] = stableSortValue(v);
    }
    return out;
  }
  return value;
}

function stableJson(value: unknown): string {
  return JSON.stringify(stableSortValue(value));
}

export function parseSnapshot(input?: unknown): GardenSnapshot {
  let parsed: unknown = input;
  if (parsed instanceof Uint8Array) {
    parsed = Buffer.from(parsed).toString("utf8");
  }
  if (typeof parsed === "string") {
    const trimmed = parsed.trim();
    if (trimmed.length === 0) {
      parsed = {};
    } else {
      try {
        parsed = JSON.parse(trimmed);
      } catch {
        parsed = { gardenName: trimmed.slice(0, 64) };
      }
    }
  }
  if (Array.isArray(parsed)) {
    parsed = { cultivars: parsed };
  }
  const obj = isRecord(parsed) ? parsed : {};
  const rawList = obj.cultivars ?? obj.crops ?? obj.beds ?? obj.entries ?? obj.items;
  const cultivars =
    Array.isArray(rawList) && rawList.length > 0
      ? rawList.map((item, idx) => normalizeCultivar(item, idx))
      : DEFAULT_CULTIVARS.map((c) => ({ ...c }));

  const fallbackInv = defaultInventory(cultivars);
  const rawInv = isRecord(obj.inventory) ? obj.inventory : {};
  const rawCan = isRecord(obj.wateringCan) ? obj.wateringCan : {};
  const capacity = Math.floor(toNum(rawCan.capacity, 12, 1, 100));

  return {
    version: toStr(obj.version, "1.0.0"),
    gardenName: toStr(obj.gardenName ?? obj.title ?? obj.name, "Solstice Terrace Garden"),
    season: normalizeSeason(obj.season, "Spring"),
    year: Math.floor(toNum(obj.year, 1, 1, 999)),
    day: Math.floor(toNum(obj.day, 14, 1, 28)),
    weather: toStr(obj.weather, "Sun-Dappled Breeze"),
    wateringCan: {
      fill: Math.floor(toNum(rawCan.fill, Math.min(9, capacity), 0, capacity)),
      capacity,
      tier: toStr(rawCan.tier, "Copper Spout"),
    },
    inventory: {
      coins: Math.floor(toNum(rawInv.coins ?? obj.coins, fallbackInv.coins, 0, 999999)),
      seeds: normalizeCountMap(rawInv.seeds, fallbackInv.seeds),
      harvests: normalizeCountMap(rawInv.harvests, fallbackInv.harvests),
    },
    cultivars,
  };
}

function stageLabelFor(stage: number, maxStage: number): string {
  if (stage >= maxStage) return "Ripe";
  const ratio = maxStage > 0 ? stage / maxStage : 0;
  const idx = clamp(Math.floor(ratio * (STAGE_LABELS.length - 1)), 0, STAGE_LABELS.length - 1);
  return STAGE_LABELS[idx];
}

function tierFor(score: number): RankingTier {
  if (score >= 82) return "S";
  if (score >= 68) return "A";
  if (score >= 52) return "B";
  return "C";
}

function statusFor(c: CultivarRecord): CultivarRanking["status"] {
  if (c.stage >= c.maxStage) return "ready";
  if (c.waterLevel < 45) return "thirsty";
  if (c.stage <= 1) return "sprouting";
  return "thriving";
}

export function buildRadar(input?: unknown, options: RadarOptions = {}): RadarReport {
  const snapshot = parseSnapshot(input);
  const cx = toNum(options.cx, 160, 40, 1000);
  const cy = toNum(options.cy, 160, 40, 1000);
  const radius = toNum(options.radius, 110, 20, 500);

  const scored = snapshot.cultivars.map((c) => {
    const inSeason = c.preferredSeason === snapshot.season;
    const seasonFactor = inSeason ? 1.15 : 0.88;
    const stageRatio = c.maxStage > 0 ? c.stage / c.maxStage : 0;
    const metrics: Record<RadarMetricKey, number> = {
      yield: round1(clamp(c.baseYield * 10.5 * (0.65 + (c.soilFertility / 100) * 0.5) * seasonFactor, 0, 100)),
      resilience: round1(clamp(c.hardiness * 0.72 + (inSeason ? 18 : 6) + c.soilFertility * 0.1, 0, 100)),
      tempo: round1(clamp(100 - (c.daysToMature - 3) * 8 + (c.sunlight - 60) * 0.25, 15, 100)),
      hydration: round1(clamp(c.waterLevel * 0.68 + (11 - c.waterNeed) * 3.4, 0, 100)),
      value: round1(clamp(c.marketPrice * c.baseYield * 0.95 + c.flavor * 0.3, 0, 100)),
      vitality: round1(clamp(c.soilFertility * 0.45 + c.sunlight * 0.3 + stageRatio * 25, 0, 100)),
    };

    const score = round1(
      RADAR_AXES.reduce((acc, axis) => acc + metrics[axis.key] * axis.weight, 0),
    );
    const projectedValue = round1(c.baseYield * c.marketPrice * (inSeason ? 1.15 : 1));

    const points: RadarPoint[] = RADAR_AXES.map((axis, idx) => {
      const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / RADAR_AXES.length;
      const value = metrics[axis.key];
      const dist = (value / 100) * radius;
      return {
        axis: axis.key,
        value,
        x: round2(cx + Math.cos(angle) * dist),
        y: round2(cy + Math.sin(angle) * dist),
      };
    });

    return {
      rank: 0,
      id: c.id,
      name: c.name,
      family: c.family,
      preferredSeason: c.preferredSeason,
      inSeason,
      stage: c.stage,
      stageLabel: stageLabelFor(c.stage, c.maxStage),
      score,
      tier: tierFor(score),
      metrics,
      points,
      polygon: points.map((p) => `${p.x},${p.y}`).join(" "),
      color: PALETTE[0],
      status: statusFor(c),
      projectedValue,
    };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.projectedValue !== a.projectedValue) return b.projectedValue - a.projectedValue;
    return a.id.localeCompare(b.id);
  });

  const entries: CultivarRanking[] = scored.map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
    color: PALETTE[idx % PALETTE.length],
  }));

  const averageScore =
    entries.length > 0
      ? round1(entries.reduce((sum, e) => sum + e.score, 0) / entries.length)
      : 0;

  return {
    season: snapshot.season,
    day: snapshot.day,
    year: snapshot.year,
    axes: RADAR_AXES.map((a) => ({ ...a })),
    center: { x: cx, y: cy, radius },
    entries,
    topCultivar: entries[0] ?? null,
    averageScore,
    palette: [...PALETTE],
  };
}

function sumValues(record: Record<string, number>): number {
  return Object.values(record).reduce((sum, n) => sum + n, 0);
}

export function boardIssue(input?: unknown, options: BoardOptions = {}): BoardIssue {
  const snapshot = parseSnapshot(input);
  const radar = buildRadar(snapshot, options);
  const seasonIndex = SEASONS.indexOf(snapshot.season);
  const edition = Math.floor(
    toNum(options.edition, (snapshot.year - 1) * 4 + seasonIndex + 1, 1, 9999),
  );
  const issueId = `ISSUE-Y${snapshot.year}-${snapshot.season.toUpperCase()}-D${String(snapshot.day).padStart(2, "0")}`;

  const advisories: BoardAdvisory[] = [];
  for (const entry of radar.entries) {
    if (entry.status === "ready") {
      advisories.push({
        severity: "harvest",
        cultivarId: entry.id,
        message: `${entry.name} is ripe for harvest (projected ${entry.projectedValue} coins).`,
      });
    } else if (entry.status === "thirsty") {
      advisories.push({
        severity: "warn",
        cultivarId: entry.id,
        message: `${entry.name} beds are dry; refill and pour with the ${snapshot.wateringCan.tier}.`,
      });
    }
  }
  if (radar.topCultivar) {
    advisories.push({
      severity: "info",
      cultivarId: radar.topCultivar.id,
      message: `${radar.topCultivar.name} leads the ${snapshot.season} board at ${radar.topCultivar.score} pts (${radar.topCultivar.tier}-tier).`,
    });
  }

  const readyToHarvest = radar.entries.filter((e) => e.status === "ready").length;
  const thirstyCount = radar.entries.filter((e) => e.status === "thirsty").length;

  const baseIssue = {
    issueId,
    edition,
    title: toStr(options.title, `${snapshot.season} Cultivar Ranking Almanac`),
    gardenName: snapshot.gardenName,
    season: snapshot.season,
    year: snapshot.year,
    day: snapshot.day,
    daysInSeason: 28,
    weather: snapshot.weather,
    wateringCan: { ...snapshot.wateringCan },
    inventory: {
      coins: snapshot.inventory.coins,
      seeds: { ...snapshot.inventory.seeds },
      harvests: { ...snapshot.inventory.harvests },
      seedTotal: sumValues(snapshot.inventory.seeds),
      harvestTotal: sumValues(snapshot.inventory.harvests),
    },
    rankings: radar.entries,
    radar,
    advisories,
    calendar: {
      season: snapshot.season,
      currentDay: snapshot.day,
      daysInSeason: 28,
      milestones: SEASON_MILESTONES[snapshot.season].map((m) => ({ ...m })),
    },
    summary: {
      cultivarCount: radar.entries.length,
      averageScore: radar.averageScore,
      topCultivarId: radar.topCultivar?.id ?? null,
      topCultivarName: radar.topCultivar?.name ?? null,
      readyToHarvest,
      thirstyCount,
    },
  };

  const digest = createHash("sha256").update(stableJson(baseIssue)).digest("hex");
  return { ...baseIssue, digest };
}

function escapeScriptJson(json: string): string {
  return json
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function dataScript(
  first: unknown,
  second?: string | DataScriptOptions | unknown,
): string {
  let payload: unknown = first;
  let varName = "__CULTIVAR_BOARD__";
  let wrap = false;
  let id: string | undefined;

  if (typeof first === "string" && second !== undefined && /^[A-Za-z_$][A-Za-z0-9_$.]*$/.test(first)) {
    varName = first;
    payload = second;
  } else if (typeof second === "string" && second.trim().length > 0) {
    varName = second.trim();
  } else if (isRecord(second)) {
    if (typeof second.varName === "string" && second.varName.trim().length > 0) {
      varName = second.varName.trim();
    }
    wrap = second.wrap === true;
    if (typeof second.id === "string" && second.id.trim().length > 0) {
      id = second.id.trim().replace(/[^A-Za-z0-9_-]/g, "");
    }
  }

  const safeJson = escapeScriptJson(stableJson(payload));
  const key = JSON.stringify(varName);
  const body = `globalThis[${key}] = ${safeJson};\n`;
  if (!wrap) return body;
  const idAttr = id ? ` id="${id}"` : "";
  return `<script${idAttr}>\n${body}</script>\n`;
}