export type Season = "spring" | "summer" | "autumn" | "winter";
export type Weather = "sunny" | "breezy" | "overcast" | "rainy" | "frost";
export type GrowthStage = "empty" | "seed" | "sprout" | "leafy" | "flowering" | "ripe" | "withered";
export type SoilType = "loam" | "sandy" | "clay" | "composted";
export type QualityGrade = "blemished" | "standard" | "prime" | "heirloom";

export type CropId =
  | "sunpetal_radish"
  | "dewdrop_lettuce"
  | "ember_tomato"
  | "lantern_squash"
  | "moonbell_pea"
  | "velvet_beet"
  | "saffron_carrot"
  | "frostmint_kale";

export interface CultivarSpec {
  id: CropId;
  name: string;
  family: string;
  seasons: readonly Season[];
  daysToMature: number;
  idealMoistureMin: number;
  idealMoistureMax: number;
  waterConsumption: number;
  seedCost: number;
  baseSellPrice: number;
  companions: readonly CropId[];
  rivals: readonly CropId[];
  accentColor: string;
  foliageColor: string;
}

export interface SoilProfile {
  retention: number;
  drainage: number;
  fertilityGain: number;
  moistureCapacity: number;
}

export interface WateringCan {
  capacity: number;
  currentWater: number;
  pourAmount: number;
  tier: number;
  equipped: boolean;
}

export interface GardenPlot {
  col: number;
  row: number;
  soilType: SoilType;
  moisture: number;
  fertility: number;
  mulched: boolean;
  cropId: CropId | null;
  stage: GrowthStage;
  growthProgress: number;
  health: number;
  daysPlanted: number;
  idealWaterDays: number;
  stressDays: number;
}

export interface CalendarDay {
  year: number;
  season: Season;
  dayOfSeason: number;
  totalDay: number;
  weather: Weather;
  temperatureC: number;
  sunlightHours: number;
  rainMm: number;
  festival: string | null;
}

export interface SeasonalCalendar {
  current: CalendarDay;
  daysPerSeason: number;
  forecast: CalendarDay[];
  seasonDemandMultiplier: Record<CropId, number>;
}

export interface HarvestBatch {
  cropId: CropId;
  quantity: number;
  grade: QualityGrade;
  score: number;
  unitPrice: number;
  harvestedDay: number;
}

export interface GardenInventory {
  coins: number;
  seeds: Record<CropId, number>;
  harvests: HarvestBatch[];
  mulchBags: number;
  compostBags: number;
  totalHarvested: Record<CropId, number>;
}

export interface CultivarScore {
  cropId: CropId;
  grade: QualityGrade;
  totalScore: number;
  moistureScore: number;
  healthScore: number;
  seasonScore: number;
  synergyScore: number;
  fertilityScore: number;
}

export interface GardenScoreReport {
  overallScore: number;
  rank: string;
  diversityScore: number;
  moistureStewardship: number;
  synergyBonus: number;
  activeCrops: number;
  ripeCrops: number;
  cultivarBreakdown: CultivarScore[];
}

export interface GardenState {
  seed: number;
  cols: number;
  rows: number;
  plots: GardenPlot[];
  wateringCan: WateringCan;
  calendar: SeasonalCalendar;
  inventory: GardenInventory;
  selectedSeed: CropId;
  dayLog: string[];
}

export const SEASONS: readonly Season[] = ["spring", "summer", "autumn", "winter"];
export const DAYS_PER_SEASON = 28;

export const SOIL_PROFILES: Record<SoilType, SoilProfile> = {
  loam: { retention: 0.86, drainage: 0.14, fertilityGain: 1.0, moistureCapacity: 100 },
  sandy: { retention: 0.68, drainage: 0.28, fertilityGain: 0.9, moistureCapacity: 90 },
  clay: { retention: 0.94, drainage: 0.08, fertilityGain: 1.05, moistureCapacity: 100 },
  composted: { retention: 0.9, drainage: 0.16, fertilityGain: 1.25, moistureCapacity: 100 },
};

export const CULTIVARS: Record<CropId, CultivarSpec> = {
  sunpetal_radish: {
    id: "sunpetal_radish",
    name: "Sunpetal Radish",
    family: "Brassica",
    seasons: ["spring", "autumn"],
    daysToMature: 4,
    idealMoistureMin: 42,
    idealMoistureMax: 78,
    waterConsumption: 11,
    seedCost: 6,
    baseSellPrice: 18,
    companions: ["dewdrop_lettuce", "saffron_carrot", "moonbell_pea"],
    rivals: ["frostmint_kale"],
    accentColor: "#e6536b",
    foliageColor: "#4ea854",
  },
  dewdrop_lettuce: {
    id: "dewdrop_lettuce",
    name: "Dewdrop Lettuce",
    family: "Aster",
    seasons: ["spring", "autumn"],
    daysToMature: 5,
    idealMoistureMin: 55,
    idealMoistureMax: 85,
    waterConsumption: 14,
    seedCost: 8,
    baseSellPrice: 24,
    companions: ["sunpetal_radish", "saffron_carrot", "velvet_beet"],
    rivals: ["lantern_squash"],
    accentColor: "#9ee073",
    foliageColor: "#58b35e",
  },
  ember_tomato: {
    id: "ember_tomato",
    name: "Ember Tomato",
    family: "Nightshade",
    seasons: ["summer"],
    daysToMature: 8,
    idealMoistureMin: 48,
    idealMoistureMax: 76,
    waterConsumption: 16,
    seedCost: 14,
    baseSellPrice: 46,
    companions: ["saffron_carrot", "dewdrop_lettuce"],
    rivals: ["frostmint_kale", "velvet_beet"],
    accentColor: "#e0472f",
    foliageColor: "#3c8c42",
  },
  lantern_squash: {
    id: "lantern_squash",
    name: "Lantern Squash",
    family: "Gourd",
    seasons: ["summer", "autumn"],
    daysToMature: 9,
    idealMoistureMin: 50,
    idealMoistureMax: 82,
    waterConsumption: 18,
    seedCost: 16,
    baseSellPrice: 54,
    companions: ["moonbell_pea", "sunpetal_radish"],
    rivals: ["dewdrop_lettuce"],
    accentColor: "#eb9428",
    foliageColor: "#357a3c",
  },
  moonbell_pea: {
    id: "moonbell_pea",
    name: "Moonbell Pea",
    family: "Legume",
    seasons: ["spring", "summer"],
    daysToMature: 6,
    idealMoistureMin: 45,
    idealMoistureMax: 75,
    waterConsumption: 12,
    seedCost: 10,
    baseSellPrice: 30,
    companions: ["sunpetal_radish", "lantern_squash", "saffron_carrot"],
    rivals: ["velvet_beet"],
    accentColor: "#9c7ce6",
    foliageColor: "#52a357",
  },
  velvet_beet: {
    id: "velvet_beet",
    name: "Velvet Beet",
    family: "Amaranth",
    seasons: ["spring", "autumn"],
    daysToMature: 7,
    idealMoistureMin: 44,
    idealMoistureMax: 74,
    waterConsumption: 13,
    seedCost: 11,
    baseSellPrice: 36,
    companions: ["dewdrop_lettuce", "frostmint_kale"],
    rivals: ["ember_tomato", "moonbell_pea"],
    accentColor: "#9c2855",
    foliageColor: "#4f8f47",
  },
  saffron_carrot: {
    id: "saffron_carrot",
    name: "Saffron Carrot",
    family: "Apiaceae",
    seasons: ["spring", "summer", "autumn"],
    daysToMature: 6,
    idealMoistureMin: 40,
    idealMoistureMax: 72,
    waterConsumption: 11,
    seedCost: 9,
    baseSellPrice: 28,
    companions: ["sunpetal_radish", "dewdrop_lettuce", "ember_tomato", "moonbell_pea"],
    rivals: [],
    accentColor: "#f28b30",
    foliageColor: "#4da64c",
  },
  frostmint_kale: {
    id: "frostmint_kale",
    name: "Frostmint Kale",
    family: "Brassica",
    seasons: ["autumn", "winter", "spring"],
    daysToMature: 7,
    idealMoistureMin: 46,
    idealMoistureMax: 80,
    waterConsumption: 10,
    seedCost: 12,
    baseSellPrice: 38,
    companions: ["velvet_beet", "dewdrop_lettuce"],
    rivals: ["ember_tomato", "sunpetal_radish"],
    accentColor: "#4eb59a",
    foliageColor: "#2f7566",
  },
};

export const CROP_IDS = Object.keys(CULTIVARS) as CropId[];

const SEASON_FESTIVALS: Record<Season, Record<number, string>> = {
  spring: { 7: "Sprout Market", 21: "Blossom Fair" },
  summer: { 12: "Solstice Tasting", 25: "Sunburst Auction" },
  autumn: { 14: "Harvest Lantern Eve", 26: "Heirloom Judging" },
  winter: { 10: "Seed Swap", 24: "Frost Hearth Gala" },
};

const WEATHER_EVAPORATION: Record<Weather, number> = {
  sunny: 19,
  breezy: 15,
  overcast: 9,
  rainy: 2,
  frost: 6,
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function createDeterministicRng(seed: number): () => number {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function computeGrowthStage(progress: number, health: number): GrowthStage {
  if (health <= 0 || progress >= 1.45) return "withered";
  if (progress >= 1.0) return "ripe";
  if (progress >= 0.72) return "flowering";
  if (progress >= 0.42) return "leafy";
  if (progress >= 0.16) return "sprout";
  return "seed";
}

export function getWeatherForDay(
  year: number,
  season: Season,
  dayOfSeason: number,
  seed = 2026
): CalendarDay {
  const seasonIdx = SEASONS.indexOf(season);
  const totalDay = (year - 1) * DAYS_PER_SEASON * 4 + seasonIdx * DAYS_PER_SEASON + dayOfSeason;
  const rng = createDeterministicRng(seed ^ Math.imul(totalDay, 2654435761));
  const roll = rng();

  let weather: Weather = "sunny";
  if (season === "spring") {
    weather = roll < 0.34 ? "rainy" : roll < 0.62 ? "sunny" : roll < 0.84 ? "breezy" : "overcast";
  } else if (season === "summer") {
    weather = roll < 0.56 ? "sunny" : roll < 0.78 ? "breezy" : roll < 0.9 ? "overcast" : "rainy";
  } else if (season === "autumn") {
    weather = roll < 0.3 ? "breezy" : roll < 0.58 ? "overcast" : roll < 0.8 ? "rainy" : "sunny";
  } else {
    weather = roll < 0.42 ? "frost" : roll < 0.72 ? "overcast" : roll < 0.9 ? "breezy" : "sunny";
  }

  const baseTemp: Record<Season, number> = { spring: 16, summer: 27, autumn: 14, winter: 2 };
  const baseSun: Record<Season, number> = { spring: 11.5, summer: 14.5, autumn: 10.0, winter: 7.5 };
  const weatherTempShift: Record<Weather, number> = {
    sunny: 3,
    breezy: 0,
    overcast: -2,
    rainy: -3,
    frost: -6,
  };
  const weatherSunFactor: Record<Weather, number> = {
    sunny: 1.0,
    breezy: 0.9,
    overcast: 0.65,
    rainy: 0.45,
    frost: 0.7,
  };

  const temperatureC = Math.round((baseTemp[season] + weatherTempShift[weather] + (rng() * 4 - 2)) * 10) / 10;
  const sunlightHours = Math.round(baseSun[season] * weatherSunFactor[weather] * 10) / 10;
  const rainMm = weather === "rainy" ? Math.round((8 + rng() * 14) * 10) / 10 : 0;
  const festival = SEASON_FESTIVALS[season][dayOfSeason] ?? null;

  return { year, season, dayOfSeason, totalDay, weather, temperatureC, sunlightHours, rainMm, festival };
}

function advanceCalendarCoords(year: number, season: Season, dayOfSeason: number): {
  year: number;
  season: Season;
  dayOfSeason: number;
} {
  if (dayOfSeason < DAYS_PER_SEASON) {
    return { year, season, dayOfSeason: dayOfSeason + 1 };
  }
  const nextSeasonIdx = (SEASONS.indexOf(season) + 1) % SEASONS.length;
  return {
    year: nextSeasonIdx === 0 ? year + 1 : year,
    season: SEASONS[nextSeasonIdx],
    dayOfSeason: 1,
  };
}

export function buildSeasonCalendar(
  year: number,
  season: Season,
  dayOfSeason: number,
  seed = 2026
): SeasonalCalendar {
  const current = getWeatherForDay(year, season, dayOfSeason, seed);
  const forecast: CalendarDay[] = [];
  let cursor = { year, season, dayOfSeason };
  for (let i = 0; i < 6; i++) {
    cursor = advanceCalendarCoords(cursor.year, cursor.season, cursor.dayOfSeason);
    forecast.push(getWeatherForDay(cursor.year, cursor.season, cursor.dayOfSeason, seed));
  }

  const seasonDemandMultiplier = {} as Record<CropId, number>;
  for (const id of CROP_IDS) {
    const spec = CULTIVARS[id];
    const inSeason = spec.seasons.includes(season);
    seasonDemandMultiplier[id] = inSeason ? 1.15 : 1.35;
  }

  return { current, daysPerSeason: DAYS_PER_SEASON, forecast, seasonDemandMultiplier };
}

export function createInitialGarden(cols = 6, rows = 4, seed = 2026): GardenState {
  const soilCycle: SoilType[] = ["loam", "composted", "loam", "sandy", "loam", "clay"];
  const plots: GardenPlot[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const soilType = soilCycle[(col + row * 2) % soilCycle.length];
      plots.push({
        col,
        row,
        soilType,
        moisture: 54,
        fertility: soilType === "composted" ? 84 : 68,
        mulched: false,
        cropId: null,
        stage: "empty",
        growthProgress: 0,
        health: 100,
        daysPlanted: 0,
        idealWaterDays: 0,
        stressDays: 0,
      });
    }
  }

  const seeds: Record<CropId, number> = {
    sunpetal_radish: 6,
    dewdrop_lettuce: 5,
    ember_tomato: 3,
    lantern_squash: 2,
    moonbell_pea: 4,
    velvet_beet: 3,
    saffron_carrot: 5,
    frostmint_kale: 3,
  };
  const totalHarvested = {} as Record<CropId, number>;
  for (const id of CROP_IDS) totalHarvested[id] = 0;

  return {
    seed,
    cols,
    rows,
    plots,
    wateringCan: { capacity: 120, currentWater: 120, pourAmount: 28, tier: 1, equipped: true },
    calendar: buildSeasonCalendar(1, "spring", 1, seed),
    inventory: {
      coins: 120,
      seeds,
      harvests: [],
      mulchBags: 4,
      compostBags: 3,
      totalHarvested,
    },
    selectedSeed: "sunpetal_radish",
    dayLog: ["Spring Day 1: Plots tilled and watering can filled."],
  };
}

export function getPlot(state: GardenState, col: number, row: number): GardenPlot | undefined {
  if (col < 0 || row < 0 || col >= state.cols || row >= state.rows) return undefined;
  return state.plots[row * state.cols + col];
}

export function getNeighborCropIds(state: GardenState, col: number, row: number): CropId[] {
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  const ids: CropId[] = [];
  for (const [dc, dr] of dirs) {
    const plot = getPlot(state, col + dc, row + dr);
    if (plot?.cropId && plot.stage !== "withered") {
      ids.push(plot.cropId);
    }
  }
  return ids;
}

export function waterPlot(
  state: GardenState,
  col: number,
  row: number
): { watered: boolean; amountApplied: number; remainingWater: number } {
  const plot = getPlot(state, col, row);
  const can = state.wateringCan;
  if (!plot || can.currentWater <= 0) {
    return { watered: false, amountApplied: 0, remainingWater: can.currentWater };
  }
  const soil = SOIL_PROFILES[plot.soilType];
  const amount = Math.min(can.pourAmount, can.currentWater);
  const nextMoisture = clamp(plot.moisture + amount * 1.05, 0, soil.moistureCapacity);
  const applied = Math.round((nextMoisture - plot.moisture) * 10) / 10;
  plot.moisture = Math.round(nextMoisture * 10) / 10;
  can.currentWater = Math.max(0, Math.round((can.currentWater - amount) * 10) / 10);
  return { watered: true, amountApplied: applied, remainingWater: can.currentWater };
}

export function refillWateringCan(state: GardenState): number {
  state.wateringCan.currentWater = state.wateringCan.capacity;
  return state.wateringCan.currentWater;
}

export function plantSeed(state: GardenState, col: number, row: number, cropId: CropId): boolean {
  const plot = getPlot(state, col, row);
  if (!plot || plot.cropId !== null) return false;
  if ((state.inventory.seeds[cropId] ?? 0) <= 0) return false;

  state.inventory.seeds[cropId] -= 1;
  plot.cropId = cropId;
  plot.stage = "seed";
  plot.growthProgress = 0;
  plot.health = 100;
  plot.daysPlanted = 0;
  plot.idealWaterDays = 0;
  plot.stressDays = 0;
  return true;
}

export function applyMulch(state: GardenState, col: number, row: number): boolean {
  const plot = getPlot(state, col, row);
  if (!plot || plot.mulched || state.inventory.mulchBags <= 0) return false;
  state.inventory.mulchBags -= 1;
  plot.mulched = true;
  return true;
}

export function applyCompost(state: GardenState, col: number, row: number): boolean {
  const plot = getPlot(state, col, row);
  if (!plot || state.inventory.compostBags <= 0) return false;
  state.inventory.compostBags -= 1;
  plot.fertility = clamp(plot.fertility + 24, 0, 100);
  if (plot.fertility >= 88) plot.soilType = "composted";
  return true;
}

export function buySeeds(state: GardenState, cropId: CropId, quantity: number): boolean {
  if (quantity <= 0) return false;
  const cost = CULTIVARS[cropId].seedCost * quantity;
  if (state.inventory.coins < cost) return false;
  state.inventory.coins -= cost;
  state.inventory.seeds[cropId] = (state.inventory.seeds[cropId] ?? 0) + quantity;
  return true;
}

export function scoreCultivarHarvest(
  plot: GardenPlot,
  cultivar: CultivarSpec,
  season: Season,
  neighborIds: CropId[]
): CultivarScore {
  const activeDays = Math.max(1, plot.daysPlanted);
  const moistureRatio = clamp(plot.idealWaterDays / activeDays, 0, 1);
  const moistureScore = Math.round(moistureRatio * 30);
  const healthScore = Math.round(clamp(plot.health, 0, 100) * 0.3);
  const seasonScore = cultivar.seasons.includes(season) ? 20 : 8;
  const fertilityScore = Math.round(clamp(plot.fertility, 0, 100) * 0.1);

  let synergy = 5;
  for (const neighbor of neighborIds) {
    if (cultivar.companions.includes(neighbor)) synergy += 3;
    if (cultivar.rivals.includes(neighbor)) synergy -= 4;
  }
  const synergyScore = clamp(synergy, 0, 10);
  const totalScore = clamp(moistureScore + healthScore + seasonScore + fertilityScore + synergyScore, 0, 100);

  let grade: QualityGrade = "standard";
  if (totalScore >= 88) grade = "heirloom";
  else if (totalScore >= 72) grade = "prime";
  else if (totalScore < 48) grade = "blemished";

  return {
    cropId: cultivar.id,
    grade,
    totalScore,
    moistureScore,
    healthScore,
    seasonScore,
    synergyScore,
    fertilityScore,
  };
}

export function harvestPlot(state: GardenState, col: number, row: number): HarvestBatch | null {
  const plot = getPlot(state, col, row);
  if (!plot || !plot.cropId || plot.stage !== "ripe") return null;

  const cultivar = CULTIVARS[plot.cropId];
  const neighbors = getNeighborCropIds(state, col, row);
  const score = scoreCultivarHarvest(plot, cultivar, state.calendar.current.season, neighbors);

  const gradeMultiplier: Record<QualityGrade, number> = {
    blemished: 0.65,
    standard: 1.0,
    prime: 1.35,
    heirloom: 1.85,
  };
  const demand = state.calendar.seasonDemandMultiplier[cultivar.id] ?? 1.0;
  const unitPrice = Math.round(cultivar.baseSellPrice * gradeMultiplier[score.grade] * demand);
  const yieldCount = score.grade === "heirloom" ? 3 : score.grade === "prime" ? 2 : 1;

  const batch: HarvestBatch = {
    cropId: cultivar.id,
    quantity: yieldCount,
    grade: score.grade,
    score: score.totalScore,
    unitPrice,
    harvestedDay: state.calendar.current.totalDay,
  };

  state.inventory.harvests.push(batch);
  state.inventory.totalHarvested[cultivar.id] += yieldCount;

  plot.cropId = null;
  plot.stage = "empty";
  plot.growthProgress = 0;
  plot.health = 100;
  plot.daysPlanted = 0;
  plot.idealWaterDays = 0;
  plot.stressDays = 0;
  plot.fertility = clamp(plot.fertility - 10, 20, 100);
  return batch;
}

export function clearPlot(state: GardenState, col: number, row: number): boolean {
  const plot = getPlot(state, col, row);
  if (!plot || !plot.cropId) return false;
  plot.cropId = null;
  plot.stage = "empty";
  plot.growthProgress = 0;
  plot.health = 100;
  plot.daysPlanted = 0;
  plot.idealWaterDays = 0;
  plot.stressDays = 0;
  return true;
}

export function sellHarvest(
  state: GardenState,
  cropId?: CropId
): { revenue: number; itemsSold: number } {
  let revenue = 0;
  let itemsSold = 0;
  const remaining: HarvestBatch[] = [];

  for (const batch of state.inventory.harvests) {
    if (!cropId || batch.cropId === cropId) {
      revenue += batch.unitPrice * batch.quantity;
      itemsSold += batch.quantity;
    } else {
      remaining.push(batch);
    }
  }
  state.inventory.harvests = remaining;
  state.inventory.coins += revenue;
  return { revenue, itemsSold };
}

export function simulateMoistureStep(plot: GardenPlot, day: CalendarDay, hours = 24): number {
  const soil = SOIL_PROFILES[plot.soilType];
  const fraction = hours / 24;
  const rainGain = day.rainMm * 2.4 * fraction;
  const evapBase = WEATHER_EVAPORATION[day.weather] * (2 - soil.retention);
  const mulchFactor = plot.mulched ? 0.62 : 1.0;
  const cropDraw = plot.cropId && plot.stage !== "withered" ? CULTIVARS[plot.cropId].waterConsumption : 2;
  const drainageLoss = plot.moisture > 82 ? (plot.moisture - 82) * soil.drainage : 0;

  const next = plot.moisture + rainGain - (evapBase * mulchFactor + cropDraw) * fraction - drainageLoss * fraction;
  plot.moisture = Math.round(clamp(next, 0, soil.moistureCapacity) * 10) / 10;
  return plot.moisture;
}

export function advanceDay(
  state: GardenState,
  seed = state.seed
): { day: CalendarDay; harvestedReady: number; witheredCount: number } {
  const curr = state.calendar.current;
  const nextCoords = advanceCalendarCoords(curr.year, curr.season, curr.dayOfSeason);
  state.calendar = buildSeasonCalendar(nextCoords.year, nextCoords.season, nextCoords.dayOfSeason, seed);
  const today = state.calendar.current;

  let harvestedReady = 0;
  let witheredCount = 0;

  for (const plot of state.plots) {
    const moistureBefore = plot.moisture;
    simulateMoistureStep(plot, today, 24);

    if (!plot.cropId || plot.stage === "withered") {
      if (plot.stage === "withered") witheredCount += 1;
      continue;
    }

    const cultivar = CULTIVARS[plot.cropId];
    const neighbors = getNeighborCropIds(state, plot.col, plot.row);
    const avgMoisture = (moistureBefore + plot.moisture) / 2;
    const inMoistureBand =
      avgMoisture >= cultivar.idealMoistureMin && avgMoisture <= cultivar.idealMoistureMax;
    const inSeason = cultivar.seasons.includes(today.season);

    plot.daysPlanted += 1;
    if (inMoistureBand) {
      plot.idealWaterDays += 1;
      plot.health = clamp(plot.health + 3, 0, 100);
    } else {
      plot.stressDays += 1;
      const deficit = avgMoisture < cultivar.idealMoistureMin
        ? cultivar.idealMoistureMin - avgMoisture
        : avgMoisture - cultivar.idealMoistureMax;
      plot.health = clamp(plot.health - Math.max(4, Math.round(deficit * 0.35)), 0, 100);
    }

    if (today.weather === "frost" && cultivar.id !== "frostmint_kale") {
      plot.health = clamp(plot.health - (plot.mulched ? 6 : 16), 0, 100);
    }

    let companionFactor = 1.0;
    for (const neighbor of neighbors) {
      if (cultivar.companions.includes(neighbor)) companionFactor += 0.06;
      if (cultivar.rivals.includes(neighbor)) companionFactor -= 0.08;
    }

    const sunFactor = clamp(today.sunlightHours / 11, 0.55, 1.25);
    const fertilityFactor = 0.8 + (plot.fertility / 100) * 0.35;
    const seasonFactor = inSeason ? 1.08 : 0.62;
    const moistureFactor = inMoistureBand ? 1.1 : avgMoisture < 15 ? 0.25 : 0.72;

    const dailyStep =
      (1 / cultivar.daysToMature) *
      sunFactor *
      fertilityFactor *
      seasonFactor *
      moistureFactor *
      clamp(companionFactor, 0.75, 1.25);

    plot.growthProgress = Math.round((plot.growthProgress + dailyStep) * 1000) / 1000;
    plot.stage = computeGrowthStage(plot.growthProgress, plot.health);
    if (plot.stage === "ripe") harvestedReady += 1;
    if (plot.stage === "withered") witheredCount += 1;
  }

  const festivalNote = today.festival ? ` | ${today.festival}` : "";
  state.dayLog.push(
    `${today.season[0].toUpperCase()}${today.season.slice(1)} Day ${today.dayOfSeason}: ${today.weather}, ${today.temperatureC}C${festivalNote}`
  );
  if (state.dayLog.length > 16) state.dayLog.shift();

  return { day: today, harvestedReady, witheredCount };
}

export function evaluateGardenScore(state: GardenState): GardenScoreReport {
  const uniqueSpecies = new Set<CropId>();
  const cultivarBreakdown: CultivarScore[] = [];
  let activeCrops = 0;
  let ripeCrops = 0;
  let moistureSum = 0;
  let synergySum = 0;

  for (const plot of state.plots) {
    if (!plot.cropId || plot.stage === "withered") continue;
    activeCrops += 1;
    if (plot.stage === "ripe") ripeCrops += 1;
    uniqueSpecies.add(plot.cropId);

    const cultivar = CULTIVARS[plot.cropId];
    const neighbors = getNeighborCropIds(state, plot.col, plot.row);
    const score = scoreCultivarHarvest(plot, cultivar, state.calendar.current.season, neighbors);
    cultivarBreakdown.push(score);
    moistureSum += score.moistureScore;
    synergySum += score.synergyScore;
  }

  const avgCultivar =
    cultivarBreakdown.length > 0
      ? cultivarBreakdown.reduce((acc, s) => acc + s.totalScore, 0) / cultivarBreakdown.length
      : 0;
  const diversityScore = Math.min(200, uniqueSpecies.size * 34);
  const moistureStewardship =
    activeCrops > 0 ? Math.round((moistureSum / (activeCrops * 30)) * 200) : 0;
  const synergyBonus =
    activeCrops > 0 ? Math.round((synergySum / (activeCrops * 10)) * 150) : 0;
  const harvestBonus = Math.min(
    150,
    Object.values(state.inventory.totalHarvested).reduce((a, b) => a + b, 0) * 12
  );
  const overallScore = Math.round(clamp(avgCultivar * 3 + diversityScore + moistureStewardship + synergyBonus + harvestBonus, 0, 1000));

  let rank = "Seedling Steward";
  if (overallScore >= 850) rank = "Grand Heirloom Botanist";
  else if (overallScore >= 680) rank = "Master Cultivar Keeper";
  else if (overallScore >= 500) rank = "Flourishing Gardener";
  else if (overallScore >= 320) rank = "Bedside Grower";

  return {
    overallScore,
    rank,
    diversityScore,
    moistureStewardship,
    synergyBonus,
    activeCrops,
    ripeCrops,
    cultivarBreakdown,
  };
}

export function createShowcaseGarden(seed = 2026): GardenState {
  const state = createInitialGarden(6, 4, seed);
  const layout: Array<{ col: number; row: number; crop: CropId; dayOffset: number; mulch?: boolean }> = [
    { col: 0, row: 0, crop: "sunpetal_radish", dayOffset: 0, mulch: true },
    { col: 1, row: 0, crop: "dewdrop_lettuce", dayOffset: 0, mulch: true },
    { col: 2, row: 0, crop: "saffron_carrot", dayOffset: 1 },
    { col: 3, row: 0, crop: "moonbell_pea", dayOffset: 1 },
    { col: 4, row: 0, crop: "velvet_beet", dayOffset: 2 },
    { col: 5, row: 0, crop: "frostmint_kale", dayOffset: 2 },
    { col: 0, row: 1, crop: "dewdrop_lettuce", dayOffset: 1 },
    { col: 1, row: 1, crop: "sunpetal_radish", dayOffset: 2 },
    { col: 2, row: 1, crop: "moonbell_pea", dayOffset: 2 },
    { col: 3, row: 1, crop: "saffron_carrot", dayOffset: 3 },
    { col: 4, row: 1, crop: "sunpetal_radish", dayOffset: 4 },
    { col: 5, row: 1, crop: "dewdrop_lettuce", dayOffset: 4 },
    { col: 0, row: 2, crop: "saffron_carrot", dayOffset: 3 },
    { col: 1, row: 2, crop: "velvet_beet", dayOffset: 3 },
    { col: 2, row: 2, crop: "frostmint_kale", dayOffset: 4 },
    { col: 3, row: 2, crop: "sunpetal_radish", dayOffset: 5 },
    { col: 4, row: 2, crop: "moonbell_pea", dayOffset: 5 },
  ];

  for (const id of CROP_IDS) state.inventory.seeds[id] += 6;
  state.inventory.mulchBags += 4;

  for (let day = 0; day < 6; day++) {
    for (const item of layout) {
      if (item.dayOffset === day) {
        plantSeed(state, item.col, item.row, item.crop);
        if (item.mulch) applyMulch(state, item.col, item.row);
      }
    }
    for (const plot of state.plots) {
      if (plot.cropId && plot.moisture < 58) {
        if (state.wateringCan.currentWater < state.wateringCan.pourAmount) {
          refillWateringCan(state);
        }
        waterPlot(state, plot.col, plot.row);
      }
    }
    advanceDay(state, seed);
  }

  harvestPlot(state, 0, 0);
  plantSeed(state, 0, 0, "sunpetal_radish");
  waterPlot(state, 0, 0);
  return state;
}