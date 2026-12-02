(function () {
  "use strict";

  const W = 960;
  const H = 600;
  const SEASONS = ["Spring", "Summer", "Autumn", "Winter"];
  const DAYS_PER_SEASON = 12;
  const DAY_DURATION = 26;
  const WEATHER = ["Sunny", "Breezy", "Rainy", "Golden"];

  const CROPS = [
    { id: "sunberry", name: "Sunberry", cost: 8, sell: 22, days: 3, seasons: [0, 1], c1: "#e64856", c2: "#ffbf3f", shape: "berry" },
    { id: "moonradish", name: "Moonradish", cost: 6, sell: 16, days: 2, seasons: [0, 2, 3], c1: "#d76bb4", c2: "#f7e8f4", shape: "root" },
    { id: "ambercarrot", name: "Amber Carrot", cost: 9, sell: 25, days: 3, seasons: [0, 1, 2], c1: "#f28422", c2: "#ffd166", shape: "carrot" },
    { id: "dewmelon", name: "Dew Melon", cost: 16, sell: 46, days: 4, seasons: [1], c1: "#49b675", c2: "#b7f0a6", shape: "melon" },
    { id: "starsage", name: "Star Sage", cost: 12, sell: 34, days: 3, seasons: [0, 2, 3], c1: "#6b79f0", c2: "#d2dcff", shape: "herb" },
    { id: "hearthgourd", name: "Hearth Gourd", cost: 14, sell: 42, days: 4, seasons: [2, 3], c1: "#df6222", c2: "#f8b85c", shape: "gourd" }
  ];

  const TOOLS = [
    { id: "water", name: "Watering Can", key: "1", color: "#4aa3d8" },
    { id: "seed", name: "Seed Satchel", key: "2", color: "#6aa84f" },
    { id: "harvest", name: "Harvest Basket", key: "3", color: "#d9923b" },
    { id: "mulch", name: "Compost Scoop", key: "4", color: "#8c6244" }
  ];

  const CROP_MAP = Object.fromEntries(CROPS.map((c) => [c.id, c]));

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeWeatherTable(seasonIdx, year) {
    const rng = mulberry32(1013 + seasonIdx * 97 + year * 313);
    const list = [];
    for (let d = 0; d < DAYS_PER_SEASON; d++) {
      const r = rng();
      if (d === DAYS_PER_SEASON - 1) list.push("Golden");
      else if (r < 0.28) list.push("Rainy");
      else if (r < 0.56) list.push("Breezy");
      else list.push("Sunny");
    }
    return list;
  }

  function createAudio() {
    let ctx = null;
    let muted = false;
    function ensure() {
      if (muted) return null;
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctx = new AC();
      }
      if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
      return ctx;
    }
    function tone(freq, dur, type, vol, slide) {
      const c = ensure();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, now);
      if (slide) osc.frequency.exponentialRampToValueAtTime(slide, now + dur);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(vol || 0.08, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }
    function noise(dur, vol, cutoff) {
      const c = ensure();
      if (!c) return;
      const len = Math.max(1, Math.floor(c.sampleRate * dur));
      const buf = c.createBuffer(1, len, c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const src = c.createBufferSource();
      src.buffer = buf;
      const flt = c.createBiquadFilter();
      flt.type = "bandpass";
      flt.frequency.value = cutoff || 900;
      const gain = c.createGain();
      gain.gain.setValueAtTime(vol || 0.05, c.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
      src.connect(flt);
      flt.connect(gain);
      gain.connect(c.destination);
      src.start();
    }
    return {
      get muted() { return muted; },
      toggle() { muted = !muted; return muted; },
      play(kind) {
        if (muted) return;
        if (kind === "water") { noise(0.22, 0.06, 1300); tone(520, 0.14, "sine", 0.04, 780); }
        else if (kind === "plant") { tone(180, 0.11, "triangle", 0.09, 110); }
        else if (kind === "harvest") { tone(523, 0.14, "triangle", 0.08); setTimeout(() => tone(659, 0.16, "triangle", 0.08), 55); setTimeout(() => tone(784, 0.2, "sine", 0.07), 115); }
        else if (kind === "sell") { [587, 740, 880, 1174].forEach((f, i) => setTimeout(() => tone(f, 0.15, "sine", 0.06), i * 50)); }
        else if (kind === "refill") { noise(0.26, 0.07, 720); tone(330, 0.2, "sine", 0.06, 620); }
        else if (kind === "day") { [392, 494, 587].forEach((f, i) => setTimeout(() => tone(f, 0.28, "triangle", 0.06), i * 70)); }
        else if (kind === "mulch") { noise(0.14, 0.05, 420); tone(150, 0.12, "triangle", 0.07, 95); }
        else if (kind === "click") { tone(660, 0.05, "sine", 0.035); }
        else if (kind === "error") { tone(210, 0.14, "sawtooth", 0.04, 150); }
      }
    };
  }

  function createInitialState() {
    const plots = [];
    const preset = [
      ["sunberry", 4, 85, true], ["sunberry", 3, 72, false], ["sunberry", 2, 65, false],
      ["moonradish", 4, 80, false], ["moonradish", 2, 55, false], ["moonradish", 1, 70, false],
      ["ambercarrot", 4, 90, true], ["ambercarrot", 3, 74, false], ["ambercarrot", 2, 42, false],
      ["ambercarrot", 1, 68, false], [null, 0, 32, false], [null, 0, 28, false],
      ["starsage", 4, 88, true], ["starsage", 3, 66, false], ["starsage", 2, 50, false],
      ["dewmelon", 3, 78, true], ["dewmelon", 2, 62, false], ["dewmelon", 1, 74, false],
      ["hearthgourd", 4, 82, false], ["hearthgourd", 3, 64, false], ["hearthgourd", 1, 58, false],
      [null, 0, 35, false], [null, 0, 30, false], [null, 0, 40, false]
    ];
    for (let i = 0; i < 24; i++) {
      const p = preset[i];
      const crop = p[0] ? CROP_MAP[p[0]] : null;
      const stage = p[1];
      const age = crop ? Math.max(0, Math.round((stage - 1) * (crop.days / 3))) : 0;
      plots.push({
        id: i,
        bed: Math.floor(i / 6),
        cropId: p[0],
        stage,
        age,
        moisture: p[2],
        mulched: p[3],
        wateredToday: p[2] > 60
      });
    }
    return {
      year: 1,
      season: 0,
      day: 4,
      dayClock: 9,
      paused: false,
      weather: makeWeatherTable(0, 1),
      gold: 84,
      water: 76,
      maxWater: 100,
      mulch: 6,
      harvestedTotal: 14,
      tool: "water",
      selectedSeed: "sunberry",
      seeds: { sunberry: 5, moonradish: 6, ambercarrot: 4, dewmelon: 3, starsage: 4, hearthgourd: 2 },
      harvest: { sunberry: 3, moonradish: 2, ambercarrot: 2, dewmelon: 0, starsage: 1, hearthgourd: 1 },
      plots,
      cursor: 7,
      pointer: { x: 342, y: 196, down: false, tilt: 0 },
      status: "Spring Day 4 - Water thirsty sprouts or harvest ripe beds!",
      particles: [],
      floats: [],
      bugs: [
        { x: 240, y: 160, vx: 18, vy: 8, c: "#ffe066", ph: 0 },
        { x: 520, y: 340, vx: -15, vy: 11, c: "#99e2ff", ph: 2.1 },
        { x: 390, y: 270, vx: 12, vy: -9, c: "#ffb3d9", ph: 4.2 }
      ],
      uiHits: []
    };
  }

  function plotRect(index) {
    const bed = Math.floor(index / 6);
    const local = index % 6;
    const bx = 118 + (bed % 2) * 278;
    const by = 82 + Math.floor(bed / 2) * 202;
    const col = local % 3;
    const row = Math.floor(local / 3);
    return { x: bx + 8 + col * 81, y: by + 8 + row * 81, w: 76, h: 76, bed };
  }

  const WELL_RECT = { x: 24, y: 88, w: 78, h: 92 };
  const COMPOST_RECT = { x: 24, y: 202, w: 78, h: 86 };
  const MARKET_RECT = { x: 24, y: 312, w: 78, h: 96 };

  function init() {
    const state = createInitialState();
    const audio = createAudio();
    let canvas = document.querySelector("canvas");
    if (!canvas) {
      const host = document.getElementById("game-root") || document.querySelector("main") || document.body;
      canvas = document.createElement("canvas");
      canvas.id = "garden-canvas";
      host.appendChild(canvas);
    }
    if (!canvas.style.width) {
      canvas.style.width = "100%";
      canvas.style.maxWidth = "960px";
      canvas.style.aspectRatio = "16 / 10";
      canvas.style.display = "block";
    }
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    function addFloat(x, y, text, color) {
      state.floats.push({ x, y, text, color: color || "#fff9d6", life: 1.35, max: 1.35 });
    }
    function spawnBurst(x, y, color, count, spread) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = (0.3 + Math.random() * 0.8) * (spread || 65);
        state.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 24, r: 2 + Math.random() * 2.5, color, life: 0.65, max: 0.65 });
      }
    }
    function setStatus(msg) { state.status = msg; syncDom(); }

    function refillCan() {
      state.water = state.maxWater;
      audio.play("refill");
      spawnBurst(WELL_RECT.x + 39, WELL_RECT.y + 38, "#6bd0ff", 14, 55);
      addFloat(WELL_RECT.x + 39, WELL_RECT.y + 18, "Can Full!", "#8ce3ff");
      setStatus("Watering can refilled at the stone well.");
    }

    function takeCompost() {
      if (state.gold < 10) { audio.play("error"); setStatus("Need 10g for a fresh batch of rich compost."); return; }
      state.gold -= 10;
      state.mulch += 4;
      audio.play("mulch");
      spawnBurst(COMPOST_RECT.x + 39, COMPOST_RECT.y + 36, "#9e6b43", 10, 45);
      addFloat(COMPOST_RECT.x + 39, COMPOST_RECT.y + 14, "+4 Mulch", "#e6c39c");
      setStatus("Packed 4 scoops of rich compost (-10g).");
    }

    function sellAll() {
      let earned = 0;
      let count = 0;
      for (const c of CROPS) {
        const qty = state.harvest[c.id] || 0;
        if (qty > 0) {
          const bonus = state.weather[state.day - 1] === "Golden" ? 1.2 : 1;
          earned += Math.round(qty * c.sell * bonus);
          count += qty;
          state.harvest[c.id] = 0;
        }
      }
      if (!count) { audio.play("error"); setStatus("Harvest basket is empty. Pick ripe crops first!"); return; }
      state.gold += earned;
      audio.play("sell");
      spawnBurst(MARKET_RECT.x + 39, MARKET_RECT.y + 42, "#ffd952", 16, 70);
      addFloat(MARKET_RECT.x + 39, MARKET_RECT.y + 18, "+" + earned + "g", "#ffe269");
      setStatus("Sold " + count + " harvested crops for " + earned + "g!");
    }

    function buySeed(cropId) {
      const c = CROP_MAP[cropId];
      if (!c) return;
      if (state.gold < c.cost) { audio.play("error"); setStatus("Need " + c.cost + "g to buy " + c.name + " seeds."); return; }
      state.gold -= c.cost;
      state.seeds[cropId] = (state.seeds[cropId] || 0) + 2;
      state.selectedSeed = cropId;
      state.tool = "seed";
      audio.play("click");
      setStatus("Bought 2 " + c.name + " seeds (-" + c.cost + "g).");
    }

    function interactPlot(index, forcedTool) {
      const p = state.plots[index];
      if (!p) return;
      const r = plotRect(index);
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h / 2;
      const tool = forcedTool || state.tool;
      state.cursor = index;

      if (tool === "water") {
        if (state.water < 8) { audio.play("error"); addFloat(cx, cy - 10, "Empty!", "#ff9c9c"); setStatus("Watering can empty! Click the well or press R."); return; }
        state.water = Math.max(0, state.water - 8);
        p.moisture = 100;
        p.wateredToday = true;
        state.pointer.tilt = 1;
        audio.play("water");
        spawnBurst(cx, cy, "#5bc7ff", 12, 48);
        addFloat(cx, cy - 14, "Watered", "#9be7ff");
        setStatus("Watered bed " + (p.bed + 1) + ". Can: " + state.water + "%.");
      } else if (tool === "seed") {
        if (p.cropId) { audio.play("error"); setStatus("Soil occupied. Water it or harvest when ripe."); return; }
        const cid = state.selectedSeed;
        const c = CROP_MAP[cid];
        if ((state.seeds[cid] || 0) <= 0) {
          if (state.gold >= c.cost) { buySeed(cid); }
          else { audio.play("error"); setStatus("Out of " + c.name + " seeds!"); return; }
        }
        state.seeds[cid] -= 1;
        p.cropId = cid;
        p.stage = 1;
        p.age = 0;
        audio.play("plant");
        spawnBurst(cx, cy, "#9ed96c", 8, 40);
        addFloat(cx, cy - 12, c.name, "#d8ff9e");
        setStatus("Planted " + c.name + " seeds (" + state.seeds[cid] + " left).");
      } else if (tool === "harvest") {
        if (!p.cropId || p.stage < 4) { audio.play("error"); setStatus("Crop is not ripe yet. Wait until it blooms!"); return; }
        const c = CROP_MAP[p.cropId];
        const qty = p.mulched ? 2 : 1;
        state.harvest[c.id] = (state.harvest[c.id] || 0) + qty;
        state.harvestedTotal += qty;
        p.cropId = null;
        p.stage = 0;
        p.age = 0;
        p.mulched = false;
        audio.play("harvest");
        spawnBurst(cx, cy, c.c1, 15, 65);
        addFloat(cx, cy - 16, "+" + qty + " " + c.name, "#fff08a");
        setStatus("Harvested " + qty + "x " + c.name + " into your basket!");
      } else if (tool === "mulch") {
        if (p.mulched) { audio.play("error"); setStatus("This plot is already mulched!"); return; }
        if (state.mulch <= 0) { audio.play("error"); setStatus("No compost left! Click the compost barrel."); return; }
        state.mulch -= 1;
        p.mulched = true;
        audio.play("mulch");
        spawnBurst(cx, cy, "#8c5c3c", 10, 42);
        addFloat(cx, cy - 12, "Mulched!", "#e7c39a");
        setStatus("Enriched plot with compost (double harvest yield!).");
      }
      syncDom();
    }

    function advanceDay() {
      state.dayClock = 0;
      state.day += 1;
      if (state.day > DAYS_PER_SEASON) {
        state.day = 1;
        state.season = (state.season + 1) % 4;
        if (state.season === 0) state.year += 1;
        state.weather = makeWeatherTable(state.season, state.year);
      }
      const w = state.weather[state.day - 1];
      let grown = 0;
      for (const p of state.plots) {
        if (w === "Rainy") { p.moisture = 100; p.wateredToday = true; }
        if (p.cropId && p.stage < 4 && (p.wateredToday || p.moisture >= 45)) {
          const c = CROP_MAP[p.cropId];
          const inSeason = c.seasons.includes(state.season);
          p.age += (p.mulched ? 1.35 : 1) * (inSeason ? 1 : 0.65);
          const nextStage = Math.min(4, 1 + Math.floor((p.age / c.days) * 3));
          if (nextStage > p.stage) grown += 1;
          p.stage = nextStage;
        }
        p.moisture = w === "Rainy" ? 95 : Math.max(15, p.moisture - (w === "Breezy" ? 38 : 28));
        p.wateredToday = w === "Rainy";
      }
      audio.play("day");
      setStatus(SEASONS[state.season] + " Day " + state.day + " (" + w + ") - " + grown + " crops advanced!");
    }

    function roundRect(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }

    function drawCrop(p, r, t) {
      if (!p.cropId) return;
      const c = CROP_MAP[p.cropId];
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h / 2 + 8;
      const sway = Math.sin(t * 2.2 + p.id * 0.9) * (p.stage >= 3 ? 2.2 : 1);

      if (p.stage === 1) {
        ctx.fillStyle = "#e8d29d";
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.ellipse(cx + i * 9, cy + (i === 0 ? 4 : -2), 3.5, 2.2, 0.3, 0, Math.PI * 2);
          ctx.fill();
        }
        return;
      }
      if (p.stage === 2) {
        ctx.strokeStyle = "#4d9a42";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(cx, cy + 6);
        ctx.quadraticCurveTo(cx + sway, cy - 4, cx + sway, cy - 10);
        ctx.stroke();
        ctx.fillStyle = "#76cc55";
        ctx.beginPath();
        ctx.ellipse(cx - 7 + sway, cy - 10, 7, 4, -0.5, 0, Math.PI * 2);
        ctx.ellipse(cx + 7 + sway, cy - 10, 7, 4, 0.5, 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      const ripe = p.stage === 4;
      const sc = ripe ? 1 : 0.72;
      ctx.save();
      ctx.translate(cx + sway, cy);
      ctx.scale(sc, sc);
      ctx.fillStyle = "#3c8b40";
      ctx.beginPath();
      ctx.ellipse(-12, -4, 12, 8, -0.4, 0, Math.PI * 2);
      ctx.ellipse(12, -4, 12, 8, 0.4, 0, Math.PI * 2);
      ctx.ellipse(0, -14, 13, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      if (c.shape === "berry") {
        ctx.fillStyle = ripe ? c.c1 : "#88c46b";
        [[-10, -10], [9, -12], [0, -2], [-4, -18], [8, -2]].forEach(([bx, by]) => {
          ctx.beginPath(); ctx.arc(bx, by, 5.2, 0, Math.PI * 2); ctx.fill();
        });
      } else if (c.shape === "carrot" || c.shape === "root") {
        ctx.fillStyle = ripe ? c.c1 : c.c2;
        ctx.beginPath(); ctx.moveTo(-9, -6); ctx.lineTo(9, -6); ctx.lineTo(0, 12); ctx.closePath(); ctx.fill();
        ctx.fillStyle = c.c2;
        ctx.beginPath(); ctx.ellipse(0, -6, 8, 3.5, 0, 0, Math.PI * 2); ctx.fill();
      } else if (c.shape === "melon" || c.shape === "gourd") {
        ctx.fillStyle = ripe ? c.c1 : "#6cae5b";
        ctx.beginPath(); ctx.ellipse(0, -2, 15, 12, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = c.c2;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, -2, 7, 12, 0, 0, Math.PI * 2); ctx.stroke();
      } else {
        ctx.fillStyle = ripe ? c.c1 : "#7ca87c";
        [[-8, -18], [0, -24], [8, -18]].forEach(([bx, by]) => {
          ctx.beginPath(); ctx.arc(bx, by, 5, 0, Math.PI * 2); ctx.fill();
        });
      }

      if (ripe) {
        const pulse = 0.65 + 0.35 * Math.sin(t * 5 + p.id);
        ctx.fillStyle = "rgba(255,244,155," + pulse.toFixed(2) + ")";
        ctx.beginPath(); ctx.arc(14, -20, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(-15, -16, 2.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    function drawHandTool(t) {
      const px = state.pointer.x;
      const py = state.pointer.y;
      ctx.save();
      ctx.translate(px + 12, py - 8);
      const tilt = state.pointer.tilt > 0 ? -0.46 : Math.sin(t * 3) * 0.05;
      ctx.rotate(tilt);

      if (state.tool === "water") {
        ctx.fillStyle = "rgba(0,0,0,0.18)";
        ctx.beginPath(); ctx.ellipse(4, 24, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#2b6f8e";
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(12, 0, 12, -1.2, 1.4); ctx.stroke();
        ctx.fillStyle = "#5cb6de";
        roundRect(-14, -10, 26, 22, 6);
        ctx.fill();
        ctx.strokeStyle = "#2b6f8e";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = "#92e0ff";
        const fillH = Math.max(2, (state.water / state.maxWater) * 14);
        ctx.fillRect(-10, 9 - fillH, 18, fillH);
        ctx.fillStyle = "#4899bf";
        ctx.beginPath(); ctx.moveTo(-13, 2); ctx.lineTo(-30, -10); ctx.lineTo(-27, -15); ctx.lineTo(-12, -5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#d99d43";
        ctx.beginPath(); ctx.ellipse(-30, -13, 4, 6, -0.5, 0, Math.PI * 2); ctx.fill();
        if (state.pointer.tilt > 0.05) {
          ctx.fillStyle = "#8ce4ff";
          for (let i = 0; i < 4; i++) {
            ctx.beginPath(); ctx.arc(-36 - i * 4, -6 + i * 7, 2.2, 0, Math.PI * 2); ctx.fill();
          }
        }
      } else if (state.tool === "seed") {
        const c = CROP_MAP[state.selectedSeed];
        ctx.fillStyle = "#f2e1bc";
        roundRect(-12, -14, 24, 28, 4); ctx.fill();
        ctx.strokeStyle = "#8b6d43"; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = c.c1;
        ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
      } else if (state.tool === "harvest") {
        ctx.fillStyle = "#c98b44";
        ctx.beginPath(); ctx.arc(0, 2, 15, 0, Math.PI); ctx.fill();
        ctx.strokeStyle = "#7a4b1f"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(0, 2, 13, Math.PI, 0); ctx.stroke();
      } else {
        ctx.fillStyle = "#7d5538";
        roundRect(-14, -6, 18, 12, 5); ctx.fill();
        ctx.fillStyle = "#b58555";
        ctx.fillRect(4, -3, 14, 6);
      }
      ctx.restore();
    }

    function render(t) {
      state.uiHits = [];
      const seasonBg = ["#77b863", "#6eb255", "#9da955", "#86a89b"][state.season];
      ctx.fillStyle = seasonBg;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = "rgba(255,255,255,0.08)";
      for (let i = 0; i < 26; i++) {
        ctx.beginPath();
        ctx.arc((i * 113) % 680, 74 + ((i * 71) % 400), 8 + (i % 4) * 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Top HUD bar
      ctx.fillStyle = "#2b3b2e";
      ctx.fillRect(0, 0, W, 56);
      ctx.fillStyle = "#f9f1d2";
      ctx.font = "bold 18px Georgia, serif";
      ctx.fillText("Sunmeadow Garden", 18, 25);
      ctx.font = "12px system-ui, sans-serif";
      ctx.fillStyle = "#cbe3c4";
      ctx.fillText(state.status, 18, 44);

      // Day timer + Water + Gold badges
      const pct = Math.min(1, state.dayClock / DAY_DURATION);
      ctx.fillStyle = "#1e2a21";
      roundRect(442, 12, 134, 32, 8); ctx.fill();
      ctx.fillStyle = "#f2c14e";
      roundRect(446, 33, Math.round(126 * pct), 6, 3); ctx.fill();
      ctx.fillStyle = "#f7efd8";
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.fillText(SEASONS[state.season] + " D" + state.day + " · " + state.weather[state.day - 1], 450, 27);

      ctx.fillStyle = "#1f3747";
      roundRect(584, 12, 108, 32, 8); ctx.fill();
      ctx.fillStyle = "#5bc7ff";
      roundRect(590, 32, Math.round(96 * (state.water / state.maxWater)), 7, 3); ctx.fill();
      ctx.fillStyle = "#dff6ff";
      ctx.fillText("Water " + state.water + "%", 592, 26);

      ctx.fillStyle = "#47371b";
      roundRect(700, 12, 86, 32, 8); ctx.fill();
      ctx.fillStyle = "#ffe066";
      ctx.font = "bold 14px system-ui, sans-serif";
      ctx.fillText(state.gold + " g", 718, 33);

      const topBtns = [
        { x: 794, y: 12, w: 68, h: 32, label: "Next Day", act: "nextDay", bg: "#4e8a4c" },
        { x: 868, y: 12, w: 36, h: 32, label: state.paused ? "▶" : "❚❚", act: "pause", bg: "#425849" },
        { x: 910, y: 12, w: 36, h: 32, label: audio.muted ? "🔇" : "🔊", act: "mute", bg: "#425849" }
      ];
      topBtns.forEach((b) => {
        ctx.fillStyle = b.bg;
        roundRect(b.x, b.y, b.w, b.h, 7); ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.font = "bold 12px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(b.label, b.x + b.w / 2, b.y + 20);
        ctx.textAlign = "left";
        state.uiHits.push(b);
      });

      // Left garden props: Well, Compost, Market
      [
        { r: WELL_RECT, title: "Well", sub: "Refill (R)", bg: "#798c96", accent: "#5bc7ff", act: "refill" },
        { r: COMPOST_RECT, title: "Compost", sub: "10g (+4)", bg: "#7b5a3c", accent: "#c79a6b", act: "compost" },
        { r: MARKET_RECT, title: "Market", sub: "Sell (S)", bg: "#a4503d", accent: "#ffd766", act: "sellAll" }
      ].forEach((prop) => {
        ctx.fillStyle = prop.bg;
        roundRect(prop.r.x, prop.r.y, prop.r.w, prop.r.h, 12); ctx.fill();
        ctx.strokeStyle = "#f4e9cf"; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = prop.accent;
        ctx.beginPath(); ctx.arc(prop.r.x + prop.r.w / 2, prop.r.y + 34, 18, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff9e8";
        ctx.font = "bold 12px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(prop.title, prop.r.x + prop.r.w / 2, prop.r.y + 68);
        ctx.font = "11px system-ui, sans-serif";
        ctx.fillText(prop.sub, prop.r.x + prop.r.w / 2, prop.r.y + 82);
        ctx.textAlign = "left";
        state.uiHits.push({ x: prop.r.x, y: prop.r.y, w: prop.r.w, h: prop.r.h, act: prop.act });
      });

      // 4 Raised Wooden Beds
      for (let b = 0; b < 4; b++) {
        const bx = 114 + (b % 2) * 278;
        const by = 78 + Math.floor(b / 2) * 202;
        ctx.fillStyle = "#6c4829";
        roundRect(bx, by, 262, 184, 12); ctx.fill();
        ctx.strokeStyle = "#9c6d42"; ctx.lineWidth = 4; ctx.stroke();
      }

      // 24 Plots
      for (let i = 0; i < 24; i++) {
        const p = state.plots[i];
        const r = plotRect(i);
        const wet = p.moisture > 55;
        ctx.fillStyle = wet ? "#4b3220" : "#7e593b";
        roundRect(r.x, r.y, r.w, r.h, 8); ctx.fill();
        if (p.mulched) {
          ctx.strokeStyle = "#b88958"; ctx.lineWidth = 2; ctx.stroke();
        }
        ctx.fillStyle = "rgba(0,0,0,0.12)";
        ctx.fillRect(r.x + 8, r.y + 18, r.w - 16, 4);
        ctx.fillRect(r.x + 8, r.y + 38, r.w - 16, 4);
        ctx.fillRect(r.x + 8, r.y + 58, r.w - 16, 4);
        if (i === state.cursor) {
          ctx.strokeStyle = "#ffe680"; ctx.lineWidth = 3;
          roundRect(r.x - 1, r.y - 1, r.w + 2, r.h + 2, 9); ctx.stroke();
        }
        drawCrop(p, r, t);
        if (p.cropId && p.stage < 4 && p.moisture < 45) {
          ctx.fillStyle = "#66d2ff";
          ctx.beginPath(); ctx.arc(r.x + r.w - 11, r.y + 12, 5, 0, Math.PI * 2); ctx.fill();
        }
      }

      // Right Sidebar: Season Calendar
      ctx.fillStyle = "#f6eed9";
      roundRect(692, 70, 254, 198, 12); ctx.fill();
      ctx.strokeStyle = "#9e8860"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "#334734";
      ctx.font = "bold 14px Georgia, serif";
      ctx.fillText(SEASONS[state.season] + " Calendar · Year " + state.year, 706, 94);
      const icons = { Sunny: "☀", Breezy: "🍃", Rainy: "🌧", Golden: "✦" };
      for (let d = 0; d < DAYS_PER_SEASON; d++) {
        const cx = 706 + (d % 4) * 58;
        const cy = 106 + Math.floor(d / 4) * 48;
        const cur = d + 1 === state.day;
        ctx.fillStyle = cur ? "#ffe07d" : (d + 1 < state.day ? "#e0d7be" : "#fffaf0");
        roundRect(cx, cy, 52, 42, 7); ctx.fill();
        if (cur) { ctx.strokeStyle = "#c97b1c"; ctx.lineWidth = 2; ctx.stroke(); }
        ctx.fillStyle = "#2f3d2f";
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.fillText("D" + (d + 1), cx + 6, cy + 16);
        ctx.font = "14px system-ui, sans-serif";
        ctx.fillText(icons[state.weather[d]], cx + 27, cy + 33);
      }

      // Right Sidebar: Harvest Inventory
      ctx.fillStyle = "#f6eed9";
      roundRect(692, 278, 254, 204, 12); ctx.fill();
      ctx.strokeStyle = "#9e8860"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "#334734";
      ctx.font = "bold 14px Georgia, serif";
      ctx.fillText("Harvest Inventory", 706, 302);
      let basketVal = 0;
      CROPS.forEach((c, idx) => {
        const y = 318 + idx * 21;
        const q = state.harvest[c.id] || 0;
        basketVal += q * c.sell;
        ctx.fillStyle = c.c1;
        ctx.beginPath(); ctx.arc(714, y - 4, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#2d3a2e";
        ctx.font = "12px system-ui, sans-serif";
        ctx.fillText(c.name, 726, y);
        ctx.textAlign = "right";
        ctx.fillText("x" + q + " (" + c.sell + "g)", 934, y);
        ctx.textAlign = "left";
      });
      ctx.fillStyle = "#4d8a4b";
      roundRect(706, 444, 226, 28, 7); ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Sell Harvest Basket (+" + basketVal + "g)", 819, 462);
      ctx.textAlign = "left";
      state.uiHits.push({ x: 706, y: 444, w: 226, h: 28, act: "sellAll" });

      // Bottom Dock: Tools & Seed Inventory
      ctx.fillStyle = "#263628";
      roundRect(14, 496, 932, 92, 12); ctx.fill();
      TOOLS.forEach((tl, idx) => {
        const x = 24 + idx * 74;
        const active = state.tool === tl.id;
        ctx.fillStyle = active ? tl.color : "#394d3b";
        roundRect(x, 506, 68, 72, 9); ctx.fill();
        if (active) { ctx.strokeStyle = "#fff2a8"; ctx.lineWidth = 2.5; ctx.stroke(); }
        ctx.fillStyle = "#fff";
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.fillText("[" + tl.key + "]", x + 8, 522);
        ctx.font = "11px system-ui, sans-serif";
        ctx.fillText(tl.name.split(" ")[0], x + 8, 548);
        ctx.fillText(tl.id === "mulch" ? "x" + state.mulch : (tl.id === "water" ? state.water + "%" : tl.name.split(" ")[1] || ""), x + 8, 565);
        state.uiHits.push({ x, y: 506, w: 68, h: 72, act: "tool", val: tl.id });
      });

      CROPS.forEach((c, idx) => {
        const x = 330 + idx * 101;
        const active = state.selectedSeed === c.id && state.tool === "seed";
        ctx.fillStyle = active ? "#517843" : "#354738";
        roundRect(x, 506, 95, 72, 9); ctx.fill();
        if (active) { ctx.strokeStyle = "#ffe67a"; ctx.lineWidth = 2.5; ctx.stroke(); }
        ctx.fillStyle = c.c1;
        ctx.beginPath(); ctx.arc(x + 15, 524, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#f4f6ec";
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.fillText(c.name.slice(0, 10), x + 26, 528);
        ctx.font = "11px system-ui, sans-serif";
        ctx.fillStyle = "#cfe5c8";
        ctx.fillText("Seeds: " + (state.seeds[c.id] || 0), x + 10, 549);
        ctx.fillStyle = "#ffd970";
        ctx.fillText("Buy " + c.cost + "g · " + c.days + "d", x + 10, 567);
        state.uiHits.push({ x, y: 506, w: 95, h: 72, act: "seed", val: c.id });
      });

      // Rain overlay, ambient butterflies, particles, floating labels
      if (state.weather[state.day - 1] === "Rainy") {
        ctx.strokeStyle = "rgba(175,225,255,0.45)";
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 28; i++) {
          const rx = ((i * 73 + t * 140) % 680);
          const ry = 60 + ((i * 59 + t * 290) % 420);
          ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 14); ctx.stroke();
        }
      }
      state.bugs.forEach((b) => {
        const wing = 4 + Math.abs(Math.sin(t * 14 + b.ph)) * 4;
        ctx.fillStyle = b.c;
        ctx.beginPath(); ctx.ellipse(b.x - 3, b.y, wing, 3, -0.3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(b.x + 3, b.y, wing, 3, 0.3, 0, Math.PI * 2); ctx.fill();
      });
      state.particles.forEach((pt) => {
        ctx.globalAlpha = Math.max(0, pt.life / pt.max);
        ctx.fillStyle = pt.color;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;
      state.floats.forEach((fl) => {
        ctx.globalAlpha = Math.max(0, fl.life / fl.max);
        ctx.fillStyle = fl.color;
        ctx.font = "bold 13px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(fl.text, fl.x, fl.y);
      });
      ctx.textAlign = "left";
      ctx.globalAlpha = 1;

      drawHandTool(t);
    }

    function syncDom() {
      const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = String(val); };
      set("season-name", SEASONS[state.season]);
      set("day-count", state.day);
      set("weather-name", state.weather[state.day - 1]);
      set("gold-count", state.gold);
      set("water-count", state.water + "%");
      set("status-message", state.status);
    }

    function toCanvasXY(e) {
      const rect = canvas.getBoundingClientRect();
      return { x: (e.clientX - rect.left) * (W / rect.width), y: (e.clientY - rect.top) * (H / rect.height) };
    }

    function hitPlot(x, y) {
      for (let i = 0; i < 24; i++) {
        const r = plotRect(i);
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
      }
      return -1;
    }

    canvas.addEventListener("pointermove", (e) => {
      const pt = toCanvasXY(e);
      state.pointer.x = pt.x;
      state.pointer.y = pt.y;
      const idx = hitPlot(pt.x, pt.y);
      if (idx >= 0) {
        state.cursor = idx;
        if (state.pointer.down && state.tool === "water" && !state.plots[idx].wateredToday) interactPlot(idx);
      }
    });

    canvas.addEventListener("pointerdown", (e) => {
      const pt = toCanvasXY(e);
      state.pointer.x = pt.x;
      state.pointer.y = pt.y;
      state.pointer.down = true;
      if (e.button === 2) {
        const idx = hitPlot(pt.x, pt.y);
        if (idx >= 0) interactPlot(idx, state.plots[idx].stage === 4 ? "harvest" : "water");
        return;
      }
      for (const h of state.uiHits) {
        if (pt.x >= h.x && pt.x <= h.x + h.w && pt.y >= h.y && pt.y <= h.y + h.h) {
          if (h.act === "nextDay") advanceDay();
          else if (h.act === "pause") { state.paused = !state.paused; audio.play("click"); }
          else if (h.act === "mute") { audio.toggle(); }
          else if (h.act === "refill") refillCan();
          else if (h.act === "compost") takeCompost();
          else if (h.act === "sellAll") sellAll();
          else if (h.act === "tool") { state.tool = h.val; audio.play("click"); }
          else if (h.act === "seed") {
            if (e.shiftKey || (state.seeds[h.val] || 0) === 0) buySeed(h.val);
            else { state.selectedSeed = h.val; state.tool = "seed"; audio.play("click"); }
          }
          return;
        }
      }
      const idx = hitPlot(pt.x, pt.y);
      if (idx >= 0) interactPlot(idx);
    });

    window.addEventListener("pointerup", () => { state.pointer.down = false; });
    canvas.addEventListener("contextmenu", (e) => e.preventDefault());

    window.addEventListener("keydown", (e) => {
      const k = e.key.toLowerCase();
      if (k === "1") state.tool = "water";
      else if (k === "2") state.tool = "seed";
      else if (k === "3") state.tool = "harvest";
      else if (k === "4") state.tool = "mulch";
      else if (k === "r") refillCan();
      else if (k === "n") advanceDay();
      else if (k === "s") sellAll();
      else if (k === "p") state.paused = !state.paused;
      else if (k === "m") audio.toggle();
      else if (k === " " || k === "enter") { e.preventDefault(); interactPlot(state.cursor); }
      else if (k === "arrowright" || k === "d") state.cursor = (state.cursor + 1) % 24;
      else if (k === "arrowleft" || k === "a") state.cursor = (state.cursor + 23) % 24;
      else if (k === "arrowdown") state.cursor = (state.cursor + 3) % 24;
      else if (k === "arrowup" || k === "w") state.cursor = (state.cursor + 21) % 24;
      else if (k === "q" || k === "e") {
        const i = CROPS.findIndex((c) => c.id === state.selectedSeed);
        state.selectedSeed = CROPS[(i + (k === "e" ? 1 : CROPS.length - 1)) % CROPS.length].id;
        state.tool = "seed";
      } else return;
      const r = plotRect(state.cursor);
      state.pointer.x = r.x + r.w / 2;
      state.pointer.y = r.y + r.h / 2;
      syncDom();
    });

    document.querySelectorAll("[data-tool]").forEach((el) => el.addEventListener("click", () => { state.tool = el.dataset.tool; audio.play("click"); }));
    document.querySelectorAll("[data-seed]").forEach((el) => el.addEventListener("click", () => { state.selectedSeed = el.dataset.seed; state.tool = "seed"; audio.play("click"); }));
    document.querySelectorAll("[data-action]").forEach((el) => el.addEventListener("click", () => {
      const a = el.dataset.action;
      if (a === "next-day") advanceDay();
      else if (a === "refill") refillCan();
      else if (a === "sell") sellAll();
      else if (a === "mute") audio.toggle();
      else if (a === "pause") state.paused = !state.paused;
    }));

    let last = performance.now();
    function tick(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!state.paused) {
        state.dayClock += dt;
        if (state.dayClock >= DAY_DURATION) advanceDay();
      }
      if (state.pointer.tilt > 0) state.pointer.tilt = Math.max(0, state.pointer.tilt - dt * 3.2);
      state.bugs.forEach((b) => {
        b.x += b.vx * dt;
        b.y += b.vy * dt + Math.sin(now / 400 + b.ph) * 0.35;
        if (b.x < 120 || b.x > 660) b.vx *= -1;
        if (b.y < 90 || b.y > 460) b.vy *= -1;
      });
      state.particles = state.particles.filter((pt) => {
        pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 120 * dt; pt.life -= dt;
        return pt.life > 0;
      });
      state.floats = state.floats.filter((fl) => {
        fl.y -= 26 * dt; fl.life -= dt;
        return fl.life > 0;
      });
      render(now / 1000);
      requestAnimationFrame(tick);
    }

    window.SunmeadowGarden = { state, advanceDay, interactPlot, refillCan, sellAll, buySeed };
    syncDom();
    requestAnimationFrame(tick);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();