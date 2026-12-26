import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";

const GOLDEN_ANGLE = 2.399963229728653;

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Fifth-order Ken Perlin smootherstep curve (zero velocity & zero acceleration jerk at endpoints)
 * for ultra-silky fluid petal unfurling.
 */
function silkEase(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

/**
 * Broad rounded obovate rose-petal silhouette width profile:
 * narrow claw base -> broad velvety shoulder around v=0.68 -> smooth rounded crown (no square ears!).
 */
function petalOutlineWidth(v) {
  return 0.18 + 0.82 * Math.sin(Math.pow(v, 0.72) * Math.PI * 0.82);
}

function petalTopContour(u) {
  // Smooth continuous semicircular upper rose-petal crown (zero sharp flaps/wings)
  return 0.11 * (1 - Math.sqrt(Math.max(0.02, 1 - u * u * 0.78))) + 0.008 * Math.exp(-u * u * 16);
}

function traceExactPetalMask(ctx) {
  const seg = 56;
  ctx.beginPath();
  for (let i = 0; i <= seg; i++) {
    const v = i / seg;
    const w = petalOutlineWidth(v);
    const vEff = v * (1 - petalTopContour(1));
    const x = 256 + 224 * w;
    const y = 512 * (1 - (0.04 + 0.915 * vEff));
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  const wTop = petalOutlineWidth(1);
  for (let iu = 0; iu <= 40; iu++) {
    const u = 1 - (iu / 40) * 2;
    const vEff = 1 - petalTopContour(u);
    const x = 256 + 224 * u * wTop;
    const y = 512 * (1 - (0.04 + 0.915 * vEff));
    ctx.lineTo(x, y);
  }
  for (let i = seg; i >= 0; i--) {
    const v = i / seg;
    const w = petalOutlineWidth(v);
    const vEff = v * (1 - petalTopContour(-1));
    const x = 256 - 224 * w;
    const y = 512 * (1 - (0.04 + 0.915 * vEff));
    ctx.lineTo(x, y);
  }
  ctx.closePath();
}

/**
 * Generates shared procedural silk-velvet rose-petal textures with delicate botanical veins
 * and soft translucent crimson-rose rim glow.
 */
function createRosePetalTextures(maxAniso = 4) {
  const size = 512;

  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cctx = colorCanvas.getContext("2d");

  const alphaCanvas = document.createElement("canvas");
  alphaCanvas.width = size;
  alphaCanvas.height = size;
  const actx = alphaCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext("2d");

  // 1. Alpha mask (smooth organic rose-petal profile)
  actx.fillStyle = "#000000";
  actx.fillRect(0, 0, 512, 512);
  traceExactPetalMask(actx);
  actx.fillStyle = "#FFFFFF";
  actx.fill();

  // 2. Rich silk-velvet crimson gradient with dark wine fold shadows & sheer papery border
  cctx.fillStyle = "#760619";
  cctx.fillRect(0, 0, 512, 512);

  cctx.save();
  traceExactPetalMask(cctx);
  cctx.clip();

  const bodyGrad = cctx.createRadialGradient(256, 496, 16, 256, 250, 465);
  bodyGrad.addColorStop(0.0, "#140004");
  bodyGrad.addColorStop(0.2, "#3D020D");
  bodyGrad.addColorStop(0.48, "#740619");
  bodyGrad.addColorStop(0.78, "#A60C25");
  bodyGrad.addColorStop(0.93, "#CA1A37");
  bodyGrad.addColorStop(1.0, "#E73B58");
  cctx.fillStyle = bodyGrad;
  cctx.fillRect(0, 0, 512, 512);

  const sideAO = cctx.createLinearGradient(0, 0, 512, 0);
  sideAO.addColorStop(0, "rgba(22, 0, 5, 0.42)");
  sideAO.addColorStop(0.26, "rgba(80, 4, 16, 0.0)");
  sideAO.addColorStop(0.74, "rgba(80, 4, 16, 0.0)");
  sideAO.addColorStop(1, "rgba(22, 0, 5, 0.42)");
  cctx.fillStyle = sideAO;
  cctx.fillRect(0, 0, 512, 512);

  // Delicate curved botanical veins radiating organically
  for (let i = 0; i < 72; i++) {
    const t = i / 71;
    const spread = (t - 0.5) * 412;
    const ctrlX = 256 + spread * 0.48;
    const ctrlY = 270 + Math.abs(t - 0.5) * 90;
    const endX = 256 + spread;
    const endY = 34 + Math.abs(t - 0.5) * 140;

    cctx.beginPath();
    cctx.moveTo(256, 502);
    cctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
    cctx.strokeStyle = i % 2 === 0 ? "rgba(38, 1, 8, 0.2)" : "rgba(232, 82, 108, 0.12)";
    cctx.lineWidth = i % 5 === 0 ? 1.5 : 0.85;
    cctx.stroke();
  }

  // Sheer translucent crimson-rose rim shimmer (organic velvety contour)
  traceExactPetalMask(cctx);
  cctx.strokeStyle = "rgba(255, 122, 145, 0.34)";
  cctx.lineWidth = 7;
  cctx.stroke();

  traceExactPetalMask(cctx);
  cctx.strokeStyle = "rgba(255, 166, 182, 0.26)";
  cctx.lineWidth = 2.2;
  cctx.stroke();

  cctx.restore();

  // 3. Soft silk micro-vein bump map
  bctx.fillStyle = "#808080";
  bctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 72; i++) {
    const t = i / 71;
    const spread = (t - 0.5) * 412;
    bctx.beginPath();
    bctx.moveTo(256, 502);
    bctx.quadraticCurveTo(
      256 + spread * 0.48,
      270 + Math.abs(t - 0.5) * 90,
      256 + spread,
      34 + Math.abs(t - 0.5) * 140
    );
    bctx.strokeStyle = i % 2 === 0 ? "rgba(168, 168, 168, 0.32)" : "rgba(86, 86, 86, 0.24)";
    bctx.lineWidth = i % 4 === 0 ? 1.9 : 0.95;
    bctx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAniso;

  const alphaMap = new THREE.CanvasTexture(alphaCanvas);
  alphaMap.anisotropy = maxAniso;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = maxAniso;

  return { map, alphaMap, bumpMap };
}

/**
 * Generates shared serrated veined botanical rose-leaf texture pair.
 */
function createRoseLeafTextures() {
  const size = 256;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cctx = colorCanvas.getContext("2d");

  const alphaCanvas = document.createElement("canvas");
  alphaCanvas.width = size;
  alphaCanvas.height = size;
  const actx = alphaCanvas.getContext("2d");

  function traceSerratedLeaf(ctx) {
    ctx.beginPath();
    ctx.moveTo(128, 250);
    const steps = 16;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const y = 250 - t * 238;
      const w = Math.sin(Math.pow(t, 0.72) * Math.PI) * 94;
      const tooth = i > 1 && i < steps ? (i % 2 === 0 ? 5.5 : -2.5) : 0;
      ctx.lineTo(128 - (w + tooth), y);
    }
    ctx.lineTo(128, 8);
    for (let i = steps; i >= 1; i--) {
      const t = i / steps;
      const y = 250 - t * 238;
      const w = Math.sin(Math.pow(t, 0.72) * Math.PI) * 94;
      const tooth = i > 1 && i < steps ? (i % 2 === 0 ? 5.5 : -2.5) : 0;
      ctx.lineTo(128 + (w + tooth), y);
    }
    ctx.closePath();
  }

  actx.fillStyle = "#000";
  actx.fillRect(0, 0, size, size);
  traceSerratedLeaf(actx);
  actx.fillStyle = "#FFF";
  actx.fill();

  cctx.fillStyle = "#1F5A33";
  cctx.fillRect(0, 0, size, size);
  const grad = cctx.createLinearGradient(0, 250, 0, 12);
  grad.addColorStop(0, "#10371E");
  grad.addColorStop(0.55, "#266D3E");
  grad.addColorStop(1, "#4C9B5D");
  cctx.fillStyle = grad;
  cctx.fillRect(0, 0, size, size);

  cctx.strokeStyle = "rgba(180, 228, 178, 0.44)";
  cctx.lineWidth = 2.6;
  cctx.beginPath();
  cctx.moveTo(128, 248);
  cctx.lineTo(128, 16);
  cctx.stroke();

  cctx.lineWidth = 1.4;
  cctx.strokeStyle = "rgba(148, 206, 152, 0.3)";
  for (let i = 1; i <= 7; i++) {
    const y0 = 230 - i * 26;
    const span = Math.sin((i / 8) * Math.PI) * 74;
    cctx.beginPath();
    cctx.moveTo(128, y0);
    cctx.quadraticCurveTo(128 - span * 0.5, y0 - 8, 128 - span, y0 - 22);
    cctx.moveTo(128, y0);
    cctx.quadraticCurveTo(128 + span * 0.5, y0 - 8, 128 + span, y0 - 22);
    cctx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const alphaMap = new THREE.CanvasTexture(alphaCanvas);
  return { map, alphaMap };
}

/**
 * Generates dual-state asymmetric botanical rose-petal morph geometry
 * (closed tightly curled bud shell -> soft spoon-cupped open petal with subtle asymmetrical curl).
 */
function createMorphPetalGeometry({
  height = 0.5,
  wrapRadius = 0.14,
  arcAngle = 1.8,
  budInwardCurl = 0.11,
  openCup = 0.09,
  openLipFlare = 0.11,
  cornerRoll = 0.06,
  asymBias = 0.015,
  waveAmp = 0.008,
  seed = 0,
  layerTint = 1.0,
  segU = 16,
  segV = 16
}) {
  const closedPos = [];
  const openPos = [];
  const uvs = [];
  const colors = [];
  const indices = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    const budPinch = 1 - 0.44 * Math.pow(v, 2.0);
    const widthProfile = petalOutlineWidth(v);

    for (let iu = 0; iu <= segU; iu++) {
      const uNorm = iu / segU;
      const u = uNorm * 2 - 1;
      const vEff = v * (1 - petalTopContour(u));

      // STATE 0: Sleek closed bud shell curving gracefully over center
      const budTheta = u * (arcAngle * 0.6) * widthProfile;
      const rBud = wrapRadius * 0.8 * budPinch;
      const cx = rBud * Math.sin(budTheta);
      const cz =
        rBud * (Math.cos(budTheta) - 1) -
        Math.pow(vEff, 1.85) * budInwardCurl * (1 - 0.28 * u * u);
      const cy = vEff * height * 0.94;
      closedPos.push(cx, cy, cz);

      // STATE 1: Soft spoon-cupped open rose petal with continuous gentle rolled upper margin
      const openTheta = u * (arcAngle * 0.45) * widthProfile;
      const rOpen = wrapRadius * (1.2 + 0.14 * vEff);
      const ox = rOpen * Math.sin(openTheta) + Math.sin(vEff * Math.PI) * asymBias * 0.35;

      const cupCurve = -openCup * Math.sin(vEff * Math.PI * 0.86) * (1 - 0.58 * u * u);
      const upperT = Math.max(0, (vEff - 0.58) / 0.42);
      // Smooth continuous roll across the curved crown (no triangular outer wing corners!)
      const rimReflex =
        openLipFlare * Math.pow(upperT, 1.9) * (0.42 + 0.58 * (1 - u * u * 0.65));
      const gentleAsymCurl =
        cornerRoll * (u > 0 ? 0.55 : 0.35) * Math.pow(Math.abs(u), 1.4) * Math.pow(upperT, 1.75);
      const ruffle = waveAmp * Math.sin(u * 2.8 + seed) * Math.pow(vEff, 2.0);

      const oz =
        rOpen * (Math.cos(openTheta) - 1) + cupCurve + rimReflex + gentleAsymCurl + ruffle;
      const oy = vEff * height - (rimReflex + gentleAsymCurl) * 0.14;
      openPos.push(ox, oy, oz);

      uvs.push(0.5 + 0.432 * u * widthProfile, 0.04 + 0.915 * vEff);

      const shade = THREE.MathUtils.clamp(layerTint * (0.76 + 0.28 * vEff), 0.55, 1.1);
      colors.push(shade, shade, shade);
    }
  }

  const stride = segU + 1;
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * stride + iu;
      const b = a + 1;
      const c = (iv + 1) * stride + iu;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(closedPos, 3));
  geom.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geom.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();

  const openHelper = new THREE.BufferGeometry();
  openHelper.setAttribute("position", new THREE.Float32BufferAttribute(openPos, 3));
  openHelper.setIndex(indices);
  openHelper.computeVertexNormals();

  const openPosAttr = new THREE.Float32BufferAttribute(openPos, 3);
  openPosAttr.name = "open";
  const openNormAttr = openHelper.getAttribute("normal").clone();
  openNormAttr.name = "open";

  geom.morphAttributes.position = [openPosAttr];
  geom.morphAttributes.normal = [openNormAttr];
  openHelper.dispose();

  return geom;
}

/**
 * Curved green botanical leaf blade geometry anchored at petiole base (0,0,0).
 */
function createBotanicalLeafGeom(length = 0.64, width = 0.34) {
  const segU = 10;
  const segV = 12;
  const pos = [];
  const uvs = [];
  const idx = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    const wLeaf = Math.sin(Math.pow(v, 0.72) * Math.PI);
    for (let iu = 0; iu <= segU; iu++) {
      const uNorm = iu / segU;
      const u = uNorm * 2 - 1;
      const x = u * (width * 0.5) * Math.max(0.08, wLeaf);
      const y = v * length - Math.pow(v, 2.2) * (length * 0.2);
      const z = Math.abs(u) * 0.036 * wLeaf + Math.sin(v * Math.PI) * 0.055;
      pos.push(x, y, z);
      uvs.push(0.5 + u * (0.04 + 0.36 * wLeaf), 0.025 + v * 0.94);
    }
  }

  const stride = segU + 1;
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * stride + iu;
      const b = a + 1;
      const c = (iv + 1) * stride + iu;
      const d = c + 1;
      idx.push(a, b, d, a, d, c);
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/**
 * Gently curved botanical green calyx leaf cupping softly beneath each rose head (never spear-like).
 */
function createSepalGeom() {
  const segU = 10;
  const segV = 14;
  const pos = [];
  const col = [];
  const idx = [];
  const c1 = new THREE.Color("#0E361C");
  const c2 = new THREE.Color("#236137");
  const c3 = new THREE.Color("#438C52");

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    const widthProfile = 0.22 + 0.78 * Math.sin(Math.pow(v, 0.72) * Math.PI * 0.88);
    for (let iu = 0; iu <= segU; iu++) {
      const u = (iu / segU) * 2 - 1;
      const x = u * 0.072 * widthProfile;
      // Gently arches backward down along the stem rather than sticking straight out like spikes
      const archBack = Math.pow(v, 2.2) * 0.088;
      const y = v * 0.24 - archBack * 0.35;
      const z = archBack - Math.sin(v * Math.PI * 0.85) * 0.018 + (1 - u * u) * 0.012;
      pos.push(x, y, z);

      const c = new THREE.Color();
      if (v < 0.5) c.lerpColors(c1, c2, v * 2);
      else c.lerpColors(c2, c3, (v - 0.5) * 2);
      col.push(c.r, c.g, c.b);
    }
  }

  const stride = segU + 1;
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * stride + iu;
      const b = a + 1;
      const c = (iv + 1) * stride + iu;
      const d = c + 1;
      idx.push(a, b, d, a, d, c);
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/**
 * Generates A/B subtle asymmetrical geometry variants per whorl so petals feel soft and organic, never rigid clones.
 */
function buildSharedRoseRingGeometries(segU = 16, segV = 16) {
  const baseSpecs = [
    // Ring 0: Tight spiral coiled heart matched to closedR/openR so zero self-intersection occurs
    {
      height: 0.34,
      wrapRadius: 0.038,
      arcAngle: 1.95,
      budInwardCurl: 0.026,
      openCup: 0.035,
      openLipFlare: 0.008,
      cornerRoll: 0.006,
      waveAmp: 0.001,
      layerTint: 0.62
    },
    // Ring 1: Inner deep velvety cup
    {
      height: 0.47,
      wrapRadius: 0.106,
      arcAngle: 2.42,
      budInwardCurl: 0.088,
      openCup: 0.095,
      openLipFlare: 0.052,
      cornerRoll: 0.036,
      waveAmp: 0.004,
      layerTint: 0.78
    },
    // Ring 2: Mid rounded chalice
    {
      height: 0.51,
      wrapRadius: 0.148,
      arcAngle: 2.02,
      budInwardCurl: 0.105,
      openCup: 0.098,
      openLipFlare: 0.09,
      cornerRoll: 0.06,
      waveAmp: 0.006,
      layerTint: 0.9
    },
    // Ring 3: Crown whorl
    {
      height: 0.53,
      wrapRadius: 0.184,
      arcAngle: 1.74,
      budInwardCurl: 0.118,
      openCup: 0.092,
      openLipFlare: 0.122,
      cornerRoll: 0.08,
      waveAmp: 0.007,
      layerTint: 0.98
    },
    // Ring 4: Outer velvety guard petals
    {
      height: 0.54,
      wrapRadius: 0.212,
      arcAngle: 1.56,
      budInwardCurl: 0.128,
      openCup: 0.084,
      openLipFlare: 0.14,
      cornerRoll: 0.095,
      waveAmp: 0.008,
      layerTint: 1.03
    }
  ];

  return baseSpecs.map((spec, idx) => [
    createMorphPetalGeometry({ ...spec, seed: 0.5 + idx * 1.1, asymBias: 0.016, segU, segV }),
    createMorphPetalGeometry({ ...spec, seed: 2.9 + idx * 1.3, asymBias: -0.016, segU, segV })
  ]);
}

/**
 * Assembles one sculpted 3D rose with petal-by-petal opening AND living individual breeze flutter.
 */
function buildLayered3DRose({
  ringGeoms,
  sepalGeom,
  petalMat,
  sepalMat,
  coreMat,
  isBud = false,
  isCompact = false,
  scale = 1
}) {
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const calyxCup = new THREE.Mesh(
    new THREE.SphereGeometry(0.102, 14, 10, 0, Math.PI * 2, Math.PI * 0.24, Math.PI * 0.76),
    sepalMat
  );
  calyxCup.position.y = -0.028;
  group.add(calyxCup);

  const budCore = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.22, 12, 1), coreMat);
  budCore.position.y = 0.14;
  group.add(budCore);

  const ringConfig = isBud
    ? isCompact
      ? [
          { ringIdx: 0, count: 4, closedR: 0.022, openR: 0.025, closedTilt: -0.02, openTilt: 0.01, order: 3 },
          { ringIdx: 1, count: 4, closedR: 0.035, openR: 0.041, closedTilt: 0.025, openTilt: 0.09, order: 2 },
          { ringIdx: 2, count: 4, closedR: 0.048, openR: 0.058, closedTilt: 0.04, openTilt: 0.175, order: 1 }
        ]
      : [
          { ringIdx: 0, count: 5, closedR: 0.022, openR: 0.025, closedTilt: -0.02, openTilt: 0.01, order: 3 },
          { ringIdx: 1, count: 5, closedR: 0.035, openR: 0.041, closedTilt: 0.025, openTilt: 0.085, order: 2 },
          { ringIdx: 2, count: 5, closedR: 0.048, openR: 0.058, closedTilt: 0.04, openTilt: 0.165, order: 1 }
        ]
    : isCompact
    ? [
        { ringIdx: 0, count: 4, closedR: 0.022, openR: 0.026, closedTilt: -0.02, openTilt: 0.045, order: 4 },
        { ringIdx: 1, count: 5, closedR: 0.036, openR: 0.048, closedTilt: 0.025, openTilt: 0.2, order: 3 },
        { ringIdx: 2, count: 6, closedR: 0.048, openR: 0.068, closedTilt: 0.04, openTilt: 0.37, order: 2 },
        { ringIdx: 3, count: 6, closedR: 0.06, openR: 0.086, closedTilt: 0.055, openTilt: 0.55, order: 1 },
        { ringIdx: 4, count: 4, closedR: 0.072, openR: 0.1, closedTilt: 0.07, openTilt: 0.7, order: 0 }
      ]
    : [
        { ringIdx: 0, count: 5, closedR: 0.022, openR: 0.026, closedTilt: -0.02, openTilt: 0.045, order: 4 },
        { ringIdx: 1, count: 6, closedR: 0.036, openR: 0.048, closedTilt: 0.025, openTilt: 0.2, order: 3 },
        { ringIdx: 2, count: 7, closedR: 0.048, openR: 0.068, closedTilt: 0.04, openTilt: 0.37, order: 2 },
        { ringIdx: 3, count: 7, closedR: 0.06, openR: 0.086, closedTilt: 0.055, openTilt: 0.55, order: 1 },
        { ringIdx: 4, count: 5, closedR: 0.072, openR: 0.1, closedTilt: 0.07, openTilt: 0.7, order: 0 }
      ];

  const petalsGroup = new THREE.Group();
  group.add(petalsGroup);

  const petals = [];
  let angleIdx = 0;

  const orderedRings = [...ringConfig].sort((a, b) => a.order - b.order);

  orderedRings.forEach((rc) => {
    const geomPair = ringGeoms[rc.ringIdx];
    for (let i = 0; i < rc.count; i++) {
      const wrap = new THREE.Group();
      const pivot = new THREE.Group();
      const mesh = new THREE.Mesh(geomPair[i % 2], petalMat);

      const petalJitter = 0.94 + ((i * 37) % 10) * 0.012;
      mesh.scale.set(petalJitter, petalJitter, 1);

      pivot.position.set(0, -rc.ringIdx * 0.008, rc.closedR);
      pivot.add(mesh);

      const azAngle = angleIdx * GOLDEN_ANGLE + rc.ringIdx * 0.42;
      wrap.rotation.y = azAngle;
      wrap.add(pivot);
      petalsGroup.add(wrap);

      petals.push({
        wrap,
        pivot,
        mesh,
        azAngle,
        closedR: rc.closedR,
        openR: rc.openR,
        closedTilt: rc.closedTilt,
        openTilt: rc.openTilt,
        outerWeight: rc.ringIdx / 4,
        flutterPhase: angleIdx * 1.37 + i * 0.73,
        flutterFreq: 1.25 + (i % 4) * 0.24,
        twistSign: i % 2 === 0 ? 1 : -1
      });
      angleIdx++;
    }
  });

  // Wide overlapping silk-timelapse stagger so every individual petal eases smoothly
  const totalPetals = petals.length;
  petals.forEach((p, seqIdx) => {
    const seqNorm = seqIdx / Math.max(1, totalPetals - 1);
    p.startAt = seqNorm * 0.54;
    p.endAt = Math.min(1.0, p.startAt + (isBud ? 0.48 : 0.46));
  });

  const sepals = [];
  for (let s = 0; s < 5; s++) {
    const wrap = new THREE.Group();
    const piv = new THREE.Group();
    const mesh = new THREE.Mesh(sepalGeom, sepalMat);
    piv.position.set(0, -0.02, 0.09);
    piv.add(mesh);
    wrap.rotation.y = (s / 5) * Math.PI * 2 + 0.25;
    wrap.add(piv);
    group.add(wrap);
    sepals.push({ piv, stagger: s * 0.06, phase: s * 1.25 });
  }

  // While calyx is tightly clasped (stage < 0.3), red petals stay hidden inside green calyx sepals;
  // as bud swells & sepals peel, petals emerge organically from within the green bud!
  function setFlowerStage(budRevealP, calyxP, bloomP, tSec = 0) {
    const petalEmergence = silkEase(0.18, 0.85, budRevealP);
    if (petalEmergence <= 0.01) {
      petalsGroup.visible = false;
    } else {
      petalsGroup.visible = true;
      petalsGroup.scale.set(
        THREE.MathUtils.lerp(0.35, 1.0, petalEmergence),
        THREE.MathUtils.lerp(0.28, 1.0, petalEmergence),
        THREE.MathUtils.lerp(0.35, 1.0, petalEmergence)
      );
      petalsGroup.position.y = THREE.MathUtils.lerp(-0.04, 0, petalEmergence);
    }
    budCore.scale.setScalar(Math.max(0.05, petalEmergence));

    for (let s = 0; s < sepals.length; s++) {
      const sp = sepals[s];
      const lp = silkEase(sp.stagger, Math.min(1, sp.stagger + 0.78), calyxP);
      const breeze = Math.sin(tSec * 1.35 + sp.phase) * 0.024 * lp;
      // Tightly clasped inward (-0.28) at closed shoot tip -> peeling outward/down to (0.86)
      sp.piv.rotation.x = THREE.MathUtils.lerp(-0.28, isBud ? 0.44 : 0.88, lp) + breeze;
      sp.piv.position.z = THREE.MathUtils.lerp(0.072, 0.098, lp);
    }

    if (!petalsGroup.visible) return;
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      const lp = silkEase(p.startAt, p.endAt, bloomP);

      const swayAmp = (0.014 + p.outerWeight * 0.028) * lp;
      const swayA = Math.sin(tSec * p.flutterFreq + p.flutterPhase);
      const swayB = Math.cos(tSec * (p.flutterFreq * 0.78) + p.flutterPhase * 1.3);

      p.pivot.rotation.x = THREE.MathUtils.lerp(p.closedTilt, p.openTilt, lp) + swayA * swayAmp;
      p.pivot.rotation.z = swayB * swayAmp * 0.65;
      p.pivot.position.z = THREE.MathUtils.lerp(p.closedR, p.openR, lp);

      const baseMorph = silkEase(0.06, 0.94, lp);
      p.mesh.morphTargetInfluences[0] = THREE.MathUtils.clamp(
        baseMorph + swayB * 0.045 * baseMorph,
        0,
        1.06
      );
      p.wrap.rotation.y = p.azAngle + (1 - lp) * 0.18 * p.twistSign + swayA * swayAmp * 0.35;
    }
  }

  setFlowerStage(reducedInitZero(), 0, 0, 0);
  return { group, setFlowerStage, calyxCupGeom: calyxCup.geometry, budCoreGeom: budCore.geometry };
}

function reducedInitZero() {
  return 0;
}

const HERO_LAL_GLYPHS = [
  {
    ch: "L",
    t0: 0.0,
    t1: 0.34,
    brushEm: 0.22,
    pts: [
      [0.08, -0.7],
      [0.46, -0.7],
      [0.29, -0.69],
      [0.21, -0.38],
      [0.12, -0.03],
      [-0.01, -0.02],
      [0.27, -0.02],
      [0.48, -0.04],
      [0.52, -0.18]
    ]
  },
  {
    ch: "a",
    t0: 0.35,
    t1: 0.69,
    brushEm: 0.21,
    pts: [
      [0.39, -0.48],
      [0.25, -0.53],
      [0.11, -0.44],
      [0.03, -0.24],
      [0.05, -0.06],
      [0.17, -0.01],
      [0.32, -0.14],
      [0.43, -0.49],
      [0.39, -0.28],
      [0.36, -0.07],
      [0.41, -0.01],
      [0.48, -0.09]
    ]
  },
  {
    ch: "l",
    t0: 0.7,
    t1: 1.0,
    brushEm: 0.21,
    pts: [
      [0.08, -0.78],
      [0.28, -0.79],
      [0.24, -0.6],
      [0.16, -0.3],
      [0.09, -0.05],
      [0.11, -0.01],
      [0.21, -0.01],
      [0.31, -0.1]
    ]
  }
];

function sampleGlyphPolyline(pts, p) {
  if (!pts.length) return { sub: [], nib: [0, 0] };
  if (p <= 0) return { sub: [pts[0]], nib: pts[0] };
  if (p >= 1) return { sub: pts, nib: pts[pts.length - 1] };

  let totalLen = 0;
  const segLens = [];
  for (let i = 1; i < pts.length; i++) {
    const len = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    segLens.push(len);
    totalLen += len;
  }
  const target = p * Math.max(0.0001, totalLen);
  let acc = 0;
  const sub = [pts[0]];
  let nib = pts[0];
  for (let i = 1; i < pts.length; i++) {
    const l = segLens[i - 1];
    if (acc + l >= target) {
      const f = l > 0 ? (target - acc) / l : 1;
      nib = [
        pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f,
        pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f
      ];
      sub.push(nib);
      break;
    }
    sub.push(pts[i]);
    acc += l;
    nib = pts[i];
  }
  return { sub, nib };
}

/**
 * Opening 3D Hero Rose Bouquet Scene (Three.js + GSAP).
 * Living silk-velvet petals with individual breeze tremor opening petal-by-petal inside a 3D orbit.
 */
export default function HeroBouquet({ mouseRef, onIntroComplete, backgroundPausedRef }) {
  const sectionRef = useRef(null);
  const mountRef = useRef(null);
  const titleRef = useRef(null);
  const titleCanvasRef = useRef(null);
  const writeProgressRef = useRef(0);
  const introCbRef = useRef(onIntroComplete);
  introCbRef.current = onIntroComplete;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCompactDevice =
      window.innerWidth < 768 || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isCompactDevice || (window.devicePixelRatio || 1) < 1.5,
        alpha: true,
        powerPreference: "high-performance"
      });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, isCompactDevice ? 1.25 : 1.65);
    renderer.setPixelRatio(dpr);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 45);

    const hemiLight = new THREE.HemisphereLight("#3B846B", "#091510", 0.92);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight("#FFF0E0", isCompactDevice ? 2.15 : 1.95);
    keyLight.position.set(3.2, 5.8, 3.8);
    scene.add(keyLight);

    if (!isCompactDevice) {
      const softSkyFill = new THREE.DirectionalLight("#FFE8DC", 0.82);
      softSkyFill.position.set(0.2, 6.2, 2.5);
      scene.add(softSkyFill);

      const sideAccentLight = new THREE.DirectionalLight("#9FE8B2", 0.72);
      sideAccentLight.position.set(4.0, 1.4, 2.2);
      scene.add(sideAccentLight);
    }

    const backRimLight = new THREE.DirectionalLight("#FF5878", 2.45);
    backRimLight.position.set(-3.6, 3.2, -4.4);
    scene.add(backRimLight);

    const heartGlow = new THREE.PointLight("#E43652", 0.74, 9);
    heartGlow.position.set(0.2, 0.8, 2.2);
    scene.add(heartGlow);

    const maxAniso = isCompactDevice ? 2 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const { map: petalMap, alphaMap: petalAlpha, bumpMap: petalBump } = createRosePetalTextures(maxAniso);
    const { map: leafMap, alphaMap: leafAlpha } = createRoseLeafTextures();

    const petalMat = isCompactDevice
      ? new THREE.MeshStandardMaterial({
          map: petalMap,
          alphaMap: petalAlpha,
          alphaTest: 0.4,
          vertexColors: true,
          side: THREE.DoubleSide,
          roughness: 0.42,
          metalness: 0.01
        })
      : new THREE.MeshPhysicalMaterial({
          map: petalMap,
          alphaMap: petalAlpha,
          bumpMap: petalBump,
          bumpScale: 0.011,
          alphaTest: 0.4,
          vertexColors: true,
          side: THREE.DoubleSide,
          roughness: 0.44,
          metalness: 0.01,
          sheen: 0.88,
          sheenRoughness: 0.36,
          sheenColor: new THREE.Color("#FF768E")
        });

    petalMat.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying float vPetalV;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvPetalV = uv.y;");

      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying float vPetalV;")
        .replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
          vec3 petalViewDir = normalize(vViewPosition);
          float rimFresnel = pow(clamp(1.0 - abs(dot(normal, petalViewDir)), 0.0, 1.0), 2.1);
          float upperTranslucency = smoothstep(0.28, 1.0, vPetalV);
          totalEmissiveRadiance += vec3(0.42, 0.045, 0.1) * rimFresnel * (0.28 + 0.72 * upperTranslucency);`
        );
    };

    const leafMat = new THREE.MeshStandardMaterial({
      map: leafMap,
      alphaMap: leafAlpha,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
      roughness: 0.46,
      metalness: 0.03
    });

    const sepalMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
      roughness: 0.45,
      metalness: 0.04
    });

    const stemMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#1A5530"),
      roughness: 0.48,
      metalness: 0.04
    });

    const coreMat = isCompactDevice
      ? new THREE.MeshStandardMaterial({
          color: new THREE.Color("#480310"),
          roughness: 0.68,
          metalness: 0.0
        })
      : new THREE.MeshPhysicalMaterial({
          color: new THREE.Color("#480310"),
          roughness: 0.68,
          metalness: 0.0,
          sheen: 0.55,
          sheenColor: new THREE.Color("#C91A38")
        });

    const ringGeoms = buildSharedRoseRingGeometries(
      isCompactDevice ? 11 : 14,
      isCompactDevice ? 11 : 14
    );
    const sepalGeom = createSepalGeom();
    const leafGeom = createBotanicalLeafGeom(0.56, 0.27);

    const bouquetRoot = new THREE.Group();
    scene.add(bouquetRoot);

    // Rich florist 8–9 rose bouquet: stems start cleanly gathered above bottom cue (y = -1.25)
    // and fan out into a dense multi-depth dome of 5–6 velvet roses + 3 flanking rosebuds.
    const fullStemSpecs = [
      // Center Queen Rose
      {
        pts: [
          new THREE.Vector3(0.0, -1.25, 0.0),
          new THREE.Vector3(-0.04, -0.64, 0.06),
          new THREE.Vector3(0.03, 0.12, 0.05),
          new THREE.Vector3(0.0, 0.76, 0.04)
        ],
        rad: 0.042,
        tilt: [0.16, 0.0, -0.02],
        roseScale: 1.22,
        isBud: false,
        delay: 0.0
      },
      // Inner Crown Left-Front
      {
        pts: [
          new THREE.Vector3(-0.02, -1.25, 0.02),
          new THREE.Vector3(-0.14, -0.68, 0.14),
          new THREE.Vector3(-0.36, -0.08, 0.28),
          new THREE.Vector3(-0.56, 0.44, 0.32)
        ],
        rad: 0.037,
        tilt: [0.28, 0.3, 0.22],
        roseScale: 1.06,
        isBud: false,
        delay: 0.04
      },
      // Inner Crown Right-Front
      {
        pts: [
          new THREE.Vector3(0.02, -1.25, 0.01),
          new THREE.Vector3(0.15, -0.66, 0.12),
          new THREE.Vector3(0.38, -0.06, 0.24),
          new THREE.Vector3(0.56, 0.4, 0.26)
        ],
        rad: 0.037,
        tilt: [0.26, -0.32, -0.22],
        roseScale: 1.04,
        isBud: false,
        delay: 0.06
      },
      // Inner Crown Rear (full 3D sphere depth when dragging/orbiting)
      {
        pts: [
          new THREE.Vector3(0.0, -1.25, -0.02),
          new THREE.Vector3(-0.03, -0.66, -0.16),
          new THREE.Vector3(0.05, -0.04, -0.34),
          new THREE.Vector3(0.04, 0.48, -0.44)
        ],
        rad: 0.036,
        tilt: [-0.26, 0.08, -0.06],
        roseScale: 1.04,
        isBud: false,
        delay: 0.08
      },
      // Mid Tier Left
      {
        pts: [
          new THREE.Vector3(-0.03, -1.25, -0.01),
          new THREE.Vector3(-0.22, -0.7, -0.08),
          new THREE.Vector3(-0.62, -0.18, -0.16),
          new THREE.Vector3(-0.88, 0.16, -0.16)
        ],
        rad: 0.034,
        tilt: [0.16, 0.42, 0.36],
        roseScale: 0.96,
        isBud: false,
        delay: 0.1
      },
      // Mid Tier Right
      {
        pts: [
          new THREE.Vector3(0.03, -1.25, -0.02),
          new THREE.Vector3(0.24, -0.7, -0.1),
          new THREE.Vector3(0.64, -0.2, -0.18),
          new THREE.Vector3(0.88, 0.12, -0.18)
        ],
        rad: 0.034,
        tilt: [0.14, -0.42, -0.36],
        roseScale: 0.95,
        isBud: false,
        delay: 0.11,
        deskOnly: true
      },
      // Outer Flanking Bud Front-Left
      {
        pts: [
          new THREE.Vector3(-0.02, -1.25, 0.03),
          new THREE.Vector3(-0.18, -0.74, 0.24),
          new THREE.Vector3(-0.4, -0.26, 0.48),
          new THREE.Vector3(-0.54, 0.0, 0.62)
        ],
        rad: 0.03,
        tilt: [0.46, 0.34, 0.26],
        roseScale: 0.88,
        isBud: true,
        delay: 0.13
      },
      // Outer Flanking Bud Front-Right
      {
        pts: [
          new THREE.Vector3(0.02, -1.25, 0.03),
          new THREE.Vector3(0.2, -0.74, 0.22),
          new THREE.Vector3(0.44, -0.26, 0.44),
          new THREE.Vector3(0.56, -0.02, 0.58)
        ],
        rad: 0.03,
        tilt: [0.44, -0.36, -0.28],
        roseScale: 0.88,
        isBud: true,
        delay: 0.14
      },
      // Outer Rear-Right Bud
      {
        pts: [
          new THREE.Vector3(0.03, -1.25, -0.03),
          new THREE.Vector3(0.26, -0.78, -0.18),
          new THREE.Vector3(0.68, -0.36, -0.26),
          new THREE.Vector3(0.98, -0.1, -0.04)
        ],
        rad: 0.029,
        tilt: [0.16, -0.52, -0.46],
        roseScale: 0.86,
        isBud: true,
        delay: 0.15
      }
    ];

    const stemSpecs = isCompactDevice ? fullStemSpecs.filter((s) => !s.deskOnly) : fullStemSpecs;

    const stemObjects = [];
    const disposableGeoms = [...ringGeoms.flat(), sepalGeom, leafGeom];

    stemSpecs.forEach((spec, idx) => {
      const curve = new THREE.CatmullRomCurve3(spec.pts);
      const tubularSegs = isCompactDevice ? 44 : 56;
      const radialSegs = isCompactDevice ? 8 : 10;
      const tubeGeom = new THREE.TubeGeometry(curve, tubularSegs, spec.rad, radialSegs, false);
      const totalIndices = tubeGeom.index ? tubeGeom.index.count : 0;
      tubeGeom.setDrawRange(0, reducedMotion ? totalIndices : 0);
      disposableGeoms.push(tubeGeom);

      const stemMesh = new THREE.Mesh(tubeGeom, stemMat);
      bouquetRoot.add(stemMesh);

      // Airy, sculpted rose leaves framing stems outward (avoiding dense green stem clutter)
      const leafStops =
        idx === 0
          ? [0.48]
          : idx === 1 || idx === 2
          ? [0.58]
          : idx === 3
          ? []
          : idx === 4 || idx === 5
          ? [0.48, 0.74]
          : [0.54];
      const tipX = spec.pts[spec.pts.length - 1].x;
      const outwardSign = Math.abs(tipX) > 0.15 ? (tipX > 0 ? 1 : -1) : idx % 2 === 0 ? 1 : -1;

      const leafNodes = leafStops.map((uPos, li) => {
        const pt = curve.getPointAt(uPos);
        const pivot = new THREE.Group();
        pivot.position.copy(pt);
        const side = li === 0 ? outwardSign : -outwardSign * 0.8;
        const baseRotX = 0.52 + li * 0.12;
        const baseRotY = side * (0.42 + li * 0.24);
        const baseRotZ = side * (0.68 + li * 0.08);
        pivot.rotation.set(baseRotX, baseRotY, baseRotZ);

        const mainLeaf = new THREE.Mesh(leafGeom, leafMat);
        mainLeaf.scale.setScalar(0.92);
        pivot.add(mainLeaf);

        if (idx >= 4 && li === 0) {
          const sideLeaflet = new THREE.Mesh(leafGeom, leafMat);
          sideLeaflet.scale.setScalar(0.58);
          sideLeaflet.position.set(outwardSign * 0.055, 0.12, 0.02);
          sideLeaflet.rotation.z = -outwardSign * 0.52;
          pivot.add(sideLeaflet);
        }

        pivot.scale.setScalar(reducedMotion ? 1 : 0.001);
        bouquetRoot.add(pivot);

        return { pivot, triggerAt: uPos, baseRotX, baseRotY, baseRotZ, phase: idx * 1.4 + li * 0.9 };
      });

      const tipPt = curve.getPointAt(1);
      const roseObj = buildLayered3DRose({
        ringGeoms,
        sepalGeom,
        petalMat,
        sepalMat,
        coreMat,
        isBud: spec.isBud,
        isCompact: isCompactDevice,
        scale: spec.roseScale
      });
      roseObj.group.position.copy(tipPt);
      roseObj.group.rotation.set(spec.tilt[0], spec.tilt[1], spec.tilt[2]);
      roseObj.group.scale.setScalar(reducedMotion ? spec.roseScale : 0.001);
      if (reducedMotion) {
        roseObj.setFlowerStage(1, 1, 1, 0);
      }
      disposableGeoms.push(roseObj.calyxCupGeom, roseObj.budCoreGeom);
      bouquetRoot.add(roseObj.group);

      stemObjects.push({
        curve,
        tubeGeom,
        tubularSegs,
        radialSegs,
        totalIndices,
        leafNodes,
        roseObj,
        baseTilt: spec.tilt,
        targetScale: spec.roseScale,
        delay: spec.delay
      });
    });

    // Warm golden ambient 3D fireflies in bouquet depth
    const ffCount = isCompactDevice ? 22 : 36;
    const ffPos = new Float32Array(ffCount * 3);
    const ffSeeds = [];
    for (let i = 0; i < ffCount; i++) {
      ffPos[i * 3] = (Math.random() - 0.5) * 4.4;
      ffPos[i * 3 + 1] = -1.6 + Math.random() * 3.6;
      ffPos[i * 3 + 2] = (Math.random() - 0.5) * 3.4;
      ffSeeds.push({
        bx: ffPos[i * 3],
        by: ffPos[i * 3 + 1],
        bz: ffPos[i * 3 + 2],
        sp: 0.4 + Math.random() * 0.75,
        ph: Math.random() * Math.PI * 2
      });
    }
    const ffGeom = new THREE.BufferGeometry();
    ffGeom.setAttribute("position", new THREE.BufferAttribute(ffPos, 3));
    const ffSpriteCanvas = document.createElement("canvas");
    ffSpriteCanvas.width = 64;
    ffSpriteCanvas.height = 64;
    const fctx = ffSpriteCanvas.getContext("2d");
    const fgrad = fctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    fgrad.addColorStop(0, "rgba(255, 232, 165, 0.95)");
    fgrad.addColorStop(0.26, "rgba(244, 186, 78, 0.65)");
    fgrad.addColorStop(1, "rgba(244, 178, 72, 0)");
    fctx.fillStyle = fgrad;
    fctx.fillRect(0, 0, 64, 64);
    const ffTex = new THREE.CanvasTexture(ffSpriteCanvas);
    const ffMat = new THREE.PointsMaterial({
      size: 0.13,
      map: ffTex,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const ffPoints = new THREE.Points(ffGeom, ffMat);
    scene.add(ffPoints);

    let baseRadius = 5.05;
    let lookTargetY = 0.36;
    function handleResize() {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const aspect = w / Math.max(1, h);
      renderer.setSize(w, h, false);
      camera.aspect = aspect;

      if (aspect < 0.72) {
        camera.fov = 46;
        baseRadius = 6.35;
        lookTargetY = 0.22;
      } else if (aspect < 1.1) {
        camera.fov = 42;
        baseRadius = 5.55;
        lookTargetY = 0.3;
      } else {
        camera.fov = 38;
        baseRadius = 5.05;
        lookTargetY = 0.36;
      }
      camera.updateProjectionMatrix();
    }
    handleResize();
    window.addEventListener("resize", handleResize);

    const animState = {
      camAzimuth: reducedMotion ? 0.06 : -0.78,
      camElevation: reducedMotion ? 0.5 : 0.16,
      camZoom: reducedMotion ? 1.0 : 0.88,
      camYShift: reducedMotion ? 0.0 : -0.32,
      timelapse: reducedMotion ? 1 : 0.0
    };

    let dragActive = false;
    let hasUserDragged = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragOffsetAz = 0;
    let dragOffsetEl = 0;
    let targetDragAz = 0;
    let targetDragEl = 0;

    function onPointerDown(e) {
      if (e.target && e.target.closest && e.target.closest("button")) return;
      dragActive = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragOffsetAz = targetDragAz;
      dragOffsetEl = targetDragEl;
    }
    function onPointerMove(e) {
      if (!dragActive) return;
      const dx = (e.clientX - dragStartX) / Math.max(320, window.innerWidth);
      const dy = (e.clientY - dragStartY) / Math.max(320, window.innerHeight);
      if (Math.abs(dx) > 0.015 || Math.abs(dy) > 0.015) hasUserDragged = true;
      targetDragAz = THREE.MathUtils.clamp(dragOffsetAz - dx * 3.1, -2.2, 2.2);
      targetDragEl = THREE.MathUtils.clamp(dragOffsetEl + dy * 0.75, -0.25, 0.45);
    }
    function onPointerUp() {
      dragActive = false;
    }
    const secEl = sectionRef.current;
    if (secEl) {
      secEl.addEventListener("pointerdown", onPointerDown, { passive: true });
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerup", onPointerUp, { passive: true });
    }

    const ctx = gsap.context(() => {
      gsap.ticker.lagSmoothing(1200, 16);
      if (reducedMotion) {
        writeProgressRef.current = 1;
        return;
      }

      const tl = gsap.timeline();
      // Continuous 10-second biological time-lapse from 0% sprout to 100% open bouquet
      tl.to(animState, { timelapse: 1, duration: 10.0, ease: "none" }, 0.0);

      // Camera gracefully tracks upward with shoots, orbiting smoothly over the blooming crown
      tl.to(
        animState,
        {
          camAzimuth: 0.48,
          camElevation: 0.56,
          camZoom: 0.96,
          camYShift: 0.08,
          duration: 6.2,
          ease: "power1.inOut"
        },
        0.0
      ).to(
        animState,
        {
          camAzimuth: 0.0,
          camElevation: 0.48,
          camZoom: 1.02,
          camYShift: 0.0,
          duration: 3.8,
          ease: "sine.inOut"
        },
        6.2
      );

      // Pause 1.5s on the open 9-rose dome, then gently glide down to the sunrise meadow
      tl.call(
        () => {
          if (!hasUserDragged && !dragActive) {
            introCbRef.current?.();
          }
        },
        [],
        11.5
      );
    }, sectionRef);

    // Pre-baked handwriting canvas controller synced directly to Playfair Display italic & rose growth
    const titleCanvas = titleCanvasRef.current;
    const tCtx = titleCanvas ? titleCanvas.getContext("2d", { alpha: true }) : null;
    let titleW = 0;
    let titleH = 0;
    let titleDpr = 1;
    let bakedChars = [];
    let maskCanvas = null;
    let maskCtx = null;
    let workCanvas = null;
    let workCtx = null;
    let lastRenderedWriteP = -1;
    const nibSparks = Array.from({ length: 14 }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 450,
      size: 2
    }));

    function bakeTitleGlyphs() {
      if (!titleCanvas || !tCtx) return;
      const fontSize = Math.round(Math.min(86, Math.max(44, window.innerWidth * 0.08)));
      titleDpr = Math.min(window.devicePixelRatio || 1, 2);
      titleW = Math.ceil(fontSize * 3.15);
      titleH = Math.ceil(fontSize * 1.65);
      titleCanvas.width = Math.floor(titleW * titleDpr);
      titleCanvas.height = Math.floor(titleH * titleDpr);
      titleCanvas.style.width = `${titleW}px`;
      titleCanvas.style.height = `${titleH}px`;

      if (!maskCanvas) {
        maskCanvas = document.createElement("canvas");
        maskCtx = maskCanvas.getContext("2d");
        workCanvas = document.createElement("canvas");
        workCtx = workCanvas.getContext("2d");
      }
      maskCanvas.width = titleCanvas.width;
      maskCanvas.height = titleCanvas.height;
      workCanvas.width = titleCanvas.width;
      workCanvas.height = titleCanvas.height;

      const font = `italic 500 ${fontSize}px 'Playfair Display', Georgia, serif`;
      tCtx.setTransform(titleDpr, 0, 0, titleDpr, 0, 0);
      tCtx.font = font;
      tCtx.textBaseline = "alphabetic";
      const ls = fontSize * 0.04;
      const widths = HERO_LAL_GLYPHS.map((g) => tCtx.measureText(g.ch).width);
      const totalW = widths.reduce((a, b) => a + b, 0) + ls * (HERO_LAL_GLYPHS.length - 1);
      let cursorX = (titleW - totalW) * 0.5;
      const baseY = titleH * 0.68;

      bakedChars = HERO_LAL_GLYPHS.map((spec, idx) => {
        const x0 = cursorX;
        cursorX += widths[idx] + ls;

        const gc = document.createElement("canvas");
        gc.width = titleCanvas.width;
        gc.height = titleCanvas.height;
        const gg = gc.getContext("2d");
        gg.setTransform(titleDpr, 0, 0, titleDpr, 0, 0);
        gg.font = font;
        gg.textBaseline = "alphabetic";
        // Pre-bake exact warm cream-gold glow + drop shadow matching original <h1> style
        gg.save();
        gg.shadowColor = "rgba(0, 0, 0, 0.65)";
        gg.shadowBlur = 24;
        gg.shadowOffsetY = 7;
        gg.fillStyle = "#FFF6EE";
        gg.fillText(spec.ch, x0, baseY);
        gg.restore();

        gg.save();
        gg.shadowColor = "rgba(255, 212, 178, 0.28)";
        gg.shadowBlur = 18;
        gg.fillStyle = "#FFF6EE";
        gg.fillText(spec.ch, x0, baseY);
        gg.restore();

        return {
          spec,
          glyphCanvas: gc,
          x0,
          baseY,
          fontSize
        };
      });
      lastRenderedWriteP = -1;
    }

    bakeTitleGlyphs();
    let titleFontCancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!titleFontCancelled) bakeTitleGlyphs();
      });
    }
    window.addEventListener("resize", bakeTitleGlyphs);

    function drawHandwrittenLal(writeP, dtSec) {
      if (!titleCanvas || !tCtx || !bakedChars.length) return;
      const done = writeP >= 0.999;
      const anySparkActive = nibSparks.some((s) => s.active);
      if (done && lastRenderedWriteP >= 0.999 && !anySparkActive) return;
      lastRenderedWriteP = writeP;

      titleCanvas.dataset.writeProgress = writeP.toFixed(3);
      tCtx.setTransform(titleDpr, 0, 0, titleDpr, 0, 0);
      tCtx.clearRect(0, 0, titleW, titleH);

      let activeNib = null;

      for (let i = 0; i < bakedChars.length; i++) {
        const { spec, glyphCanvas, x0, baseY, fontSize } = bakedChars[i];
        if (writeP <= spec.t0) continue;

        if (writeP >= spec.t1) {
          tCtx.drawImage(glyphCanvas, 0, 0, titleW, titleH);
          continue;
        }

        const localP = smoothstep(spec.t0, spec.t1, writeP);
        const { sub, nib } = sampleGlyphPolyline(spec.pts, localP);
        activeNib = [x0 + nib[0] * fontSize, baseY + nib[1] * fontSize];

        // Mask solely on this letter's own isolated scratch buffers so adjacent letters never bleed
        maskCtx.setTransform(titleDpr, 0, 0, titleDpr, 0, 0);
        maskCtx.clearRect(0, 0, titleW, titleH);
        maskCtx.lineCap = "round";
        maskCtx.lineJoin = "round";
        maskCtx.strokeStyle = "#FFFFFF";
        maskCtx.lineWidth = spec.brushEm * fontSize;
        maskCtx.beginPath();
        for (let k = 0; k < sub.length; k++) {
          const px = x0 + sub[k][0] * fontSize;
          const py = baseY + sub[k][1] * fontSize;
          if (k === 0) maskCtx.moveTo(px, py);
          else maskCtx.lineTo(px, py);
        }
        if (sub.length === 1) {
          maskCtx.lineTo(x0 + sub[0][0] * fontSize + 0.1, baseY + sub[0][1] * fontSize);
        }
        maskCtx.stroke();

        workCtx.setTransform(titleDpr, 0, 0, titleDpr, 0, 0);
        workCtx.clearRect(0, 0, titleW, titleH);
        workCtx.globalCompositeOperation = "source-over";
        workCtx.drawImage(maskCanvas, 0, 0, titleW, titleH);
        workCtx.globalCompositeOperation = "source-in";
        workCtx.drawImage(glyphCanvas, 0, 0, titleW, titleH);
        workCtx.globalCompositeOperation = "source-over";

        tCtx.drawImage(workCanvas, 0, 0, titleW, titleH);
      }

      if (activeNib && !reducedMotion) {
        const [nx, ny] = activeNib;
        const nibGlow = tCtx.createRadialGradient(nx, ny, 0.5, nx, ny, 14);
        nibGlow.addColorStop(0, "rgba(255, 250, 224, 0.95)");
        nibGlow.addColorStop(0.4, "rgba(255, 214, 152, 0.45)");
        nibGlow.addColorStop(1, "rgba(255, 214, 152, 0)");
        tCtx.fillStyle = nibGlow;
        tCtx.beginPath();
        tCtx.arc(nx, ny, 14, 0, Math.PI * 2);
        tCtx.fill();

        if (Math.random() < 0.42) {
          for (let j = 0; j < nibSparks.length; j++) {
            if (!nibSparks[j].active) {
              nibSparks[j].active = true;
              nibSparks[j].x = nx + (Math.random() - 0.5) * 4;
              nibSparks[j].y = ny + (Math.random() - 0.5) * 4;
              nibSparks[j].vx = (Math.random() - 0.5) * 0.4;
              nibSparks[j].vy = -0.15 - Math.random() * 0.35;
              nibSparks[j].life = 0;
              nibSparks[j].maxLife = 340 + Math.random() * 240;
              nibSparks[j].size = 1.4 + Math.random() * 1.4;
              break;
            }
          }
        }
      }

      const dtMs = dtSec * 1000;
      for (let j = 0; j < nibSparks.length; j++) {
        const sp = nibSparks[j];
        if (!sp.active) continue;
        sp.life += dtMs;
        if (sp.life >= sp.maxLife) {
          sp.active = false;
          continue;
        }
        sp.x += sp.vx * (dtMs / 16.67);
        sp.y += sp.vy * (dtMs / 16.67);
        const alpha = Math.sin((sp.life / sp.maxLife) * Math.PI) * 0.9;
        tCtx.fillStyle = `rgba(255, 232, 182, ${alpha})`;
        tCtx.beginPath();
        tCtx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        tCtx.fill();
      }
    }

    let rafId = 0;
    let isHeroVisible = true;
    const visObserver =
      typeof IntersectionObserver !== "undefined" && secEl
        ? new IntersectionObserver(
            (entries) => {
              const visible = entries.some((entry) => entry.isIntersecting);
              if (visible && !isHeroVisible) {
                prevNow = performance.now();
              }
              isHeroVisible = visible;
            },
            { threshold: 0.14 }
          )
        : null;
    if (visObserver && secEl) visObserver.observe(secEl);

    let smoothMouseX = 0;
    let smoothMouseY = 0;
    let smoothDragAz = 0;
    let smoothDragEl = 0;
    let smoothTimelapse = reducedMotion ? 1 : 0.0;
    let prevNow = performance.now();
    const startTime = performance.now();

    function renderLoop(now) {
      rafId = requestAnimationFrame(renderLoop);
      if (document.hidden || !isHeroVisible || backgroundPausedRef?.current) {
        prevNow = now;
        return;
      }

      const dtSec = Math.min(0.08, Math.max(0.004, (now - prevNow) * 0.001));
      prevNow = now;
      const tSec = (now - startTime) * 0.001;

      if (!reducedMotion) {
        const damp = 1 - Math.exp(-dtSec * 8.0);
        smoothTimelapse += (animState.timelapse - smoothTimelapse) * damp;
        writeProgressRef.current = THREE.MathUtils.clamp((smoothTimelapse - 0.04) / 0.88, 0, 1);

        stemObjects.forEach((obj, idx) => {
          // Unified biological clock for this stem (starts at 0, grows continuously over 10s)
          const age = THREE.MathUtils.clamp((smoothTimelapse - obj.delay) / (1.0 - obj.delay), 0, 1);

          // 1. Shoot lengthens organically upward from zero (days 1-90)
          const stemGrow = silkEase(0.0, 0.56, age);
          const drawnSegs = Math.floor(stemGrow * obj.tubularSegs);
          const drawCount = Math.min(obj.totalIndices, drawnSegs * obj.radialSegs * 6);
          obj.tubeGeom.setDrawRange(0, drawCount);

          // 2. Tip green calyx node rides shoot -> swells smoothly once shoot climbs (days 50-120)
          const exactArc = Math.max(0.005, Math.min(1, stemGrow));
          obj.roseObj.group.position.copy(obj.curve.getPointAt(exactArc));
          const tipNodeScale = silkEase(0.03, 0.25, age) * 0.22 + silkEase(0.24, 0.62, age) * 0.78;
          obj.roseObj.group.scale.setScalar(
            Math.max(0.001, tipNodeScale * obj.targetScale)
          );

          // Subtle biological circumnutation (plant reaching spirally toward sunlight while growing) + gentle breeze
          const circAmp = (1 - smoothstep(0.65, 1.0, age)) * 0.055 * silkEase(0.05, 0.3, age);
          const circX = Math.sin(tSec * 2.2 + idx * 1.6) * circAmp;
          const circZ = Math.cos(tSec * 2.0 + idx * 1.9) * circAmp;
          const headWind = Math.sin(tSec * 1.15 + idx * 1.2) * 0.028 * smoothstep(0.4, 1.0, age);
          obj.roseObj.group.rotation.set(
            obj.baseTilt[0] + circX + Math.cos(tSec * 0.95 + idx) * 0.02,
            obj.baseTilt[1] + headWind * 0.45,
            obj.baseTilt[2] + circZ + headWind
          );

          // 3. Compound rose leaves uncurl steadily out of folded shoot nodes as stem rises past each node
          obj.leafNodes.forEach((ln) => {
            const lf = silkEase(ln.triggerAt - 0.04, Math.min(0.95, ln.triggerAt + 0.34), stemGrow);
            ln.pivot.scale.setScalar(Math.max(0.001, lf));
            const unfoldX = THREE.MathUtils.lerp(0.18, ln.baseRotX, lf);
            const unfoldZ = THREE.MathUtils.lerp(Math.sign(ln.baseRotZ || 1) * 0.14, ln.baseRotZ, lf);
            ln.pivot.rotation.x = unfoldX + Math.sin(tSec * 1.65 + ln.phase) * 0.045 * lf;
            ln.pivot.rotation.z = unfoldZ + Math.cos(tSec * 1.35 + ln.phase) * 0.05 * lf;
          });

          // 4. Green calyx separates & rose unfolds petal-by-petal across the second half of the 10s timelapse
          const budRevealP = THREE.MathUtils.clamp((age - 0.24) / 0.42, 0, 1);
          const calyxP = THREE.MathUtils.clamp((age - 0.38) / 0.32, 0, 1);
          const bloomP = THREE.MathUtils.clamp((age - 0.46) / 0.54, 0, 1);
          obj.roseObj.setFlowerStage(budRevealP, calyxP, bloomP, tSec);
        });

        bouquetRoot.rotation.z = Math.sin(tSec * 0.85) * 0.02;
        bouquetRoot.rotation.x = Math.cos(tSec * 0.65) * 0.015;

        const attr = ffGeom.attributes.position;
        for (let i = 0; i < ffCount; i++) {
          const s = ffSeeds[i];
          attr.array[i * 3] = s.bx + Math.sin(tSec * s.sp + s.ph) * 0.22;
          attr.array[i * 3 + 1] = s.by + Math.cos(tSec * (s.sp * 0.8) + s.ph) * 0.2;
          attr.array[i * 3 + 2] = s.bz + Math.sin(tSec * (s.sp * 0.7) + s.ph * 1.4) * 0.2;
        }
        attr.needsUpdate = true;
      }

      const m = mouseRef?.current ?? { x: 0, y: 0 };
      smoothMouseX += (m.x - smoothMouseX) * 0.06;
      smoothMouseY += (m.y - smoothMouseY) * 0.06;
      smoothDragAz += (targetDragAz - smoothDragAz) * 0.09;
      smoothDragEl += (targetDragEl - smoothDragEl) * 0.09;

      const idleSweep = reducedMotion ? 0 : Math.sin(Math.max(0, tSec - 7.5) * 0.34) * 0.28;
      const azimuth = animState.camAzimuth + idleSweep + smoothMouseX * 0.65 + smoothDragAz;
      const elevation = THREE.MathUtils.clamp(
        animState.camElevation + smoothMouseY * 0.22 + smoothDragEl,
        -0.12,
        0.85
      );
      const radius = baseRadius * animState.camZoom;
      const curTargetY = lookTargetY + (animState.camYShift || 0);

      camera.position.x = Math.sin(azimuth) * Math.cos(elevation) * radius;
      camera.position.y = curTargetY + Math.sin(elevation) * radius * 0.84;
      camera.position.z = Math.cos(azimuth) * Math.cos(elevation) * radius;
      camera.lookAt(0, curTargetY, 0);

      renderer.render(scene, camera);
      drawHandwrittenLal(writeProgressRef.current, dtSec);
    }

    rafId = requestAnimationFrame(renderLoop);

    return () => {
      titleFontCancelled = true;
      window.removeEventListener("resize", bakeTitleGlyphs);
      cancelAnimationFrame(rafId);
      if (visObserver) visObserver.disconnect();
      window.removeEventListener("resize", handleResize);
      if (secEl) secEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      ctx.revert();
      disposableGeoms.forEach((g) => g.dispose());
      petalMap.dispose();
      petalAlpha.dispose();
      petalBump.dispose();
      leafMap.dispose();
      leafAlpha.dispose();
      ffGeom.dispose();
      ffTex.dispose();
      ffMat.dispose();
      petalMat.dispose();
      leafMat.dispose();
      sepalMat.dispose();
      stemMat.dispose();
      coreMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [mouseRef, backgroundPausedRef]);

  return (
    <section
      ref={sectionRef}
      className="relative h-[100dvh] w-full overflow-hidden flex flex-col items-center justify-between pt-[clamp(58px,9vh,78px)] pb-5 px-4 select-none touch-pan-y cursor-grab active:cursor-grabbing"
      style={{
        background: "linear-gradient(180deg, #091326 0%, #07191C 46%, #05130E 88%, #040E0C 100%)"
      }}
      aria-label="3D Gül Demeti Açılışı"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 w-[min(98vw,860px)] h-[min(78vh,700px)] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(185, 18, 42, 0.26) 0%, rgba(120, 12, 34, 0.14) 36%, rgba(8, 22, 24, 0) 70%)"
        }}
      />

      <header ref={titleRef} className="relative z-20 flex flex-col items-center justify-center pointer-events-none">
        <h1 className="sr-only">Lal</h1>
        <canvas
          ref={titleCanvasRef}
          data-testid="hero-lal-canvas"
          aria-hidden="true"
          className="block"
        />
      </header>

      <div ref={mountRef} className="absolute inset-0 z-10 pointer-events-none" aria-hidden="true" />

      {/* Subtle Bottom Soil/Mist Vignette so mobile/desktop stems emerge organically */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 z-15"
        style={{
          background: "linear-gradient(180deg, rgba(4, 14, 12, 0) 0%, rgba(4, 14, 12, 0.85) 100%)"
        }}
      />
    </section>
  );
}
