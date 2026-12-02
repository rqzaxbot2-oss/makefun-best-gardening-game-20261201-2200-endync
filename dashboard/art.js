(function (global) {
  'use strict';

  const SEASONS = {
    spring: {
      name: 'Spring',
      skyTop: '#a8d8f0',
      skyBottom: '#eef8e8',
      sun: '#fff2a6',
      hillBack: '#84b88d',
      hillFront: '#5d9b68',
      lawn: '#6ba85d',
      wood: '#9e6b43',
      woodDark: '#6f4729',
      accent: '#f28eb2',
      particle: 'petal',
      particleColor: '#ffd1e3'
    },
    summer: {
      name: 'Summer',
      skyTop: '#5eb6eb',
      skyBottom: '#dff5ff',
      sun: '#ffe066',
      hillBack: '#5da66b',
      hillFront: '#3e844d',
      lawn: '#589c49',
      wood: '#94613b',
      woodDark: '#633d22',
      accent: '#f7b538',
      particle: 'firefly',
      particleColor: '#fff59d'
    },
    autumn: {
      name: 'Autumn',
      skyTop: '#d49a6a',
      skyBottom: '#f7e3c0',
      sun: '#ffbe6b',
      hillBack: '#b36b43',
      hillFront: '#8c4c2f',
      lawn: '#a68743',
      wood: '#7d4e2d',
      woodDark: '#523019',
      accent: '#d95d39',
      particle: 'leaf',
      particleColor: '#e06c38'
    },
    winter: {
      name: 'Winter',
      skyTop: '#8aa9c4',
      skyBottom: '#e5eff7',
      sun: '#eef7ff',
      hillBack: '#9ab1c2',
      hillFront: '#7d98ad',
      lawn: '#b8cedb',
      wood: '#6e5240',
      woodDark: '#473428',
      accent: '#7cc6fe',
      particle: 'snow',
      particleColor: '#ffffff'
    }
  };

  const SOIL_PALETTES = {
    dry: { base: '#a67b56', ridge: '#ba906a', furrow: '#7d593b', speck: '#c9a682', sheen: null },
    damp: { base: '#754e32', ridge: '#8a5f40', furrow: '#573720', speck: '#996e4d', sheen: 'rgba(180,220,255,0.14)' },
    wet: { base: '#4d301d', ridge: '#5e3c26', furrow: '#331d10', speck: '#6e4931', sheen: 'rgba(140,210,255,0.34)' },
    fertilized: { base: '#5c3c24', ridge: '#704b2f', furrow: '#3d2515', speck: '#b59a4a', sheen: 'rgba(220,210,120,0.2)' }
  };

  const CROP_STYLES = {
    radish: { leaf: '#3d9949', leafDark: '#266e31', fruit: '#d93b58', highlight: '#ff8da1', shape: 'root', blossom: '#ffe6f0' },
    carrot: { leaf: '#45a84f', leafDark: '#2a7533', fruit: '#eb7526', highlight: '#ffb26b', shape: 'root', blossom: '#fff7d6' },
    tomato: { leaf: '#388740', leafDark: '#225e29', fruit: '#de3526', highlight: '#ff7d6e', shape: 'vine', blossom: '#ffe45e' },
    lettuce: { leaf: '#6ec458', leafDark: '#428f33', fruit: '#9be378', highlight: '#c9f7ad', shape: 'rosette', blossom: '#eefad4' },
    pumpkin: { leaf: '#3c8544', leafDark: '#255c2b', fruit: '#e67e22', highlight: '#f7b267', shape: 'gourd', blossom: '#ffd147' },
    strawberry: { leaf: '#3c9646', leafDark: '#25692d', fruit: '#e0314b', highlight: '#ff8597', shape: 'berry', blossom: '#ffffff' },
    blueberry: { leaf: '#3a8053', leafDark: '#235937', fruit: '#4263c7', highlight: '#8ea8f5', shape: 'berry', blossom: '#e6f0ff' },
    corn: { leaf: '#53a646', leafDark: '#33732a', fruit: '#f5c73d', highlight: '#fff099', shape: 'tall', blossom: '#f0df99' },
    sunflower: { leaf: '#459642', leafDark: '#2a6628', fruit: '#f7c225', highlight: '#59361c', shape: 'flower', blossom: '#ffe47a' },
    pea: { leaf: '#4da851', leafDark: '#2e7532', fruit: '#79cf5b', highlight: '#b8f29b', shape: 'vine', blossom: '#f0e6ff' },
    pepper: { leaf: '#378c47', leafDark: '#215e2c', fruit: '#e6422e', highlight: '#ff9666', shape: 'vine', blossom: '#fff9e6' },
    lavender: { leaf: '#598f6d', leafDark: '#3a664b', fruit: '#8e62cf', highlight: '#c4a6f5', shape: 'tall', blossom: '#b894f2' }
  };

  function hashKey(str) {
    let h = 2166136261;
    const s = String(str || 'crop').toLowerCase();
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function resolveCropStyle(cropId) {
    const key = String(cropId || 'radish').toLowerCase();
    if (CROP_STYLES[key]) return CROP_STYLES[key];
    for (const k in CROP_STYLES) {
      if (key.indexOf(k) !== -1) return CROP_STYLES[k];
    }
    const h = hashKey(key);
    const hue = h % 360;
    const shapes = ['root', 'vine', 'rosette', 'gourd', 'berry', 'tall', 'flower'];
    return {
      leaf: '#459c4d',
      leafDark: '#296930',
      fruit: `hsl(${hue}, 72%, 52%)`,
      highlight: `hsl(${hue}, 85%, 74%)`,
      shape: shapes[h % shapes.length],
      blossom: `hsl(${(hue + 40) % 360}, 85%, 82%)`
    };
  }

  function getSeasonTheme(season) {
    return SEASONS[String(season || 'spring').toLowerCase()] || SEASONS.spring;
  }

  function getSoilState(moisture, fertilized) {
    if (fertilized && moisture >= 0.4) return 'fertilized';
    if (moisture >= 0.72) return 'wet';
    if (moisture >= 0.32) return 'damp';
    return 'dry';
  }

  function drawSeasonBackdrop(ctx, width, height, season, timeMs, weather) {
    const theme = getSeasonTheme(season);
    const t = (timeMs || 0) * 0.001;
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, theme.skyTop);
    grad.addColorStop(0.55, theme.skyBottom);
    grad.addColorStop(1, theme.lawn);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    const sunX = width * 0.84;
    const sunY = height * 0.16;
    const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 72);
    glow.addColorStop(0, theme.sun);
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 72, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = theme.hillBack;
    ctx.beginPath();
    ctx.moveTo(0, height * 0.44);
    for (let x = 0; x <= width; x += width / 6) {
      ctx.quadraticCurveTo(x + width / 12, height * 0.34, x + width / 6, height * 0.44);
    }
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = theme.hillFront;
    ctx.beginPath();
    ctx.moveTo(0, height * 0.52);
    ctx.bezierCurveTo(width * 0.3, height * 0.44, width * 0.7, height * 0.58, width, height * 0.48);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    for (let i = 0; i < 18; i++) {
      const px = ((i * 97.3 + t * (16 + (i % 5) * 4)) % (width + 40)) - 20;
      const py = ((i * 53.7 + t * (12 + (i % 4) * 5)) % (height * 0.85));
      ctx.fillStyle = theme.particleColor;
      ctx.globalAlpha = theme.particle === 'firefly' ? 0.4 + 0.5 * Math.sin(t * 3 + i) : 0.7;
      ctx.beginPath();
      if (theme.particle === 'leaf' || theme.particle === 'petal') {
        ctx.ellipse(px, py, 5, 2.6, Math.sin(t + i) * 0.9, 0, Math.PI * 2);
      } else {
        ctx.arc(px, py, theme.particle === 'snow' ? 2.5 : 2.2, 0, Math.PI * 2);
      }
      ctx.fill();
    }
    if (weather === 'rain') {
      ctx.strokeStyle = 'rgba(195,228,255,0.45)';
      ctx.lineWidth = 1.3;
      for (let i = 0; i < 36; i++) {
        const rx = ((i * 41 + t * 140) % (width + 40)) - 20;
        const ry = ((i * 67 + t * 320) % height);
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 5, ry + 14);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawBedFrame(ctx, x, y, w, h, season) {
    const theme = getSeasonTheme(season);
    ctx.save();
    ctx.fillStyle = 'rgba(28, 18, 10, 0.24)';
    ctx.fillRect(x + 4, y + 6, w, h);
    ctx.fillStyle = theme.wood;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = theme.woodDark;
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
    const post = 10;
    ctx.fillStyle = theme.woodDark;
    [[x, y], [x + w - post, y], [x, y + h - post], [x + w - post, y + h - post]].forEach(([px, py]) => {
      ctx.fillRect(px, py, post, post);
    });
    ctx.restore();
  }

  function drawSoilTile(ctx, x, y, size, opts) {
    const o = opts || {};
    const state = o.state || getSoilState(o.moisture || 0, !!o.fertilized);
    const pal = SOIL_PALETTES[state] || SOIL_PALETTES.dry;
    const r = Math.max(4, size * 0.1);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x, y, size, size, r) : ctx.rect(x, y, size, size);
    ctx.fillStyle = pal.base;
    ctx.fill();

    ctx.strokeStyle = pal.furrow;
    ctx.lineWidth = Math.max(1.5, size * 0.04);
    for (let i = 1; i <= 3; i++) {
      const fy = y + (size / 4) * i;
      ctx.beginPath();
      ctx.moveTo(x + size * 0.12, fy);
      ctx.lineTo(x + size * 0.88, fy);
      ctx.stroke();
    }

    ctx.fillStyle = pal.speck;
    for (let i = 0; i < 6; i++) {
      const sx = x + ((i * 23 + 11) % 76) * size * 0.01 + size * 0.12;
      const sy = y + ((i * 37 + 7) % 76) * size * 0.01 + size * 0.12;
      ctx.beginPath();
      ctx.arc(sx, sy, size * 0.025, 0, Math.PI * 2);
      ctx.fill();
    }

    if (pal.sheen) {
      ctx.fillStyle = pal.sheen;
      ctx.beginPath();
      ctx.ellipse(x + size * 0.35, y + size * 0.28, size * 0.18, size * 0.07, -0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    if (o.hovered) {
      ctx.strokeStyle = '#fff3b0';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(x + 1.5, y + 1.5, size - 3, size - 3);
    }
    ctx.restore();
  }

  function drawCrop(ctx, cx, cy, size, cropId, stage, opts) {
    const o = opts || {};
    const style = resolveCropStyle(cropId);
    const s = Math.max(0, Math.min(4, Math.floor(stage || 0)));
    const sway = Math.sin((o.timeMs || 0) * 0.003 + cx * 0.05) * (s >= 2 ? 0.06 : 0.02);
    const u = size * 0.5;

    ctx.save();
    ctx.translate(cx, cy + u * 0.35);
    ctx.rotate(sway);

    if (o.withered) {
      ctx.globalAlpha = 0.72;
      ctx.filter = 'sepia(0.75) brightness(0.85)';
    }

    if (s === 0) {
      ctx.fillStyle = '#5c3b21';
      ctx.beginPath();
      ctx.ellipse(0, 0, u * 0.42, u * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8cf99';
      [-0.16, 0, 0.16].forEach((dx, idx) => {
        ctx.beginPath();
        ctx.ellipse(dx * u, -u * (0.04 + (idx % 2) * 0.05), u * 0.07, u * 0.045, 0.4, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (s === 1) {
      ctx.strokeStyle = style.leafDark;
      ctx.lineWidth = Math.max(2, u * 0.08);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -u * 0.42);
      ctx.stroke();
      ctx.fillStyle = style.leaf;
      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        ctx.ellipse(dir * u * 0.18, -u * 0.42, u * 0.2, u * 0.1, dir * -0.4, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      const scale = s === 2 ? 0.74 : s === 3 ? 0.92 : 1.05;
      ctx.scale(scale, scale);

      ctx.strokeStyle = style.leafDark;
      ctx.lineWidth = Math.max(2.2, u * 0.09);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(u * 0.05, -u * 0.45, 0, -u * 0.85);
      ctx.stroke();

      const leafCoords = [[-0.28, -0.3, -0.5], [0.28, -0.34, 0.5], [-0.32, -0.62, -0.35], [0.3, -0.66, 0.35]];
      leafCoords.forEach(([lx, ly, rot], idx) => {
        ctx.fillStyle = idx % 2 === 0 ? style.leaf : style.leafDark;
        ctx.beginPath();
        ctx.ellipse(lx * u, ly * u, u * 0.28, u * 0.14, rot, 0, Math.PI * 2);
        ctx.fill();
      });

      if (s === 3) {
        ctx.fillStyle = style.blossom;
        [[-0.18, -0.78], [0.18, -0.72], [0, -0.94]].forEach(([bx, by]) => {
          ctx.beginPath();
          ctx.arc(bx * u, by * u, u * 0.11, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (s === 4) {
        drawRipeProduce(ctx, u, style);
        const pulse = 0.55 + 0.45 * Math.sin((o.timeMs || 0) * 0.006);
        ctx.fillStyle = `rgba(255,248,180,${pulse.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(u * 0.36, -u * 0.96, u * 0.08, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawRipeProduce(ctx, u, style) {
    ctx.fillStyle = style.fruit;
    if (style.shape === 'root') {
      ctx.beginPath();
      ctx.moveTo(-u * 0.24, -u * 0.18);
      ctx.quadraticCurveTo(0, -u * 0.36, u * 0.24, -u * 0.18);
      ctx.quadraticCurveTo(u * 0.18, u * 0.16, 0, u * 0.26);
      ctx.quadraticCurveTo(-u * 0.18, u * 0.16, -u * 0.24, -u * 0.18);
      ctx.fill();
      ctx.fillStyle = style.highlight;
      ctx.beginPath();
      ctx.ellipse(-u * 0.07, -u * 0.08, u * 0.06, u * 0.12, 0.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (style.shape === 'gourd') {
      [-0.18, 0.18, 0].forEach((ox) => {
        ctx.beginPath();
        ctx.ellipse(ox * u, -u * 0.28, u * 0.22, u * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = style.highlight;
      ctx.beginPath();
      ctx.ellipse(-u * 0.08, -u * 0.34, u * 0.06, u * 0.18, -0.15, 0, Math.PI * 2);
      ctx.fill();
    } else if (style.shape === 'flower') {
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * u * 0.26, -u * 0.86 + Math.sin(a) * u * 0.26, u * 0.14, u * 0.07, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = style.highlight;
      ctx.beginPath();
      ctx.arc(0, -u * 0.86, u * 0.18, 0, Math.PI * 2);
      ctx.fill();
    } else if (style.shape === 'rosette') {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.fillStyle = i % 2 ? style.leaf : style.fruit;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * u * 0.2, -u * 0.32 + Math.sin(a) * u * 0.16, u * 0.22, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (style.shape === 'tall') {
      ctx.beginPath();
      ctx.ellipse(0, -u * 0.82, u * 0.16, u * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = style.highlight;
      ctx.beginPath();
      ctx.ellipse(-u * 0.04, -u * 0.86, u * 0.05, u * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      [[-0.22, -0.52], [0.22, -0.46], [0, -0.78]].forEach(([fx, fy]) => {
        ctx.fillStyle = style.fruit;
        ctx.beginPath();
        ctx.arc(fx * u, fy * u, u * 0.17, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = style.highlight;
        ctx.beginPath();
        ctx.arc((fx - 0.05) * u, (fy - 0.05) * u, u * 0.05, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  }

  function getCropSvg(cropId, stage, opts) {
    const style = resolveCropStyle(cropId);
    const s = Math.max(0, Math.min(4, Math.floor(stage == null ? 4 : stage)));
    const sz = (opts && opts.size) || 64;
    let body = '';
    if (s === 0) {
      body = `<ellipse cx="32" cy="52" rx="18" ry="6" fill="#6b4426"/>
        <ellipse cx="25" cy="50" rx="3" ry="2" fill="#ebd29b"/>
        <ellipse cx="33" cy="49" rx="3" ry="2" fill="#ebd29b"/>
        <ellipse cx="40" cy="51" rx="3" ry="2" fill="#ebd29b"/>`;
    } else if (s === 1) {
      body = `<path d="M32 54 L32 34" stroke="${style.leafDark}" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="25" cy="34" rx="8" ry="4" transform="rotate(-24 25 34)" fill="${style.leaf}"/>
        <ellipse cx="39" cy="34" rx="8" ry="4" transform="rotate(24 39 34)" fill="${style.leaf}"/>`;
    } else {
      body = `<path d="M32 54 Q33 36 32 18" stroke="${style.leafDark}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
        <ellipse cx="22" cy="42" rx="11" ry="5" transform="rotate(-25 22 42)" fill="${style.leaf}"/>
        <ellipse cx="42" cy="40" rx="11" ry="5" transform="rotate(25 42 40)" fill="${style.leafDark}"/>
        <ellipse cx="21" cy="29" rx="10" ry="5" transform="rotate(-18 21 29)" fill="${style.leafDark}"/>
        <ellipse cx="43" cy="28" rx="10" ry="5" transform="rotate(18 43 28)" fill="${style.leaf}"/>`;
      if (s === 3) {
        body += `<circle cx="24" cy="20" r="4.5" fill="${style.blossom}"/>
          <circle cx="40" cy="21" r="4.5" fill="${style.blossom}"/>
          <circle cx="32" cy="14" r="5" fill="${style.blossom}"/>`;
      } else if (s === 4) {
        if (style.shape === 'root') {
          body += `<path d="M22 38 Q32 30 42 38 Q39 54 32 59 Q25 54 22 38 Z" fill="${style.fruit}"/>
            <ellipse cx="29" cy="44" rx="2.5" ry="6" fill="${style.highlight}"/>`;
        } else if (style.shape === 'flower') {
          body += `<circle cx="32" cy="20" r="12" fill="${style.fruit}" stroke="${style.blossom}" stroke-width="3" stroke-dasharray="5 3"/>
            <circle cx="32" cy="20" r="6" fill="${style.highlight}"/>`;
        } else {
          body += `<circle cx="23" cy="35" r="7" fill="${style.fruit}"/><circle cx="21" cy="33" r="2" fill="${style.highlight}"/>
            <circle cx="41" cy="34" r="7" fill="${style.fruit}"/><circle cx="39" cy="32" r="2" fill="${style.highlight}"/>
            <circle cx="32" cy="20" r="8" fill="${style.fruit}"/><circle cx="30" cy="18" r="2.5" fill="${style.highlight}"/>`;
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${sz}" height="${sz}" viewBox="0 0 64 64" role="img" aria-label="${cropId} stage ${s}">${body}</svg>`;
  }

  function getWateringCanSvg(opts) {
    const o = opts || {};
    const pouring = !!o.pouring;
    const sz = o.size || 64;
    const tilt = pouring ? 'rotate(-24 34 34)' : 'rotate(-6 34 34)';
    const drops = pouring
      ? `<g fill="#5bc0ff" opacity="0.9">
           <circle cx="8" cy="40" r="2.4"/><circle cx="12" cy="48" r="2.2"/>
           <circle cx="6" cy="52" r="2"/><circle cx="16" cy="44" r="1.9"/>
         </g>`
      : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${sz}" height="${sz}" viewBox="0 0 64 64">
      <g transform="${tilt}">
        <path d="M40 24 C53 22 57 38 45 43" fill="none" stroke="#3c7a73" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M26 24 C29 14 42 14 45 24" fill="none" stroke="#3c7a73" stroke-width="4" stroke-linecap="round"/>
        <path d="M24 33 L12 22 L10 26 L22 39 Z" fill="#4f998f"/>
        <ellipse cx="10" cy="23" rx="3.2" ry="5.5" transform="rotate(35 10 23)" fill="#d4a24c"/>
        <rect x="23" y="24" width="23" height="22" rx="4" fill="#59a89d" stroke="#2f635d" stroke-width="2.2"/>
        <ellipse cx="34.5" cy="24" rx="10" ry="3.2" fill="#3c7a73"/>
        <rect x="26" y="29" width="5" height="12" rx="2" fill="#8ad4c8" opacity="0.65"/>
      </g>${drops}</svg>`;
  }

  function drawWateringCan(ctx, x, y, opts) {
    const o = opts || {};
    const pouring = !!o.pouring;
    const t = (o.timeMs || 0) * 0.01;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(pouring ? -0.45 : -0.1);
    ctx.strokeStyle = '#2f635d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(14, 0, 9, -1.2, 1.3);
    ctx.stroke();
    ctx.fillStyle = '#59a89d';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(-8, -10, 22, 20, 4) : ctx.rect(-8, -10, 22, 20);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-8, -1);
    ctx.lineTo(-22, -11);
    ctx.lineTo(-24, -7);
    ctx.lineTo(-8, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d4a24c';
    ctx.beginPath();
    ctx.ellipse(-23, -10, 3.5, 5.5, 0.55, 0, Math.PI * 2);
    ctx.fill();
    if (pouring) {
      ctx.fillStyle = '#62c4ff';
      for (let i = 0; i < 6; i++) {
        const dropPhase = (t + i * 0.7) % 3;
        ctx.beginPath();
        ctx.arc(-26 - dropPhase * 5, -6 + dropPhase * 9 + (i % 3) * 3, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function getSeedPacketSvg(cropId, size) {
    const style = resolveCropStyle(cropId);
    const sz = size || 48;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${sz}" height="${sz}" viewBox="0 0 48 48">
      <rect x="7" y="4" width="34" height="40" rx="4" fill="#f2e2c2" stroke="#9e7b4f" stroke-width="2"/>
      <rect x="7" y="4" width="34" height="10" rx="3" fill="${style.fruit}"/>
      <circle cx="24" cy="27" r="9" fill="${style.leaf}" opacity="0.22"/>
      <circle cx="24" cy="27" r="6" fill="${style.fruit}"/>
      <circle cx="22" cy="25" r="2" fill="${style.highlight}"/>
      <path d="M14 39 H34" stroke="#b08f61" stroke-width="2" stroke-linecap="round"/>
    </svg>`;
  }

  function getCalendarSeasonSvg(season, size) {
    const theme = getSeasonTheme(season);
    const sz = size || 28;
    const key = String(season || 'spring').toLowerCase();
    let emblem = `<circle cx="16" cy="16" r="7" fill="${theme.accent}"/>`;
    if (key === 'spring') {
      emblem = `<g fill="${theme.accent}">
        <circle cx="16" cy="10" r="4"/><circle cx="22" cy="16" r="4"/>
        <circle cx="16" cy="22" r="4"/><circle cx="10" cy="16" r="4"/>
      </g><circle cx="16" cy="16" r="3" fill="#ffe066"/>`;
    } else if (key === 'autumn') {
      emblem = `<path d="M16 6 L22 14 L19 15 L23 22 L17 20 L16 26 L15 20 L9 22 L13 15 L10 14 Z" fill="${theme.accent}"/>`;
    } else if (key === 'winter') {
      emblem = `<path d="M16 6 V26 M6 16 H26 M9 9 L23 23 M23 9 L9 23" stroke="${theme.accent}" stroke-width="2.4" stroke-linecap="round"/>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${sz}" height="${sz}" viewBox="0 0 32 32">${emblem}</svg>`;
  }

  function getToolCursorUrl(tool, active) {
    let svg = getWateringCanSvg({ pouring: !!active, size: 40 });
    if (tool === 'seed') {
      svg = getSeedPacketSvg('radish', 36);
    } else if (tool === 'harvest') {
      svg = `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36">
        <path d="M6 17 H30 L27 30 H9 Z" fill="#c78b44" stroke="#784f1f" stroke-width="2"/>
        <path d="M11 17 C12 7 24 7 25 17" fill="none" stroke="#784f1f" stroke-width="2.5"/></svg>`;
    } else if (tool === 'trowel') {
      svg = `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36">
        <path d="M6 30 L17 19 L28 8 L22 22 L11 30 Z" fill="#8ea1ad" stroke="#485761" stroke-width="1.8"/>
        <rect x="21" y="5" width="9" height="5" rx="2" transform="rotate(-45 25 8)" fill="#9c6239"/></svg>`;
    }
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 6 24, pointer`;
  }

  function hydrate(root) {
    const scope = root || (typeof document !== 'undefined' ? document : null);
    if (!scope || !scope.querySelectorAll) return;
    scope.querySelectorAll('[data-art-crop]').forEach((el) => {
      const id = el.getAttribute('data-art-crop');
      const stage = Number(el.getAttribute('data-art-stage') || 4);
      const size = Number(el.getAttribute('data-art-size') || 56);
      el.innerHTML = getCropSvg(id, stage, { size });
    });
    scope.querySelectorAll('[data-art-seed]').forEach((el) => {
      const id = el.getAttribute('data-art-seed');
      const size = Number(el.getAttribute('data-art-size') || 44);
      el.innerHTML = getSeedPacketSvg(id, size);
    });
    scope.querySelectorAll('[data-art-season]').forEach((el) => {
      const season = el.getAttribute('data-art-season');
      const size = Number(el.getAttribute('data-art-size') || 26);
      el.innerHTML = getCalendarSeasonSvg(season, size);
    });
  }

  const GardenArt = {
    SEASONS,
    SOIL_PALETTES,
    CROP_STYLES,
    resolveCropStyle,
    getSeasonTheme,
    getSoilState,
    drawSeasonBackdrop,
    drawBedFrame,
    drawSoilTile,
    drawCrop,
    drawWateringCan,
    getCropSvg,
    getWateringCanSvg,
    getSeedPacketSvg,
    getCalendarSeasonSvg,
    getToolCursorUrl,
    hydrate
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = GardenArt;
  }
  if (global) {
    global.GardenArt = GardenArt;
  }
})(typeof window !== 'undefined' ? window : globalThis);