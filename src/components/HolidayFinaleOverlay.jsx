import { useEffect, useId, useRef } from "react";

const VIEW_W = 980;
const VIEW_H = 230;
const BACKING_SCALE = 2;

const CURTAIN_DONE_MS = 3020; // Strictly > .finale-curtain duration (2950ms) so ZERO text appears while darkening
const WRITE_DURATION_MS = 5100;

/**
 * Calibrated calligraphic fountain-pen trajectory mapped to "Mutlu Yıllar"
 * rendered in 152px Great Vibes inside 980x230 space.
 */
const RAW_STROKES = [
  {
    durationShare: 0.28,
    pts: [
      [184, 88, 16],
      [182, 114, 16],
      [156, 134, 17],
      [132, 112, 18],
      [134, 74, 18],
      [168, 42, 18],
      [212, 38, 19],
      [212, 82, 18],
      [202, 126, 18],
      [194, 160, 18],
      [222, 94, 19],
      [248, 58, 19],
      [274, 54, 19],
      [274, 95, 18],
      [264, 125, 18],
      [252, 154, 18],
      [286, 104, 18],
      [328, 60, 19],
      [342, 66, 19],
      [332, 98, 18],
      [322, 128, 18],
      [318, 158, 19],
      [326, 166, 18]
    ]
  },
  {
    durationShare: 0.26,
    pts: [
      [344, 136, 16],
      [354, 114, 16],
      [342, 148, 16],
      [360, 150, 16],
      [377, 114, 16],
      [375, 148, 16],
      [394, 136, 16],
      [414, 96, 16],
      [424, 76, 17],
      [407, 98, 16],
      [398, 120, 16],
      [391, 150, 16],
      [410, 150, 16],
      [436, 100, 16],
      [450, 74, 18],
      [462, 62, 18],
      [442, 96, 16],
      [429, 120, 16],
      [422, 150, 16],
      [442, 150, 16],
      [468, 108, 17],
      [454, 148, 16],
      [472, 150, 16],
      [494, 108, 18],
      [482, 148, 16],
      [502, 144, 17],
      [508, 132, 16]
    ]
  },
  {
    durationShare: 0.06,
    pts: [
      [374, 102, 15],
      [404, 100, 15],
      [432, 99, 15]
    ]
  },
  {
    durationShare: 0.14,
    pts: [
      [590, 82, 17],
      [594, 104, 17],
      [572, 126, 18],
      [546, 132, 18],
      [530, 108, 18],
      [540, 66, 18],
      [580, 32, 19],
      [622, 28, 19],
      [642, 46, 18],
      [632, 86, 19],
      [616, 124, 18],
      [602, 156, 16],
      [633, 152, 11]
    ]
  },
  {
    durationShare: 0.26,
    pts: [
      [664, 86, 12],
      [658, 124, 14],
      [650, 160, 14],
      [633, 190, 15],
      [599, 210, 18],
      [567, 210, 18],
      [573, 190, 18],
      [622, 178, 13],
      [678, 170, 14],
      [684, 150, 12],
      [691, 106, 11],
      [684, 130, 11],
      [678, 148, 11],
      [695, 148, 11],
      [718, 105, 13],
      [734, 80, 14],
      [744, 62, 15],
      [722, 105, 13],
      [712, 128, 13],
      [707, 148, 13],
      [728, 148, 13],
      [751, 105, 13],
      [766, 80, 14],
      [776, 62, 15],
      [754, 105, 13],
      [744, 128, 13],
      [739, 148, 13],
      [760, 148, 13],
      [786, 108, 14],
      [772, 128, 14],
      [770, 148, 14],
      [792, 146, 14],
      [804, 108, 14],
      [799, 148, 14],
      [814, 148, 13],
      [837, 98, 15],
      [848, 102, 15],
      [827, 128, 15],
      [842, 148, 15],
      [852, 124, 15],
      [858, 142, 15]
    ]
  }
];

function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

function buildSampledTimeline() {
  let cursorT = 0;
  return RAW_STROKES.map((stroke) => {
    const pts = stroke.pts;
    const samples = [];
    let totalDist = 0;
    let prevX = pts[0][0];
    let prevY = pts[0][1];
    samples.push({ x: prevX, y: prevY, r: pts[0][2], dist: 0 });

    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      const approxLen = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
      const steps = Math.max(8, Math.ceil(approxLen / 2.2));
      for (let s = 1; s <= steps; s++) {
        const u = s / steps;
        const x = catmullRom(p0[0], p1[0], p2[0], p3[0], u);
        const y = catmullRom(p0[1], p1[1], p2[1], p3[1], u);
        const r = p1[2] + (p2[2] - p1[2]) * u;
        totalDist += Math.hypot(x - prevX, y - prevY);
        samples.push({ x, y, r, dist: totalDist });
        prevX = x;
        prevY = y;
      }
    }

    const startT = cursorT;
    const endT = cursorT + stroke.durationShare;
    cursorT = endT;
    return { startT, endT, totalDist, samples };
  });
}

function makeSoftBrushSprite() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.84, "rgba(255,255,255,1)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return c;
}

function makeNibStarSprite() {
  const c = document.createElement("canvas");
  c.width = 56;
  c.height = 56;
  const g = c.getContext("2d");
  g.translate(28, 28);
  const halo = g.createRadialGradient(0, 0, 0, 0, 0, 27);
  halo.addColorStop(0, "rgba(255, 253, 232, 1)");
  halo.addColorStop(0.26, "rgba(255, 224, 130, 0.85)");
  halo.addColorStop(0.62, "rgba(232, 172, 62, 0.25)");
  halo.addColorStop(1, "rgba(232, 172, 62, 0)");
  g.fillStyle = halo;
  g.beginPath();
  g.arc(0, 0, 27, 0, Math.PI * 2);
  g.fill();

  g.fillStyle = "#FFFDF4";
  g.beginPath();
  g.moveTo(0, -15);
  g.quadraticCurveTo(1.6, -1.6, 15, 0);
  g.quadraticCurveTo(1.6, 1.6, 0, 15);
  g.quadraticCurveTo(-1.6, 1.6, -15, 0);
  g.quadraticCurveTo(-1.6, -1.6, 0, -15);
  g.closePath();
  g.fill();
  return c;
}

/**
 * Pre-bakes both crisp champagne-gold calligraphy AND soft golden candlelit outer halo ONCE
 * so runtime frames execute pure GPU blits with ZERO live CSS filter: drop-shadow overhead.
 */
function bakeCalligraphyLayers() {
  const core = document.createElement("canvas");
  core.width = VIEW_W * BACKING_SCALE;
  core.height = VIEW_H * BACKING_SCALE;
  const cctx = core.getContext("2d");
  cctx.scale(BACKING_SCALE, BACKING_SCALE);

  const grad = cctx.createLinearGradient(0, 34, 0, 198);
  grad.addColorStop(0, "#FFF6CE");
  grad.addColorStop(0.28, "#FBE18D");
  grad.addColorStop(0.52, "#FFF9E2");
  grad.addColorStop(0.76, "#F3C355");
  grad.addColorStop(1, "#FFE493");

  cctx.font = '400 152px "Great Vibes", cursive';
  cctx.textAlign = "center";
  cctx.textBaseline = "alphabetic";
  cctx.fillStyle = grad;
  cctx.fillText("Mutlu Yıllar", 490, 156);

  const glow = document.createElement("canvas");
  glow.width = VIEW_W * BACKING_SCALE;
  glow.height = VIEW_H * BACKING_SCALE;
  const gctx = glow.getContext("2d");
  gctx.scale(BACKING_SCALE, BACKING_SCALE);
  gctx.font = '400 152px "Great Vibes", cursive';
  gctx.textAlign = "center";
  gctx.textBaseline = "alphabetic";
  gctx.shadowColor = "rgba(255, 218, 122, 0.56)";
  gctx.shadowBlur = 14;
  gctx.fillStyle = "rgba(255, 224, 134, 0.25)";
  gctx.fillText("Mutlu Yıllar", 490, 156);

  return { core, glow };
}

/**
 * Renders the prize Unicode emoji natively inside a GPU-composited transform layer backed
 * by a static golden halo (zero per-frame drop-shadow filters, 100% reliable on iOS & Android).
 */
function GiftEmojiStageItem({ emoji, title }) {
  return (
    <div
      data-testid="finale-gift-emoji"
      role="img"
      aria-label={title}
      className="finale-emoji-rise relative flex items-center justify-center w-[96px] h-[96px] sm:w-[116px] sm:h-[116px]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(255, 228, 136, 0.56) 0%, rgba(246, 194, 88, 0.22) 48%, rgba(246, 194, 88, 0) 74%)"
        }}
      />
      <span
        className="relative z-10 text-[62px] sm:text-[78px] leading-none"
        style={{ WebkitFontSmoothing: "antialiased" }}
      >
        {emoji}
      </span>
    </div>
  );
}

const FINALE_BOX_SPARKS = [
  { sx: "-56px", sy: "-26px", delay: "9.9s", sz: "w-2.5 h-2.5" },
  { sx: "58px", sy: "-24px", delay: "10.0s", sz: "w-2 h-2" },
  { sx: "-36px", sy: "-58px", delay: "10.1s", sz: "w-2 h-2" },
  { sx: "38px", sy: "-56px", delay: "10.05s", sz: "w-2.5 h-2.5" },
  { sx: "0px", sy: "-68px", delay: "9.95s", sz: "w-3 h-3" }
];

/**
 * Larger self-opening chosen gift box sitting below "Mutlu Yıllar":
 * pauses briefly -> trembles eagerly -> swings its silk-ribbon lid open to the side ->
 * glows softly upward -> floats the pre-baked prize emoji canvas out smoothly at 60+ FPS.
 */
function SelfOpeningGiftStage({ gift }) {
  const uid = useId().replace(/:/g, "");

  return (
    <div
      data-testid="finale-box-stage"
      className="finale-box-appear mt-9 sm:mt-12 flex flex-col items-center"
    >
      <div className="finale-box-wiggle relative w-[184px] h-[200px] sm:w-[228px] sm:h-[244px] flex items-end justify-center">
        {/* Centered golden candle glow pouring directly from inside the open box */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 bottom-[34px] sm:bottom-[44px] -translate-x-1/2 w-[320px] sm:w-[400px] h-[250px] sm:h-[290px] z-[5]"
        >
          <div
            className="finale-inner-beam w-full h-full"
            style={{
              background:
                "radial-gradient(circle at 50% 54%, rgba(255, 224, 134, 0.44) 0%, rgba(246, 194, 88, 0.16) 32%, rgba(246, 194, 88, 0) 60%)"
            }}
          />
        </div>

        {/* Back-hinged Self-Opening Lid SVG (z-10 behind rising prize emoji) */}
        <svg
          viewBox="0 0 200 210"
          className="absolute inset-0 z-10 w-full h-full overflow-visible pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`fbl-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={gift.lidColors[1]} />
              <stop offset="100%" stopColor={gift.lidColors[0]} />
            </linearGradient>
            <linearGradient id={`fbrt-${uid}`} x1="0" y1="0" x2="0.8" y2="1">
              <stop offset="0%" stopColor={gift.ribbonColors[1]} />
              <stop offset="55%" stopColor={gift.ribbonColors[0]} />
              <stop offset="100%" stopColor={gift.ribbonColors[2]} />
            </linearGradient>
          </defs>

          <ellipse cx="100" cy="88" rx="58" ry="12" fill="rgba(255, 232, 160, 0.35)" />

          <g data-testid="finale-box-lid" className="finale-lid-open">
            <rect x="36" y="84" width="128" height="8" rx="4" fill="rgba(0,0,0,0.34)" />
            <rect
              x="30"
              y="66"
              width="140"
              height="24"
              rx="7"
              fill={`url(#fbl-${uid})`}
              stroke="rgba(255,240,200,0.34)"
              strokeWidth="1.2"
            />
            <rect x="86" y="66" width="28" height="24" rx="2" fill={`url(#fbrt-${uid})`} />
            <path d="M98,64 C82,56 64,54 54,60 C68,66 84,68 98,64 Z" fill="#1C633A" />
            <path d="M102,64 C118,56 136,54 146,60 C132,66 116,68 102,64 Z" fill="#185431" />
            <path
              d="M98,64 C82,36 46,34 48,54 C50,66 76,68 98,64 Z"
              fill={`url(#fbrt-${uid})`}
              stroke="rgba(255,250,228,0.48)"
              strokeWidth="1"
            />
            <path
              d="M102,64 C118,36 154,34 152,54 C150,66 124,68 102,64 Z"
              fill={`url(#fbrt-${uid})`}
              stroke="rgba(255,250,228,0.48)"
              strokeWidth="1"
            />
            <ellipse
              cx="100"
              cy="63"
              rx="10"
              ry="8"
              fill={`url(#fbrt-${uid})`}
              stroke="rgba(255,252,240,0.55)"
              strokeWidth="1"
            />
          </g>
        </svg>

        {/* Middle Layer (z-20): Crisp pre-baked emoji sprite rising smoothly out of open box */}
        <div className="pointer-events-none absolute inset-x-0 bottom-[98px] sm:bottom-[120px] z-20 flex flex-col items-center justify-center">
          {FINALE_BOX_SPARKS.map((sp, i) => (
            <svg
              key={i}
              viewBox="0 0 24 24"
              aria-hidden="true"
              className={`finale-emoji-spark absolute ${sp.sz}`}
              style={{ "--sx": sp.sx, "--sy": sp.sy, animationDelay: sp.delay }}
            >
              <path
                d="M12,1 Q13.5,10.5 23,12 Q13.5,13.5 12,23 Q10.5,13.5 1,12 Q10.5,10.5 12,1 Z"
                fill="#FFF4BD"
              />
            </svg>
          ))}
          <GiftEmojiStageItem emoji={gift.emoji} title={gift.giftTitle} />
        </div>

        {/* Front Layer (z-30): Lower box body covering rising emoji cleanly below the open rim */}
        <svg
          viewBox="0 0 200 210"
          className="relative z-30 w-full h-full overflow-visible pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`fbw-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={gift.wrapColors[2]} />
              <stop offset="52%" stopColor={gift.wrapColors[1]} />
              <stop offset="100%" stopColor={gift.wrapColors[0]} />
            </linearGradient>
            <linearGradient id={`fbr-${uid}`} x1="0" y1="0" x2="0.8" y2="1">
              <stop offset="0%" stopColor={gift.ribbonColors[1]} />
              <stop offset="55%" stopColor={gift.ribbonColors[0]} />
              <stop offset="100%" stopColor={gift.ribbonColors[2]} />
            </linearGradient>
          </defs>

          <g>
            <rect
              x="38"
              y="88"
              width="124"
              height="94"
              rx="10"
              fill={`url(#fbw-${uid})`}
              stroke="rgba(255,236,196,0.28)"
              strokeWidth="1.2"
            />
            <path
              d="M44,116 L72,88 M44,154 L110,88 M68,182 L156,94 M114,182 L162,134"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <rect x="88" y="88" width="24" height="94" fill={`url(#fbr-${uid})`} />
            <rect x="38" y="130" width="124" height="16" fill={`url(#fbr-${uid})`} opacity="0.92" />
          </g>
        </svg>
      </div>

      {/* Gift Title & Heartfelt Message Revealed Right Underneath as Emoji Emerges */}
      <div
        data-testid="finale-gift-reveal"
        className="finale-subtext -mt-2 max-w-md px-3 text-center"
        style={{ animationDelay: "10.4s" }}
      >
        <div className="text-[10px] font-sans uppercase tracking-[0.22em] text-[#F6D28B]/90">
          {gift.emblem}
        </div>
        <h3 className="mt-1 font-serif italic text-xl sm:text-3xl text-[#FFF6EA] leading-tight">
          {gift.giftTitle}
        </h3>
        <p className="mt-1.5 font-sans text-xs sm:text-sm text-[#F4E6D8]/88 leading-relaxed">
          {gift.giftText}
        </p>
      </div>
    </div>
  );
}

/**
 * Full-screen velvet celebration curtain revealed smoothly over 2.95s after confetti erupts.
 * Zero live CSS blur filters on animated canvases/emojis; pre-baked textures keep every step 60+ FPS on mobile.
 */
export default function HolidayFinaleOverlay({ gift, onClose }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!gift) return;
    function onKey(e) {
      if (e.key === "Escape" && onClose) onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [gift, onClose]);

  useEffect(() => {
    if (!gift) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, BACKING_SCALE);
    canvas.width = VIEW_W * dpr;
    canvas.height = VIEW_H * dpr;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timeline = buildSampledTimeline();
    const brushSpr = makeSoftBrushSprite();
    const nibStarSpr = makeNibStarSprite();

    const maskCanvas = document.createElement("canvas");
    maskCanvas.width = VIEW_W * BACKING_SCALE;
    maskCanvas.height = VIEW_H * BACKING_SCALE;
    const maskCtx = maskCanvas.getContext("2d");
    maskCtx.scale(BACKING_SCALE, BACKING_SCALE);

    const haloMaskCanvas = document.createElement("canvas");
    haloMaskCanvas.width = VIEW_W * BACKING_SCALE;
    haloMaskCanvas.height = VIEW_H * BACKING_SCALE;
    const haloMaskCtx = haloMaskCanvas.getContext("2d");
    haloMaskCtx.scale(BACKING_SCALE, BACKING_SCALE);

    const haloTempCanvas = document.createElement("canvas");
    haloTempCanvas.width = VIEW_W * BACKING_SCALE;
    haloTempCanvas.height = VIEW_H * BACKING_SCALE;
    const haloTempCtx = haloTempCanvas.getContext("2d");

    const coreTempCanvas = document.createElement("canvas");
    coreTempCanvas.width = VIEW_W * BACKING_SCALE;
    coreTempCanvas.height = VIEW_H * BACKING_SCALE;
    const coreTempCtx = coreTempCanvas.getContext("2d");

    let layers = bakeCalligraphyLayers();
    let cancelled = false;
    let fontBaked = false;

    document.fonts.load('400 152px "Great Vibes"').then(() => {
      if (!cancelled) {
        layers = bakeCalligraphyLayers();
        fontBaked = true;
      }
    });

    const strokeSampleIndex = timeline.map(() => 0);
    const nibSparks = [];
    const startMs = performance.now();
    let rafId = 0;

    function stampBrush(x, y, r) {
      maskCtx.drawImage(brushSpr, x - r, y - r, r * 2, r * 2);
      const hr = r + 2;
      haloMaskCtx.drawImage(brushSpr, x - hr, y - hr, hr * 2, hr * 2);
    }

    function drawFrame(now) {
      if (cancelled) return;
      const elapsed = now - startMs;

      if (!fontBaked && document.fonts.check('400 152px "Great Vibes"')) {
        layers = bakeCalligraphyLayers();
        fontBaked = true;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, VIEW_W, VIEW_H);

      if (reducedMotion) {
        ctx.drawImage(layers.glow, 0, 0, VIEW_W, VIEW_H);
        ctx.drawImage(layers.core, 0, 0, VIEW_W, VIEW_H);
        canvas.dataset.progress = "1";
        return;
      }

      if (elapsed < CURTAIN_DONE_MS) {
        canvas.dataset.progress = "0";
        rafId = requestAnimationFrame(drawFrame);
        return;
      }

      const rawT = Math.min(1, (elapsed - CURTAIN_DONE_MS) / WRITE_DURATION_MS);
      canvas.dataset.progress = rawT.toFixed(3);

      let penPoint = null;
      for (let i = 0; i < timeline.length; i++) {
        const st = timeline[i];
        if (rawT < st.startT) break;
        const localT = Math.min(1, (rawT - st.startT) / (st.endT - st.startT));
        const eased =
          localT < 0.5
            ? 2 * localT * localT
            : 1 - Math.pow(-2 * localT + 2, 2) * 0.5;
        const targetDist = eased * st.totalDist;

        let idx = strokeSampleIndex[i];
        while (idx < st.samples.length && st.samples[idx].dist <= targetDist) {
          const s = st.samples[idx];
          stampBrush(s.x, s.y, s.r);
          idx++;
        }
        strokeSampleIndex[i] = idx;

        if (rawT <= st.endT && idx > 0) {
          penPoint = st.samples[Math.min(st.samples.length - 1, idx - 1)];
        }
      }

      // Composite pre-baked golden glow inside halo mask (0ms runtime blur)
      haloTempCtx.globalCompositeOperation = "source-over";
      haloTempCtx.clearRect(0, 0, haloTempCanvas.width, haloTempCanvas.height);
      haloTempCtx.drawImage(haloMaskCanvas, 0, 0);
      haloTempCtx.globalCompositeOperation = "source-in";
      haloTempCtx.drawImage(layers.glow, 0, 0);

      // Composite crisp gold calligraphy inside core mask
      coreTempCtx.globalCompositeOperation = "source-over";
      coreTempCtx.clearRect(0, 0, coreTempCanvas.width, coreTempCanvas.height);
      coreTempCtx.drawImage(maskCanvas, 0, 0);
      coreTempCtx.globalCompositeOperation = "source-in";
      coreTempCtx.drawImage(layers.core, 0, 0);

      ctx.drawImage(haloTempCanvas, 0, 0, VIEW_W, VIEW_H);
      ctx.drawImage(coreTempCanvas, 0, 0, VIEW_W, VIEW_H);

      if (penPoint && rawT < 0.985) {
        if (nibSparks.length < 30 && Math.random() < 0.55) {
          nibSparks.push({
            x: penPoint.x + (Math.random() - 0.5) * 4,
            y: penPoint.y + (Math.random() - 0.5) * 4,
            vx: (Math.random() - 0.5) * 0.45 - 0.12,
            vy: 0.18 + Math.random() * 0.42,
            size: 6 + Math.random() * 7,
            life: 0,
            maxLife: 420 + Math.random() * 340
          });
        }
      }

      if (nibSparks.length || (penPoint && rawT < 0.99)) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (let i = nibSparks.length - 1; i >= 0; i--) {
          const sp = nibSparks[i];
          sp.life += 16.67;
          if (sp.life >= sp.maxLife) {
            nibSparks.splice(i, 1);
            continue;
          }
          sp.x += sp.vx;
          sp.y += sp.vy;
          const lifeT = sp.life / sp.maxLife;
          ctx.globalAlpha = (1 - lifeT) * 0.72;
          ctx.drawImage(nibStarSpr, sp.x - sp.size * 0.5, sp.y - sp.size * 0.5, sp.size, sp.size);
        }

        if (penPoint && rawT < 0.99) {
          const nibFade = rawT > 0.9 ? (1 - rawT) / 0.1 : 1;
          const nibSize = 36 + Math.sin(elapsed * 0.018) * 3;
          ctx.globalAlpha = Math.max(0, 0.95 * nibFade);
          ctx.drawImage(
            nibStarSpr,
            penPoint.x - nibSize * 0.5,
            penPoint.y - nibSize * 0.5,
            nibSize,
            nibSize
          );
        }
        ctx.restore();
      }

      // Immediately terminate rAF loop once complete so 0% GPU/CPU is spent while gift box opens!
      if (rawT < 1 || nibSparks.length > 0) {
        rafId = requestAnimationFrame(drawFrame);
      } else {
        canvas.dataset.progress = "1";
      }
    }

    rafId = requestAnimationFrame(drawFrame);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [gift]);

  if (!gift) return null;

  return (
    <div
      data-testid="holiday-finale-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Mutlu Yıllar Hediye Kutlaması"
      className="fixed inset-0 z-[65] flex flex-col items-center justify-start px-3 sm:px-6 pt-4 sm:pt-7 pb-6 text-center select-none overflow-y-auto"
    >
      {/* Smooth 2.95s gradual blackout curtain completing BEFORE calligraphy begins */}
      <div aria-hidden="true" className="finale-curtain fixed inset-0 bg-[#030205]" />

      {/* Warm holiday gold candle-lit glow arriving softly only once screen turns dark */}
      <div
        aria-hidden="true"
        className="finale-halo pointer-events-none fixed left-1/2 top-[22%] -translate-x-1/2 -translate-y-1/2 w-[min(94vw,820px)] h-[min(56vh,420px)] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(220, 168, 66, 0.16) 0%, rgba(160, 108, 28, 0.05) 38%, rgba(3, 2, 5, 0) 66%)"
        }}
      />

      <div className="relative z-10 w-full max-w-5xl mx-auto flex flex-col items-center">
        {/* Crisp 2x DPR calligraphic fountain-pen write-on canvas with pre-baked glow */}
        <div
          data-testid="finale-mutlu-yillar"
          role="heading"
          aria-level="2"
          aria-label="Mutlu Yıllar"
          className="relative w-[min(90vw,700px)] aspect-[980/230] flex items-center justify-center"
        >
          <span className="sr-only">Mutlu Yıllar</span>
          <canvas
            ref={canvasRef}
            data-testid="finale-calligraphy-canvas"
            data-progress="0"
            className="w-full h-full block"
          />
        </div>

        {/* Slender Holiday Gold Ornament Line */}
        <div
          aria-hidden="true"
          className="finale-divider -mt-1 sm:mt-0 mb-2.5 sm:mb-3 flex items-center justify-center gap-3 w-44 sm:w-68"
        >
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#E5BA63]/75 to-[#FFE7A3]" />
          <span className="w-1.5 h-1.5 rotate-45 bg-[#FFE7A3]" />
          <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#E5BA63]/75 to-[#FFE7A3]" />
        </div>

        {/* Delivery message cleanly beneath "Mutlu Yıllar" */}
        <p
          data-testid="finale-subtext"
          className="finale-subtext max-w-2xl px-2 font-serif italic font-medium text-[clamp(15px,2.8vw,24px)] tracking-[0.02em] text-[#F9E9CA] leading-snug"
          style={{ textShadow: "0 4px 20px rgba(0, 0, 0, 0.7)" }}
        >
          En yakın zamanda hediyen sana ulaşacak, yeni yılın kutlu olsun
        </p>

        {/* Larger Chosen Gift Box that opens itself & lifts the pre-baked prize emoji canvas out */}
        <SelfOpeningGiftStage gift={gift} />

        {/* Return to garden button */}
        <div
          className="finale-subtext mt-4 sm:mt-5 flex justify-center"
          style={{ animationDelay: "10.8s" }}
        >
          <button
            type="button"
            data-testid="finale-close-btn"
            onClick={onClose}
            className="px-5 py-1.5 rounded-full bg-white/5 hover:bg-white/15 border border-[#F6D28B]/35 hover:border-[#F6D28B]/70 text-[#EFE3D6]/85 hover:text-[#FFF8EC] font-sans text-[11px] uppercase tracking-[0.18em] transition-colors cursor-pointer"
          >
            Bahçeye Dön
          </button>
        </div>
      </div>
    </div>
  );
}
