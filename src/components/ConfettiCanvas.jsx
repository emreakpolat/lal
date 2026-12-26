import { useEffect, useRef } from "react";

const CONFETTI_COLORS = [
  "#F6D28B", // Champagne gold
  "#FFF6E0", // Ivory satin
  "#E62E4D", // Ruby crimson
  "#FF7FA3", // Rose blush
  "#38C477", // Emerald green
  "#5E8FFF", // Winter sapphire
  "#FFD166", // Bright amber
  "#C792EA" // Festive lavender-gold
];

const SHAPES = ["ribbon", "streamer", "circle", "star"];

/**
 * Pre-renders every confetti color × shape combination ONCE into tiny cached offscreen sprites
 * so 60 FPS fireworks draw with single-pass GPU setTransform + drawImage (zero path tessellation).
 */
function buildConfettiSprites() {
  const sprites = [];
  for (let c = 0; c < CONFETTI_COLORS.length; c++) {
    const color = CONFETTI_COLORS[c];
    const shapeMap = [];
    for (let s = 0; s < SHAPES.length; s++) {
      const shape = SHAPES[s];
      const cv = document.createElement("canvas");
      cv.width = 28;
      cv.height = 28;
      const g = cv.getContext("2d");
      g.translate(14, 14);
      g.fillStyle = color;

      if (shape === "ribbon") {
        g.fillRect(-7, -3.5, 14, 7);
      } else if (shape === "streamer") {
        g.beginPath();
        g.moveTo(-9, -3);
        g.quadraticCurveTo(0, 5, 9, -3);
        g.lineTo(9, 2.5);
        g.quadraticCurveTo(0, 10.5, -9, 2.5);
        g.closePath();
        g.fill();
      } else if (shape === "circle") {
        g.beginPath();
        g.arc(0, 0, 5.5, 0, Math.PI * 2);
        g.fill();
      } else {
        g.beginPath();
        g.moveTo(0, -8.5);
        g.quadraticCurveTo(1.8, -1.8, 8.5, 0);
        g.quadraticCurveTo(1.8, 1.8, 0, 8.5);
        g.quadraticCurveTo(-1.8, 1.8, -8.5, 0);
        g.quadraticCurveTo(-1.8, -1.8, 0, -8.5);
        g.closePath();
        g.fill();
      }
      shapeMap.push(cv);
    }
    sprites.push(shapeMap);
  }
  return sprites;
}

/**
 * Grand 3-wave full-screen 60 FPS celebration confetti cannon backed by pre-baked sprites.
 */
export default function ConfettiCanvas({ burstSignal }) {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const rafRef = useRef(0);
  const runningRef = useRef(false);
  const dprRef = useRef(1);
  const spritesRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    if (!spritesRef.current) {
      spritesRef.current = buildConfettiSprites();
    }

    function resize() {
      const w = window.innerWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, w < 768 ? 1.0 : 1.25);
      dprRef.current = dpr;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  useEffect(() => {
    if (!burstSignal || !burstSignal.id) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;
    const sprites = spritesRef.current || (spritesRef.current = buildConfettiSprites());

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const isMob = w < 640;
    const maxPieces = isMob ? 260 : 620;
    const cx = typeof burstSignal.x === "number" ? burstSignal.x : w * 0.5;
    const cy = typeof burstSignal.y === "number" ? burstSignal.y : h * 0.35;

    function makePiece(x, y, vx, vy, isShower = false) {
      const shapeRoll = Math.random();
      const shapeIdx =
        shapeRoll < 0.54 ? 0 : shapeRoll < 0.72 ? 1 : shapeRoll < 0.88 ? 2 : 3;
      const colorIdx = Math.floor(Math.random() * CONFETTI_COLORS.length);

      return {
        x,
        y,
        vx,
        vy,
        scale: (shapeIdx === 1 ? 0.95 : 0.72 + Math.random() * 0.55) * (isMob ? 0.92 : 1),
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.24,
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 0.08 + Math.random() * 0.14,
        swayFreq: 0.0035 + Math.random() * 0.0045,
        swayPhase: Math.random() * Math.PI * 2,
        sprite: sprites[colorIdx][shapeIdx],
        drag: isShower ? 0.985 : 0.974,
        gravity: isShower ? 0.15 : 0.22,
        life: 0,
        maxLife: isShower
          ? (isMob ? 2500 : 3200) + Math.random() * 900
          : (isMob ? 2100 : 2700) + Math.random() * 900
      };
    }

    function pushCapped(piece) {
      if (particlesRef.current.length < maxPieces) {
        particlesRef.current.push(piece);
      }
    }

    function startLoop() {
      if (runningRef.current) return;
      runningRef.current = true;
      let lastNow = performance.now();

      function tick(now) {
        const dt = Math.min(34, Math.max(8, now - lastNow));
        lastNow = now;
        const step = dt / 16.67;

        const dpr = dprRef.current;
        const curW = window.innerWidth;
        const curH = window.innerHeight;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, curW, curH);

        const list = particlesRef.current;
        for (let i = list.length - 1; i >= 0; i--) {
          const p = list[i];
          p.life += dt;
          if (p.life >= p.maxLife || p.y > curH + 45) {
            list.splice(i, 1);
            continue;
          }

          const dragPow = Math.pow(p.drag, step);
          p.vx *= dragPow;
          p.vy = p.vy * Math.pow(0.982, step) + p.gravity * step;
          p.x += (p.vx + Math.sin(now * p.swayFreq + p.swayPhase) * 0.7) * step;
          p.y += p.vy * step;
          p.rot += p.rotSpeed * step;
          p.flipPhase += p.flipSpeed * step;

          const progress = p.life / p.maxLife;
          const alpha = progress > 0.74 ? Math.max(0, (1 - progress) / 0.26) : 1;
          const flipScale = 0.25 + 0.75 * Math.abs(Math.cos(p.flipPhase));

          const cos = Math.cos(p.rot);
          const sin = Math.sin(p.rot);
          const sx = p.scale * dpr;
          const sy = p.scale * flipScale * dpr;

          ctx.globalAlpha = alpha * 0.96;
          ctx.setTransform(
            cos * sx,
            sin * sx,
            -sin * sy,
            cos * sy,
            p.x * dpr,
            p.y * dpr
          );
          ctx.drawImage(p.sprite, -14, -14, 28, 28);
        }

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalAlpha = 1;

        if (list.length > 0) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          runningRef.current = false;
          ctx.clearRect(0, 0, curW, curH);
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    }

    // WAVE 1 (0ms): Grand box eruption + lower stage cannons
    const centerCount = isMob ? 64 : 150;
    for (let i = 0; i < centerCount; i++) {
      const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * 2.35;
      const speed = 5.8 + Math.random() * 14.5;
      pushCapped(
        makePiece(
          cx + (Math.random() - 0.5) * 44,
          cy + (Math.random() - 0.5) * 26,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed - 2.6
        )
      );
    }

    const sideCount1 = isMob ? 24 : 58;
    for (let i = 0; i < sideCount1; i++) {
      const leftAngle = -0.82 + (Math.random() - 0.5) * 0.62;
      const rightAngle = -Math.PI + 0.82 + (Math.random() - 0.5) * 0.62;
      const spdL = 9.5 + Math.random() * 10.5;
      const spdR = 9.5 + Math.random() * 10.5;
      pushCapped(makePiece(w * 0.04, h * 0.68, Math.cos(leftAngle) * spdL, Math.sin(leftAngle) * spdL));
      pushCapped(makePiece(w * 0.96, h * 0.68, Math.cos(rightAngle) * spdR, Math.sin(rightAngle) * spdR));
    }

    startLoop();

    // WAVE 2 (+150ms): Upper crisscross stage cannons
    const t2 = window.setTimeout(() => {
      const sideCount2 = isMob ? 22 : 52;
      for (let i = 0; i < sideCount2; i++) {
        const leftAng = -0.45 + (Math.random() - 0.5) * 0.6;
        const rightAng = -Math.PI + 0.45 + (Math.random() - 0.5) * 0.6;
        const spdL = 8.5 + Math.random() * 10;
        const spdR = 8.5 + Math.random() * 10;
        pushCapped(makePiece(w * 0.03, h * 0.36, Math.cos(leftAng) * spdL, Math.sin(leftAng) * spdL));
        pushCapped(makePiece(w * 0.97, h * 0.36, Math.cos(rightAng) * spdR, Math.sin(rightAng) * spdR));
      }
      startLoop();
    }, 150);

    // WAVE 3 (+310ms): Festive sky-wide shimmer shower
    const t3 = window.setTimeout(() => {
      const showerCount = isMob ? 40 : 96;
      for (let i = 0; i < showerCount; i++) {
        pushCapped(
          makePiece(
            Math.random() * w,
            -12 - Math.random() * 70,
            (Math.random() - 0.5) * 3.2,
            2.2 + Math.random() * 4.5,
            true
          )
        );
      }
      startLoop();
    }, 310);

    return () => {
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [burstSignal]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="confetti-canvas"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70]"
    />
  );
}
