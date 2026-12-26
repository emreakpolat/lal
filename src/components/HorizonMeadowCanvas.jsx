import { useEffect, useRef } from "react";

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Pre-renders every meadow flower head onto a small crisp 2x offscreen sprite once.
 */
function buildMeadowSprites() {
  const defs = {
    "crimson-rose": { w: 48, h: 48, ax: 24, ay: 24 },
    "pink-rose": { w: 48, h: 48, ax: 24, ay: 24 },
    poppy: { w: 46, h: 46, ax: 23, ay: 23 },
    lavender: { w: 28, h: 48, ax: 14, ay: 40 },
    daisy: { w: 40, h: 40, ax: 20, ay: 20 },
    "tulip-coral": { w: 34, h: 42, ax: 17, ay: 30 },
    "tulip-gold": { w: 34, h: 42, ax: 17, ay: 30 },
    buttercup: { w: 30, h: 30, ax: 15, ay: 15 }
  };

  const out = {};
  const OS = 2;

  for (const [type, meta] of Object.entries(defs)) {
    const c = document.createElement("canvas");
    c.width = meta.w * OS;
    c.height = meta.h * OS;
    const sctx = c.getContext("2d");
    sctx.scale(OS, OS);
    sctx.translate(meta.ax, meta.ay);

    if (type === "crimson-rose" || type === "pink-rose" || type === "poppy") {
      const isPink = type === "pink-rose";
      const isPoppy = type === "poppy";
      const r = isPoppy ? 11.5 : 13.5;

      sctx.fillStyle = isPink ? "#CF507E" : isPoppy ? "#DE3142" : "#960F26";
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        sctx.beginPath();
        sctx.arc(Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42, r * 0.62, 0, Math.PI * 2);
        sctx.fill();
      }
      sctx.fillStyle = isPink ? "#F78FB4" : isPoppy ? "#FF5D6B" : "#DB2744";
      sctx.beginPath();
      sctx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
      sctx.fill();

      sctx.fillStyle = isPoppy ? "#401018" : isPink ? "#FFE4EF" : "#FFA0B0";
      sctx.beginPath();
      sctx.arc(-r * 0.06, -r * 0.06, r * 0.22, 0, Math.PI * 2);
      sctx.fill();
    } else if (type === "lavender") {
      sctx.fillStyle = "#8F6CE2";
      for (let k = 0; k < 5; k++) {
        const yy = -k * 6.0;
        sctx.beginPath();
        sctx.ellipse(-2.6, yy, 2.9, 3.8, -0.35, 0, Math.PI * 2);
        sctx.ellipse(2.6, yy - 2, 2.9, 3.8, 0.35, 0, Math.PI * 2);
        sctx.fill();
      }
      sctx.fillStyle = "#DECFFF";
      sctx.beginPath();
      sctx.arc(0, -29, 2.7, 0, Math.PI * 2);
      sctx.fill();
    } else if (type === "daisy") {
      const len = 10.5;
      sctx.fillStyle = "#FFFBF9";
      for (let p = 0; p < 8; p++) {
        const a = (p / 8) * Math.PI * 2;
        sctx.save();
        sctx.rotate(a);
        sctx.beginPath();
        sctx.ellipse(len * 0.55, 0, len * 0.52, len * 0.23, 0, 0, Math.PI * 2);
        sctx.fill();
        sctx.restore();
      }
      sctx.fillStyle = "#F5BA2E";
      sctx.beginPath();
      sctx.arc(0, 0, len * 0.34, 0, Math.PI * 2);
      sctx.fill();
    } else if (type === "tulip-coral" || type === "tulip-gold") {
      const isGold = type === "tulip-gold";
      const rx = 8.8;
      const ry = 14.5;
      sctx.fillStyle = isGold ? "#F3A948" : "#D63452";
      sctx.beginPath();
      sctx.moveTo(0, ry * 0.35);
      sctx.quadraticCurveTo(-rx, ry * 0.1, -rx * 0.72, -ry);
      sctx.quadraticCurveTo(0, -ry * 0.55, rx * 0.72, -ry);
      sctx.quadraticCurveTo(rx, ry * 0.1, 0, ry * 0.35);
      sctx.fill();

      sctx.fillStyle = isGold ? "#FFE099" : "#FF748D";
      sctx.beginPath();
      sctx.ellipse(0, -ry * 0.32, rx * 0.42, ry * 0.62, 0, 0, Math.PI * 2);
      sctx.fill();
    } else if (type === "buttercup") {
      sctx.fillStyle = "#FFE169";
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        sctx.beginPath();
        sctx.arc(Math.cos(a) * 5.0, Math.sin(a) * 5.0, 4.6, 0, Math.PI * 2);
        sctx.fill();
      }
      sctx.fillStyle = "#E8991D";
      sctx.beginPath();
      sctx.arc(0, 0, 2.9, 0, Math.PI * 2);
      sctx.fill();
    }

    out[type] = { canvas: c, ...meta };
  }

  return out;
}

/**
 * Dense endless wildflower horizon carpet.
 * Splits far/horizon flora (depth > 0.34) into a single pre-baked offscreen layer
 * drawn in ONE blit per frame, reserving real-time individual sway strictly for ~110
 * near-field stems/florets so both mobile & laptop maintain 60 FPS during active scroll.
 */
export default function HorizonMeadowCanvas({ scrollProgressRef, mouseRef, backgroundPausedRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sprites = buildMeadowSprites();

    const farLayerCanvas = document.createElement("canvas");
    const farCtx = farLayerCanvas.getContext("2d", { alpha: true });

    let width = 0;
    let height = 0;
    let dpr = 1;
    let isCompact = false;
    let nearSpecimens = [];

    function makeRng(seedStart) {
      let s = seedStart;
      return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
      };
    }

    function drawStaticSpecimensToFarLayer(farList, w, h, scaleDpr) {
      farLayerCanvas.width = Math.max(1, Math.floor(w * scaleDpr));
      farLayerCanvas.height = Math.max(1, Math.floor(h * scaleDpr));
      farCtx.setTransform(scaleDpr, 0, 0, scaleDpr, 0, 0);
      farCtx.clearRect(0, 0, w, h);
      farCtx.lineCap = "round";

      for (let i = 0; i < farList.length; i++) {
        const sp = farList[i];
        const baseX = sp.xFrac * w;
        const baseY = h * (1 - sp.yBotFrac);
        const tipX = baseX + sp.curveDir * 0.5;
        const tipY = baseY - sp.stemH;

        farCtx.globalAlpha = sp.alpha;
        farCtx.strokeStyle = sp.stemColor;

        if (sp.type === "grass") {
          farCtx.lineWidth = Math.max(1.0, 2.8 * sp.scale);
          farCtx.beginPath();
          farCtx.moveTo(baseX, baseY);
          farCtx.quadraticCurveTo(baseX + sp.curveDir * 0.3, baseY - sp.stemH * 0.55, tipX, tipY);
          farCtx.moveTo(baseX + 3.2 * sp.scale, baseY);
          farCtx.quadraticCurveTo(
            baseX + 5.5 * sp.scale,
            baseY - sp.stemH * 0.45,
            tipX + 6.5 * sp.scale,
            tipY + sp.stemH * 0.14
          );
          farCtx.stroke();
        } else {
          farCtx.lineWidth = Math.max(1.0, 2.6 * sp.scale);
          farCtx.beginPath();
          farCtx.moveTo(baseX, baseY);
          farCtx.quadraticCurveTo(baseX + sp.curveDir * 0.4, baseY - sp.stemH * 0.5, tipX, tipY);
          farCtx.stroke();

          if (sp.sprite) {
            const c = Math.cos(sp.curveDir * 0.02) * sp.scale * 1.15;
            const s = Math.sin(sp.curveDir * 0.02) * sp.scale * 1.15;
            farCtx.setTransform(c * scaleDpr, s * scaleDpr, -s * scaleDpr, c * scaleDpr, tipX * scaleDpr, tipY * scaleDpr);
            farCtx.drawImage(sp.sprite.canvas, -sp.sprite.ax, -sp.sprite.ay, sp.sprite.w, sp.sprite.h);

            if (sp.clusterOffsets) {
              const tx = tipX + sp.clusterOffsets[0];
              const ty = tipY + sp.clusterOffsets[1];
              const c2 = Math.cos(0.25) * sp.scale * 0.88;
              const s2 = Math.sin(0.25) * sp.scale * 0.88;
              farCtx.setTransform(c2 * scaleDpr, s2 * scaleDpr, -s2 * scaleDpr, c2 * scaleDpr, tx * scaleDpr, ty * scaleDpr);
              farCtx.drawImage(sp.sprite.canvas, -sp.sprite.ax, -sp.sprite.ay, sp.sprite.w, sp.sprite.h);
            }
            farCtx.setTransform(scaleDpr, 0, 0, scaleDpr, 0, 0);
          }
        }
      }
      farCtx.globalAlpha = 1;
    }

    function buildMeadowField(w, h, scaleDpr) {
      const rand = makeRng(202612);
      const farList = [];
      const nearList = [];
      const isMob = w < 640;
      // Rich receding horizon density (depth > 0.34 bakes into one cached farLayerCanvas copy for 60 FPS)
      const totalCount = isMob ? 280 : 620;

      const flowerTypes = [
        "grass",
        "grass",
        "grass",
        "crimson-rose",
        "pink-rose",
        "lavender",
        "lavender",
        "daisy",
        "tulip-coral",
        "tulip-gold",
        "poppy",
        "buttercup"
      ];

      for (let i = 0; i < totalCount; i++) {
        // Skew depth sample toward back rows so perspective surface area stays lush all the way to the ridge
        const depth = Math.pow(rand(), 0.62);
        const qx = ((i * 0.61803398875) % 1) * 1.06 - 0.03 + (rand() - 0.5) * 0.03;

        const hillWave =
          Math.sin(qx * Math.PI * 2.2 + 0.4) * 0.022 +
          Math.cos(qx * Math.PI * 3.8 + 1.1) * 0.011 +
          Math.sin(qx * Math.PI * 6.4 + 2.0) * 0.005;
        // Foreground stays compact along the bottom while tiny perspective flowers recede deeper back into the hills
        const ySpan = isMob ? 0.295 : 0.415;
        const yBotFrac = (isMob ? 0.008 : 0.015) + depth * ySpan + hillWave * (0.28 + 0.72 * depth);

        const baseScale = 0.86 - depth * 0.68 + (rand() - 0.5) * 0.06;
        const scale = baseScale * (isMob ? 0.72 : 1.0);
        const alpha = (0.97 - depth * 0.52) * (0.85 + rand() * 0.15);
        const type = flowerTypes[Math.floor(rand() * flowerTypes.length)];

        const stemH =
          type === "grass"
            ? (42 + rand() * 38) * scale
            : type === "lavender"
            ? (58 + rand() * 26) * scale
            : (48 + rand() * 30) * scale;

        const appearAt = 0.05 + depth * 0.46 + rand() * 0.16;

        const entry = {
          depth,
          xFrac: qx,
          yBotFrac,
          scale: Math.max(0.11, scale),
          type,
          sprite: type === "grass" ? null : sprites[type],
          stemColor:
            depth > 0.78
              ? "#769B78"
              : depth > 0.52
              ? "#4C7D55"
              : depth > 0.28
              ? "#2D6A3E"
              : "#1B552E",
          stemH,
          alpha,
          appearAt,
          phase: rand() * Math.PI * 2,
          curveDir: (rand() - 0.5) * 14 * scale,
          parallax: -(20 - depth * 15),
          clusterOffsets:
            rand() < (depth > 0.34 ? (isMob ? 0.24 : 0.42) : isMob ? 0.16 : 0.34)
              ? [(rand() - 0.5) * 12 * scale, (rand() - 0.5) * 8 * scale]
              : null
        };

        if (depth > 0.34) {
          farList.push(entry);
        } else {
          nearList.push(entry);
        }
      }

      farList.sort((a, b) => b.yBotFrac - a.yBotFrac);
      nearList.sort((a, b) => b.yBotFrac - a.yBotFrac);
      nearSpecimens = nearList;

      drawStaticSpecimensToFarLayer(farList, w, h, scaleDpr);
    }

    function resize() {
      const w = window.innerWidth;
      isCompact = w < 768 || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
      dpr = Math.min(window.devicePixelRatio || 1, isCompact ? 1.0 : 1.25);
      width = w;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildMeadowField(width, height, dpr);
    }

    resize();
    window.addEventListener("resize", resize);

    let rafId = 0;
    let smoothMx = 0;
    let hasDrawn = true;
    let lastDrawNow = 0;
    let lastProgress = -1;

    function drawSpriteTransformed(spr, x, y, angle, sc) {
      const c = Math.cos(angle) * sc;
      const s = Math.sin(angle) * sc;
      ctx.setTransform(c * dpr, s * dpr, -s * dpr, c * dpr, x * dpr, y * dpr);
      ctx.drawImage(spr.canvas, -spr.ax, -spr.ay, spr.w, spr.h);
    }

    function render(now) {
      rafId = requestAnimationFrame(render);
      if (document.hidden || backgroundPausedRef?.current) return;

      const progress = reducedMotion ? 1 : scrollProgressRef?.current ?? 0;

      if (progress < 0.03 && !reducedMotion) {
        if (hasDrawn) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, width, height);
          hasDrawn = false;
        }
        lastProgress = progress;
        return;
      }

      const scrollDelta = Math.abs(progress - lastProgress);
      if (isCompact && scrollDelta < 0.0004 && now - lastDrawNow < 32 && !reducedMotion) {
        return;
      }
      lastDrawNow = now;
      lastProgress = progress;
      hasDrawn = true;

      const targetMx = mouseRef?.current?.x ?? 0;
      smoothMx += (targetMx - smoothMx) * 0.08;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";

      // 1. Blit ALL far horizon flowers in a single GPU image copy (zero upward stretch on scroll)
      const farReveal = reducedMotion ? 1 : smoothstep(0.14, 0.56, progress);
      if (farReveal > 0.01) {
        ctx.globalAlpha = farReveal;
        const farShiftX = smoothMx * -7 + (reducedMotion ? 0 : Math.sin(now * 0.0011) * 2.2);
        const farShiftY = (1 - farReveal) * 16;
        ctx.drawImage(farLayerCanvas, farShiftX, farShiftY, width, height);
      }

      // 2. Render dynamic foreground near-edge flowers (grounded height, never growing taller while scrolling)
      const t1 = now * 0.00145;
      const t2 = now * 0.0022;
      const scrollLift = 0;

      for (let i = 0; i < nearSpecimens.length; i++) {
        const sp = nearSpecimens[i];
        const growP = reducedMotion ? 1 : smoothstep(sp.appearAt, sp.appearAt + 0.24, progress);
        if (growP <= 0.01) continue;

        const baseX = sp.xFrac * width + smoothMx * sp.parallax;
        if (baseX < -42 || baseX > width + 42) continue;

        const baseY = height * (1 - sp.yBotFrac) + scrollLift;

        const wave = reducedMotion
          ? 0
          : Math.sin(t1 - sp.xFrac * 7.2 + sp.depth * 2.5) * 0.72 +
            Math.cos(t2 + sp.phase) * 0.35;

        const activeH = sp.stemH * (0.2 + 0.8 * growP);
        const swayX = wave * (sp.type === "grass" ? 13 : 9.5) * sp.scale * growP;
        const tipX = baseX + sp.curveDir * 0.5 + swayX;
        const tipY = baseY - activeH;

        ctx.globalAlpha = sp.alpha * Math.min(1, growP * 1.45);
        ctx.strokeStyle = sp.stemColor;

        if (sp.type === "grass") {
          ctx.lineWidth = Math.max(1.0, 3.1 * sp.scale);
          ctx.beginPath();
          ctx.moveTo(baseX, baseY);
          ctx.quadraticCurveTo(baseX + sp.curveDir * 0.3, baseY - activeH * 0.55, tipX, tipY);
          ctx.moveTo(baseX + 3.5 * sp.scale, baseY);
          ctx.quadraticCurveTo(
            baseX + 6 * sp.scale,
            baseY - activeH * 0.45,
            tipX + 7 * sp.scale + swayX * 0.35,
            tipY + activeH * 0.14
          );
          ctx.moveTo(baseX - 3.5 * sp.scale, baseY);
          ctx.quadraticCurveTo(
            baseX - 6 * sp.scale,
            baseY - activeH * 0.45,
            tipX - 6 * sp.scale + swayX * 0.25,
            tipY + activeH * 0.2
          );
          ctx.stroke();
        } else {
          ctx.lineWidth = Math.max(1.0, 2.9 * sp.scale);
          ctx.beginPath();
          ctx.moveTo(baseX, baseY);
          ctx.quadraticCurveTo(baseX + sp.curveDir * 0.4, baseY - activeH * 0.5, tipX, tipY);
          ctx.stroke();

          const headOpen = smoothstep(0.28, 1.0, growP);
          if (headOpen > 0.05 && sp.sprite) {
            const sprScale = sp.scale * 1.18 * headOpen;
            drawSpriteTransformed(sp.sprite, tipX, tipY, swayX * 0.018, sprScale);

            if (sp.clusterOffsets) {
              drawSpriteTransformed(
                sp.sprite,
                tipX + sp.clusterOffsets[0],
                tipY + sp.clusterOffsets[1],
                swayX * 0.02 + 0.25,
                sp.scale * 1.12 * headOpen * 0.78
              );
            }
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          }
        }
      }

      ctx.globalAlpha = 1;
    }

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [scrollProgressRef, mouseRef, backgroundPausedRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2]"
    />
  );
}
