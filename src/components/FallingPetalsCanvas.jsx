import { useEffect, useRef } from "react";

/**
 * 3D-tumbling crimson rose petals canvas reactive to scroll progress & velocity.
 */
export default function FallingPetalsCanvas({ scrollProgressRef, scrollVelocityRef, backgroundPausedRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    // Pre-bake 2 shaded crimson rose-petal sprites for 60 FPS multi-petal rendering
    function makePetalSprite(c1, c2, rim) {
      const c = document.createElement("canvas");
      c.width = 64;
      c.height = 64;
      const g = c.getContext("2d");
      g.translate(32, 32);

      const grad = g.createLinearGradient(-18, -22, 18, 22);
      grad.addColorStop(0, c1);
      grad.addColorStop(0.58, c2);
      grad.addColorStop(1, rim);

      g.shadowColor = "rgba(25, 2, 10, 0.28)";
      g.shadowBlur = 5;
      g.shadowOffsetY = 2;

      g.beginPath();
      // Natural curved rose-petal silhouette with slight notch and cupped base
      g.moveTo(0, 20);
      g.bezierCurveTo(-18, 16, -24, -6, -12, -18);
      g.bezierCurveTo(-4, -24, -1, -17, 2, -20);
      g.bezierCurveTo(10, -25, 23, -10, 17, 9);
      g.bezierCurveTo(14, 17, 6, 20, 0, 20);
      g.closePath();
      g.fillStyle = grad;
      g.fill();

      // Delicate satin sheen highlight along upper fold
      g.shadowColor = "transparent";
      g.beginPath();
      g.moveTo(-8, -11);
      g.quadraticCurveTo(2, -18, 11, -9);
      g.strokeStyle = "rgba(255, 210, 216, 0.32)";
      g.lineWidth = 1.4;
      g.lineCap = "round";
      g.stroke();

      return c;
    }

    const petalSprites = [
      makePetalSprite("#580515", "#B3122D", "#EA4962"),
      makePetalSprite("#7A0A1E", "#C91C37", "#F27488")
    ];

    let width = 0;
    let height = 0;
    let petals = [];

    function createPetal(w, h, startRandomY = true) {
      const fadeEndFrac = w < 640 ? 0.48 : 0.52;
      return {
        x: Math.random() * (w + 120) - 60,
        y: startRandomY ? Math.random() * (h * fadeEndFrac * 0.9) : -40 - Math.random() * 140,
        size: 14 + Math.random() * 13,
        vy: 0.34 + Math.random() * 0.36,
        vx: -0.2 + Math.random() * 0.55,
        swayAmp: 0.45 + Math.random() * 0.7,
        swayFreq: 0.0009 + Math.random() * 0.0012,
        rotZ: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.018,
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 0.0018 + Math.random() * 0.002,
        spriteIdx: Math.random() > 0.45 ? 0 : 1,
        alpha: 0.46 + Math.random() * 0.28
      };
    }

    let dpr = 1;
    function resize() {
      const w = window.innerWidth;
      dpr = Math.min(window.devicePixelRatio || 1, w < 768 ? 1.0 : 1.25);
      width = w;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = width < 640 ? 4 : 6;
      if (petals.length !== count) {
        petals = Array.from({ length: count }, () => createPetal(width, height, true));
      }
    }

    resize();
    window.addEventListener("resize", resize);

    let rafId = 0;
    let lastTime = performance.now();
    let hasContent = true;

    function frame(now) {
      const dt = Math.min(34, Math.max(8, now - lastTime));
      lastTime = now;

      if (!document.hidden && !backgroundPausedRef?.current) {
        const progress = scrollProgressRef?.current ?? 0;
        const speedBoost = Math.min(1.6, Math.abs(scrollVelocityRef?.current ?? 0) * 0.00075);
        // Smooth gentle fade-in into meadow breeze without crowding Hero or finale
        const layerOpacity = Math.min(1, Math.max(0, (progress - 0.14) * 3.8));

        if (layerOpacity <= 0.01) {
          if (hasContent) {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, width, height);
            hasContent = false;
          }
        } else {
          hasContent = true;
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, width, height);
          const fadeStartY = height * (width < 640 ? 0.3 : 0.34);
          const fadeEndY = height * (width < 640 ? 0.48 : 0.52);

          for (let i = 0; i < petals.length; i++) {
            const p = petals[i];
            const step = dt / 16.67;

            p.y += (p.vy + speedBoost * 0.45) * step;
            p.x += (p.vx + Math.sin(now * p.swayFreq + p.flipPhase) * p.swayAmp + speedBoost * 0.2) * step;
            p.rotZ += (p.rotSpeed + speedBoost * 0.008) * step;

            // Fade smoothly and vanish before reaching the flower bed so meadow stays airy & uncluttered
            if (p.y >= fadeEndY || p.x > width + 80 || p.x < -80) {
              petals[i] = createPetal(width, height, false);
              continue;
            }

            const skyFade =
              p.y <= fadeStartY
                ? 1
                : Math.pow(Math.max(0, (fadeEndY - p.y) / (fadeEndY - fadeStartY)), 1.35);

            const flipCos = Math.cos(now * p.flipSpeed + p.flipPhase);
            const scaleY = 0.35 + Math.abs(flipCos) * 0.65;

            const cos = Math.cos(p.rotZ);
            const sin = Math.sin(p.rotZ);
            ctx.globalAlpha = p.alpha * layerOpacity * skyFade * (0.65 + 0.35 * Math.abs(flipCos));
            ctx.setTransform(
              cos * dpr,
              sin * dpr,
              -sin * scaleY * dpr,
              cos * scaleY * dpr,
              p.x * dpr,
              p.y * dpr
            );
            ctx.drawImage(petalSprites[p.spriteIdx], -p.size * 0.5, -p.size * 0.5, p.size, p.size);
          }
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.globalAlpha = 1;
        }
      }

      rafId = requestAnimationFrame(frame);
    }

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [scrollProgressRef, scrollVelocityRef, backgroundPausedRef]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="falling-petals-canvas"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30"
    />
  );
}
