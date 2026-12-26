import { useEffect, useId, useMemo, useRef, useState } from "react";
import { collectDeviceInfo, getCachedDeviceInfo } from "../utils/deviceTelemetry";

export const NEW_YEAR_STORAGE_KEY = "hilal_nye_gifts_v3";
export const VISIT_LOGGED_STORAGE_KEY = "hilal_visit_logged_v1";
export const APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbxTjEYRglEjif6uTCwtbk6q7Th1K2lT7csZL2ejn7vBzz1i4rad9DlOns8XQxF5Iao0uA/exec";
export const WEB3FORMS_ACCESS_KEY = "c4feaa99-9777-4b8d-8d49-d0a99ec3fce6";
export const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";

let visitLoggedInMemory = false;

function formatTrTimestamp(ms = Date.now()) {
  try {
    return new Intl.DateTimeFormat("tr-TR", {
      dateStyle: "long",
      timeStyle: "medium"
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toISOString();
  }
}

/**
 * Logs each browser session visit once to Google Sheets ("Ziyaretler" tab)
 * with estimated/exact mobile device telemetry without blocking UI rendering.
 */
export async function logVisitToSheet() {
  if (typeof window === "undefined") return;
  if (visitLoggedInMemory) return;
  try {
    if (window.sessionStorage?.getItem(VISIT_LOGGED_STORAGE_KEY) === "1") {
      visitLoggedInMemory = true;
      return;
    }
    window.sessionStorage?.setItem(VISIT_LOGGED_STORAGE_KEY, "1");
  } catch {
    // Ignore storage errors (private mode / quota)
  }
  visitLoggedInMemory = true;

  try {
    const device = await collectDeviceInfo();
    const visitedAt = formatTrTimestamp(Date.now());
    await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify({
        action: "visit",
        visitedAt,
        page: `${window.location.origin}${window.location.pathname}`,
        summary: device.summary,
        os: device.os,
        model: device.model,
        screen: device.screen,
        browser: device.browser,
        gpu: device.gpu,
        language: device.language,
        timezone: device.timezone,
        userAgent: device.userAgent
      }),
      keepalive: true
    });
  } catch {
    // Silent fail so network restrictions never impact UX
  }
}

/**
 * Reads the global single-person gift lock state from Google Apps Script / Sheets.
 * Falls back cleanly on network errors without wiping local cache.
 */
export async function fetchGlobalGiftState() {
  const res = await fetch(APPS_SCRIPT_URL, {
    method: "GET",
    cache: "no-store"
  });
  if (!res.ok) throw new Error(`Status ${res.status}`);
  const data = await res.json();
  const boxId = Number(data?.boxId || 0);
  if (data?.locked && [1, 2, 3].includes(boxId)) {
    return { locked: true, boxId };
  }
  return { locked: false, boxId: null };
}

/**
 * Atomically claims the single gift selection on the Google Sheet backend.
 * Uses text/plain CORS simple request to avoid Google Apps Script preflight issues.
 */
export async function claimGlobalGiftBox(boxId, boxMeta = null) {
  const device = await collectDeviceInfo();
  const res = await fetch(APPS_SCRIPT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "text/plain;charset=utf-8"
    },
    body: JSON.stringify({
      boxId,
      boxName: boxMeta?.name || "",
      giftTitle: boxMeta?.giftTitle || "",
      claimedAt: formatTrTimestamp(Date.now()),
      summary: device.summary,
      os: device.os,
      model: device.model,
      screen: device.screen,
      browser: device.browser
    }),
    keepalive: true
  });
  if (!res.ok) throw new Error(`Status ${res.status}`);
  return await res.json();
}

/**
 * Quietly notifies the site owner via Web3Forms when a gift box is newly selected.
 * Fire-and-forget JSON POST with keepalive so it works even if the visitor closes the tab early.
 */
export function notifyGiftSelection(box, openedAtMs = Date.now()) {
  if (!box || !WEB3FORMS_ACCESS_KEY) return;
  const formattedTime = formatTrTimestamp(openedAtMs);
  const device = getCachedDeviceInfo();

  const payload = {
    access_key: WEB3FORMS_ACCESS_KEY,
    from_name: "Hilal Hediye Bildirimi",
    subject: `🎁 Hediye Seçildi: ${box.name} — ${box.giftTitle}`,
    secilen_kutu: box.name,
    secilen_hediye: `${box.giftTitle} ${box.emoji}`,
    tarih_saat: formattedTime,
    cihaz_ozeti: device.summary,
    cihaz_modeli: device.model,
    isletim_sistemi: device.os,
    ekran_cozunurlugu: device.screen,
    tarayici_bilgisi: device.browser,
    grafik_birimi: device.gpu || "Bilinmiyor",
    sayfa: typeof window !== "undefined" ? `${window.location.origin}${window.location.pathname}` : "",
    mesaj: `${box.name} açıldı ve "${box.giftTitle}" ${box.emoji} hediyesi seçildi (${formattedTime}).\nCihaz: ${device.summary}\nEkran: ${device.screen}\nTarayıcı: ${device.browser}`
  };

  try {
    void fetch(WEB3FORMS_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify(payload),
      keepalive: true
    }).catch(() => {});
  } catch {
    // Fail silently so animations stay 60 FPS even offline
  }
}

export const GIFT_BOXES = [
  {
    id: 1,
    name: "Kırmızı Kutu",
    shortName: "Kırmızı Kutu",
    subtitle: "Altın Kurdeleli Yılbaşı Sürprizi",
    giftTitle: "Atlı Karınca",
    emoji: "🎠",
    giftText:
      "Nostaljik müzikler ve ışıl ışıl dönen renkli figürler eşliğinde masalsı bir Atlı Karınca!",
    emblem: "Kırmızı Kutu Hediyesi",
    wrapColors: ["#5B0514", "#A80E27", "#D62442"],
    lidColors: ["#75081B", "#BE1430"],
    ribbonColors: ["#D99F38", "#F9E09C", "#C58927"],
    glowRgba: "rgba(226, 46, 78, 0.36)",
    accentBadge: "border-[#F6D28B]/40 bg-[#6B0B1E]/55 text-[#FCE8CB]",
    ornament: "holly"
  },
  {
    id: 2,
    name: "Yeşil Kutu",
    shortName: "Yeşil Kutu",
    subtitle: "İnci Şeritli Yılbaşı Sürprizi",
    giftTitle: "Peluş Oyuncak",
    emoji: "🧸",
    giftText:
      "Sıcacık sarılmalara eşlik edecek, yumuşacık dokusuyla kalpleri ısıtan sevimli bir Peluş Oyuncak!",
    emblem: "Yeşil Kutu Hediyesi",
    wrapColors: ["#092C1B", "#165A38", "#2B8052"],
    lidColors: ["#0D3B24", "#1F7047"],
    ribbonColors: ["#E5C078", "#FFF1C9", "#C89D4A"],
    glowRgba: "rgba(42, 168, 102, 0.34)",
    accentBadge: "border-[#9FD6B0]/40 bg-[#0F4028]/55 text-[#E8F8EE]",
    ornament: "pine"
  },
  {
    id: 3,
    name: "Mavi Kutu",
    shortName: "Mavi Kutu",
    subtitle: "Yıldız Tozlu Yılbaşı Sürprizi",
    giftTitle: "Kar Küresi",
    emoji: "❄️",
    giftText:
      "Her salladığında içinde bembeyaz kar tanelerinin dans ettiği ışıl ışıl büyülü bir Kar Küresi!",
    emblem: "Mavi Kutu Hediyesi",
    wrapColors: ["#0F1738", "#1E2F6B", "#314B9E"],
    lidColors: ["#16224F", "#28408E"],
    ribbonColors: ["#E694A8", "#FFDDE5", "#C46D85"],
    glowRgba: "rgba(116, 146, 245, 0.36)",
    accentBadge: "border-[#F4A7B9]/40 bg-[#182552]/55 text-[#FCE9EF]",
    ornament: "star"
  }
];

export function readEventState() {
  try {
    const raw = window.localStorage.getItem(NEW_YEAR_STORAGE_KEY);
    if (!raw) return { openedIds: [], lastOpenedAt: null };
    const parsed = JSON.parse(raw);
    const validIds = Array.isArray(parsed?.openedIds)
      ? Array.from(
          new Set(
            parsed.openedIds.filter((id) => typeof id === "number" && [1, 2, 3].includes(id))
          )
        )
      : [];
    const now = Date.now();
    const lastOpenedAt =
      typeof parsed?.lastOpenedAt === "number" &&
      Number.isFinite(parsed.lastOpenedAt) &&
      parsed.lastOpenedAt > 0
        ? Math.min(parsed.lastOpenedAt, now)
        : validIds.length > 0
        ? now
        : null;
    return { openedIds: validIds.slice(0, 1), lastOpenedAt };
  } catch {
    return { openedIds: [], lastOpenedAt: null };
  }
}

/**
 * Uniform arc-length sampler along a rounded-rectangle perimeter loop [u in 0..1).
 */
function sampleRoundedRect(x, y, w, h, rRaw, uNorm) {
  const r = Math.min(rRaw, w * 0.45, h * 0.45);
  const sw = Math.max(0, w - 2 * r);
  const sh = Math.max(0, h - 2 * r);
  const arc = 0.5 * Math.PI * r;
  const total = 2 * sw + 2 * sh + 4 * arc;
  if (total <= 1) return { x, y, tx: 1, ty: 0 };

  let d = (((uNorm % 1) + 1) % 1) * total;

  // 1. Top straight left -> right
  if (d <= sw) return { x: x + r + d, y, tx: 1, ty: 0 };
  d -= sw;
  // 2. Top-right arc
  if (d <= arc) {
    const a = -Math.PI * 0.5 + (d / arc) * (Math.PI * 0.5);
    return { x: x + w - r + Math.cos(a) * r, y: y + r + Math.sin(a) * r, tx: -Math.sin(a), ty: Math.cos(a) };
  }
  d -= arc;
  // 3. Right straight top -> bottom
  if (d <= sh) return { x: x + w, y: y + r + d, tx: 0, ty: 1 };
  d -= sh;
  // 4. Bottom-right arc
  if (d <= arc) {
    const a = (d / arc) * (Math.PI * 0.5);
    return { x: x + w - r + Math.cos(a) * r, y: y + h - r + Math.sin(a) * r, tx: -Math.sin(a), ty: Math.cos(a) };
  }
  d -= arc;
  // 5. Bottom straight right -> left
  if (d <= sw) return { x: x + w - r - d, y: y + h, tx: -1, ty: 0 };
  d -= sw;
  // 6. Bottom-left arc
  if (d <= arc) {
    const a = Math.PI * 0.5 + (d / arc) * (Math.PI * 0.5);
    return { x: x + r + Math.cos(a) * r, y: y + h - r + Math.sin(a) * r, tx: -Math.sin(a), ty: Math.cos(a) };
  }
  d -= arc;
  // 7. Left straight bottom -> top
  if (d <= sh) return { x, y: y + h - r - d, tx: 0, ty: -1 };
  d -= sh;
  // 8. Top-left arc
  const a = Math.PI + (d / Math.max(1, arc)) * (Math.PI * 0.5);
  return { x: x + r + Math.cos(a) * r, y: y + r + Math.sin(a) * r, tx: -Math.sin(a), ty: Math.cos(a) };
}

/**
 * 60 FPS overlay canvas rendering sizzling sparkler ("çatapat") lights
 * orbiting smoothly around each gift box card's rounded-rectangle border.
 */
function SparklerBorderCanvas({ gridRef, cardRefs, cardStates, backgroundPausedRef }) {
  const canvasRef = useRef(null);
  const statesRef = useRef(cardStates);
  statesRef.current = cardStates;

  useEffect(() => {
    const canvas = canvasRef.current;
    const grid = gridRef.current;
    if (!canvas || !grid) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const pad = 22;
    let rects = [];
    let w = 0;
    let h = 0;

    // Pre-baked hot sparkler core sprite
    const sparkCore = document.createElement("canvas");
    sparkCore.width = 48;
    sparkCore.height = 48;
    const sctx = sparkCore.getContext("2d");
    const sg = sctx.createRadialGradient(24, 24, 0, 24, 24, 24);
    sg.addColorStop(0, "rgba(255, 255, 252, 1)");
    sg.addColorStop(0.22, "rgba(255, 232, 152, 0.94)");
    sg.addColorStop(0.55, "rgba(255, 166, 62, 0.45)");
    sg.addColorStop(1, "rgba(255, 120, 48, 0)");
    sctx.fillStyle = sg;
    sctx.fillRect(0, 0, 48, 48);

    function measure() {
      const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.0 : 1.25);
      w = grid.offsetWidth + pad * 2;
      h = grid.offsetHeight + pad * 2;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      rects = cardRefs.current.map((el) => {
        if (!el) return null;
        const radius = parseFloat(window.getComputedStyle(el).borderTopLeftRadius) || 20;
        return {
          x: el.offsetLeft + pad,
          y: el.offsetTop + pad,
          w: el.offsetWidth,
          h: el.offsetHeight,
          r: radius
        };
      });
    }

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(grid);
    window.addEventListener("resize", measure);

    const sparks = [];
    const maxSparks = window.innerWidth < 768 ? 40 : 85;
    let rafId = 0;
    let lastNow = performance.now();
    const stageEl = grid.closest(".sky-gifts-stage");

    function frame(now) {
      rafId = requestAnimationFrame(frame);
      if (
        document.hidden ||
        backgroundPausedRef?.current ||
        (stageEl && parseFloat(stageEl.style.opacity || "0") < 0.02)
      ) {
        lastNow = now;
        return;
      }
      const dt = Math.min(34, Math.max(8, now - lastNow));
      lastNow = now;
      const step = dt / 16.67;

      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";

      for (let i = 0; i < rects.length; i++) {
        const rc = rects[i];
        if (!rc || rc.w < 20) continue;
        const st = statesRef.current?.[i] || { locked: false, opened: false };
        const intensity = st.locked ? 0.45 : 1.0;

        // Smooth tactile orbital parameter
        const uHead = (now * 0.00018 + i * 0.34) % 1;
        const head = sampleRoundedRect(rc.x, rc.y, rc.w, rc.h, rc.r, uHead);

        // Compact glowing sparkler wake behind orbiting head
        for (let t = 8; t >= 1; t--) {
          const frac = t / 8;
          const pt = sampleRoundedRect(rc.x, rc.y, rc.w, rc.h, rc.r, uHead - frac * 0.14);
          const alpha = (1 - frac) * (1 - frac) * 0.65 * intensity;
          const sz = (1 - frac * 0.65) * 14 * intensity + 4;
          ctx.globalAlpha = alpha;
          ctx.drawImage(sparkCore, pt.x - sz * 0.5, pt.y - sz * 0.5, sz, sz);
        }

        const headSize = 26 * (0.88 + 0.18 * Math.sin(now * 0.045 + i));
        ctx.globalAlpha = 0.96 * intensity;
        ctx.drawImage(sparkCore, head.x - headSize * 0.5, head.y - headSize * 0.5, headSize, headSize);

        ctx.strokeStyle = `rgba(255, 250, 224, ${0.88 * intensity})`;
        ctx.lineWidth = 1.4;
        const rayLen = (7 + Math.sin(now * 0.08 + i) * 3) * intensity;
        const rot = now * 0.008 + i;
        ctx.beginPath();
        for (let r = 0; r < 4; r++) {
          const ang = rot + (r * Math.PI) / 4;
          ctx.moveTo(head.x - Math.cos(ang) * rayLen, head.y - Math.sin(ang) * rayLen);
          ctx.lineTo(head.x + Math.cos(ang) * rayLen, head.y + Math.sin(ang) * rayLen);
        }
        ctx.stroke();

        if (sparks.length < maxSparks && Math.random() < 0.72 * intensity) {
          const sprayCount = st.locked ? 1 : 2;
          for (let c = 0; c < sprayCount; c++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 0.6 + Math.random() * 1.9;
            sparks.push({
              x: head.x,
              y: head.y,
              px: head.x,
              py: head.y,
              vx: Math.cos(ang) * spd - head.tx * 0.45,
              vy: Math.sin(ang) * spd - head.ty * 0.45,
              life: 0,
              maxLife: 180 + Math.random() * 180,
              hot: Math.random() > 0.35
            });
          }
        }
      }

      // Draw & decay crisp crackling çatapat needle sparks
      ctx.lineCap = "round";
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        sp.px = sp.x;
        sp.py = sp.y;
        sp.vy += 0.045 * step;
        sp.x += sp.vx * step;
        sp.y += sp.vy * step;
        sp.vx *= 0.94;
        sp.vy *= 0.94;

        const lifeAlpha = 1 - sp.life / sp.maxLife;
        ctx.globalAlpha = lifeAlpha * 0.92;
        ctx.strokeStyle = sp.hot ? "#FFF5C4" : "#FF9B54";
        ctx.lineWidth = sp.hot ? 1.5 : 1.1;
        ctx.beginPath();
        ctx.moveTo(sp.px, sp.py);
        ctx.lineTo(sp.x, sp.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [gridRef, cardRefs, backgroundPausedRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute -top-[22px] -left-[22px] z-20"
    />
  );
}

/**
 * Handcrafted ornate holiday gift box SVG with lifting lid, silk ribbons, pine/holly/star decor & inner glow.
 */
function OrnateGiftBoxSVG({ box, isOpened, isLocked }) {
  const uid = useId().replace(/:/g, "");

  return (
    <div
      className={`relative mx-auto w-[66px] h-[70px] sm:w-[116px] sm:h-[122px] md:w-[140px] md:h-[146px] select-none transition-opacity duration-300 ${
        isLocked ? "opacity-80" : "opacity-100"
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-1 rounded-full transition-opacity duration-500"
        style={{
          background: isOpened
            ? "radial-gradient(circle, rgba(255, 224, 146, 0.44) 0%, rgba(255, 224, 146, 0.14) 44%, rgba(255, 224, 146, 0) 72%)"
            : `radial-gradient(circle, ${box.glowRgba} 0%, rgba(0, 0, 0, 0) 70%)`
        }}
      />

      <svg
        viewBox="0 0 200 210"
        className="relative z-10 w-full h-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`bw-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={box.wrapColors[2]} />
            <stop offset="52%" stopColor={box.wrapColors[1]} />
            <stop offset="100%" stopColor={box.wrapColors[0]} />
          </linearGradient>
          <linearGradient id={`bl-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={box.lidColors[1]} />
            <stop offset="100%" stopColor={box.lidColors[0]} />
          </linearGradient>
          <linearGradient id={`br-${uid}`} x1="0" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor={box.ribbonColors[1]} />
            <stop offset="55%" stopColor={box.ribbonColors[0]} />
            <stop offset="100%" stopColor={box.ribbonColors[2]} />
          </linearGradient>
          <radialGradient id={`ig-${uid}`} cx="50%" cy="65%" r="55%">
            <stop offset="0%" stopColor="#FFF9DF" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#F8C864" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#F8C864" stopOpacity="0" />
          </radialGradient>
        </defs>

        {isOpened && (
          <g className="transition-opacity duration-500">
            <ellipse cx="100" cy="86" rx="58" ry="38" fill={`url(#ig-${uid})`} />
            <path d="M52,92 L78,34 L122,34 L148,92 Z" fill={`url(#ig-${uid})`} opacity="0.55" />
          </g>
        )}

        <g>
          <rect
            x="38"
            y="88"
            width="124"
            height="94"
            rx="10"
            fill={`url(#bw-${uid})`}
            stroke="rgba(255,236,196,0.25)"
            strokeWidth="1.2"
          />
          <path
            d="M44,116 L72,88 M44,154 L110,88 M68,182 L156,94 M114,182 L162,134"
            stroke="rgba(255,255,255,0.09)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <rect x="88" y="88" width="24" height="94" fill={`url(#br-${uid})`} />
          <line x1="91" y1="88" x2="91" y2="182" stroke="rgba(255,252,240,0.45)" strokeWidth="1" />
          <line x1="109" y1="88" x2="109" y2="182" stroke="rgba(120,76,16,0.35)" strokeWidth="1" />
          <rect x="38" y="130" width="124" height="16" fill={`url(#br-${uid})`} opacity="0.92" />
          <circle cx="62" cy="112" r="2.2" fill={box.ribbonColors[1]} opacity="0.7" />
          <circle cx="138" cy="112" r="2.2" fill={box.ribbonColors[1]} opacity="0.7" />
          <circle cx="62" cy="164" r="2.2" fill={box.ribbonColors[1]} opacity="0.7" />
          <circle cx="138" cy="164" r="2.2" fill={box.ribbonColors[1]} opacity="0.7" />
        </g>

        <g
          className="transition-transform duration-700 ease-out"
          style={{
            transform: isOpened ? "translate(-8px, -28px) rotate(-13deg)" : "translate(0px, 0px) rotate(0deg)",
            transformOrigin: "44px 78px"
          }}
        >
          <rect x="36" y="84" width="128" height="8" rx="4" fill="rgba(0,0,0,0.34)" />
          <rect
            x="30"
            y="66"
            width="140"
            height="24"
            rx="7"
            fill={`url(#bl-${uid})`}
            stroke="rgba(255,240,200,0.3)"
            strokeWidth="1.2"
          />
          <rect x="86" y="66" width="28" height="24" rx="2" fill={`url(#br-${uid})`} />

          <g>
            <path d="M98,64 C82,56 64,54 54,60 C68,66 84,68 98,64 Z" fill="#1C633A" />
            <path d="M102,64 C118,56 136,54 146,60 C132,66 116,68 102,64 Z" fill="#185431" />
            {box.ornament === "holly" && (
              <g>
                <circle cx="80" cy="60" r="4.2" fill="#E12543" />
                <circle cx="86" cy="56" r="3.6" fill="#C41633" />
                <circle cx="78" cy="54" r="2.8" fill="#FF5D78" />
              </g>
            )}
            {box.ornament === "pine" && (
              <g fill="#2C8550">
                <path d="M74,58 L60,46 L68,59 Z" />
                <path d="M126,58 L140,46 L132,59 Z" />
                <circle cx="122" cy="60" r="3.5" fill="#F9E5B4" />
              </g>
            )}
            {box.ornament === "star" && (
              <path
                d="M124,42 L126.5,48.5 L133,51 L126.5,53.5 L124,60 L121.5,53.5 L115,51 L121.5,48.5 Z"
                fill="#FFEFA8"
              />
            )}
          </g>

          <path
            d="M98,64 C82,36 46,34 48,54 C50,66 76,68 98,64 Z"
            fill={`url(#br-${uid})`}
            stroke="rgba(255,250,228,0.48)"
            strokeWidth="1"
          />
          <path
            d="M102,64 C118,36 154,34 152,54 C150,66 124,68 102,64 Z"
            fill={`url(#br-${uid})`}
            stroke="rgba(255,250,228,0.48)"
            strokeWidth="1"
          />
          <path d="M94,66 L76,84 L85,84 L99,68 Z" fill={`url(#br-${uid})`} />
          <path d="M106,66 L124,84 L115,84 L101,68 Z" fill={`url(#br-${uid})`} />
          <ellipse
            cx="100"
            cy="63"
            rx="10"
            ry="8"
            fill={`url(#br-${uid})`}
            stroke="rgba(255,252,240,0.55)"
            strokeWidth="1"
          />
        </g>
      </svg>
    </div>
  );
}

const SPARKLE_BURST_VECTORS = [
  { dx: "-52px", dy: "-48px", delay: "0ms" },
  { dx: "54px", dy: "-44px", delay: "40ms" },
  { dx: "-34px", dy: "-74px", delay: "80ms" },
  { dx: "32px", dy: "-78px", delay: "60ms" },
  { dx: "0px", dy: "-86px", delay: "20ms" }
];

/**
 * Crisp static SVG miniature illustration matching the revealed gift (Atli Karinca / Pelus Oyuncak / Kar Kuresi).
 */
export function GiftMiniatureSVG({ boxId }) {
  if (boxId === 2) {
    // Pelus Oyuncak (Plush Teddy Bear with festive ribbon)
    return (
      <svg viewBox="0 0 64 64" className="w-11 h-11 sm:w-14 sm:h-14 shrink-0" aria-hidden="true">
        <circle cx="19" cy="18" r="8" fill="#B87342" />
        <circle cx="19" cy="18" r="4.5" fill="#F0BFA0" />
        <circle cx="45" cy="18" r="8" fill="#B87342" />
        <circle cx="45" cy="18" r="4.5" fill="#F0BFA0" />
        <ellipse cx="32" cy="45" rx="15" ry="13" fill="#C9824E" />
        <ellipse cx="32" cy="46" rx="9" ry="8" fill="#F3CEB2" />
        <circle cx="17" cy="41" r="5" fill="#B87342" />
        <circle cx="47" cy="41" r="5" fill="#B87342" />
        <circle cx="22" cy="54" r="5.5" fill="#B87342" />
        <circle cx="42" cy="54" r="5.5" fill="#B87342" />
        <circle cx="32" cy="26" r="14" fill="#D58E58" />
        <ellipse cx="32" cy="30" rx="6.5" ry="5" fill="#F5D7BE" />
        <ellipse cx="32" cy="28" rx="2.6" ry="1.9" fill="#3B1D14" />
        <circle cx="26.5" cy="23.5" r="2" fill="#2A120C" />
        <circle cx="37.5" cy="23.5" r="2" fill="#2A120C" />
        <circle cx="27.2" cy="22.8" r="0.7" fill="#FFF" />
        <circle cx="38.2" cy="22.8" r="0.7" fill="#FFF" />
        <path d="M32,37 L24,33 L24,41 Z M32,37 L40,33 L40,41 Z" fill="#C91C38" />
        <circle cx="32" cy="37" r="2.4" fill="#F6D28B" />
      </svg>
    );
  }
  if (boxId === 1) {
    // Atli Karinca (Golden Holiday Carousel)
    return (
      <svg viewBox="0 0 64 64" className="w-11 h-11 sm:w-14 sm:h-14 shrink-0" aria-hidden="true">
        <rect x="13" y="51" width="38" height="6" rx="3" fill="#B88228" />
        <rect x="16" y="48" width="32" height="4" rx="2" fill="#F6D28B" />
        <line x1="32" y1="22" x2="32" y2="49" stroke="#E5B964" strokeWidth="3.5" />
        <line x1="21" y1="24" x2="21" y2="48" stroke="#FCE5A8" strokeWidth="2" />
        <line x1="43" y1="24" x2="43" y2="48" stroke="#FCE5A8" strokeWidth="2" />
        <ellipse cx="21" cy="38" rx="5.5" ry="3.4" fill="#FFF6EE" />
        <circle cx="17" cy="34" r="2.3" fill="#FFF6EE" />
        <ellipse cx="43" cy="35" rx="5.5" ry="3.4" fill="#FFE2EA" />
        <circle cx="47" cy="31" r="2.3" fill="#FFE2EA" />
        <path d="M9,25 L32,8 L55,25 Z" fill="#B91A34" />
        <path d="M18,25 L32,8 L32,25 Z" fill="#FFF3D6" />
        <path d="M32,25 L32,8 L46,25 Z" fill="#1F6D45" />
        <rect x="9" y="23" width="46" height="4" rx="2" fill="#F6D28B" />
        <circle cx="32" cy="7" r="2.8" fill="#FFE89C" />
      </svg>
    );
  }
  // Kar Kuresi (Glowing Winter Snow Globe)
  return (
    <svg viewBox="0 0 64 64" className="w-11 h-11 sm:w-14 sm:h-14 shrink-0" aria-hidden="true">
      <circle cx="32" cy="27" r="20" fill="#1D366E" stroke="#BCE0FF" strokeWidth="2" />
      <path d="M16,38 Q32,33 48,38 A20,20 0 0,1 16,38 Z" fill="#F4FAFF" />
      <polygon points="24,36 29,21 34,36" fill="#1B6642" />
      <polygon points="25.5,29 29,18 32.5,29" fill="#2A8A5B" />
      <rect x="35" y="29" width="8" height="7" fill="#D99B58" />
      <polygon points="34,29 39,24 44,29" fill="#B8213A" />
      <circle cx="22" cy="20" r="1.4" fill="#FFF" />
      <circle cx="38" cy="17" r="1.6" fill="#FFF" />
      <circle cx="28" cy="14" r="1.2" fill="#E4F4FF" />
      <circle cx="43" cy="23" r="1.3" fill="#FFF" />
      <circle cx="19" cy="29" r="1.2" fill="#FFF" />
      <path d="M18,20 A16,16 0 0,1 28,11" fill="none" stroke="rgba(255,255,255,0.68)" strokeWidth="2" strokeLinecap="round" />
      <path d="M17,45 L47,45 L50,55 L14,55 Z" fill="#6B1024" stroke="#F6D28B" strokeWidth="1.4" />
      <rect x="22" y="48" width="20" height="4" rx="2" fill="#F6D28B" />
    </svg>
  );
}

/**
 * Global single-selection New Year Gift Box Showcase backed by Google Sheets + Apps Script.
 * Once any box is chosen, all remaining boxes lock globally across browsers, devices, and incognito windows.
 */
export default function NewYearGifts({ eventState, onOpenBox, backgroundPausedRef }) {
  const [shakingId, setShakingId] = useState(null);
  const [justOpenedId, setJustOpenedId] = useState(null);
  const [claimingBoxId, setClaimingBoxId] = useState(null);
  const [noticeText, setNoticeText] = useState("");

  const gridRef = useRef(null);
  const cardRefs = useRef([]);

  const { openedIds } = eventState;
  const chosenBox = openedIds.length > 0 ? GIFT_BOXES.find((b) => b.id === openedIds[0]) : null;
  const hasGlobalLock = Boolean(chosenBox);

  useEffect(() => {
    if (!noticeText) return;
    const t = window.setTimeout(() => setNoticeText(""), 4200);
    return () => window.clearTimeout(t);
  }, [noticeText]);

  function triggerShake(boxId, message) {
    setShakingId(boxId);
    setNoticeText(message);
    window.setTimeout(() => setShakingId(null), 460);
  }

  async function handleCardClick(box, e) {
    if (claimingBoxId !== null) return;
    const alreadyOpened = openedIds.includes(box.id);

    if (!alreadyOpened && hasGlobalLock && chosenBox) {
      triggerShake(
        box.id,
        `Tek hakkınızı ${chosenBox.name} için kullandınız; yalnızca seçtiğiniz hediyeyi yeniden görebilirsiniz.`
      );
      return;
    }

    const rect = e?.currentTarget?.getBoundingClientRect();
    const origin = rect
      ? { x: rect.left + rect.width * 0.5, y: rect.top + rect.height * 0.4 }
      : undefined;

    if (!alreadyOpened) {
      setClaimingBoxId(box.id);
    }

    try {
      const result = await onOpenBox(box.id, origin);
      if (result?.status === "opened") {
        setJustOpenedId(box.id);
        setNoticeText("");
        window.setTimeout(() => setJustOpenedId(null), 1150);
      } else if (result?.status === "reopened") {
        setNoticeText("");
      } else if (result?.status === "already_claimed") {
        const claimed = GIFT_BOXES.find((b) => b.id === result.claimedBoxId) || chosenBox;
        triggerShake(
          box.id,
          claimed
            ? `Tek hakkınız daha önce ${claimed.name} için kullanılmış; yalnızca o kutuyu açabilirsiniz.`
            : "Hediye seçim hakkı daha önce kullanılmış."
        );
      } else if (result?.status === "error") {
        triggerShake(
          box.id,
          "Bağlantı kurulamadı; seçiminizi kaydetmek için internetinizi kontrol edip tekrar deneyin."
        );
      }
    } finally {
      setClaimingBoxId(null);
    }
  }

  const cardStates = GIFT_BOXES.map((box) => {
    const opened = openedIds.includes(box.id);
    return { opened, locked: !opened && hasGlobalLock };
  });

  return (
    <div id="yilbasi-etkinligi" className="mx-auto max-w-4xl px-2.5 sm:px-6 pt-[54px] sm:pt-[62px] select-none">
      {/* Compact Header directly over the Sunrise Sky */}
      <div className="text-center">
        <h2
          className="font-serif italic font-medium text-[#FFF7EF] text-[clamp(22px,3.8vw,38px)] leading-none"
          style={{ textShadow: "0 4px 18px rgba(24, 8, 16, 0.55)" }}
        >
          Üç Dilek Kutusu
        </h2>
      </div>

      {/* 3 Side-by-Side Gift Boxes Grid + Orbiting Çatapat Sparkler Canvas */}
      <div ref={gridRef} className="relative mt-3 sm:mt-5 grid grid-cols-3 gap-2 sm:gap-5 md:gap-6">
        <SparklerBorderCanvas
          gridRef={gridRef}
          cardRefs={cardRefs}
          cardStates={cardStates}
          backgroundPausedRef={backgroundPausedRef}
        />

        {GIFT_BOXES.map((box, idx) => {
          const isOpened = openedIds.includes(box.id);
          const isLocked = !isOpened && hasGlobalLock;
          const isClaiming = claimingBoxId === box.id;

          return (
            <button
              key={box.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              type="button"
              data-testid={`gift-box-${box.id}`}
              data-opened={isOpened ? "true" : "false"}
              data-locked={isLocked ? "true" : "false"}
              aria-disabled={isLocked ? "true" : "false"}
              aria-busy={isClaiming ? "true" : "false"}
              onClick={(e) => handleCardClick(box, e)}
              className={`group relative z-10 text-left rounded-2xl sm:rounded-3xl p-2 sm:p-4 md:p-5 transition-transform transition-colors duration-300 border focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F6D28B] ${
                shakingId === box.id ? "gift-shake" : ""
              } ${
                isOpened
                  ? "bg-[#160C13]/85 border-[#F6D28B]/50 hover:border-[#F6D28B]/80 cursor-pointer"
                  : isLocked
                  ? "bg-[#140B12]/80 border-white/25 cursor-not-allowed opacity-85"
                  : isClaiming
                  ? "bg-[#1E0F19]/90 border-[#F6D28B]/85 cursor-wait"
                  : "bg-[#160B13]/75 border-[#F6D28B]/45 hover:border-[#F6D28B]/80 hover:-translate-y-1 hover:bg-[#1E0F19]/85 cursor-pointer shadow-[0_14px_32px_rgba(14,5,12,0.4)]"
              }`}
            >
              {justOpenedId === box.id && (
                <div className="pointer-events-none absolute inset-0 overflow-visible z-30">
                  {SPARKLE_BURST_VECTORS.map((sp, i) => (
                    <span
                      key={i}
                      className="gift-sparkle-pop absolute left-1/2 top-[38%] w-2 h-2 rounded-full bg-[#FFE89C] shadow-[0_0_12px_#FFD666]"
                      style={{
                        "--dx": sp.dx,
                        "--dy": sp.dy,
                        animationDelay: sp.delay
                      }}
                    />
                  ))}
                </div>
              )}

              {/* Compact Top State Row */}
              <div className="flex items-center justify-between gap-1 mb-1 sm:mb-2">
                <span className={`px-1.5 sm:px-2.5 py-0.5 rounded-full text-[9px] sm:text-[11px] font-medium border ${box.accentBadge}`}>
                  {box.id}
                </span>
                {isOpened ? (
                  <span className="px-1.5 sm:px-2.5 py-0.5 rounded-full text-[9px] sm:text-[11px] font-medium bg-[#F6D28B]/25 text-[#FFE8B6] border border-[#F6D28B]/45">
                    Açıldı
                  </span>
                ) : isLocked ? (
                  <span className="inline-flex items-center gap-0.5 px-1.5 sm:px-2 py-0.5 rounded-full text-[9px] sm:text-[11px] font-medium bg-black/50 text-[#EAE0D5]/90 border border-white/15 truncate">
                    <span aria-hidden="true">🔒</span>
                    <span>Kilitli</span>
                  </span>
                ) : isClaiming ? (
                  <span className="px-1.5 sm:px-2.5 py-0.5 rounded-full text-[9px] sm:text-[11px] font-medium bg-[#F6D28B]/25 text-[#FFE8B6] border border-[#F6D28B]/45 animate-pulse">
                    Açılıyor...
                  </span>
                ) : (
                  <span className="px-1.5 sm:px-2.5 py-0.5 rounded-full text-[9px] sm:text-[11px] font-medium bg-[#A8162F]/70 text-[#FFF2E2] border border-[#F6D28B]/40 group-hover:bg-[#C91C39]">
                    Hazır
                  </span>
                )}
              </div>

              <div className={!isOpened && !isLocked ? "gift-float" : ""}>
                <OrnateGiftBoxSVG box={box} isOpened={isOpened} isLocked={isLocked} />
              </div>

              <div className="mt-1 sm:mt-2 text-center">
                <h3 className="font-serif italic text-[12px] sm:text-base md:text-lg text-[#FFF6EE] leading-tight">
                  <span className="sm:hidden">{box.shortName}</span>
                  <span className="hidden sm:inline">{box.name}</span>
                </h3>
                <p className="hidden md:block mt-0.5 font-sans text-[11px] text-[#EAE0D5]/75">
                  {isOpened
                    ? "Hediyeni yeniden gör"
                    : isLocked
                    ? "Tek hakkınız kullanıldı"
                    : box.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Global Lock Reminder Toast */}
      {noticeText && (
        <div
          role="status"
          data-testid="nye-cooldown-notice"
          className="mt-2.5 sm:mt-3 mx-auto max-w-md text-center px-3.5 py-1.5 rounded-full bg-[#1C0E16]/95 border border-[#F6D28B]/45 text-[#FCE8CB] font-sans text-[11px] sm:text-xs shadow-lg"
        >
          {noticeText}
        </div>
      )}
    </div>
  );
}
