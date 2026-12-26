import { useEffect, useRef } from "react";

/**
 * Slim, long-legged baby lamb sprites (youthful lean silhouette — never a round adult sheep)
 * pre-baked 2x offscreen once for silky 60 FPS GPU animation.
 */
function buildLambSprites() {
  const S = 2;

  // 1. Lean slender baby-lamb fleece torso + slender rising neck base (facing right)
  const body = document.createElement("canvas");
  body.width = 80 * S;
  body.height = 54 * S;
  const b = body.getContext("2d");
  b.scale(S, S);
  b.translate(40, 28);

  const woolGrad = b.createLinearGradient(0, -14, 0, 12);
  woolGrad.addColorStop(0, "#FFFFFF");
  woolGrad.addColorStop(0.65, "#FAF3EA");
  woolGrad.addColorStop(1, "#E5D8C6");

  b.fillStyle = woolGrad;
  // Compact elongated youthful torso + slender neck rise (not round puffy sheep ball!)
  const puffs = [
    [-16, 1, 7.5],
    [-9, -6, 8.2],
    [2, -7, 8.5],
    [13, -5, 8.0],
    [17, 1, 7.0],
    [7, 5, 7.6],
    [-6, 5, 7.5]
  ];
  b.beginPath();
  for (let i = 0; i < puffs.length; i++) {
    const [px, py, pr] = puffs[i];
    b.moveTo(px + pr, py);
    b.arc(px, py, pr, 0, Math.PI * 2);
  }
  b.fill();

  // Gentle slender neck rising upward at front-right
  b.beginPath();
  b.moveTo(11, -3);
  b.quadraticCurveTo(16, -15, 22, -16);
  b.lineTo(25, -9);
  b.quadraticCurveTo(21, 0, 15, 4);
  b.closePath();
  b.fill();

  // Light curl texture
  b.strokeStyle = "rgba(218, 202, 182, 0.5)";
  b.lineWidth = 0.95;
  b.lineCap = "round";
  b.beginPath();
  b.arc(-5, -2, 4.2, 0.2, 2.2);
  b.moveTo(7, 1);
  b.arc(7, 1, 4.0, 0.4, 2.4);
  b.stroke();

  // 2. Slim fluffy baby lamb tail
  const tail = document.createElement("canvas");
  tail.width = 22 * S;
  tail.height = 22 * S;
  const t = tail.getContext("2d");
  t.scale(S, S);
  t.translate(15, 10);
  t.fillStyle = "#FCF6EE";
  t.beginPath();
  t.ellipse(-5, 2.5, 5.5, 2.8, -0.5, 0, Math.PI * 2);
  t.fill();

  // 3. Slender expressive baby-lamb head with lively tall-ish lamb ears
  const head = document.createElement("canvas");
  head.width = 58 * S;
  head.height = 54 * S;
  const h = head.getContext("2d");
  h.scale(S, S);
  h.translate(18, 24);

  // Far ear
  h.fillStyle = "#E8D5C4";
  h.beginPath();
  h.ellipse(2, -7, 7.2, 3.2, -0.7, 0, Math.PI * 2);
  h.fill();

  // Slimmer tapered cream face
  const faceGrad = h.createLinearGradient(-4, -8, 17, 8);
  faceGrad.addColorStop(0, "#FAF1E7");
  faceGrad.addColorStop(1, "#E4CCB4");
  h.fillStyle = faceGrad;
  h.beginPath();
  h.ellipse(7, 1.5, 10.8, 7.2, 0.24, 0, Math.PI * 2);
  h.fill();

  // Tiny wool crown puff
  h.fillStyle = "#FFFFFF";
  h.beginPath();
  h.arc(0, -5, 4.6, 0, Math.PI * 2);
  h.arc(4.8, -6, 4.2, 0, Math.PI * 2);
  h.fill();

  // Playful front ear with warm pink inside
  h.save();
  h.translate(-2.5, -2.5);
  h.rotate(-0.55);
  h.fillStyle = "#F4E3D4";
  h.beginPath();
  h.ellipse(-4.5, 2.2, 7.5, 3.4, 0.25, 0, Math.PI * 2);
  h.fill();
  h.fillStyle = "#F2B6BC";
  h.beginPath();
  h.ellipse(-4.5, 2.4, 4.8, 1.8, 0.25, 0, Math.PI * 2);
  h.fill();
  h.restore();

  // Bright dark eye & little pink nose
  h.fillStyle = "#2A1B16";
  h.beginPath();
  h.arc(9.2, -0.6, 1.85, 0, Math.PI * 2);
  h.fill();
  h.fillStyle = "#FFFFFF";
  h.beginPath();
  h.arc(9.8, -1.2, 0.65, 0, Math.PI * 2);
  h.fill();
  h.fillStyle = "#E69BA2";
  h.beginPath();
  h.ellipse(17.2, 3.4, 1.9, 1.4, 0.2, 0, Math.PI * 2);
  h.fill();

  return { body, tail, head };
}

function buildFoxSprites() {
  const S = 2;

  const body = document.createElement("canvas");
  body.width = 104 * S;
  body.height = 64 * S;
  const b = body.getContext("2d");
  b.scale(S, S);
  b.translate(52, 34);

  const furGrad = b.createLinearGradient(-30, -16, 28, 14);
  furGrad.addColorStop(0, "#B83B12");
  furGrad.addColorStop(0.55, "#E06228");
  furGrad.addColorStop(1, "#C9471A");
  b.fillStyle = furGrad;
  b.beginPath();
  b.moveTo(-28, 2);
  b.bezierCurveTo(-24, -14, -4, -16, 20, -11);
  b.bezierCurveTo(32, -8, 34, 4, 24, 10);
  b.bezierCurveTo(8, 14, -18, 13, -28, 2);
  b.closePath();
  b.fill();

  b.fillStyle = "#FFF4E6";
  b.beginPath();
  b.ellipse(22, 1, 9, 10.5, 0.25, 0, Math.PI * 2);
  b.fill();

  const tail = document.createElement("canvas");
  tail.width = 78 * S;
  tail.height = 46 * S;
  const t = tail.getContext("2d");
  t.scale(S, S);
  t.translate(64, 24);

  const tailGrad = t.createLinearGradient(0, 0, -56, -4);
  tailGrad.addColorStop(0, "#C24118");
  tailGrad.addColorStop(0.68, "#E6682D");
  tailGrad.addColorStop(1, "#EA7234");
  t.fillStyle = tailGrad;
  t.beginPath();
  t.moveTo(0, -3);
  t.bezierCurveTo(-18, -16, -42, -16, -58, -3);
  t.bezierCurveTo(-44, 12, -18, 11, 0, 4);
  t.closePath();
  t.fill();

  t.fillStyle = "#FFF7EC";
  t.beginPath();
  t.moveTo(-42, -9);
  t.bezierCurveTo(-50, -9, -56, -5, -58, -3);
  t.bezierCurveTo(-53, 4, -46, 7, -40, 6);
  t.quadraticCurveTo(-45, -1, -42, -9);
  t.closePath();
  t.fill();

  const head = document.createElement("canvas");
  head.width = 68 * S;
  head.height = 60 * S;
  const h = head.getContext("2d");
  h.scale(S, S);
  h.translate(22, 28);

  h.fillStyle = "#2A1612";
  h.beginPath();
  h.moveTo(-2, -9);
  h.lineTo(4, -24);
  h.lineTo(10, -10);
  h.closePath();
  h.fill();

  const headGrad = h.createLinearGradient(-8, -12, 26, 8);
  headGrad.addColorStop(0, "#CF4E1E");
  headGrad.addColorStop(1, "#EC6E32");
  h.fillStyle = headGrad;
  h.beginPath();
  h.moveTo(-8, -2);
  h.bezierCurveTo(-6, -15, 10, -16, 16, -6);
  h.lineTo(29, 0);
  h.quadraticCurveTo(28, 6, 14, 9);
  h.bezierCurveTo(2, 11, -8, 6, -8, -2);
  h.closePath();
  h.fill();

  h.fillStyle = "#FFF6EA";
  h.beginPath();
  h.moveTo(-4, 4);
  h.quadraticCurveTo(8, 12, 27, 3);
  h.quadraticCurveTo(16, 2, 11, -1);
  h.quadraticCurveTo(4, 2, -4, 4);
  h.closePath();
  h.fill();

  h.fillStyle = "#D45222";
  h.beginPath();
  h.moveTo(-7, -7);
  h.lineTo(-4, -25);
  h.lineTo(5, -11);
  h.closePath();
  h.fill();
  h.fillStyle = "#26130F";
  h.beginPath();
  h.moveTo(-5, -18);
  h.lineTo(-4, -25);
  h.lineTo(0.5, -18);
  h.closePath();
  h.fill();
  h.fillStyle = "#FCE5D2";
  h.beginPath();
  h.moveTo(-4.5, -10);
  h.lineTo(-3.2, -18);
  h.lineTo(2, -11);
  h.closePath();
  h.fill();

  h.fillStyle = "#1A0D0A";
  h.beginPath();
  h.arc(28.5, 0.5, 2.3, 0, Math.PI * 2);
  h.fill();

  h.fillStyle = "#FFE074";
  h.beginPath();
  h.ellipse(12.2, -3.2, 2.3, 1.9, -0.15, 0, Math.PI * 2);
  h.fill();
  h.fillStyle = "#1E0F0A";
  h.beginPath();
  h.ellipse(12.6, -3.2, 0.9, 1.6, 0, 0, Math.PI * 2);
  h.fill();
  h.fillStyle = "#FFFFFF";
  h.beginPath();
  h.arc(11.6, -4.0, 0.7, 0, Math.PI * 2);
  h.fill();

  return { body, tail, head };
}

/**
 * Distant shadowy night-wolf silhouette sprites (deep dark shadow against a faint moonlight mist)
 * designed to roam along the far hill crest and raise its head to howl at the moonlit sky.
 */
function buildWolfSprites() {
  const S = 2;

  // 1. Sleek deep-shadow wolf torso with strong shoulders & clear dark silhouette
  const body = document.createElement("canvas");
  body.width = 112 * S;
  body.height = 70 * S;
  const b = body.getContext("2d");
  b.scale(S, S);
  b.translate(56, 36);

  const wolfGrad = b.createLinearGradient(0, -18, 0, 14);
  wolfGrad.addColorStop(0, "#0A1426");
  wolfGrad.addColorStop(1, "#030710");
  b.fillStyle = wolfGrad;
  b.beginPath();
  b.moveTo(-32, 0);
  b.bezierCurveTo(-24, -14, -2, -16, 18, -16);
  b.bezierCurveTo(30, -16, 34, -4, 24, 9);
  b.bezierCurveTo(8, 13, -18, 10, -32, 0);
  b.closePath();
  b.fill();

  // Crisp moonlight-kissed top silhouette edge
  b.strokeStyle = "rgba(198, 222, 255, 0.42)";
  b.lineWidth = 1.4;
  b.beginPath();
  b.moveTo(-30, -1);
  b.bezierCurveTo(-20, -14, 0, -16, 20, -15);
  b.stroke();

  // 2. Bushy hanging wolf tail silhouette (pivot at (0,0), extends down-left)
  const tail = document.createElement("canvas");
  tail.width = 58 * S;
  tail.height = 56 * S;
  const t = tail.getContext("2d");
  t.scale(S, S);
  t.translate(46, 12);

  t.fillStyle = "#040914";
  t.beginPath();
  t.moveTo(0, -2);
  t.bezierCurveTo(-18, -2, -32, 16, -34, 30);
  t.bezierCurveTo(-22, 34, -8, 22, 2, 5);
  t.closePath();
  t.fill();

  // 3. Noble lupine head silhouette (pivots upward gracefully to -1.04 rad when howling!)
  const head = document.createElement("canvas");
  head.width = 70 * S;
  head.height = 66 * S;
  const h = head.getContext("2d");
  h.scale(S, S);
  h.translate(18, 34);

  const headGrad = h.createLinearGradient(-8, -22, 26, 10);
  headGrad.addColorStop(0, "#0C172D");
  headGrad.addColorStop(1, "#030710");
  h.fillStyle = headGrad;
  h.beginPath();
  h.moveTo(-10, 4);
  h.quadraticCurveTo(-8, -14, 2, -16);
  // Twin pointed wolf ears
  h.lineTo(1, -29);
  h.lineTo(9, -15);
  h.lineTo(13, -27);
  h.lineTo(17, -11);
  // Tapered wolf snout
  h.lineTo(34, -4);
  h.quadraticCurveTo(33, 4, 16, 7);
  h.quadraticCurveTo(2, 11, -10, 4);
  h.closePath();
  h.fill();

  h.strokeStyle = "rgba(205, 226, 255, 0.45)";
  h.lineWidth = 1.3;
  h.beginPath();
  h.moveTo(1, -28);
  h.lineTo(9, -15);
  h.lineTo(13, -26);
  h.lineTo(17, -11);
  h.lineTo(33, -4);
  h.stroke();

  return { body, tail, head };
}

/**
 * Pearlescent winged flying unicorn sprites (pre-baked 2x offscreen once)
 * with pastel-rainbow mane/tail, feathered Pegasus wings, golden spiral horn, and stardust motes.
 */
function buildUnicornSprites() {
  const S = 2;

  // 1. Feathered Pegasus wings (near & slightly tinted far wing), pivot near shoulder bottom-left (22, 54)
  function makeWing(isFar) {
    const c = document.createElement("canvas");
    c.width = 96 * S;
    c.height = 76 * S;
    const g = c.getContext("2d");
    g.scale(S, S);
    g.translate(22, 54);

    const wGrad = g.createLinearGradient(0, 0, -28, -50);
    wGrad.addColorStop(0, isFar ? "#DDD5F3" : "#FFFFFF");
    wGrad.addColorStop(0.65, isFar ? "#CEC3EC" : "#F8F3FF");
    wGrad.addColorStop(1, isFar ? "#B9ABE2" : "#E8DDFB");
    g.fillStyle = wGrad;

    // Graceful sweeping primary wing silhouette + scalloped trailing feathers
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(-18, -14, -30, -34, -22, -50);
    g.bezierCurveTo(-12, -45, 2, -36, 12, -26);
    g.bezierCurveTo(22, -20, 32, -16, 40, -10);
    // Feathered trailing edge scallops
    g.quadraticCurveTo(30, -3, 20, -4);
    g.quadraticCurveTo(18, 4, 8, 2);
    g.quadraticCurveTo(6, 8, 0, 0);
    g.closePath();
    g.fill();

    // Inner feather line accents
    g.strokeStyle = isFar ? "rgba(170, 152, 220, 0.45)" : "rgba(196, 176, 238, 0.55)";
    g.lineWidth = 1.05;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(-4, -10);
    g.quadraticCurveTo(-14, -25, -16, -40);
    g.moveTo(2, -8);
    g.quadraticCurveTo(4, -22, 12, -22);
    g.moveTo(7, -3);
    g.quadraticCurveTo(18, -12, 31, -10);
    g.stroke();

    return c;
  }

  // 2. Flowing pastel-rainbow tail (pivot at dock (56, 22), trailing left/down)
  const tail = document.createElement("canvas");
  tail.width = 74 * S;
  tail.height = 52 * S;
  const tl = tail.getContext("2d");
  tl.scale(S, S);
  tl.translate(58, 18);
  const ribbons = [
    ["#F9A8D4", -4, -3, -24, -14, -46, -2, -34, 8],
    ["#C4B5FD", -2, 0, -24, -6, -50, 9, -28, 14],
    ["#99F6E4", -1, 2, -20, 4, -44, 18, -18, 14],
    ["#FDE68A", -1, -1, -18, -9, -36, 3, -16, 7]
  ];
  for (let i = 0; i < ribbons.length; i++) {
    const [col, sx, sy, c1x, c1y, ex, ey, c2x, c2y] = ribbons[i];
    tl.fillStyle = col;
    tl.globalAlpha = 0.9;
    tl.beginPath();
    tl.moveTo(sx, sy);
    tl.quadraticCurveTo(c1x, c1y, ex, ey);
    tl.quadraticCurveTo(c2x, c2y, sx - 2, sy + 4.5);
    tl.closePath();
    tl.fill();
  }
  tl.globalAlpha = 1;

  // 3. Slender leaping pearlescent equine torso + dynamic airborne gallop legs & gold hooves
  const body = document.createElement("canvas");
  body.width = 148 * S;
  body.height = 102 * S;
  const b = body.getContext("2d");
  b.scale(S, S);
  b.translate(72, 48);

  // Far tucked legs first
  b.strokeStyle = "#DCD2EC";
  b.lineWidth = 4.2;
  b.lineCap = "round";
  b.lineJoin = "round";
  // Far foreleg bent gracefully forward-under
  b.beginPath();
  b.moveTo(18, 8);
  b.lineTo(31, 15);
  b.lineTo(25, 27);
  b.stroke();
  // Far hindleg trailing back
  b.beginPath();
  b.moveTo(-25, 8);
  b.lineTo(-42, 19);
  b.lineTo(-56, 25);
  b.stroke();

  // Flowing pastel neck mane crest tucked behind neck
  const maneColors = ["#FDE68A", "#F9A8D4", "#C4B5FD", "#99F6E4"];
  for (let i = 0; i < maneColors.length; i++) {
    b.fillStyle = maneColors[i];
    b.beginPath();
    const my = -8 - i * 4.5;
    b.moveTo(17, my);
    b.quadraticCurveTo(4 - i * 2, my - 5, -2 - i * 2, my + 2);
    b.quadraticCurveTo(8, my + 6, 19, my + 4);
    b.closePath();
    b.fill();
  }

  // Sculpted equine torso + proud arched neck
  const coatGrad = b.createLinearGradient(-32, -24, 28, 16);
  coatGrad.addColorStop(0, "#FFFFFF");
  coatGrad.addColorStop(0.68, "#FBF7FF");
  coatGrad.addColorStop(1, "#E5DCF4");
  b.fillStyle = coatGrad;
  b.beginPath();
  b.moveTo(-30, -2);
  b.bezierCurveTo(-18, -14, 4, -12, 18, -8);
  // Arched equine neck up toward head pivot at (32, -24)
  b.quadraticCurveTo(24, -22, 31, -28);
  b.lineTo(39, -22);
  b.bezierCurveTo(36, -6, 33, 6, 20, 12);
  b.bezierCurveTo(2, 16, -20, 14, -30, 6);
  b.bezierCurveTo(-36, 3, -36, -1, -30, -2);
  b.closePath();
  b.fill();

  // Near legs (foreleg tucked dynamically, hindleg stretched cleanly in air)
  b.strokeStyle = "#FFFFFF";
  b.lineWidth = 4.5;
  b.beginPath();
  b.moveTo(22, 7);
  b.lineTo(37, 13);
  b.lineTo(33, 25);
  b.stroke();
  b.beginPath();
  b.moveTo(-21, 7);
  b.lineTo(-37, 19);
  b.lineTo(-53, 28);
  b.stroke();

  // Subtle knee & pastern gold hoof tips
  const hooves = [
    [25, 27, 0.3],
    [-56, 25, 0.5],
    [33, 25, 0.2],
    [-53, 28, 0.45]
  ];
  b.fillStyle = "#F3CA62";
  for (let i = 0; i < hooves.length; i++) {
    const [hx, hy, ang] = hooves[i];
    b.save();
    b.translate(hx, hy);
    b.rotate(ang);
    b.beginPath();
    b.roundRect(-2.4, -1.6, 5.2, 3.6, 1.4);
    b.fill();
    b.restore();
  }

  // 4. Expressive unicorn head + pointed ear + pastel forelock + gleaming gold spiral horn (pivot at neck top (16, 40))
  const head = document.createElement("canvas");
  head.width = 76 * S;
  head.height = 72 * S;
  const h = head.getContext("2d");
  h.scale(S, S);
  h.translate(20, 44);

  // Far ear & near pointed ear
  h.fillStyle = "#E8DDF7";
  h.beginPath();
  h.moveTo(-1, -13);
  h.lineTo(3, -24);
  h.lineTo(7, -14);
  h.closePath();
  h.fill();

  const headGrad = h.createLinearGradient(-10, -14, 24, 8);
  headGrad.addColorStop(0, "#FFFFFF");
  headGrad.addColorStop(1, "#EDE4FA");
  h.fillStyle = headGrad;
  h.beginPath();
  h.moveTo(-9, 3);
  h.quadraticCurveTo(-8, -12, 3, -15);
  h.lineTo(25, -4);
  h.quadraticCurveTo(28, 2, 22, 6);
  h.quadraticCurveTo(8, 10, -4, 7);
  h.closePath();
  h.fill();

  // Gentle rose-blush muzzle tint & warm dark eye
  h.fillStyle = "rgba(248, 188, 206, 0.55)";
  h.beginPath();
  h.ellipse(22, 0.5, 3.6, 2.5, 0.2, 0, Math.PI * 2);
  h.fill();

  h.fillStyle = "#2E1C42";
  h.beginPath();
  h.ellipse(10.2, -4.5, 1.9, 2.2, -0.1, 0, Math.PI * 2);
  h.fill();
  h.fillStyle = "#FFFFFF";
  h.beginPath();
  h.arc(10.8, -5.2, 0.7, 0, Math.PI * 2);
  h.fill();

  // Near ear
  h.fillStyle = "#FFFFFF";
  h.beginPath();
  h.moveTo(-4, -12);
  h.lineTo(-2, -25);
  h.lineTo(4, -14);
  h.closePath();
  h.fill();
  h.fillStyle = "#FAD1DF";
  h.beginPath();
  h.moveTo(-2.5, -14);
  h.lineTo(-1.5, -21);
  h.lineTo(2, -15);
  h.closePath();
  h.fill();

  // Pastel rainbow forelock curl
  h.fillStyle = "#F9A8D4";
  h.beginPath();
  h.moveTo(2, -15);
  h.quadraticCurveTo(10, -21, 14, -12);
  h.quadraticCurveTo(7, -11, 2, -15);
  h.fill();
  h.fillStyle = "#C4B5FD";
  h.beginPath();
  h.moveTo(-3, -12);
  h.quadraticCurveTo(4, -19, 9, -12);
  h.closePath();
  h.fill();

  // Gleaming golden spiraled unicorn horn
  const hornGrad = h.createLinearGradient(8, -14, 24, -36);
  hornGrad.addColorStop(0, "#E29B24");
  hornGrad.addColorStop(0.5, "#FFE88E");
  hornGrad.addColorStop(1, "#FFFBE0");
  h.fillStyle = hornGrad;
  h.beginPath();
  h.moveTo(7, -13);
  h.lineTo(25, -36);
  h.lineTo(12, -10);
  h.closePath();
  h.fill();

  h.strokeStyle = "rgba(184, 114, 12, 0.52)";
  h.lineWidth = 0.9;
  h.beginPath();
  h.moveTo(9, -15);
  h.lineTo(13, -14);
  h.moveTo(13, -20);
  h.lineTo(17, -19);
  h.moveTo(17, -25);
  h.lineTo(20, -24);
  h.stroke();

  // 5. Tiny 2x pre-baked pastel stardust/star sparkle dots for zero-cost trail rendering
  const sparkleColors = [
    ["rgba(255, 244, 184, 1)", "rgba(253, 212, 108, 0.55)", "rgba(253, 212, 108, 0)"],
    ["rgba(255, 224, 242, 1)", "rgba(249, 168, 212, 0.52)", "rgba(249, 168, 212, 0)"],
    ["rgba(220, 248, 255, 1)", "rgba(165, 243, 252, 0.52)", "rgba(165, 243, 252, 0)"]
  ];
  const sparkles = sparkleColors.map(([c0, c1, c2]) => {
    const sp = document.createElement("canvas");
    sp.width = 18 * S;
    sp.height = 18 * S;
    const sc = sp.getContext("2d");
    sc.scale(S, S);
    const rg = sc.createRadialGradient(9, 9, 0.5, 9, 9, 8.5);
    rg.addColorStop(0, c0);
    rg.addColorStop(0.38, c1);
    rg.addColorStop(1, c2);
    sc.fillStyle = rg;
    sc.fillRect(0, 0, 18, 18);
    // Tiny cross-star glint
    sc.fillStyle = "#FFFFFF";
    sc.fillRect(8.4, 5.2, 1.2, 7.6);
    sc.fillRect(5.2, 8.4, 7.6, 1.2);
    return sp;
  });

  return {
    wingFar: makeWing(true),
    wingNear: makeWing(false),
    tail,
    body,
    head,
    sparkles
  };
}

/**
 * Festive storybook Santa Claus + ruby-gold sleigh & galloping reindeer sprites (2x offscreen)
 * that soar across the moonlit night sky replacing the daytime unicorn.
 */
function buildSantaSleighSprites() {
  const S = 2;

  // 1. Sleigh + Santa + Gift Bag (facing right, center pivot around (92, 62))
  const sleigh = document.createElement("canvas");
  sleigh.width = 186 * S;
  sleigh.height = 116 * S;
  const g = sleigh.getContext("2d");
  g.scale(S, S);
  g.translate(92, 62);

  // Peeking holiday gift boxes in back of sleigh
  const gifts = [
    [-44, -22, 18, 16, "#166534", "#FDE68A", -0.18],
    [-28, -26, 16, 18, "#1E3A8A", "#F9A8D4", 0.08],
    [-36, -14, 15, 14, "#B91C1C", "#FDE047", -0.05]
  ];
  for (let i = 0; i < gifts.length; i++) {
    const [gx, gy, gw, gh, fill, rib, rot] = gifts[i];
    g.save();
    g.translate(gx, gy);
    g.rotate(rot);
    g.fillStyle = fill;
    g.beginPath();
    g.roundRect(-gw * 0.5, -gh * 0.5, gw, gh, 2.5);
    g.fill();
    g.fillStyle = rib;
    g.fillRect(-1.5, -gh * 0.5, 3, gh);
    g.fillRect(-gw * 0.5, -1.5, gw, 3);
    g.restore();
  }

  // Ornate ruby-crimson sleigh carriage
  const sleighGrad = g.createLinearGradient(-56, -24, 48, 22);
  sleighGrad.addColorStop(0, "#6E0819");
  sleighGrad.addColorStop(0.55, "#BC1835");
  sleighGrad.addColorStop(1, "#E23453");
  g.fillStyle = sleighGrad;
  g.beginPath();
  g.moveTo(-56, -18);
  g.bezierCurveTo(-50, 12, -16, 20, 32, 16);
  g.quadraticCurveTo(48, 14, 44, -4);
  g.quadraticCurveTo(32, -8, 20, 2);
  g.quadraticCurveTo(0, 6, -22, -14);
  g.quadraticCurveTo(-38, -26, -56, -18);
  g.closePath();
  g.fill();

  // Gilded sleigh rim trim
  g.strokeStyle = "#FCE38A";
  g.lineWidth = 2.4;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(-56, -18);
  g.quadraticCurveTo(-38, -26, -22, -14);
  g.quadraticCurveTo(0, 6, 20, 2);
  g.quadraticCurveTo(34, -8, 44, -4);
  g.stroke();

  // Santa Claus sitting proudly at helm
  // Crimson coat torso & shoulder
  g.fillStyle = "#C81B36";
  g.beginPath();
  g.ellipse(8, -10, 14, 15, -0.1, 0, Math.PI * 2);
  g.fill();
  // White fur collar & cuff trim
  g.fillStyle = "#FFFFFF";
  g.beginPath();
  g.ellipse(10, -21, 10, 4.5, -0.05, 0, Math.PI * 2);
  g.fill();
  // Outstretched sleeve arm holding reins
  g.strokeStyle = "#C81B36";
  g.lineWidth = 6.5;
  g.beginPath();
  g.moveTo(14, -14);
  g.lineTo(31, -12);
  g.stroke();
  g.fillStyle = "#FFFFFF";
  g.beginPath();
  g.arc(30, -12, 3.6, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#2E151B";
  g.beginPath();
  g.arc(34, -12, 3.2, 0, Math.PI * 2);
  g.fill();

  // Warm rosy Santa face
  g.fillStyle = "#FBD2C4";
  g.beginPath();
  g.arc(13, -30, 8.2, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#F48FB1";
  g.beginPath();
  g.arc(15, -28, 2.3, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#241310";
  g.beginPath();
  g.arc(17.5, -31.5, 1.3, 0, Math.PI * 2);
  g.fill();

  // Flowing white beard & mustache
  g.fillStyle = "#FFFFFF";
  g.beginPath();
  g.moveTo(6, -27);
  g.quadraticCurveTo(18, -28, 22, -23);
  g.quadraticCurveTo(22, -13, 12, -11);
  g.quadraticCurveTo(4, -15, 6, -27);
  g.closePath();
  g.fill();

  // Classic trailing Santa hat + white trim + pom-pom
  g.fillStyle = "#D11B38";
  g.beginPath();
  g.moveTo(4, -34);
  g.quadraticCurveTo(11, -50, 21, -35);
  g.quadraticCurveTo(10, -43, -4, -39);
  g.quadraticCurveTo(0, -34, 4, -34);
  g.closePath();
  g.fill();
  g.fillStyle = "#FFFFFF";
  g.beginPath();
  g.ellipse(12, -35, 9.5, 3.2, 0.05, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.arc(-5, -39, 3.4, 0, Math.PI * 2);
  g.fill();

  // Curled golden sleigh runners
  g.strokeStyle = "#FFE58F";
  g.lineWidth = 2.8;
  g.beginPath();
  g.moveTo(-14, 15);
  g.lineTo(-18, 27);
  g.moveTo(20, 15);
  g.lineTo(18, 27);
  g.moveTo(-54, 27);
  g.lineTo(40, 27);
  g.quadraticCurveTo(56, 26, 59, 13);
  g.quadraticCurveTo(60, 7, 52, 9);
  g.stroke();

  // 2. Galloping Reindeer sprite (body, antlers, jingle collar & Rudolph's glowing red nose!)
  const deer = document.createElement("canvas");
  deer.width = 112 * S;
  deer.height = 82 * S;
  const d = deer.getContext("2d");
  d.scale(S, S);
  d.translate(54, 44);

  const furGrad = d.createLinearGradient(-22, -14, 22, 12);
  furGrad.addColorStop(0, "#8B4E24");
  furGrad.addColorStop(0.6, "#BA703C");
  furGrad.addColorStop(1, "#A05C2E");
  d.fillStyle = furGrad;

  // Tail puff
  d.fillStyle = "#F7E6D2";
  d.beginPath();
  d.ellipse(-22, -2, 4.5, 2.5, -0.5, 0, Math.PI * 2);
  d.fill();

  // Torso & arched neck & head
  d.fillStyle = furGrad;
  d.beginPath();
  d.moveTo(-20, 1);
  d.bezierCurveTo(-14, -9, 4, -8, 13, -6);
  d.quadraticCurveTo(18, -16, 22, -21);
  d.lineTo(35, -15);
  d.quadraticCurveTo(36, -10, 26, -8);
  d.bezierCurveTo(22, 0, 18, 7, 10, 9);
  d.bezierCurveTo(-2, 11, -15, 9, -20, 1);
  d.closePath();
  d.fill();

  // Cream chest fur
  d.fillStyle = "#F6DFC6";
  d.beginPath();
  d.ellipse(15, -2, 4.8, 7.5, 0.35, 0, Math.PI * 2);
  d.fill();

  // Branching antlers
  d.strokeStyle = "#4A2914";
  d.lineWidth = 2.0;
  d.lineCap = "round";
  d.beginPath();
  d.moveTo(21, -20);
  d.lineTo(14, -34);
  d.lineTo(19, -39);
  d.moveTo(16, -28);
  d.lineTo(10, -30);
  d.moveTo(23, -20);
  d.lineTo(25, -35);
  d.lineTo(30, -38);
  d.moveTo(25, -28);
  d.lineTo(31, -29);
  d.stroke();

  // Crimson collar + golden bell
  d.strokeStyle = "#C91C38";
  d.lineWidth = 3.0;
  d.beginPath();
  d.moveTo(12, -10);
  d.lineTo(20, -3);
  d.stroke();
  d.fillStyle = "#FFE074";
  d.beginPath();
  d.arc(19, -1, 2.4, 0, Math.PI * 2);
  d.fill();

  // Bright dark eye & Rudolph's glowing ruby nose
  d.fillStyle = "#1E0F0A";
  d.beginPath();
  d.arc(26.5, -15, 1.3, 0, Math.PI * 2);
  d.fill();
  const noseGlow = d.createRadialGradient(35.5, -14, 0.5, 35.5, -14, 6.5);
  noseGlow.addColorStop(0, "rgba(255, 70, 96, 0.95)");
  noseGlow.addColorStop(0.5, "rgba(255, 45, 80, 0.35)");
  noseGlow.addColorStop(1, "rgba(255, 45, 80, 0)");
  d.fillStyle = noseGlow;
  d.beginPath();
  d.arc(35.5, -14, 6.5, 0, Math.PI * 2);
  d.fill();
  d.fillStyle = "#FF3358";
  d.beginPath();
  d.arc(35.5, -14, 2.1, 0, Math.PI * 2);
  d.fill();

  // 3. Miniature Wrapped Holiday Gift Box Sprites dropped periodically by Santa during night flight
  const boxSpecs = [
    ["#B91C1C", "#DC2626", "#FDE047"], // Ruby + Gold ribbon
    ["#166534", "#228B4E", "#FDE68A"], // Emerald + Champagne ribbon
    ["#1E3A8A", "#2563EB", "#F9A8D4"]  // Midnight Blue + Rose Pink ribbon
  ];
  const dropGifts = boxSpecs.map(([darkFill, lightFill, ribbon]) => {
    const gc = document.createElement("canvas");
    gc.width = 34 * S;
    gc.height = 38 * S;
    const x = gc.getContext("2d");
    x.scale(S, S);
    x.translate(17, 21);

    // Subtle warm golden festive halo behind tiny gift package
    const gGlow = x.createRadialGradient(0, -1, 1, 0, -1, 16);
    gGlow.addColorStop(0, "rgba(255, 226, 148, 0.42)");
    gGlow.addColorStop(0.6, "rgba(255, 210, 120, 0.14)");
    gGlow.addColorStop(1, "rgba(255, 210, 120, 0)");
    x.fillStyle = gGlow;
    x.beginPath();
    x.arc(0, -1, 16, 0, Math.PI * 2);
    x.fill();

    // Box base
    const bGrad = x.createLinearGradient(-8, -6, 8, 9);
    bGrad.addColorStop(0, lightFill);
    bGrad.addColorStop(1, darkFill);
    x.fillStyle = bGrad;
    x.beginPath();
    x.roundRect(-8, -4, 16, 13, 2.2);
    x.fill();

    // Lid overhanging slightly
    x.fillStyle = lightFill;
    x.beginPath();
    x.roundRect(-9.2, -7.2, 18.4, 4.2, 1.5);
    x.fill();
    x.strokeStyle = "rgba(255,255,255,0.22)";
    x.lineWidth = 0.7;
    x.stroke();

    // Silk ribbon cross
    x.fillStyle = ribbon;
    x.fillRect(-1.7, -7.2, 3.4, 16.2);
    x.fillRect(-8, 1.0, 16, 2.4);

    // Bow loops on top
    x.strokeStyle = ribbon;
    x.lineWidth = 1.7;
    x.lineCap = "round";
    x.beginPath();
    x.ellipse(-3.2, -9.2, 3.2, 2.1, -0.35, 0, Math.PI * 2);
    x.stroke();
    x.beginPath();
    x.ellipse(3.2, -9.2, 3.2, 2.1, 0.35, 0, Math.PI * 2);
    x.stroke();
    x.fillStyle = ribbon;
    x.beginPath();
    x.arc(0, -7.8, 1.8, 0, Math.PI * 2);
    x.fill();

    return gc;
  });

  return { sleigh, deer, dropGifts };
}

/**
 * Meadow wildlife & celestial creature canvas layer:
 * - Day mode: 2 slim baby lambs in the sunlit pasture + pearlescent winged unicorn soaring across the sky.
 * - Night mode: 1 copper fox + 1 distant howling wolf shadow + Santa Claus flying across the starry sky in his reindeer sleigh.
 */
export default function MeadowCreaturesCanvas({
  scrollProgressRef,
  themeModeRef,
  backgroundPausedRef
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lambSprites = buildLambSprites();
    const foxSprites = buildFoxSprites();
    const wolfSprites = buildWolfSprites();
    const unicornSprites = buildUnicornSprites();
    const santaSprites = buildSantaSleighSprites();

    let width = 0;
    let height = 0;
    let dpr = 1;

    function computeCreatureScales(w) {
      const isMob = w < 640;
      return {
        lambCalm: isMob ? 0.41 : 0.78,
        lambPlayful: isMob ? 0.36 : 0.68,
        fox: isMob ? 0.56 : 0.9,
        wolf: isMob ? 0.35 : 0.52,
        unicorn: isMob ? 0.58 : 0.78,
        santa: isMob ? 0.46 : 0.72
      };
    }

    function createLamb(idx, startInside = false) {
      const w = width || window.innerWidth;
      const isMob = w < 640;
      const scales = computeCreatureScales(w);
      const isHopper = idx === 1;
      const fromLeft = idx === 0;
      const dir = fromLeft ? 1 : -1;
      return {
        idx,
        isHopper,
        x: startInside ? w * (idx === 0 ? 0.25 : 0.72) : fromLeft ? -56 : w + 56,
        yFrac: isMob ? (idx === 0 ? 0.745 : 0.772) : idx === 0 ? 0.635 : 0.665,
        dir,
        scale: idx === 0 ? scales.lambCalm : scales.lambPlayful,
        state: startInside ? (isHopper ? "hop" : "graze") : "walk",
        stateTimer: startInside ? (isHopper ? 2400 : 3000) : 2000,
        restTimer: 0,
        stridePhase: idx * 2.1,
        hopPhase: 0,
        jumpOffset: 0,
        headPitch: startInside && !isHopper ? 0.92 : -0.05,
        grazePhase: idx * 1.4,
        tailPhase: idx * 2.5
      };
    }

    function createFox() {
      const w = width || window.innerWidth;
      const scales = computeCreatureScales(w);
      const fromLeft = Math.random() < 0.5;
      return {
        x: fromLeft ? -86 : w + 86,
        yFrac: w < 640 ? 0.808 : 0.682,
        dir: fromLeft ? 1 : -1,
        scale: scales.fox,
        state: "rest",
        restTimer: 1100,
        pauseTimer: 0,
        pausedThisPass: false,
        pauseTargetX: w * (0.36 + Math.random() * 0.28),
        stridePhase: 0,
        tailPhase: 0,
        headPitch: -0.04
      };
    }

    function createWolf() {
      const w = width || window.innerWidth;
      const scales = computeCreatureScales(w);
      const fromLeft = Math.random() < 0.5;
      return {
        x: fromLeft ? -72 : w + 72,
        yFrac: w < 640 ? 0.68 : 0.568, // High on the far misty horizon ridge
        dir: fromLeft ? 1 : -1,
        scale: scales.wolf,
        state: "rest",
        restTimer: 850, // Enters stealthily shortly into Night mode, then repeats periodically ("ara ara")
        howlTimer: 0,
        howlDuration: 3400,
        howledThisPass: false,
        howlTargetX: w * (fromLeft ? 0.19 + Math.random() * 0.13 : 0.68 + Math.random() * 0.13),
        stridePhase: 0,
        headPitch: -0.05
      };
    }

    function createSkyFlyer() {
      const w = width || window.innerWidth;
      const isMob = w < 640;
      const scales = computeCreatureScales(w);
      return {
        x: Math.round(w * 0.14),
        baseYFrac: isMob ? 0.365 : 0.485, // Open airy sky below gift cards, above distant horizon flowers
        yOffset: 0,
        pitch: 0,
        dir: 1,
        unicornScale: scales.unicorn,
        santaScale: scales.santa,
        state: "fly",
        restTimer: 0,
        flightPhase: 0.4,
        wingPhase: 0,
        stridePhase: 0,
        emitAccum: 0,
        morphFlash: 0,
        giftDropTimer: 520
      };
    }

    const stardust = Array.from({ length: 36 }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 700,
      scale: 0.7,
      kind: 0
    }));

    const droppedGifts = Array.from({ length: 10 }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      rot: 0,
      life: 0,
      landYFrac: 0.76,
      scale: 0.9,
      phase: 0,
      kind: 0,
      sparkAccum: 0
    }));
    let giftsDroppedTotal = 0;

    let lambs = [];
    let fox = createFox();
    let wolf = createWolf();
    let skyFlyer = createSkyFlyer();

    function resize() {
      const prevW = width || window.innerWidth;
      const w = window.innerWidth;
      const isMob = w < 640;
      dpr = Math.min(window.devicePixelRatio || 1, w < 768 ? 1.0 : 1.25);
      width = w;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const scales = computeCreatureScales(w);
      if (!lambs.length) {
        lambs = [createLamb(0, true), createLamb(1, true)];
      } else {
        const rx = prevW > 0 ? w / prevW : 1;
        lambs.forEach((lb) => {
          if (lb.x >= -60 && lb.x <= prevW + 60) lb.x *= rx;
        });
        if (fox.x >= -90 && fox.x <= prevW + 90) {
          fox.x *= rx;
          fox.pauseTargetX *= rx;
        }
        if (wolf.x >= -80 && wolf.x <= prevW + 80) {
          wolf.x *= rx;
          wolf.howlTargetX *= rx;
        }
        if (skyFlyer.x >= -200 && skyFlyer.x <= prevW + 200) {
          skyFlyer.x *= rx;
        }
        lambs[0].scale = scales.lambCalm;
        lambs[0].yFrac = isMob ? 0.745 : 0.635;
        lambs[1].scale = scales.lambPlayful;
        lambs[1].yFrac = isMob ? 0.772 : 0.665;
        fox.scale = scales.fox;
        fox.yFrac = isMob ? 0.808 : 0.682;
        wolf.scale = scales.wolf;
        wolf.yFrac = isMob ? 0.68 : 0.568;
        skyFlyer.unicornScale = scales.unicorn;
        skyFlyer.santaScale = scales.santa;
        skyFlyer.baseYFrac = isMob ? 0.365 : 0.485;
      }
    }

    resize();
    window.addEventListener("resize", resize);

    let rafId = 0;
    let lastNow = performance.now();
    let hasContent = true;
    let nightMorph = themeModeRef?.current === "night" ? 1 : 0;
    let prevNightTarget = nightMorph;

    function drawLamb(lamb, alpha, now) {
      if (alpha <= 0.02) return;
      const x = lamb.x;
      const baseGroundY = height * lamb.yFrac;
      const sc = lamb.scale;
      const hopY = lamb.jumpOffset;
      const walkBob = lamb.state === "walk" ? Math.abs(Math.sin(lamb.stridePhase)) * 1.4 : 0;
      const airTilt = lamb.state === "hop" ? Math.cos(lamb.hopPhase) * -0.14 : 0;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, baseGroundY - walkBob - hopY);
      ctx.scale(lamb.dir * sc, sc);
      ctx.rotate(airTilt);

      // Ground shadow shrinks nicely as the playful lamb springs into the air!
      const shadowAlpha = Math.max(0.1, 0.24 - hopY * 0.008);
      const shadowRx = Math.max(12, 22 - hopY * 0.45);
      ctx.fillStyle = `rgba(12, 34, 20, ${shadowAlpha})`;
      ctx.beginPath();
      ctx.ellipse(0, 22 + walkBob + hopY / sc, shadowRx, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Long slender baby-lamb legs (delicate, youthful proportions)
      const isHopping = lamb.state === "hop";
      const stride = isHopping
        ? Math.sin(lamb.hopPhase) * 0.55
        : lamb.state === "walk"
        ? Math.sin(lamb.stridePhase) * 0.36
        : 0;
      const legs = [
        [-13, 6, isHopping ? 0.42 : -stride, "#DDD0C0"],
        [11, 6, isHopping ? -0.48 : stride, "#DDD0C0"],
        [-9, 7, isHopping ? 0.52 : stride, "#FAF2E8"],
        [15, 7, isHopping ? -0.4 : -stride, "#FAF2E8"]
      ];
      ctx.lineWidth = 2.9;
      ctx.lineCap = "round";
      for (let i = 0; i < legs.length; i++) {
        const [lx, ly, ang, col] = legs[i];
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(ang);
        ctx.strokeStyle = col;
        ctx.beginPath();
        ctx.moveTo(0, -1);
        ctx.lineTo(0, 14.5);
        ctx.stroke();
        ctx.fillStyle = "#4A3A34";
        ctx.fillRect(-1.7, 13.5, 3.4, 2.2);
        ctx.restore();
      }

      // Happy wiggling stub tail
      ctx.save();
      ctx.translate(-18, -3);
      ctx.rotate(
        Math.sin(now * (isHopping ? 0.018 : 0.008) + lamb.tailPhase) * (isHopping ? 0.45 : 0.22)
      );
      ctx.drawImage(lambSprites.tail, -15, -10, 22, 22);
      ctx.restore();

      // Lean baby fleece body
      ctx.drawImage(lambSprites.body, -40, -28, 80, 54);

      // Pivoting baby lamb head (raises alertly on hops, dips smoothly into grass when grazing)
      const nibble = lamb.state === "graze" ? Math.sin(now * 0.011 + lamb.grazePhase) * 0.08 : 0;
      ctx.save();
      ctx.translate(22, -13);
      ctx.rotate(lamb.headPitch + nibble);
      ctx.drawImage(lambSprites.head, -18, -24, 58, 54);
      ctx.restore();

      ctx.restore();
    }

    function drawFox(fx, alpha, now) {
      if (alpha <= 0.02 || fx.state === "rest") return;
      const x = fx.x;
      const y = height * fx.yFrac;
      const sc = fx.scale;
      const trotting = fx.state === "trot";
      const trotBob = trotting ? Math.abs(Math.sin(fx.stridePhase)) * 2.4 : 0;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y - trotBob);
      ctx.scale(fx.dir * sc, sc);

      ctx.fillStyle = "rgba(4, 10, 18, 0.34)";
      ctx.beginPath();
      ctx.ellipse(-2, 22 + trotBob, 30, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      const stride = trotting ? Math.sin(fx.stridePhase) * 0.48 : 0;
      const legs = [
        [-19, 8, -stride * 0.9, "#A23310"],
        [17, 8, stride * 0.9, "#A23310"],
        [-14, 9, stride, "#D95A24"],
        [21, 9, -stride, "#D95A24"]
      ];
      ctx.lineCap = "round";
      for (let i = 0; i < legs.length; i++) {
        const [lx, ly, ang, col] = legs[i];
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(ang);
        ctx.lineWidth = 3.6;
        ctx.strokeStyle = col;
        ctx.beginPath();
        ctx.moveTo(0, -3);
        ctx.lineTo(0, 7.5);
        ctx.stroke();
        ctx.strokeStyle = "#261410";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(0, 7);
        ctx.lineTo(1.5, 13);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(-23, -3);
      const tailWave = trotting
        ? Math.sin(now * 0.009 + fx.tailPhase) * 0.14 - 0.08
        : Math.sin(now * 0.005 + fx.tailPhase) * 0.18 + 0.06;
      ctx.rotate(tailWave);
      ctx.drawImage(foxSprites.tail, -64, -24, 78, 46);
      ctx.restore();

      ctx.drawImage(foxSprites.body, -52, -34, 104, 64);

      const sniffBob = fx.state === "sniff" ? Math.sin(now * 0.013) * 0.07 : 0;
      ctx.save();
      ctx.translate(23, -10);
      ctx.rotate(fx.headPitch + sniffBob);
      ctx.drawImage(foxSprites.head, -22, -28, 68, 60);
      ctx.restore();

      ctx.restore();
    }

    function drawDistantWolf(wlf, alpha, now) {
      if (alpha <= 0.02 || wlf.state === "rest") return;
      const x = wlf.x;
      const y = height * wlf.yFrac;
      const sc = wlf.scale;
      const prowling = wlf.state === "prowl";
      const stepBob = prowling ? Math.abs(Math.sin(wlf.stridePhase)) * 1.3 : 0;

      ctx.save();
      // Subtle misty moonlight backdrop haze so the dark wolf shadow reads unmistakably against deep night sky
      const mist = ctx.createRadialGradient(x, y - 6 * sc, 2, x, y - 6 * sc, 82 * sc);
      mist.addColorStop(0, `rgba(148, 184, 240, ${0.26 * alpha})`);
      mist.addColorStop(0.55, `rgba(98, 134, 196, ${0.1 * alpha})`);
      mist.addColorStop(1, "rgba(20, 38, 70, 0)");
      ctx.fillStyle = mist;
      ctx.beginPath();
      ctx.arc(x, y - 6 * sc, 82 * sc, 0, Math.PI * 2);
      ctx.fill();

      // Distant misty horizon shadow transparency
      ctx.globalAlpha = alpha * 0.84;
      ctx.translate(x, y - stepBob);
      ctx.scale(wlf.dir * sc, sc);

      // Subtle horizon shadow beneath paws
      ctx.fillStyle = "rgba(4, 9, 20, 0.35)";
      ctx.beginPath();
      ctx.ellipse(0, 26 + stepBob, 30, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Long prowling wolf legs
      const stride = prowling ? Math.sin(wlf.stridePhase) * 0.36 : 0;
      const legs = [
        [-22, 6, -stride * 0.9, "#030710"],
        [18, 6, stride * 0.9, "#030710"],
        [-16, 7, stride, "#091326"],
        [22, 7, -stride, "#091326"]
      ];
      ctx.lineWidth = 4.2;
      ctx.lineCap = "round";
      for (let i = 0; i < legs.length; i++) {
        const [lx, ly, ang, col] = legs[i];
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(ang);
        ctx.strokeStyle = col;
        ctx.beginPath();
        ctx.moveTo(0, -3);
        ctx.lineTo(0, 19);
        ctx.stroke();
        ctx.restore();
      }

      // Low drooping wolf tail
      ctx.save();
      ctx.translate(-29, 0);
      ctx.rotate(prowling ? Math.sin(now * 0.005) * 0.08 : 0.04);
      ctx.drawImage(wolfSprites.tail, -46, -12, 58, 56);
      ctx.restore();

      // Distant silhouette torso
      ctx.drawImage(wolfSprites.body, -56, -36, 112, 70);

      // Wolf head rotating high upward toward the moonlit sky during howling pose!
      ctx.save();
      ctx.translate(22, -13);
      ctx.rotate(wlf.headPitch);
      ctx.drawImage(wolfSprites.head, -18, -34, 70, 66);

      // Soft silver-blue moonlight acoustic ripple arcs exhaling while howling
      if (wlf.state === "howl" && wlf.headPitch < -0.5) {
        const howlProg = 1 - wlf.howlTimer / wlf.howlDuration;
        if (howlProg > 0.14 && howlProg < 0.88) {
          for (let r = 0; r < 2; r++) {
            const p = ((howlProg * 2.2 - r * 0.45) % 1 + 1) % 1;
            const ringR = 16 + p * 34;
            const fade = Math.sin(p * Math.PI) * 0.56;
            ctx.strokeStyle = `rgba(212, 232, 255, ${fade})`;
            ctx.lineWidth = 1.9;
            ctx.beginPath();
            ctx.arc(34, -4, ringR, -0.55, 0.45);
            ctx.stroke();
          }
        }
      }
      ctx.restore();

      ctx.restore();
    }

    function spawnStardust(x, y, dir, sc) {
      for (let i = 0; i < stardust.length; i++) {
        const p = stardust[i];
        if (!p.active) {
          p.active = true;
          p.x = x - dir * (28 + Math.random() * 26) * sc;
          p.y = y + (Math.random() - 0.5) * 20 * sc;
          p.vx = -dir * (0.25 + Math.random() * 0.45);
          p.vy = (Math.random() - 0.35) * 0.35;
          p.life = 0;
          p.maxLife = 540 + Math.random() * 340;
          p.scale = (0.55 + Math.random() * 0.55) * Math.max(0.75, sc);
          p.kind = Math.floor(Math.random() * 3);
          return;
        }
      }
    }

    function spawnTransformBurst(x, y, sc) {
      let spawned = 0;
      const total = 14;
      for (let i = 0; i < stardust.length && spawned < total; i++) {
        const p = stardust[i];
        if (p.active) continue;
        const ang = (spawned / total) * Math.PI * 2 + Math.random() * 0.35;
        const spd = (1.15 + Math.random() * 1.35) * Math.max(0.7, sc);
        p.active = true;
        p.x = x + Math.cos(ang) * 14 * sc;
        p.y = y + Math.sin(ang) * 10 * sc;
        p.vx = Math.cos(ang) * spd;
        p.vy = Math.sin(ang) * spd * 0.72;
        p.life = 0;
        p.maxLife = 540 + Math.random() * 280;
        p.scale = (0.78 + Math.random() * 0.55) * Math.max(0.78, sc);
        p.kind = spawned % 3;
        spawned++;
      }
    }

    function spawnGiftDrop(x, y, dir, sc) {
      for (let i = 0; i < droppedGifts.length; i++) {
        const g = droppedGifts[i];
        if (g.active) continue;
        g.active = true;
        g.x = x;
        g.y = y;
        g.vx = dir * (0.42 + Math.random() * 0.25);
        g.vy = -0.38; // Little toss upward out of the sleigh bag before floating serenely down
        g.rot = (Math.random() - 0.5) * 0.25;
        g.life = 0;
        g.landYFrac = (width < 640 ? 0.79 : 0.74) + Math.random() * 0.08;
        g.scale = (width < 640 ? 0.74 : 0.95) * Math.max(0.75, sc * 1.2);
        g.phase = Math.random() * Math.PI * 2;
        g.kind = Math.floor(Math.random() * santaSprites.dropGifts.length);
        g.sparkAccum = 0;
        giftsDroppedTotal++;
        return;
      }
    }

    function drawMorphMagicHalo(x, y, sc, intensity) {
      if (intensity <= 0.02) return;
      const r = 104 * sc * (0.85 + intensity * 0.38);
      const g = ctx.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, `rgba(255, 250, 224, ${0.72 * intensity})`);
      g.addColorStop(0.32, `rgba(255, 218, 138, ${0.42 * intensity})`);
      g.addColorStop(0.65, `rgba(204, 224, 255, ${0.18 * intensity})`);
      g.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.save();
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawFlyingUnicorn(uni, alpha, nightFactor, now, scOverride) {
      if (alpha <= 0.02 || uni.state === "rest") return;
      const x = uni.x;
      const y = height * uni.baseYFrac + uni.yOffset;
      const sc = scOverride ?? uni.unicornScale;
      const wingWave = Math.sin(uni.wingPhase);

      ctx.save();
      // Subtle pearlescent moon/sunrise halo glow behind soaring Pegasus
      const aura = ctx.createRadialGradient(x, y - 4 * sc, 2, x, y - 4 * sc, 74 * sc);
      aura.addColorStop(
        0,
        nightFactor > 0.5
          ? `rgba(218, 232, 255, ${0.26 * alpha})`
          : `rgba(255, 240, 248, ${0.32 * alpha})`
      );
      aura.addColorStop(
        0.55,
        nightFactor > 0.5
          ? `rgba(176, 198, 248, ${0.1 * alpha})`
          : `rgba(255, 224, 236, ${0.12 * alpha})`
      );
      aura.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(x, y - 4 * sc, 74 * sc, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = alpha * (0.94 + nightFactor * 0.04);
      ctx.translate(x, y);
      ctx.scale(uni.dir * sc, sc);
      ctx.rotate(uni.pitch);

      // 1. Far wing beats slightly phase-shifted behind shoulders
      ctx.save();
      ctx.translate(8, -8);
      ctx.scale(1, 0.72 + wingWave * 0.44);
      ctx.rotate(-0.14 + wingWave * 0.24);
      ctx.drawImage(unicornSprites.wingFar, -22, -54, 96, 76);
      ctx.restore();

      // 2. Flowing pastel rainbow tail trailing behind
      ctx.save();
      ctx.translate(-30, -1);
      ctx.rotate(Math.sin(now * 0.011) * 0.14 + 0.05);
      ctx.drawImage(unicornSprites.tail, -58, -18, 74, 52);
      ctx.restore();

      // 3. Leaping pearlescent body
      ctx.drawImage(unicornSprites.body, -72, -48, 148, 102);

      // 4. Head + spiral gold horn bobbing softly with wing stroke
      ctx.save();
      ctx.translate(34, -24);
      ctx.rotate(-0.04 - wingWave * 0.05);
      ctx.drawImage(unicornSprites.head, -20, -44, 76, 72);
      ctx.restore();

      // 5. Near feathered wing beating crisply across foreground shoulder
      ctx.save();
      ctx.translate(2, -6);
      ctx.scale(1, 0.76 + wingWave * 0.48);
      ctx.rotate(-0.08 + wingWave * 0.34);
      ctx.drawImage(unicornSprites.wingNear, -22, -54, 96, 76);
      ctx.restore();

      ctx.restore();
    }

    function drawSantaSleigh(sl, alpha, scOverride) {
      if (alpha <= 0.02 || sl.state === "rest") return;
      const x = sl.x;
      const y = height * sl.baseYFrac + sl.yOffset;
      const sc = scOverride ?? sl.santaScale;
      const stride = Math.sin(sl.stridePhase);

      ctx.save();
      // Warm moonlit silver-gold halo behind sleigh & reindeer team
      const aura = ctx.createRadialGradient(x + sl.dir * 20 * sc, y - 6 * sc, 4, x + sl.dir * 20 * sc, y - 6 * sc, 118 * sc);
      aura.addColorStop(0, `rgba(255, 224, 152, ${0.28 * alpha})`);
      aura.addColorStop(0.55, `rgba(182, 206, 255, ${0.1 * alpha})`);
      aura.addColorStop(1, "rgba(182, 206, 255, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(x + sl.dir * 20 * sc, y - 6 * sc, 118 * sc, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = alpha * 0.96;
      ctx.translate(x, y);
      ctx.scale(sl.dir * sc, sc);
      ctx.rotate(sl.pitch);

      // Helper to render one leaping reindeer with animated airborne gallop legs
      function drawReindeer(rx, ry, phaseShift, tintDark) {
        const legAng = Math.sin(sl.stridePhase + phaseShift) * 0.65;
        ctx.save();
        ctx.translate(rx, ry + Math.cos(sl.stridePhase + phaseShift) * -2.4);
        ctx.rotate(-0.08 + Math.cos(sl.stridePhase + phaseShift) * 0.06);
        if (tintDark) ctx.globalAlpha *= 0.82;

        // Animated front & hind galloping deer legs
        const deerLegs = [
          [-14, 6, 0.45 + legAng * 0.55, "#6E3A19"],
          [12, 4, -0.55 - legAng * 0.55, "#6E3A19"],
          [-11, 7, 0.52 - legAng * 0.5, "#A66132"],
          [15, 5, -0.45 + legAng * 0.5, "#A66132"]
        ];
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        for (let i = 0; i < deerLegs.length; i++) {
          const [lx, ly, ang, col] = deerLegs[i];
          ctx.save();
          ctx.translate(lx, ly);
          ctx.rotate(ang);
          ctx.strokeStyle = col;
          ctx.beginPath();
          ctx.moveTo(0, -1);
          ctx.lineTo(0, 12);
          ctx.stroke();
          ctx.fillStyle = "#2A160C";
          ctx.fillRect(-1.4, 11.5, 2.8, 2);
          ctx.restore();
        }

        ctx.drawImage(santaSprites.deer, -54, -44, 112, 82);
        ctx.restore();
      }

      // 1. Far wingman reindeer slightly ahead-up
      drawReindeer(86, -15, 0.9, true);

      // 2. Golden arched reins connecting Santa's hands (-12, -12 relative to sleigh at -52) to both reindeer
      ctx.strokeStyle = "rgba(255, 224, 144, 0.82)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-18, -12);
      ctx.quadraticCurveTo(32, 0, 96, -18);
      ctx.moveTo(-18, -12);
      ctx.quadraticCurveTo(26, 6, 76, -8);
      ctx.stroke();

      // 3. Lead Rudolph reindeer in front
      drawReindeer(68, -4 + stride * 1.5, 0.0, false);

      // 4. Crimson-gold sleigh + Santa + gift boxes behind reindeer
      ctx.save();
      ctx.translate(-52, 0);
      ctx.drawImage(santaSprites.sleigh, -92, -62, 186, 116);
      ctx.restore();

      ctx.restore();
    }

    function frame(now) {
      rafId = requestAnimationFrame(frame);
      if (document.hidden || backgroundPausedRef?.current) {
        lastNow = now;
        return;
      }

      const dt = Math.min(34, Math.max(8, now - lastNow));
      lastNow = now;
      const step = dt / 16.67;

      const progress = scrollProgressRef?.current ?? 0;
      if (progress < 0.34) {
        if (hasContent) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, width, height);
          hasContent = false;
        }
        return;
      }

      hasContent = true;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const zoneAlpha = Math.min(1, (progress - 0.34) * 4.5);
      const targetNight = themeModeRef?.current === "night" ? 1 : 0;
      if (targetNight !== prevNightTarget) {
        if (targetNight === 1) {
          fox.restTimer = Math.min(fox.restTimer, 600);
          wolf.restTimer = Math.min(wolf.restTimer, 650);
          skyFlyer.giftDropTimer = Math.min(skyFlyer.giftDropTimer, 380);
        } else {
          lambs.forEach((lb, idx) => {
            lb.restTimer = Math.min(lb.restTimer, 450 + idx * 350);
          });
        }
        // In-place Unicorn <-> Santa Claus transformation right at its current sky coordinates
        if (skyFlyer.state === "fly") {
          if (skyFlyer.x > -140 && skyFlyer.x < width + 140) {
            const curY = height * skyFlyer.baseYFrac + skyFlyer.yOffset;
            const curSc = targetNight === 1 ? skyFlyer.santaScale : skyFlyer.unicornScale;
            spawnTransformBurst(skyFlyer.x, curY, curSc);
            skyFlyer.morphFlash = 1.0;
          }
        } else {
          skyFlyer.restTimer = Math.min(skyFlyer.restTimer, 140);
        }
      }
      prevNightTarget = targetNight;

      nightMorph += (targetNight - nightMorph) * Math.min(1, 0.065 * step);
      skyFlyer.morphFlash *= Math.pow(0.91, step);
      const dayAlpha = Math.max(0, 1 - nightMorph * 1.18) * zoneAlpha;
      const nightAlpha = Math.min(1, Math.max(0, (nightMorph - 0.12) * 1.18)) * zoneAlpha;
      const animalDayAlpha = Math.max(0, 1 - nightMorph * 1.35) * zoneAlpha;
      const animalNightAlpha = Math.min(1, Math.max(0, (nightMorph - 0.2) * 1.35)) * zoneAlpha;

      // 1. Daytime Slim Baby Lambs (Lamb 0 calmly grazing; Lamb 1 playfully bounding & hopping!)
      let activeLambs = 0;
      if (animalDayAlpha > 0.02 && !reducedMotion) {
        for (let i = 0; i < lambs.length; i++) {
          const lb = lambs[i];
          if (lb.restTimer > 0) {
            lb.restTimer -= dt;
            continue;
          }

          activeLambs++;
          if (lb.state === "walk") {
            lb.x += lb.dir * (lb.isHopper ? 0.62 : 0.4) * step;
            lb.stridePhase += (lb.isHopper ? 0.14 : 0.11) * step;
            lb.jumpOffset *= 0.8;
            lb.headPitch += (-0.06 - lb.headPitch) * 0.12 * step;
            lb.stateTimer -= dt;

            if (lb.stateTimer <= 0 && lb.x > width * 0.12 && lb.x < width * 0.88) {
              if (lb.isHopper && Math.random() < 0.72) {
                lb.state = "hop";
                lb.hopPhase = 0;
                lb.stateTimer = 1700 + Math.random() * 1400;
              } else {
                lb.state = "graze";
                lb.stateTimer = (lb.isHopper ? 1500 : 3200) + Math.random() * 2000;
              }
            }
          } else if (lb.state === "hop") {
            // Playful springy vertical + forward lamb bounds ("hoplayıp zıplayan")
            lb.hopPhase += 0.115 * step;
            lb.jumpOffset = Math.abs(Math.sin(lb.hopPhase)) * (width < 640 ? 11 : 17);
            lb.x += lb.dir * 0.88 * step;
            lb.headPitch += (-0.2 - lb.headPitch) * 0.14 * step;
            lb.stateTimer -= dt;

            if (lb.stateTimer <= 0) {
              lb.jumpOffset = 0;
              if (Math.random() < 0.45) lb.dir = lb.x > width * 0.5 ? -1 : 1;
              lb.state = Math.random() < 0.45 ? "graze" : "walk";
              lb.stateTimer = 1500 + Math.random() * 1800;
            }
          } else if (lb.state === "graze") {
            lb.jumpOffset *= 0.75;
            lb.headPitch += (0.9 - lb.headPitch) * 0.09 * step;
            lb.stateTimer -= dt;
            if (lb.stateTimer <= 0) {
              if (Math.random() < 0.38) lb.dir = lb.x > width * 0.5 ? -1 : 1;
              lb.state = lb.isHopper && Math.random() < 0.65 ? "hop" : "walk";
              lb.hopPhase = 0;
              lb.stateTimer = 1900 + Math.random() * 2000;
            }
          }

          if ((lb.dir === 1 && lb.x > width + 70) || (lb.dir === -1 && lb.x < -70)) {
            const fromLeft = Math.random() < 0.5;
            lb.dir = fromLeft ? 1 : -1;
            lb.x = fromLeft ? -56 : width + 56;
            lb.jumpOffset = 0;
            lb.state = lb.isHopper && Math.random() < 0.5 ? "hop" : "walk";
            lb.stateTimer = 2000 + Math.random() * 2200;
            lb.restTimer = 2200 + Math.random() * 3400;
          }

          drawLamb(lb, animalDayAlpha, now);
        }
      } else if (animalDayAlpha > 0.02 && reducedMotion) {
        activeLambs = 2;
        lambs.forEach((lb) => drawLamb(lb, animalDayAlpha, now));
      }

      // 2. Night Wildlife: Distant Silhouette Howling Wolf + Midground Trotting Fox
      if (animalNightAlpha > 0.02 && !reducedMotion) {
        // Distant Wolf ("çok uzakta sadece gölge gibi gelip ara ara uluma hareketi")
        if (wolf.state === "rest") {
          wolf.restTimer -= dt;
          if (wolf.restTimer <= 0) {
            const fromLeft = Math.random() < 0.5;
            wolf.dir = fromLeft ? 1 : -1;
            wolf.x = fromLeft ? -72 : width + 72;
            wolf.yFrac = width < 640 ? 0.68 : 0.568;
            wolf.state = "prowl";
            wolf.howledThisPass = false;
            wolf.howlTargetX =
              width * (fromLeft ? 0.19 + Math.random() * 0.13 : 0.68 + Math.random() * 0.13);
            wolf.headPitch = -0.05;
          }
        } else if (wolf.state === "prowl") {
          wolf.x += wolf.dir * 1.12 * step;
          wolf.stridePhase += 0.13 * step;
          wolf.headPitch += (-0.05 - wolf.headPitch) * 0.1 * step;

          if (
            !wolf.howledThisPass &&
            ((wolf.dir === 1 && wolf.x >= wolf.howlTargetX) ||
              (wolf.dir === -1 && wolf.x <= wolf.howlTargetX))
          ) {
            wolf.howledThisPass = true;
            wolf.state = "howl";
            wolf.howlTimer = wolf.howlDuration;
          }

          if ((wolf.dir === 1 && wolf.x > width + 84) || (wolf.dir === -1 && wolf.x < -84)) {
            wolf.state = "rest";
            wolf.restTimer = 5500 + Math.random() * 3500;
          }
        } else if (wolf.state === "howl") {
          wolf.howlTimer -= dt;
          const p = 1 - Math.max(0, wolf.howlTimer) / wolf.howlDuration;
          // Lift snout serenely upward (-1.04 rad) during howl plateau, lower smoothly before departing
          const targetPitch = p < 0.18 ? -1.04 * (p / 0.18) : p > 0.84 ? -1.04 * ((1 - p) / 0.16) : -1.04;
          wolf.headPitch += (targetPitch - wolf.headPitch) * 0.15 * step;
          if (wolf.howlTimer <= 0) {
            wolf.state = "prowl";
          }
        }

        drawDistantWolf(wolf, animalNightAlpha, now);

        // Closer Trotting Copper Fox
        if (fox.state === "rest") {
          fox.restTimer -= dt;
          if (fox.restTimer <= 0) {
            const fromLeft = Math.random() < 0.5;
            fox.dir = fromLeft ? 1 : -1;
            fox.x = fromLeft ? -86 : width + 86;
            fox.yFrac = width < 640 ? 0.808 : 0.682;
            fox.state = "trot";
            fox.pausedThisPass = false;
            fox.pauseTargetX = width * (0.34 + Math.random() * 0.32);
            fox.headPitch = -0.02;
          }
        } else if (fox.state === "trot") {
          fox.x += fox.dir * 1.15 * step;
          fox.stridePhase += 0.16 * step;
          fox.headPitch += (-0.02 - fox.headPitch) * 0.12 * step;

          if (
            !fox.pausedThisPass &&
            ((fox.dir === 1 && fox.x >= fox.pauseTargetX) ||
              (fox.dir === -1 && fox.x <= fox.pauseTargetX))
          ) {
            fox.pausedThisPass = true;
            fox.state = "sniff";
            fox.pauseTimer = 1400 + Math.random() * 900;
          }

          if ((fox.dir === 1 && fox.x > width + 96) || (fox.dir === -1 && fox.x < -96)) {
            fox.state = "rest";
            fox.restTimer = 4600 + Math.random() * 3800;
          }
        } else if (fox.state === "sniff") {
          fox.pauseTimer -= dt;
          fox.headPitch += (0.24 - fox.headPitch) * 0.1 * step;
          if (fox.pauseTimer <= 0) {
            fox.state = "trot";
          }
        }

        drawFox(fox, animalNightAlpha, now);
      }

      // 3. Unified In-Place Morphing Sky Traveler: Winged Unicorn (Day) <-> Santa Claus Sleigh (Night)
      if (zoneAlpha > 0.02) {
        if (!reducedMotion) {
          if (skyFlyer.state === "rest") {
            skyFlyer.restTimer -= dt;
            if (skyFlyer.restTimer <= 0) {
              const nextLeft = skyFlyer.dir === -1 ? true : Math.random() < 0.5;
              skyFlyer.dir = nextLeft ? 1 : -1;
              skyFlyer.x = nextLeft ? -135 : width + 135;
              skyFlyer.baseYFrac = width < 640 ? 0.365 : 0.485;
              skyFlyer.flightPhase = Math.random() * Math.PI * 2;
              skyFlyer.wingPhase = 0;
              skyFlyer.stridePhase = 0;
              skyFlyer.emitAccum = 0;
              skyFlyer.state = "fly";
            }
          } else {
            const baseSpd = nightMorph > 0.5
              ? (width < 640 ? 1.38 : 1.78)
              : (width < 640 ? 1.28 : 1.62);
            skyFlyer.x += skyFlyer.dir * baseSpd * step;
            skyFlyer.flightPhase += 0.025 * step;
            skyFlyer.wingPhase += 0.14 * step;
            skyFlyer.stridePhase += 0.16 * step;
            const amp = width < 640 ? 18 : 22;
            const wingLift = Math.sin(skyFlyer.wingPhase - 0.6) * 2.0 * (1 - nightMorph);
            skyFlyer.yOffset = Math.sin(skyFlyer.flightPhase) * amp - wingLift;
            skyFlyer.pitch = Math.cos(skyFlyer.flightPhase) * (width < 640 ? 0.095 : 0.072);

            const activeScale =
              skyFlyer.unicornScale * (1 - nightMorph) + skyFlyer.santaScale * nightMorph;
            skyFlyer.emitAccum += dt;
            if (skyFlyer.emitAccum >= 52) {
              skyFlyer.emitAccum = 0;
              spawnStardust(
                skyFlyer.x - skyFlyer.dir * (36 * nightMorph) * activeScale,
                height * skyFlyer.baseYFrac + skyFlyer.yOffset + 8 * nightMorph * activeScale,
                skyFlyer.dir,
                activeScale
              );
            }

            // Periodically drop festive wrapped gift boxes drifting down toward the meadow when flying as Santa
            if (nightMorph > 0.65 && skyFlyer.x > width * 0.08 && skyFlyer.x < width * 0.92) {
              skyFlyer.giftDropTimer -= dt;
              if (skyFlyer.giftDropTimer <= 0) {
                const curY = height * skyFlyer.baseYFrac + skyFlyer.yOffset;
                spawnGiftDrop(
                  skyFlyer.x - skyFlyer.dir * 52 * skyFlyer.santaScale,
                  curY - 4 * skyFlyer.santaScale,
                  skyFlyer.dir,
                  skyFlyer.santaScale
                );
                skyFlyer.giftDropTimer = 1050 + Math.random() * 650;
              }
            }

            if ((skyFlyer.dir === 1 && skyFlyer.x > width + 195) || (skyFlyer.dir === -1 && skyFlyer.x < -195)) {
              skyFlyer.state = "rest";
              skyFlyer.restTimer = 650 + Math.random() * 650;
            }
          }
        } else {
          skyFlyer.state = "fly";
          skyFlyer.x = width * 0.72;
          skyFlyer.dir = -1;
          skyFlyer.yOffset = 0;
          skyFlyer.pitch = -0.045;
        }

        if (skyFlyer.state === "fly") {
          const curY = height * skyFlyer.baseYFrac + skyFlyer.yOffset;
          const morphWave = Math.sin(nightMorph * Math.PI);
          const haloStrength = Math.max(morphWave * 0.9, skyFlyer.morphFlash) * zoneAlpha;
          const uniScale = skyFlyer.unicornScale * (1 + nightMorph * 0.16);
          const santaScale = skyFlyer.santaScale * (0.86 + 0.14 * Math.min(1, nightMorph * 1.15));

          if (dayAlpha > 0.02) {
            drawFlyingUnicorn(skyFlyer, dayAlpha, nightMorph, now, uniScale);
          }
          if (haloStrength > 0.03) {
            drawMorphMagicHalo(
              skyFlyer.x,
              curY,
              (skyFlyer.unicornScale + skyFlyer.santaScale) * 0.5,
              haloStrength
            );
          }
          if (nightAlpha > 0.02) {
            drawSantaSleigh(skyFlyer, nightAlpha, santaScale);
          }
        }
      }

      // Shared starlight & gold sparkle trail rendered cleanly for whichever sky flyer is active
      if (zoneAlpha > 0.02 && !reducedMotion) {
        for (let i = 0; i < stardust.length; i++) {
          const p = stardust[i];
          if (!p.active) continue;
          p.life += dt;
          if (p.life >= p.maxLife) {
            p.active = false;
            continue;
          }
          p.x += p.vx * step;
          p.y += p.vy * step;
          const t = p.life / p.maxLife;
          const fade = Math.sin(t * Math.PI) * 0.85 * zoneAlpha;
          const sz = 18 * p.scale * (1 - t * 0.35);
          ctx.save();
          ctx.globalAlpha = fade;
          ctx.drawImage(unicornSprites.sparkles[p.kind], p.x - sz * 0.5, p.y - sz * 0.5, sz, sz);
          ctx.restore();
        }
      }

      // Drifting gifts dropped gracefully by Santa toward the moonlit flower meadow
      let activeGiftsCount = 0;
      if (zoneAlpha > 0.02 && !reducedMotion) {
        for (let i = 0; i < droppedGifts.length; i++) {
          const g = droppedGifts[i];
          if (!g.active) continue;
          activeGiftsCount++;
          g.life += dt;
          // Gentle horizontal drag + calm buoyant downward float toward flowers
          g.vx *= Math.pow(0.985, step);
          g.vy = Math.min(1.42, g.vy + 0.042 * step);
          const swayVx = Math.sin(g.life * 0.0042 + g.phase) * 0.38;
          g.x += (g.vx + swayVx) * step;
          g.y += g.vy * step;
          g.rot = Math.sin(g.life * 0.0046 + g.phase) * 0.24;

          g.sparkAccum += dt;
          if (g.sparkAccum >= 210) {
            g.sparkAccum = 0;
            spawnStardust(g.x, g.y - 6 * g.scale, 1, 0.52 * g.scale);
          }

          const landY = height * g.landYFrac;
          if (g.y >= landY) {
            g.active = false;
            continue;
          }

          const fadeDist = height * 0.12;
          const landFade = g.y > landY - fadeDist ? Math.max(0, (landY - g.y) / fadeDist) : 1;
          const appearFade = Math.min(1, g.life / 140);
          const dayFade = Math.max(0.25, 0.25 + nightMorph * 0.75);
          const drawScale = g.scale * (0.72 + 0.28 * landFade);

          ctx.save();
          ctx.globalAlpha = appearFade * landFade * dayFade * zoneAlpha;
          ctx.translate(g.x, g.y);
          ctx.rotate(g.rot);
          ctx.scale(drawScale, drawScale);
          ctx.drawImage(santaSprites.dropGifts[g.kind], -17, -21, 34, 38);
          ctx.restore();
        }
      }

      canvas.dataset.mode = nightMorph > 0.5 ? "night" : "day";
      canvas.dataset.lambsActive = String(activeLambs);
      canvas.dataset.lamb1State = lambs[1]?.state || "";
      canvas.dataset.foxState = fox.state;
      canvas.dataset.wolfState = wolf.state;
      canvas.dataset.unicornState = nightMorph < 0.85 ? skyFlyer.state : "rest";
      canvas.dataset.santaState = nightMorph > 0.15 ? skyFlyer.state : "rest";
      canvas.dataset.skyX = String(Math.round(skyFlyer.x));
      canvas.dataset.skyDir = String(skyFlyer.dir);
      canvas.dataset.skyMorph = nightMorph.toFixed(2);
      canvas.dataset.giftsDropped = String(giftsDroppedTotal);
      canvas.dataset.activeGifts = String(activeGiftsCount);
    }

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [scrollProgressRef, themeModeRef, backgroundPausedRef]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="meadow-creatures-canvas"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[3]"
    />
  );
}
