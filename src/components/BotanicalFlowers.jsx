import { useId } from "react";

/**
 * Multi-layered crimson or pink botanical rose blossom with organic phyllotaxis curl.
 * Uses asymmetrical cupped petals and swirled velvety inner scrolls (no target bullseye).
 */
export function RoseHead({ variant = "crimson", size = 140, className = "" }) {
  const uid = useId().replace(/:/g, "");
  const isPink = variant === "pink";

  const pOuter = isPink ? ["#5B102E", "#AC2F5B", "#F28EAC"] : ["#2A020A", "#680818", "#A3122A"];
  const pMid = isPink ? ["#881D46", "#D94D7B", "#FAC0D3"] : ["#520513", "#A60F28", "#D92E49"];
  const pInner = isPink ? ["#B52C5C", "#F0719A", "#FFE3EC"] : ["#7D0B1E", "#CE203C", "#F66D81"];
  const swirlDark = isPink ? "#5E102F" : "#38030D";
  const rimStroke = isPink ? "rgba(255, 240, 246, 0.45)" : "rgba(255, 198, 206, 0.34)";

  // Organic non-uniform petal angles & scale multipliers
  const outerPetals = [
    { deg: -12, sc: 1.03 },
    { deg: 62, sc: 0.96 },
    { deg: 134, sc: 1.04 },
    { deg: 210, sc: 0.98 },
    { deg: 282, sc: 1.0 }
  ];
  const midPetals = [
    { deg: 24, sc: 1.02 },
    { deg: 94, sc: 0.95 },
    { deg: 168, sc: 1.04 },
    { deg: 242, sc: 0.97 },
    { deg: 314, sc: 1.0 }
  ];
  const innerPetals = [
    { deg: 8, sc: 1.0 },
    { deg: 98, sc: 0.94 },
    { deg: 190, sc: 1.02 },
    { deg: 278, sc: 0.96 }
  ];

  return (
    <svg
      width={size}
      height={size}
      viewBox="-100 -100 200 200"
      overflow="hidden"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`r-out-${uid}`} x1="0.2" y1="1" x2="0.8" y2="0">
          <stop offset="0%" stopColor={pOuter[0]} />
          <stop offset="56%" stopColor={pOuter[1]} />
          <stop offset="100%" stopColor={pOuter[2]} />
        </linearGradient>
        <linearGradient id={`r-mid-${uid}`} x1="0.1" y1="1" x2="0.9" y2="0">
          <stop offset="0%" stopColor={pMid[0]} />
          <stop offset="55%" stopColor={pMid[1]} />
          <stop offset="100%" stopColor={pMid[2]} />
        </linearGradient>
        <linearGradient id={`r-in-${uid}`} x1="0.2" y1="1" x2="0.8" y2="0">
          <stop offset="0%" stopColor={pInner[0]} />
          <stop offset="60%" stopColor={pInner[1]} />
          <stop offset="100%" stopColor={pInner[2]} />
        </linearGradient>
      </defs>

      {/* Subtle calyx sepals peeking beneath outer petals */}
      <g className="rose-calyx" fill="#1D4B2D" opacity="0.88">
        {[22, 95, 166, 238, 312].map((deg) => (
          <path
            key={deg}
            d="M0,-16 C-9,-52 -5,-78 0,-88 C5,-78 9,-52 0,-16 Z"
            transform={`rotate(${deg})`}
          />
        ))}
      </g>

      {/* Layer 1: Wide Sculpted Guard Petals (Organic cupped heart-waves) */}
      <g className="rose-layer-1">
        {outerPetals.map(({ deg, sc }) => (
          <path
            key={deg}
            d="M-6,12 C-46,4 -66,-36 -40,-69 C-22,-84 -4,-74 4,-78 C24,-86 48,-66 44,-34 C40,-4 18,12 -6,12 Z"
            fill={`url(#r-out-${uid})`}
            stroke={rimStroke}
            strokeWidth="0.9"
            transform={`rotate(${deg}) scale(${sc})`}
          />
        ))}
      </g>

      {/* Layer 2: Cupped Mid Velvet Petals */}
      <g className="rose-layer-2">
        {midPetals.map(({ deg, sc }) => (
          <path
            key={deg}
            d="M-4,9 C-38,-2 -50,-32 -28,-58 C-14,-70 4,-66 16,-64 C38,-60 44,-28 28,-4 C16,8 6,11 -4,9 Z"
            fill={`url(#r-mid-${uid})`}
            stroke={rimStroke}
            strokeWidth="0.9"
            transform={`rotate(${deg}) scale(${sc})`}
          />
        ))}
      </g>

      {/* Layer 3: Tightly Ribbed Inner Rose Petals */}
      <g className="rose-layer-3">
        {innerPetals.map(({ deg, sc }) => (
          <path
            key={deg}
            d="M-3,7 C-27,-2 -34,-28 -18,-44 C-4,-53 16,-48 26,-34 C34,-20 22,2 -3,7 Z"
            fill={`url(#r-in-${uid})`}
            stroke={rimStroke}
            strokeWidth="0.85"
            transform={`rotate(${deg}) scale(${sc})`}
          />
        ))}
      </g>

      {/* Center Lush Spiraled Bud Core (Soft velvety transition, no harsh dark ring) */}
      <g className="rose-core">
        <path
          d="M-14,10 C-24,-6 -16,-24 2,-24 C18,-24 26,-8 18,8 C10,20 -8,20 -14,10 Z"
          fill={isPink ? "#851B44" : "#560615"}
          opacity="0.72"
        />
        <path
          d="M-10,10 C-20,-4 -12,-22 4,-20 C18,-18 22,-2 12,10 C4,18 -10,14 -12,2 C-13,-7 -4,-14 4,-12 C11,-10 12,0 6,6 C1,10 -5,7 -5,1"
          fill={`url(#r-in-${uid})`}
          stroke={rimStroke}
          strokeWidth="1.05"
          strokeLinecap="round"
        />
        <path
          d="M-3,3 C-7,-3 -2,-9 4,-7 C9,-5 9,2 4,5 C0,7 -3,5 -3,3 Z"
          fill={pMid[1]}
          stroke={rimStroke}
          strokeWidth="0.75"
        />
      </g>
    </svg>
  );
}

/**
 * Half-opened sculptural rosebud for natural bouquet rhythm.
 */
export function RoseBud({ variant = "crimson", size = 84, className = "" }) {
  const uid = useId().replace(/:/g, "");
  const isPink = variant === "pink";
  const c0 = isPink ? "#6E153A" : "#3A0410";
  const c1 = isPink ? "#DC5280" : "#BC1530";
  const c2 = isPink ? "#FFD6E4" : "#F26B7E";

  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 100 115" overflow="hidden" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`bud-${uid}`} x1="0.1" y1="1" x2="0.6" y2="0">
          <stop offset="0%" stopColor={c0} />
          <stop offset="58%" stopColor={c1} />
          <stop offset="100%" stopColor={c2} />
        </linearGradient>
      </defs>
      <g className="rose-bud-petals">
        <path d="M50,94 C22,84 18,46 39,17 C49,34 62,56 50,94 Z" fill={`url(#bud-${uid})`} stroke="rgba(255,215,222,0.34)" strokeWidth="0.9" />
        <path d="M50,94 C78,84 82,46 61,17 C51,34 38,56 50,94 Z" fill={c1} stroke="rgba(255,215,222,0.28)" strokeWidth="0.9" opacity="0.95" />
        <path d="M50,94 C34,76 35,34 50,12 C65,34 66,76 50,94 Z" fill={`url(#bud-${uid})`} stroke="rgba(255,228,235,0.42)" strokeWidth="0.9" />
        {/* Clasping green calyx leaves */}
        <path d="M50,98 C34,94 26,74 29,55 C38,70 42,84 50,94 Z" fill="#1E5431" />
        <path d="M50,98 C66,94 74,74 71,55 C62,70 58,84 50,94 Z" fill="#29683E" />
        <path d="M50,99 C44,88 46,72 50,60 C54,72 56,88 50,99 Z" fill="#357A4B" />
      </g>
    </svg>
  );
}

/**
 * Spring garden tulip with cupped translucent-edge petals and clasping foliage.
 */
export function TulipFlower({ variant = "coral", scale = 1, className = "" }) {
  const uid = useId().replace(/:/g, "");
  const palettes = {
    coral: ["#7A132A", "#D83854", "#FFA3B0"],
    champagne: ["#96431B", "#E68D45", "#FFE3AA"],
    plum: ["#3E1348", "#913577", "#EA9FD3"]
  };
  const [dark, mid, light] = palettes[variant] || palettes.coral;

  return (
    <svg
      width={118 * scale}
      height={250 * scale}
      viewBox="0 0 118 250"
      overflow="hidden"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`t-stem-${uid}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#164227" />
          <stop offset="100%" stopColor="#428952" />
        </linearGradient>
        <linearGradient id={`t-petal-${uid}`} x1="0.2" y1="1" x2="0.8" y2="0">
          <stop offset="0%" stopColor={dark} />
          <stop offset="55%" stopColor={mid} />
          <stop offset="100%" stopColor={light} />
        </linearGradient>
      </defs>

      <path d="M59,250 Q53,172 59,82" fill="none" stroke={`url(#t-stem-${uid})`} strokeWidth="5.4" strokeLinecap="round" />
      <path d="M58,245 C31,206 18,148 33,104 C42,140 48,195 59,238 Z" fill="#236038" />
      <path d="M60,248 C88,210 98,154 83,118 C74,152 68,200 59,238 Z" fill="#327A48" />

      <g className="flower-blossom" style={{ transformOrigin: "59px 82px" }}>
        <path d="M59,88 C34,82 26,40 41,14 C51,28 57,52 59,88 Z" fill={dark} />
        <path d="M59,88 C84,82 92,40 77,14 C67,28 61,52 59,88 Z" fill={dark} />
        <path d="M59,90 C28,80 28,36 45,10 C53,26 58,50 59,90 Z" fill={`url(#t-petal-${uid})`} stroke="rgba(255,240,235,0.36)" strokeWidth="0.9" />
        <path d="M59,90 C90,80 90,36 73,10 C65,26 60,50 59,90 Z" fill={`url(#t-petal-${uid})`} stroke="rgba(255,240,235,0.36)" strokeWidth="0.9" />
        <path d="M59,91 C39,76 41,26 59,6 C77,26 79,76 59,91 Z" fill={`url(#t-petal-${uid})`} stroke="rgba(255,248,242,0.48)" strokeWidth="0.95" />
      </g>
    </svg>
  );
}

/**
 * Chamomile / Daisy flower with dual-ring depth petals & textured saffron disk.
 */
export function DaisyFlower({ scale = 1, className = "" }) {
  const uid = useId().replace(/:/g, "");
  const petals = Array.from({ length: 16 }, (_, i) => i * (360 / 16));

  return (
    <svg
      width={124 * scale}
      height={235 * scale}
      viewBox="0 0 124 235"
      overflow="hidden"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`d-pet-${uid}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#E6DAD0" />
          <stop offset="48%" stopColor="#FFFDF9" />
          <stop offset="100%" stopColor="#FFFFFF" />
        </linearGradient>
        <radialGradient id={`d-cen-${uid}`} cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FFE88A" />
          <stop offset="55%" stopColor="#EFA522" />
          <stop offset="100%" stopColor="#B6680F" />
        </radialGradient>
      </defs>

      <path d="M62,235 Q67,160 62,64" fill="none" stroke="#2F6E3E" strokeWidth="3.8" strokeLinecap="round" />
      <path d="M63,178 C43,170 33,155 29,142 C41,150 51,161 63,170 Z" fill="#327543" />
      <path d="M62,150 C80,142 90,127 92,115 C80,123 72,134 62,142 Z" fill="#3D844E" />

      <g className="flower-blossom" transform="translate(62, 60)">
        {petals.map((deg, idx) => (
          <path
            key={deg}
            d="M0,0 C-7.5,-18 -6.5,-44 0,-50 C6.5,-44 7.5,-18 0,0 Z"
            fill={idx % 2 === 0 ? `url(#d-pet-${uid})` : "#EFE4D9"}
            stroke="rgba(218, 200, 185, 0.42)"
            strokeWidth="0.6"
            transform={`rotate(${deg})`}
          />
        ))}
        <circle cx="0" cy="0" r="14.5" fill={`url(#d-cen-${uid})`} />
        <circle cx="-4" cy="-3" r="1.4" fill="#FFF7CC" opacity="0.88" />
        <circle cx="4" cy="-5" r="1.2" fill="#FFF7CC" opacity="0.78" />
        <circle cx="-2" cy="5" r="1.2" fill="#9E5209" opacity="0.58" />
        <circle cx="5" cy="3" r="1.4" fill="#FFF7CC" opacity="0.78" />
      </g>
    </svg>
  );
}

/**
 * Slender lavender spike with staggered velvety violet-lilac florets.
 */
export function LavenderSpike({ scale = 1, className = "" }) {
  const uid = useId().replace(/:/g, "");
  const florets = [
    [0, 16, 1],
    [-6, 28, 0.95], [6, 30, 0.95],
    [-7, 42, 1.05], [7, 44, 1.05],
    [-8, 56, 1.12], [8, 58, 1.12],
    [-7, 70, 1.06], [7, 72, 1.06],
    [-6, 84, 1], [6, 86, 1],
    [-5, 97, 0.92], [5, 99, 0.92]
  ];

  return (
    <svg
      width={78 * scale}
      height={250 * scale}
      viewBox="-39 0 78 250"
      overflow="hidden"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`lav-f-${uid}`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#3F246D" />
          <stop offset="58%" stopColor="#8560C4" />
          <stop offset="100%" stopColor="#DFCEFA" />
        </linearGradient>
      </defs>

      <path d="M0,250 Q-4,140 0,18" fill="none" stroke="#4D7858" strokeWidth="3" strokeLinecap="round" />
      <path d="M-1,218 C-14,198 -20,174 -18,154 C-10,172 -4,194 -1,212 Z" fill="#5B8967" />
      <path d="M1,224 C14,204 20,180 18,160 C10,178 4,200 1,218 Z" fill="#4C7757" />

      <g className="flower-blossom" style={{ transformOrigin: "0px 60px" }}>
        {florets.map(([fx, fy, sc], i) => (
          <ellipse
            key={i}
            cx={fx}
            cy={fy}
            rx={5.5 * sc}
            ry={8.4 * sc}
            transform={`rotate(${fx < 0 ? -24 : fx > 0 ? 24 : 0} ${fx} ${fy})`}
            fill={`url(#lav-f-${uid})`}
          />
        ))}
      </g>
    </svg>
  );
}

/**
 * Lush sweeping tall meadow grass & botanical foliage blades.
 */
export function MeadowGrassCluster({ variant = "mid", scale = 1, className = "" }) {
  const uid = useId().replace(/:/g, "");
  const g1 = variant === "dark" ? "#0B291D" : variant === "back" ? "#2E4F3D" : "#164A2C";
  const g2 = variant === "dark" ? "#216140" : variant === "back" ? "#6F9A7B" : "#499459";

  return (
    <svg
      width={160 * scale}
      height={230 * scale}
      viewBox="0 0 160 230"
      overflow="hidden"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`gr-${uid}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor={g1} />
          <stop offset="100%" stopColor={g2} />
        </linearGradient>
      </defs>
      <path d="M66,230 C48,165 24,104 6,40 C26,92 54,158 73,230 Z" fill={`url(#gr-${uid})`} />
      <path d="M74,230 C60,148 50,78 38,14 C58,72 72,145 81,230 Z" fill={`url(#gr-${uid})`} opacity="0.92" />
      <path d="M80,230 C82,154 88,82 94,20 C94,86 90,156 86,230 Z" fill={g2} opacity="0.88" />
      <path d="M84,230 C105,164 128,100 148,48 C130,112 108,174 90,230 Z" fill={`url(#gr-${uid})`} />
      <path d="M77,230 C96,178 118,138 140,108 C114,152 98,190 83,230 Z" fill={g1} opacity="0.86" />
    </svg>
  );
}
