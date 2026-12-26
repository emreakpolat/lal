import { useEffect, useRef } from "react";

const BUTTERFLY_PALETTES = [
  {
    name: "morpho",
    foreInner: "rgba(218, 252, 255, 0.96)",
    foreMid: "rgba(56, 186, 248, 0.93)",
    foreEdge: "rgba(16, 68, 158, 0.95)",
    hindInner: "rgba(196, 246, 255, 0.94)",
    hindEdge: "rgba(28, 118, 206, 0.93)",
    vein: "rgba(10, 38, 96, 0.44)",
    spot: "rgba(246, 253, 255, 0.98)",
    body: "#0D1F3C",
    trailTint: "cyan"
  },
  {
    name: "amber",
    foreInner: "rgba(255, 232, 162, 0.96)",
    foreMid: "rgba(246, 168, 68, 0.92)",
    foreEdge: "rgba(208, 72, 86, 0.94)",
    hindInner: "rgba(255, 238, 188, 0.94)",
    hindEdge: "rgba(226, 114, 62, 0.92)",
    vein: "rgba(96, 32, 16, 0.48)",
    spot: "rgba(255, 252, 235, 0.96)",
    body: "#30170E",
    trailTint: "gold"
  },
  {
    name: "emerald",
    foreInner: "rgba(222, 255, 236, 0.96)",
    foreMid: "rgba(64, 214, 154, 0.92)",
    foreEdge: "rgba(14, 118, 86, 0.95)",
    hindInner: "rgba(204, 252, 224, 0.94)",
    hindEdge: "rgba(26, 156, 112, 0.92)",
    vein: "rgba(12, 68, 46, 0.44)",
    spot: "rgba(246, 255, 249, 0.97)",
    body: "#0D2B20",
    trailTint: "emerald"
  },
  {
    name: "blush",
    foreInner: "rgba(255, 238, 244, 0.96)",
    foreMid: "rgba(248, 152, 194, 0.92)",
    foreEdge: "rgba(196, 48, 102, 0.94)",
    hindInner: "rgba(255, 224, 236, 0.94)",
    hindEdge: "rgba(218, 86, 134, 0.92)",
    vein: "rgba(108, 22, 54, 0.42)",
    spot: "rgba(255, 250, 252, 0.96)",
    body: "#351222",
    trailTint: "rose"
  },
  {
    name: "lavender",
    foreInner: "rgba(244, 236, 255, 0.96)",
    foreMid: "rgba(182, 146, 245, 0.92)",
    foreEdge: "rgba(104, 68, 196, 0.94)",
    hindInner: "rgba(234, 222, 255, 0.94)",
    hindEdge: "rgba(138, 104, 218, 0.92)",
    vein: "rgba(52, 32, 112, 0.42)",
    spot: "rgba(252, 248, 255, 0.96)",
    body: "#20153A",
    trailTint: "opal"
  },
  {
    name: "canary",
    foreInner: "rgba(255, 254, 224, 0.97)",
    foreMid: "rgba(255, 222, 68, 0.94)",
    foreEdge: "rgba(236, 148, 24, 0.95)",
    hindInner: "rgba(255, 248, 196, 0.95)",
    hindEdge: "rgba(244, 178, 38, 0.92)",
    vein: "rgba(122, 76, 14, 0.4)",
    spot: "rgba(255, 253, 240, 0.98)",
    body: "#3A270B",
    trailTint: "gold"
  },
  {
    name: "ruby",
    foreInner: "rgba(255, 228, 234, 0.96)",
    foreMid: "rgba(240, 66, 98, 0.93)",
    foreEdge: "rgba(138, 12, 42, 0.95)",
    hindInner: "rgba(255, 214, 222, 0.94)",
    hindEdge: "rgba(176, 28, 62, 0.93)",
    vein: "rgba(78, 8, 24, 0.45)",
    spot: "rgba(255, 248, 250, 0.97)",
    body: "#300914",
    trailTint: "ruby"
  }
];

function makeHeartSprite(fillTop, fillBot, glowCol) {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const g = c.getContext("2d");
  g.translate(32, 34);

  const aura = g.createRadialGradient(0, -2, 2, 0, -2, 30);
  aura.addColorStop(0, glowCol);
  aura.addColorStop(0.55, "rgba(255, 220, 180, 0.16)");
  aura.addColorStop(1, "rgba(255, 255, 255, 0)");
  g.fillStyle = aura;
  g.beginPath();
  g.arc(0, -2, 30, 0, Math.PI * 2);
  g.fill();

  const grad = g.createLinearGradient(0, -18, 0, 18);
  grad.addColorStop(0, fillTop);
  grad.addColorStop(1, fillBot);
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(0, 16);
  g.bezierCurveTo(-18, 4, -22, -13, -10, -16);
  g.bezierCurveTo(-3, -18, 0, -11, 0, -9);
  g.bezierCurveTo(0, -11, 3, -18, 10, -16);
  g.bezierCurveTo(22, -13, 18, 4, 0, 16);
  g.closePath();
  g.fill();

  g.fillStyle = "rgba(255, 255, 255, 0.45)";
  g.beginPath();
  g.ellipse(-7, -9, 3.6, 2.2, -0.5, 0, Math.PI * 2);
  g.fill();
  return c;
}

function makeGlitterSprite(color, halo) {
  const c = document.createElement("canvas");
  c.width = 24;
  c.height = 24;
  const g = c.getContext("2d");
  g.translate(12, 12);
  const grad = g.createRadialGradient(0, 0, 0, 0, 0, 11);
  grad.addColorStop(0, color);
  grad.addColorStop(0.42, halo);
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.beginPath();
  g.arc(0, 0, 11, 0, Math.PI * 2);
  g.fill();

  g.fillStyle = "#FFFDF6";
  g.beginPath();
  g.moveTo(0, -7);
  g.quadraticCurveTo(1.2, -1.2, 7, 0);
  g.quadraticCurveTo(1.2, 1.2, 0, 7);
  g.quadraticCurveTo(-1.2, 1.2, -7, 0);
  g.quadraticCurveTo(-1.2, -1.2, 0, -7);
  g.closePath();
  g.fill();
  return c;
}

function makeGlowSprite(c0, c1, c2) {
  const c = document.createElement("canvas");
  c.width = 48;
  c.height = 48;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(24, 24, 0, 24, 24, 24);
  grad.addColorStop(0, c0);
  grad.addColorStop(0.28, c1);
  grad.addColorStop(0.62, c2);
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 48, 48);
  return c;
}

function makeStarSprite(coreColor, haloColor) {
  const c = document.createElement("canvas");
  c.width = 44;
  c.height = 44;
  const g = c.getContext("2d");
  g.translate(22, 22);

  const grad = g.createRadialGradient(0, 0, 0, 0, 0, 20);
  grad.addColorStop(0, coreColor);
  grad.addColorStop(0.36, haloColor);
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.beginPath();
  g.arc(0, 0, 20, 0, Math.PI * 2);
  g.fill();

  g.fillStyle = "rgba(255, 254, 245, 0.98)";
  g.beginPath();
  g.moveTo(0, -14);
  g.quadraticCurveTo(1.4, -1.4, 14, 0);
  g.quadraticCurveTo(1.4, 1.4, 0, 14);
  g.quadraticCurveTo(-1.4, 1.4, -14, 0);
  g.quadraticCurveTo(-1.4, -1.4, 0, -14);
  g.closePath();
  g.fill();
  return c;
}

/**
 * Pre-renders each butterfly palette's single right wing + body ONCE into tiny 2x canvases
 * so runtime drawing never allocates gradients or bezier paths during frame updates.
 */
function buildButterflySprites() {
  const S = 32; // logical wing unit -> fits 1.45*S rightwards, -S..+S vertically
  const wingW = 54;
  const wingH = 68;
  const originY = 34;

  const bodyW = 28;
  const bodyH = 44;
  const bx = 14;
  const by = 22;

  return BUTTERFLY_PALETTES.map((pal) => {
    const wc = document.createElement("canvas");
    wc.width = wingW * 2;
    wc.height = wingH * 2;
    const wctx = wc.getContext("2d");
    wctx.scale(2, 2);
    wctx.translate(0, originY);

    const hindGrad = wctx.createRadialGradient(0, S * 0.1, S * 0.05, S * 0.45, S * 0.35, S * 0.95);
    hindGrad.addColorStop(0, pal.hindInner);
    hindGrad.addColorStop(1, pal.hindEdge);
    wctx.beginPath();
    wctx.moveTo(0, S * 0.04);
    wctx.bezierCurveTo(S * 0.42, S * 0.02, S * 0.92, S * 0.16, S * 0.86, S * 0.54);
    wctx.bezierCurveTo(S * 0.8, S * 0.86, S * 0.46, S * 1.02, S * 0.24, S * 0.82);
    wctx.bezierCurveTo(S * 0.1, S * 0.7, S * 0.02, S * 0.42, 0, S * 0.18);
    wctx.closePath();
    wctx.fillStyle = hindGrad;
    wctx.fill();

    const foreGrad = wctx.createRadialGradient(0, -S * 0.05, S * 0.04, S * 0.65, -S * 0.48, S * 1.25);
    foreGrad.addColorStop(0, pal.foreInner);
    foreGrad.addColorStop(0.55, pal.foreMid);
    foreGrad.addColorStop(1, pal.foreEdge);
    wctx.beginPath();
    wctx.moveTo(0, S * 0.06);
    wctx.bezierCurveTo(S * 0.26, -S * 0.42, S * 0.86, -S * 0.98, S * 1.24, -S * 0.74);
    wctx.bezierCurveTo(S * 1.4, -S * 0.62, S * 1.32, -S * 0.16, S * 1.08, S * 0.12);
    wctx.bezierCurveTo(S * 0.78, S * 0.34, S * 0.34, S * 0.24, 0, S * 0.1);
    wctx.closePath();
    wctx.fillStyle = foreGrad;
    wctx.fill();

    wctx.strokeStyle = pal.vein;
    wctx.lineWidth = Math.max(0.8, S * 0.028);
    wctx.lineCap = "round";
    wctx.beginPath();
    wctx.moveTo(0, 0);
    wctx.quadraticCurveTo(S * 0.56, -S * 0.48, S * 1.08, -S * 0.62);
    wctx.moveTo(0, S * 0.04);
    wctx.quadraticCurveTo(S * 0.58, -S * 0.18, S * 1.06, -S * 0.26);
    wctx.moveTo(0, S * 0.07);
    wctx.quadraticCurveTo(S * 0.48, S * 0.02, S * 0.9, S * 0.1);
    wctx.moveTo(0, S * 0.1);
    wctx.quadraticCurveTo(S * 0.42, S * 0.34, S * 0.68, S * 0.66);
    wctx.stroke();

    wctx.fillStyle = pal.spot;
    wctx.beginPath();
    wctx.arc(S * 1.08, -S * 0.56, S * 0.055, 0, Math.PI * 2);
    wctx.arc(S * 0.96, -S * 0.38, S * 0.036, 0, Math.PI * 2);
    wctx.fill();

    const bc = document.createElement("canvas");
    bc.width = bodyW * 2;
    bc.height = bodyH * 2;
    const bctx = bc.getContext("2d");
    bctx.scale(2, 2);
    bctx.translate(bx, by);
    bctx.fillStyle = pal.body;
    bctx.beginPath();
    bctx.ellipse(0, S * 0.14, S * 0.068, S * 0.34, 0, 0, Math.PI * 2);
    bctx.fill();
    bctx.beginPath();
    bctx.arc(0, -S * 0.18, S * 0.055, 0, Math.PI * 2);
    bctx.fill();
    bctx.strokeStyle = pal.body;
    bctx.lineWidth = Math.max(0.85, S * 0.022);
    bctx.lineCap = "round";
    bctx.beginPath();
    bctx.moveTo(-S * 0.02, -S * 0.21);
    bctx.quadraticCurveTo(-S * 0.14, -S * 0.44, -S * 0.22, -S * 0.48);
    bctx.moveTo(S * 0.02, -S * 0.21);
    bctx.quadraticCurveTo(S * 0.14, -S * 0.44, S * 0.22, -S * 0.48);
    bctx.stroke();

    return {
      name: pal.name,
      trailTint: pal.trailTint,
      baseSize: S,
      wingCanvas: wc,
      wingW,
      wingH,
      wingOriginY: originY,
      bodyCanvas: bc,
      bodyW,
      bodyH,
      bx,
      by
    };
  });
}

function buildBeeSprite() {
  const s = 12;
  const w = 32;
  const h = 32;
  const c = document.createElement("canvas");
  c.width = w * 2;
  c.height = h * 2;
  const ctx = c.getContext("2d");
  ctx.scale(2, 2);
  ctx.translate(16, 16);

  const bodyGrad = ctx.createLinearGradient(0, -s * 0.55, 0, s * 0.6);
  bodyGrad.addColorStop(0, "#FFD45E");
  bodyGrad.addColorStop(0.5, "#F2AE2C");
  bodyGrad.addColorStop(1, "#C97D14");
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, s * 0.08, s * 0.34, s * 0.52, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#2E1A0E";
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.06, s * 0.32, s * 0.09, 0, 0, Math.PI * 2);
  ctx.ellipse(0, s * 0.18, s * 0.3, s * 0.09, 0, 0, Math.PI * 2);
  ctx.ellipse(0, s * 0.4, s * 0.2, s * 0.07, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, -s * 0.42, s * 0.22, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#2E1A0E";
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(-s * 0.08, -s * 0.58);
  ctx.quadraticCurveTo(-s * 0.22, -s * 0.82, -s * 0.3, -s * 0.86);
  ctx.moveTo(s * 0.08, -s * 0.58);
  ctx.quadraticCurveTo(s * 0.22, -s * 0.82, s * 0.3, -s * 0.86);
  ctx.stroke();

  return { canvas: c, baseSize: s, w, h };
}

/**
 * Scroll-activated butterflies + flower-foraging tiny honeybees in Day mode,
 * seamlessly morphing into glowing golden fireflies when switched to Night mode.
 */
export default function ButterflyCanvas({ scrollProgressRef, scrollVelocityRef, themeModeRef, backgroundPausedRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const glowSprites = {
      gold: makeGlowSprite("rgba(255,250,210,0.98)", "rgba(255,198,84,0.85)", "rgba(242,136,56,0.34)"),
      rose: makeGlowSprite("rgba(255,244,250,0.98)", "rgba(255,152,196,0.85)", "rgba(220,76,136,0.34)"),
      opal: makeGlowSprite("rgba(246,242,255,0.98)", "rgba(192,162,255,0.85)", "rgba(128,104,228,0.34)"),
      cyan: makeGlowSprite("rgba(232,252,255,0.98)", "rgba(88,214,255,0.88)", "rgba(24,116,228,0.36)"),
      emerald: makeGlowSprite("rgba(232,255,242,0.98)", "rgba(92,234,168,0.88)", "rgba(20,152,96,0.36)"),
      ruby: makeGlowSprite("rgba(255,238,242,0.98)", "rgba(250,96,128,0.88)", "rgba(176,22,58,0.36)")
    };

    const starSprites = {
      gold: makeStarSprite("rgba(255,248,200,1)", "rgba(255,186,74,0.68)"),
      rose: makeStarSprite("rgba(255,240,248,1)", "rgba(246,136,184,0.68)"),
      opal: makeStarSprite("rgba(246,240,255,1)", "rgba(176,144,250,0.68)"),
      cyan: makeStarSprite("rgba(236,252,255,1)", "rgba(76,210,255,0.72)"),
      emerald: makeStarSprite("rgba(236,255,244,1)", "rgba(86,232,166,0.72)"),
      ruby: makeStarSprite("rgba(255,236,242,1)", "rgba(248,88,124,0.72)")
    };

    const nightFireflySprite = makeGlowSprite(
      "rgba(255,254,230,1)",
      "rgba(255,232,126,0.92)",
      "rgba(218,194,54,0.38)"
    );

    const heartSprites = {
      rose: makeHeartSprite("#FF91B8", "#D81F54", "rgba(255, 110, 160, 0.52)"),
      gold: makeHeartSprite("#FFF3AE", "#F2A82E", "rgba(255, 224, 116, 0.58)"),
      opal: makeHeartSprite("#EFE2FF", "#9B74EC", "rgba(186, 152, 255, 0.52)"),
      cyan: makeHeartSprite("#B6F6FF", "#168AF0", "rgba(82, 212, 255, 0.56)"),
      emerald: makeHeartSprite("#BDFCE0", "#14A86E", "rgba(82, 232, 162, 0.54)"),
      ruby: makeHeartSprite("#FFAFBE", "#BD0E38", "rgba(246, 82, 114, 0.56)")
    };

    const glitterSprites = [
      makeGlitterSprite("#FFF8CF", "rgba(255, 214, 96, 0.8)"),
      makeGlitterSprite("#FFD8EC", "rgba(255, 128, 178, 0.78)"),
      makeGlitterSprite("#FFF5E0", "rgba(246, 200, 118, 0.78)"),
      makeGlitterSprite("#EFE3FF", "rgba(188, 152, 255, 0.75)"),
      makeGlitterSprite("#C8F6FF", "rgba(72, 212, 255, 0.8)"),
      makeGlitterSprite("#C8FFE4", "rgba(72, 232, 156, 0.78)"),
      makeGlitterSprite("#FFD4DE", "rgba(248, 86, 118, 0.78)")
    ];

    const butterflySprites = buildButterflySprites();
    const beeSprite = buildBeeSprite();

    // Shuffled deck keeps all 7 vivid species colors represented instead of repeating by luck
    const paletteDeck = butterflySprites.map((_, i) => i);
    for (let i = paletteDeck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [paletteDeck[i], paletteDeck[j]] = [paletteDeck[j], paletteDeck[i]];
    }
    let nextPaletteCursor = 0;
    function takeNextButterflySprite(currentName) {
      for (let tries = 0; tries < butterflySprites.length; tries++) {
        const spr = butterflySprites[paletteDeck[nextPaletteCursor % paletteDeck.length]];
        nextPaletteCursor++;
        if (spr.name !== currentName || tries === butterflySprites.length - 1) return spr;
      }
      return butterflySprites[0];
    }

    let width = 0;
    let height = 0;
    let dpr = 1;
    let butterflies = [];
    let bees = [];
    let sparkles = [];
    let maxSparkles = 90;

    function resetButterflyAtEdge(b, w, h) {
      const fromLeft = Math.random() < 0.5;
      const isMob = w < 640;
      // Rarely (~16% of passes) let a butterfly wander higher; mostly cruise over the lower flower field
      const rareHighPass = Math.random() < 0.16;
      const yMin = rareHighPass ? 0.30 : isMob ? 0.65 : 0.52;
      const ySpan = rareHighPass ? 0.34 : isMob ? 0.24 : 0.32;

      const x = fromLeft ? -26 : w + 26;
      const y = h * (yMin + Math.random() * ySpan);
      const entryAngle = fromLeft
        ? (Math.random() - 0.5) * 0.72
        : Math.PI + (Math.random() - 0.5) * 0.72;

      b.x = x;
      b.y = y;
      b.cruiseTop = rareHighPass ? 0.26 : isMob ? 0.61 : 0.49;
      b.baseSpeed = 0.85 + Math.random() * 0.95;
      b.entryBoost = 1.25 + Math.random() * 0.65;
      b.headingAngle = entryAngle;
      b.displayAngle = entryAngle + Math.PI * 0.5;
      b.targetTurnRate = (Math.random() - 0.5) * 0.04;
      b.turnRate = b.targetTurnRate;
      b.turnTimer = 450 + Math.random() * 1100;
      b.glideTimer = 900 + Math.random() * 1800;
      b.isGliding = false;
      b.sprite = takeNextButterflySprite(b.sprite?.name);
      b.trail = [];
      b.entered = true;
    }

    function createButterfly(idx, w, h) {
      const thresholdSteps = [0.16, 0.22, 0.28, 0.35, 0.42, 0.5, 0.58, 0.66];
      return {
        idx,
        x: -40,
        y: h * 0.66,
        cruiseTop: 0.49,
        baseSpeed: 1.0 + Math.random() * 0.7,
        entryBoost: 1.3,
        headingAngle: 0,
        displayAngle: 0,
        turnRate: 0,
        targetTurnRate: 0,
        turnTimer: 500 + Math.random() * 900,
        glideTimer: 800 + Math.random() * 1600,
        isGliding: false,
        size: (w < 640 ? 17 : 20) + Math.random() * 6,
        wingPhase: Math.random() * Math.PI * 2,
        wingSpeed: 0.0085 + Math.random() * 0.0045,
        sprite: butterflySprites[paletteDeck[idx % paletteDeck.length]],
        appearAt: thresholdSteps[idx % thresholdSteps.length],
        emitAccum: 0,
        depthScale: 0.82 + Math.random() * 0.28,
        trail: [],
        entered: false
      };
    }

    function pickNextFlowerTarget(w, h) {
      const isMob = w < 640;
      return {
        tx: w * (0.1 + Math.random() * 0.8),
        ty: h * (isMob ? 0.77 + Math.random() * 0.16 : 0.65 + Math.random() * 0.22)
      };
    }

    function createBee(idx, w, h) {
      const fromLeft = idx % 2 === 1;
      const isMob = w < 640;
      const target = pickNextFlowerTarget(w, h);
      return {
        x: fromLeft ? -18 : w + 18,
        y: h * ((isMob ? 0.78 : 0.68) + (idx % 3) * 0.05),
        vx: 0,
        vy: 0,
        tx: target.tx,
        ty: target.ty,
        hoverTimer: 0,
        size: w < 640 ? 9 : 11,
        wingPhase: idx * 1.7,
        angle: fromLeft ? Math.PI * 0.5 : -Math.PI * 0.5,
        appearAt: 0.2 + idx * 0.1,
        entered: false,
        buzzSeed: idx * 2.9,
        emitAccum: 0
      };
    }

    function resize() {
      const w = window.innerWidth;
      const isCompact = w < 768;
      dpr = Math.min(window.devicePixelRatio || 1, isCompact ? 1.0 : 1.25);
      maxSparkles = isCompact ? 50 : 115;
      width = w;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetButterflies = w < 640 ? 3 : 6;
      if (butterflies.length !== targetButterflies) {
        butterflies = Array.from({ length: targetButterflies }, (_, i) => createButterfly(i, width, height));
      }

      const targetBees = 2;
      if (bees.length !== targetBees) {
        bees = Array.from({ length: targetBees }, (_, i) => createBee(i, width, height));
      }
    }

    resize();
    window.addEventListener("resize", resize);

    let rafId = 0;
    let lastTime = performance.now();
    let hasContent = true;
    let nightMorph = themeModeRef?.current === "night" ? 1 : 0;
    const hitHearts = [];
    const glitterDrops = [];
    let heartsPoppedCount = 0;

    function resetBeeAtEdge(bee, idx) {
      const fromLeft = idx % 2 === 1;
      const t = pickNextFlowerTarget(width, height);
      bee.x = fromLeft ? -22 : width + 22;
      bee.y = height * ((width < 640 ? 0.76 : 0.64) + (idx % 3) * 0.05);
      bee.vx = 0;
      bee.vy = 0;
      bee.tx = t.tx;
      bee.ty = t.ty;
      bee.hoverTimer = 0;
      bee.entered = true;
    }

    function spawnHeartCelebration(x, y, tint = "rose") {
      heartsPoppedCount++;
      canvas.dataset.heartsPopped = String(heartsPoppedCount);
      hitHearts.push({
        x,
        y,
        vy: -0.28,
        life: 0,
        maxLife: 1050,
        tint: heartSprites[tint] ? tint : "rose",
        wobblePhase: Math.random() * Math.PI * 2
      });

      const count = width < 768 ? 30 : 44;
      for (let k = 0; k < count; k++) {
        if (glitterDrops.length > 360) break;
        const t = (k / count) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        glitterDrops.push({
          x: x + hx * 0.9 + (Math.random() - 0.5) * 4,
          y: y + hy * 0.9 + (Math.random() - 0.5) * 4,
          vx: (Math.random() - 0.5) * 1.1 + hx * 0.045,
          vy: 0.45 + Math.random() * 1.45 + hy * 0.02,
          size: 8 + Math.random() * 9,
          life: 0,
          maxLife: 1200 + Math.random() * 850,
          twinkleOffset: Math.random() * Math.PI * 2,
          sprIdx: k % glitterSprites.length
        });
      }
    }

    function onGlobalPointerDown(e) {
      if (e._critterHandled) return;
      if (
        e.target &&
        e.target.closest &&
        e.target.closest("button, a, [data-testid='holiday-finale-overlay'], [data-testid='theme-mode-toggle']")
      ) {
        return;
      }
      const progress = scrollProgressRef?.current ?? 0;
      if (progress < 0.14) return;

      const px = e.clientX;
      const py = e.clientY;
      let bestDist = Infinity;
      let bestKind = null;
      let bestObj = null;
      let bestIdx = -1;

      for (let i = 0; i < butterflies.length; i++) {
        const b = butterflies[i];
        if (!b.entered || progress < b.appearAt) continue;
        const d = Math.hypot(b.x - px, b.y - py);
        const hitR = Math.max(46, b.size * 2.1);
        if (d <= hitR && d < bestDist) {
          bestDist = d;
          bestKind = "butterfly";
          bestObj = b;
          bestIdx = i;
        }
      }

      const beeAlive = nightMorph < 0.72;
      if (beeAlive) {
        for (let i = 0; i < bees.length; i++) {
          const bee = bees[i];
          if (!bee.entered || progress < bee.appearAt) continue;
          const d = Math.hypot(bee.x - px, bee.y - py);
          if (d <= 44 && d < bestDist) {
            bestDist = d;
            bestKind = "bee";
            bestObj = bee;
            bestIdx = i;
          }
        }
      }

      if (bestObj) {
        e._critterHandled = true;
        const tint =
          bestKind === "bee" || nightMorph > 0.5
            ? "gold"
            : bestObj.sprite?.trailTint || "rose";
        spawnHeartCelebration(bestObj.x, bestObj.y, tint);
        if (bestKind === "butterfly") {
          resetButterflyAtEdge(bestObj, width, height);
        } else {
          resetBeeAtEdge(bestObj, bestIdx);
        }
      }
    }
    window.addEventListener("pointerdown", onGlobalPointerDown, { passive: true });
    window.__getActiveCritterPoint = () => {
      const b =
        butterflies.find((it) => {
          if (!it.entered || it.x <= 60 || it.x >= width - 60 || it.y <= 80 || it.y >= height - 80) {
            return false;
          }
          const el = document.elementFromPoint(it.x, it.y);
          return !el || !el.closest("button, a, [data-testid='holiday-finale-overlay']");
        }) ||
        butterflies.find((it) => it.entered && it.x > 40 && it.x < width - 40 && it.y > 60 && it.y < height - 60);
      return {
        x: b ? Math.round(b.x) : Math.round(width * 0.12),
        y: b ? Math.round(b.y) : Math.round(height * 0.56),
        butterflies: butterflies.length,
        bees: bees.length,
        colors: [...new Set(butterflies.map((it) => it.sprite.name))]
      };
    };

    function spawnTrailParticle(x, y, vx, vy, sizeBase, tint, isHoney = false) {
      if (sparkles.length > maxSparkles) return;
      const isStar = !isHoney && Math.random() < 0.28;
      sparkles.push({
        x: x + (Math.random() - 0.5) * sizeBase * 0.45,
        y: y + (Math.random() - 0.5) * sizeBase * 0.35,
        vx: -vx * (0.14 + Math.random() * 0.15) + (Math.random() - 0.5) * 0.28,
        vy: -vy * 0.08 + 0.05 + (Math.random() - 0.5) * 0.2,
        size: isHoney ? 4 + Math.random() * 4 : isStar ? 13 + Math.random() * 8 : 8 + Math.random() * 7,
        life: 0,
        maxLife: isHoney ? 380 + Math.random() * 220 : isStar ? 600 + Math.random() * 340 : 680 + Math.random() * 380,
        twinkleOffset: Math.random() * Math.PI * 2,
        tint,
        isStar
      });
    }

    function frame(now) {
      rafId = requestAnimationFrame(frame);
      if (document.hidden || backgroundPausedRef?.current) {
        lastTime = now;
        return;
      }

      const dt = Math.min(34, Math.max(8, now - lastTime));
      lastTime = now;

      const progress = scrollProgressRef?.current ?? 0;
      if (progress < 0.14) {
        if (hasContent) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, width, height);
          sparkles.length = 0;
          butterflies.forEach((b) => {
            b.entered = false;
            b.trail = [];
          });
          bees.forEach((bee) => {
            bee.entered = false;
          });
          hasContent = false;
        }
        return;
      }

      hasContent = true;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, width, height);

      const velocity = Math.abs(scrollVelocityRef?.current ?? 0);
      const scrollBoost = Math.min(1.5, velocity * 0.0008);
      const step = dt / 16.67;

      const targetNight = themeModeRef?.current === "night" ? 1 : 0;
      nightMorph += (targetNight - nightMorph) * Math.min(1, 0.075 * step);

      // Expose gentle telemetry & visual consistency
      canvas.dataset.mode = nightMorph > 0.5 ? "fireflies" : "butterflies";

      // 1. Edge-emerging meandering butterflies (morphing mid-flight into glowing fireflies in Night mode)
      for (let i = 0; i < butterflies.length; i++) {
        const b = butterflies[i];
        if (progress < b.appearAt) {
          b.entered = false;
          continue;
        }
        if (!b.entered) resetButterflyAtEdge(b, width, height);

        const localFade = Math.min(1, (progress - b.appearAt) * 7.5);
        if (localFade <= 0.02) continue;

        b.glideTimer -= dt;
        if (b.glideTimer <= 0) {
          b.isGliding = !b.isGliding;
          b.glideTimer = b.isGliding ? 320 + Math.random() * 480 : 900 + Math.random() * 1900;
        }
        const flapSpeedMult = b.isGliding ? 0.25 : 1 + scrollBoost * 0.35;
        b.wingPhase += dt * b.wingSpeed * flapSpeedMult;
        const rawFlap = b.isGliding ? 0.72 : Math.cos(b.wingPhase);
        const flapRatio = 0.24 + 0.76 * Math.pow(0.5 + 0.5 * rawFlap, 0.78);

        b.turnTimer -= dt;
        if (b.turnTimer <= 0) {
          b.targetTurnRate = (Math.random() - 0.5) * 0.056;
          b.turnTimer = 380 + Math.random() * 1250;
        }
        b.turnRate += (b.targetTurnRate - b.turnRate) * 0.06 * step;
        b.headingAngle += (b.turnRate + (Math.random() - 0.5) * 0.008) * step;

        const ceilY = height * (b.cruiseTop ?? 0.49);
        if (b.y < ceilY) {
          b.headingAngle += Math.sin(Math.PI * 0.5 - b.headingAngle) * 0.072 * step;
        } else if (b.y > height * 0.86) {
          b.headingAngle += Math.sin(-Math.PI * 0.5 - b.headingAngle) * 0.058 * step;
        }

        b.entryBoost = Math.max(0, (b.entryBoost || 0) - 0.011 * step);
        const curSpeed =
          (b.baseSpeed + b.entryBoost) *
          (1 + scrollBoost * 0.3) *
          (1 - nightMorph * 0.34) *
          (b.isGliding ? 0.85 : 0.86 + 0.24 * Math.sin(b.wingPhase));
        const vx = Math.cos(b.headingAngle) * curSpeed;
        const vy = Math.sin(b.headingAngle) * curSpeed;
        b.x += vx * step;
        b.y += vy * step;

        const margin = 95;
        if (b.x < -margin || b.x > width + margin || b.y < -margin || b.y > height + margin) {
          resetButterflyAtEdge(b, width, height);
          continue;
        }

        const targetDisplay = b.headingAngle + Math.PI * 0.5;
        b.displayAngle += Math.sin(targetDisplay - b.displayAngle) * 0.15 * step;

        b.trail.unshift({ x: b.x, y: b.y });
        if (b.trail.length > 9) b.trail.pop();

        b.emitAccum += step * (0.55 + scrollBoost * 0.4);
        if (b.emitAccum >= 1) {
          b.emitAccum = 0;
          const tailX = b.x - Math.cos(b.headingAngle) * b.size * 0.45;
          const tailY = b.y - Math.sin(b.headingAngle) * b.size * 0.45;
          const trailTint = nightMorph > 0.45 ? "gold" : b.sprite.trailTint;
          spawnTrailParticle(tailX, tailY, vx, vy, b.size, trailTint, false);
        }

        const tintSprite = glowSprites[nightMorph > 0.45 ? "gold" : b.sprite.trailTint];
        for (let k = 1; k < b.trail.length; k++) {
          const pt = b.trail[k];
          const tFade = 1 - k / b.trail.length;
          ctx.globalAlpha = tFade * tFade * (0.34 + nightMorph * 0.22) * localFade;
          const orb = b.size * (0.48 + tFade * 0.52);
          ctx.drawImage(tintSprite, pt.x - orb * 0.5, pt.y - orb * 0.5, orb, orb);
        }

        const butterflyAlpha = Math.max(0, 1 - nightMorph * 1.18) * localFade;
        const fireflyAlpha = Math.min(1, nightMorph * 1.25) * localFade;

        if (butterflyAlpha > 0.01) {
          ctx.globalAlpha = 0.28 * butterflyAlpha;
          const auraSize = b.size * 2.7 * b.depthScale;
          ctx.drawImage(glowSprites[b.sprite.trailTint], b.x - auraSize * 0.5, b.y - auraSize * 0.5, auraSize, auraSize);

          const spr = b.sprite;
          const sc = (b.size / spr.baseSize) * b.depthScale * (1 - nightMorph * 0.55);
          ctx.save();
          ctx.globalAlpha = 0.94 * butterflyAlpha;
          ctx.translate(b.x, b.y);
          ctx.rotate(b.displayAngle);
          ctx.scale(sc, sc);

          ctx.save();
          ctx.scale(flapRatio, 1);
          ctx.drawImage(spr.wingCanvas, 0, -spr.wingOriginY, spr.wingW, spr.wingH);
          ctx.restore();

          ctx.save();
          ctx.scale(-flapRatio, 1);
          ctx.drawImage(spr.wingCanvas, 0, -spr.wingOriginY, spr.wingW, spr.wingH);
          ctx.restore();

          ctx.drawImage(spr.bodyCanvas, -spr.bx, -spr.by, spr.bodyW, spr.bodyH);
          ctx.restore();
        }

        if (fireflyAlpha > 0.01) {
          const lanternPulse = 0.52 + 0.48 * Math.sin(now * 0.0052 + b.idx * 2.1 + Math.cos(now * 0.002 + b.idx));
          const fSize = b.size * (2.3 + 0.9 * lanternPulse) * b.depthScale;
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = fireflyAlpha * (0.65 + 0.35 * lanternPulse);
          ctx.drawImage(nightFireflySprite, b.x - fSize * 0.5, b.y - fSize * 0.5, fSize, fSize);
          ctx.globalCompositeOperation = "source-over";
        }
      }

      // 2. Tiny fuzzy honeybees sleep peacefully during Night mode
      const beeNightMult = Math.max(0, 1 - nightMorph * 1.45);
      for (let i = 0; i < bees.length; i++) {
        const bee = bees[i];
        if (progress < bee.appearAt || beeNightMult <= 0.02) {
          bee.entered = false;
          continue;
        }
        if (!bee.entered) {
          const fromLeft = i % 2 === 1;
          bee.x = fromLeft ? -22 : width + 22;
          bee.y = height * (0.68 + (i % 3) * 0.06);
          const t = pickNextFlowerTarget(width, height);
          bee.tx = t.tx;
          bee.ty = t.ty;
          bee.hoverTimer = 0;
          bee.entered = true;
        }

        const beeFade = Math.min(1, (progress - bee.appearAt) * 7.5) * beeNightMult;
        const dx = bee.tx - bee.x;
        const dy = bee.ty - bee.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 18) {
          bee.hoverTimer += dt;
          bee.vx *= 0.85;
          bee.vy *= 0.85;
          bee.x += Math.sin(now * 0.012 + bee.buzzSeed) * 0.42 * step;
          bee.y += Math.cos(now * 0.015 + bee.buzzSeed) * 0.35 * step;
          if (bee.hoverTimer > 900 + (i % 3) * 350) {
            const next = pickNextFlowerTarget(width, height);
            bee.tx = next.tx;
            bee.ty = next.ty;
            bee.hoverTimer = 0;
          }
        } else {
          const angleToTarget = Math.atan2(dy, dx);
          const arcWobble = Math.sin(now * 0.0045 + bee.buzzSeed) * 0.36;
          const speed = Math.min(3.6, Math.max(1.5, dist * 0.025));
          const desiredVx = Math.cos(angleToTarget + arcWobble) * speed;
          const desiredVy = Math.sin(angleToTarget + arcWobble) * speed;
          bee.vx += (desiredVx - bee.vx) * 0.11 * step;
          bee.vy += (desiredVy - bee.vy) * 0.11 * step;
          bee.x += bee.vx * step;
          bee.y += bee.vy * step;
        }

        const speedNow = Math.hypot(bee.vx, bee.vy);
        if (speedNow > 0.15) {
          const heading = Math.atan2(bee.vy, bee.vx) + Math.PI * 0.5;
          bee.angle += Math.sin(heading - bee.angle) * 0.18 * step;
        }

        bee.emitAccum += step * 0.34;
        if (bee.emitAccum >= 1) {
          bee.emitAccum = 0;
          spawnTrailParticle(bee.x, bee.y, bee.vx, bee.vy, bee.size, "gold", true);
        }

        ctx.globalAlpha = 0.22 * beeFade;
        ctx.drawImage(glowSprites.gold, bee.x - bee.size * 1.35, bee.y - bee.size * 1.35, bee.size * 2.7, bee.size * 2.7);

        ctx.save();
        ctx.globalAlpha = 0.94 * beeFade;
        ctx.translate(bee.x, bee.y);
        ctx.rotate(bee.angle);
        const wingSpread = 0.42 + 0.58 * Math.abs(Math.sin(now * 0.062 + bee.wingPhase));
        const bsc = bee.size / beeSprite.baseSize;
        ctx.scale(bsc, bsc);

        ctx.fillStyle = "rgba(255, 253, 245, 0.78)";
        const wy = -beeSprite.baseSize * 0.12;
        const wrx = beeSprite.baseSize * 0.55;
        const wry = beeSprite.baseSize * 0.28 * wingSpread;
        ctx.beginPath();
        ctx.ellipse(-beeSprite.baseSize * 0.52, wy, wrx, wry, 0.35, 0, Math.PI * 2);
        ctx.ellipse(beeSprite.baseSize * 0.52, wy, wrx, wry, -0.35, 0, Math.PI * 2);
        ctx.fill();

        ctx.drawImage(beeSprite.canvas, -16, -16, beeSprite.w, beeSprite.h);
        ctx.restore();
      }

      // 3. Render & fade trailing stardust / firefly embers smoothly
      ctx.globalCompositeOperation = nightMorph > 0.4 || progress < 0.55 ? "lighter" : "source-over";
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const sp = sparkles[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          sparkles.splice(i, 1);
          continue;
        }
        sp.x += sp.vx * step;
        sp.y += sp.vy * step;
        sp.vx *= 0.985;
        sp.vy *= 0.985;

        const t = sp.life / sp.maxLife;
        const fade = Math.sin(t * Math.PI) * (1 - t * 0.25);
        const twinkle = 0.72 + 0.28 * Math.sin(now * 0.015 + sp.twinkleOffset);

        ctx.globalAlpha = fade * twinkle * 0.88;
        const spr = sp.isStar ? starSprites[sp.tint] : glowSprites[sp.tint];
        const sz = sp.size * (1 - t * 0.35);
        ctx.drawImage(spr, sp.x - sz * 0.5, sp.y - sz * 0.5, sz, sz);
      }
      // 4. Render popped luminous hearts & cascading falling glitter sparks
      for (let i = hitHearts.length - 1; i >= 0; i--) {
        const h = hitHearts[i];
        h.life += dt;
        if (h.life >= h.maxLife) {
          hitHearts.splice(i, 1);
          continue;
        }
        const t = h.life / h.maxLife;
        h.y += h.vy * step;
        const popScale = t < 0.22 ? 0.35 + (t / 0.22) * 0.85 : 1.2 - (t - 0.22) * 0.32;
        const fade = t < 0.65 ? 1 : 1 - (t - 0.65) / 0.35;
        const sz = 44 * popScale;
        ctx.globalAlpha = Math.max(0, fade * 0.96);
        ctx.drawImage(
          heartSprites[h.tint],
          h.x + Math.sin(h.life * 0.008 + h.wobblePhase) * 3 - sz * 0.5,
          h.y - sz * 0.5,
          sz,
          sz
        );
      }

      if (glitterDrops.length) {
        ctx.globalCompositeOperation = "lighter";
        for (let i = glitterDrops.length - 1; i >= 0; i--) {
          const g = glitterDrops[i];
          g.life += dt;
          if (g.life >= g.maxLife || g.y > height + 30) {
            glitterDrops.splice(i, 1);
            continue;
          }
          g.vy += 0.032 * step;
          g.vx *= 0.985;
          g.x += (g.vx + Math.sin(now * 0.006 + g.twinkleOffset) * 0.35) * step;
          g.y += g.vy * step;

          const t = g.life / g.maxLife;
          const fade = t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85;
          const shimmer = 0.45 + 0.55 * Math.sin(now * 0.022 + g.twinkleOffset);
          ctx.globalAlpha = Math.max(0, fade * shimmer);
          const sz = g.size * (1 - t * 0.3);
          ctx.drawImage(glitterSprites[g.sprIdx], g.x - sz * 0.5, g.y - sz * 0.5, sz, sz);
        }
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
    }

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onGlobalPointerDown);
      delete window.__getActiveCritterPoint;
    };
  }, [scrollProgressRef, scrollVelocityRef, themeModeRef, backgroundPausedRef]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="critter-canvas"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30"
    />
  );
}
