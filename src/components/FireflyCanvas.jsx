import { useEffect, useRef } from "react";

/**
 * Ambient golden fireflies & botanical pollen canvas.
 * Pre-bakes a radial glow sprite offscreen for silky 60 FPS GPU drawing.
 */
export default function FireflyCanvas({ scrollProgressRef, mouseRef, themeModeRef, backgroundPausedRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Pre-render soft golden glow sprite once (zero per-frame gradient allocations)
    const sprite = document.createElement("canvas");
    sprite.width = 64;
    sprite.height = 64;
    const sctx = sprite.getContext("2d");
    const grad = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255, 250, 224, 1)");
    grad.addColorStop(0.18, "rgba(255, 224, 130, 0.88)");
    grad.addColorStop(0.5, "rgba(244, 178, 72, 0.28)");
    grad.addColorStop(1, "rgba(244, 178, 72, 0)");
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 64, 64);

    let width = 0;
    let height = 0;
    let particles = [];

    function initParticles(w, h) {
      const count = w < 640 ? 22 : 46;
      particles = Array.from({ length: count }, (_, idx) => {
        const isFirefly = idx % 3 !== 0;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          size: isFirefly ? 12 + Math.random() * 18 : 4 + Math.random() * 7,
          vx: (Math.random() - 0.5) * 0.24,
          vy: -(0.14 + Math.random() * 0.34),
          waveAmp: 0.2 + Math.random() * 0.55,
          waveFreq: 0.0007 + Math.random() * 0.0012,
          twinkleSpeed: 0.0014 + Math.random() * 0.0024,
          phase: Math.random() * Math.PI * 2,
          baseAlpha: isFirefly ? 0.55 + Math.random() * 0.42 : 0.35 + Math.random() * 0.35,
          isFirefly
        };
      });
    }

    function resize() {
      const w = window.innerWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, w < 768 ? 1.0 : 1.4);
      width = w;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!particles.length) initParticles(width, height);
    }

    resize();
    window.addEventListener("resize", resize);

    let rafId = 0;
    let lastTime = performance.now();
    let hasContent = true;
    const hitHearts = [];
    const glitterDrops = [];

    const heartSprite = document.createElement("canvas");
    heartSprite.width = 56;
    heartSprite.height = 56;
    const hctx = heartSprite.getContext("2d");
    hctx.translate(28, 30);
    const hg = hctx.createLinearGradient(0, -16, 0, 16);
    hg.addColorStop(0, "#FFF6B8");
    hg.addColorStop(1, "#F4AA2E");
    hctx.fillStyle = hg;
    hctx.beginPath();
    hctx.moveTo(0, 14);
    hctx.bezierCurveTo(-16, 3, -19, -11, -9, -14);
    hctx.bezierCurveTo(-2, -16, 0, -9, 0, -7);
    hctx.bezierCurveTo(0, -9, 2, -16, 9, -14);
    hctx.bezierCurveTo(19, -11, 16, 3, 0, 14);
    hctx.closePath();
    hctx.fill();

    function onFireflyPointerDown(e) {
      if (e._critterHandled) return;
      if (
        e.target &&
        e.target.closest &&
        e.target.closest("button, a, [data-testid='holiday-finale-overlay'], [data-testid='theme-mode-toggle']")
      ) {
        return;
      }
      const progress = scrollProgressRef?.current ?? 0;
      const isNight = themeModeRef?.current === "night";
      if (!isNight && progress > 0.65) return;

      const px = e.clientX;
      const py = e.clientY;
      let best = null;
      let bestDist = Infinity;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const d = Math.hypot(p.x - px, p.y - py);
        if (d <= 44 && d < bestDist) {
          bestDist = d;
          best = p;
        }
      }
      if (!best) return;

      e._critterHandled = true;
      const critCanvas = document.querySelector("[data-testid='critter-canvas']");
      if (critCanvas) {
        const cur = parseInt(critCanvas.dataset.heartsPopped || "0", 10) || 0;
        critCanvas.dataset.heartsPopped = String(cur + 1);
      }

      hitHearts.push({ x: best.x, y: best.y, life: 0, maxLife: 950 });
      const sparkCount = width < 768 ? 22 : 34;
      for (let k = 0; k < sparkCount; k++) {
        if (glitterDrops.length > 260) break;
        const t = (k / sparkCount) * Math.PI * 2;
        const hx = 14 * Math.pow(Math.sin(t), 3);
        const hy = -(11 * Math.cos(t) - 4 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        glitterDrops.push({
          x: best.x + hx,
          y: best.y + hy,
          vx: (Math.random() - 0.5) * 0.9 + hx * 0.04,
          vy: 0.4 + Math.random() * 1.2 + hy * 0.02,
          size: 7 + Math.random() * 7,
          life: 0,
          maxLife: 1100 + Math.random() * 750,
          phase: Math.random() * Math.PI * 2
        });
      }

      // Immediately respawn clicked firefly from a random edge so firefly count never shrinks
      const side = Math.floor(Math.random() * 3);
      if (side === 0) {
        best.x = -16;
        best.y = Math.random() * height * 0.85;
      } else if (side === 1) {
        best.x = width + 16;
        best.y = Math.random() * height * 0.85;
      } else {
        best.x = Math.random() * width;
        best.y = height + 16;
      }
    }
    window.addEventListener("pointerdown", onFireflyPointerDown, { passive: true });

    function frame(now) {
      rafId = requestAnimationFrame(frame);
      if (document.hidden || backgroundPausedRef?.current) {
        lastTime = now;
        return;
      }

      const dt = Math.min(34, Math.max(8, now - lastTime));
      lastTime = now;

      const progress = scrollProgressRef?.current ?? 0;
      const isNightMode = themeModeRef?.current === "night";
      // Smoothly pause fireflies in bright daytime garden, or glow brightly all through nocturnal mode
      const gardenFade = isNightMode
        ? 1.0
        : progress > 0.35
        ? Math.max(0, 1 - (progress - 0.35) * 3.1)
        : 1;
      if (gardenFade <= 0.01) {
        if (hasContent) {
          ctx.clearRect(0, 0, width, height);
          hasContent = false;
        }
        return;
      }
      hasContent = true;

      ctx.clearRect(0, 0, width, height);
      const mouse = mouseRef?.current ?? { x: 0, y: 0 };

      ctx.globalCompositeOperation = isNightMode || progress < 0.45 ? "lighter" : "source-over";

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!reducedMotion) {
          const driftX = Math.sin(now * p.waveFreq + p.phase) * p.waveAmp;
          p.x += (p.vx + driftX * 0.35 + mouse.x * (p.isFirefly ? 0.14 : 0.07)) * (dt / 16.67);
          p.y += p.vy * (dt / 16.67);

          if (p.y < -30) {
            p.y = height + 24;
            p.x = Math.random() * width;
          }
          if (p.x < -30) p.x = width + 24;
          else if (p.x > width + 30) p.x = -24;
        }

        const twinkle = 0.45 + 0.55 * Math.sin(now * p.twinkleSpeed + p.phase);
        const dawnFade = isNightMode
          ? 0.96
          : p.isFirefly
          ? Math.max(0.22, 1 - progress * 0.72)
          : Math.max(0.45, 1 - progress * 0.35);
        ctx.globalAlpha = p.baseAlpha * twinkle * dawnFade * gardenFade;

        const drawSize = p.size * (0.88 + 0.2 * twinkle);
        ctx.drawImage(sprite, p.x - drawSize * 0.5, p.y - drawSize * 0.5, drawSize, drawSize);
      }

      for (let i = hitHearts.length - 1; i >= 0; i--) {
        const h = hitHearts[i];
        h.life += dt;
        if (h.life >= h.maxLife) {
          hitHearts.splice(i, 1);
          continue;
        }
        const t = h.life / h.maxLife;
        h.y -= 0.25 * (dt / 16.67);
        const sc = t < 0.25 ? 0.35 + (t / 0.25) * 0.8 : 1.15 - (t - 0.25) * 0.35;
        const fade = t < 0.65 ? 1 : 1 - (t - 0.65) / 0.35;
        const sz = 40 * sc;
        ctx.globalAlpha = Math.max(0, fade);
        ctx.drawImage(heartSprite, h.x - sz * 0.5, h.y - sz * 0.5, sz, sz);
      }

      for (let i = glitterDrops.length - 1; i >= 0; i--) {
        const g = glitterDrops[i];
        g.life += dt;
        if (g.life >= g.maxLife || g.y > height + 24) {
          glitterDrops.splice(i, 1);
          continue;
        }
        const step = dt / 16.67;
        g.vy += 0.03 * step;
        g.x += (g.vx + Math.sin(now * 0.006 + g.phase) * 0.3) * step;
        g.y += g.vy * step;
        const t = g.life / g.maxLife;
        const fade = 1 - t;
        ctx.globalAlpha = Math.max(0, fade * (0.55 + 0.45 * Math.sin(now * 0.02 + g.phase)));
        const sz = g.size * (1 - t * 0.3);
        ctx.drawImage(sprite, g.x - sz * 0.5, g.y - sz * 0.5, sz, sz);
      }
      ctx.globalAlpha = 1;
    }

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onFireflyPointerDown);
    };
  }, [scrollProgressRef, mouseRef, themeModeRef, backgroundPausedRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20"
    />
  );
}
