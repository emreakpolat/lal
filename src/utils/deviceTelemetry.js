const IPHONE_SCREEN_PROFILES = {
  "320x568@2": "~iPhone SE (1. nesil) / 5s",
  "375x667@2": "~iPhone SE (2./3. nesil) / 6 / 7 / 8",
  "414x736@3": "~iPhone 6 / 7 / 8 Plus",
  "375x812@3": "~iPhone 12 / 13 mini veya X / XS / 11 Pro",
  "414x896@2": "~iPhone XR / 11",
  "414x896@3": "~iPhone XS Max / 11 Pro Max",
  "390x844@3": "~iPhone 12 / 13 / 14 / 16e",
  "428x926@3": "~iPhone 12 Pro Max / 13 Pro Max / 14 Plus",
  "393x852@3": "~iPhone 14 Pro / 15 / 15 Pro / 16",
  "430x932@3": "~iPhone 14 Pro Max / 15 Plus / 15 Pro Max / 16 Plus",
  "402x874@3": "~iPhone 16 Pro",
  "440x956@3": "~iPhone 16 Pro Max"
};

let cachedTelemetry = null;
let pendingPromise = null;

function cleanStr(val, maxLen = 140) {
  return String(val ?? "")
    .replace(/[\r\n\t]+/g, " ")
    .trim()
    .slice(0, maxLen);
}

function getGpuRenderer() {
  if (typeof document === "undefined") return "";
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    if (!gl) return "";
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    const raw = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return cleanStr(raw, 80);
  } catch {
    return "";
  }
}

function detectBrowser(ua) {
  let inApp = "";
  if (/WhatsApp/i.test(ua)) inApp = "WhatsApp İçi";
  else if (/Instagram/i.test(ua)) inApp = "Instagram İçi";
  else if (/FBAN|FBAV|FB_IAB/i.test(ua)) inApp = "Facebook İçi";
  else if (/Bytedance|TikTok|musical_ly/i.test(ua)) inApp = "TikTok İçi";
  else if (/Telegram/i.test(ua)) inApp = "Telegram İçi";

  let engine = "Tarayıcı";
  if (/SamsungBrowser\/([\d.]+)/i.test(ua)) engine = `Samsung Internet`;
  else if (/EdgA?|EdgiOS/i.test(ua)) engine = "Edge";
  else if (/OPR|Opera/i.test(ua)) engine = "Opera";
  else if (/CriOS/i.test(ua)) engine = "Chrome (iOS)";
  else if (/FxiOS/i.test(ua)) engine = "Firefox (iOS)";
  else if (/Firefox\/[\d.]+/i.test(ua)) engine = "Firefox";
  else if (/Chrome\/[\d.]+/i.test(ua)) engine = "Chrome";
  else if (/Safari\/[\d.]+/i.test(ua) && !/Chrome|Chromium/i.test(ua)) engine = "Safari";

  return inApp ? `${inApp} (${engine})` : engine;
}

function buildDeviceSnapshot(uaData = null) {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return {
      summary: "Bilinmiyor",
      brandType: "Bilinmiyor",
      os: "",
      model: "",
      screen: "",
      browser: "",
      gpu: "",
      language: "",
      timezone: "",
      userAgent: ""
    };
  }

  const ua = cleanStr(navigator.userAgent, 260);
  const platform = cleanStr(uaData?.platform || navigator.platform, 48);
  const touchPoints = Number(navigator.maxTouchPoints || 0);
  const sw = Math.round(window.screen?.width || window.innerWidth || 0);
  const sh = Math.round(window.screen?.height || window.innerHeight || 0);
  const dpr = Number((window.devicePixelRatio || 1).toFixed(2));
  const minDim = Math.min(sw, sh);
  const maxDim = Math.max(sw, sh);
  const screenText = sw && sh ? `${sw}x${sh} @${dpr}x` : "";
  const browser = detectBrowser(ua);
  const gpu = getGpuRenderer();
  const language = cleanStr(navigator.language, 24);
  let timezone = "";
  try {
    timezone = cleanStr(Intl.DateTimeFormat().resolvedOptions().timeZone, 48);
  } catch {
    timezone = "";
  }

  let brandType = "Masaüstü";
  let os = platform || "Bilinmiyor";
  let model = "";

  const isIphone = /iPhone|iPod/i.test(ua);
  const isIpad = /iPad/i.test(ua) || (/Mac/i.test(platform) && touchPoints > 1 && !isIphone);

  if (isIphone) {
    brandType = "iPhone";
    const iosMatch = ua.match(/OS\s+(\d+[_.\d]*)/i);
    os = iosMatch ? `iOS ${iosMatch[1].replace(/_/g, ".")}` : "iOS";
    const key = `${minDim}x${maxDim}@${Math.round(dpr)}`;
    model = IPHONE_SCREEN_PROFILES[key] || `~iPhone (${minDim}x${maxDim} @${dpr}x)`;
  } else if (isIpad) {
    brandType = "iPad";
    const iosMatch = ua.match(/OS\s+(\d+[_.\d]*)/i);
    os = iosMatch ? `iPadOS ${iosMatch[1].replace(/_/g, ".")}` : "iPadOS";
    model = `iPad (${minDim}x${maxDim} @${dpr}x)`;
  } else if (/Android/i.test(ua) || /Android/i.test(platform)) {
    brandType = "Android";
    const verFromData = cleanStr(uaData?.platformVersion, 24);
    const androidMatch = ua.match(/Android\s+([\d.]+)/i);
    const ver = verFromData && verFromData !== "0.0.0" ? verFromData : androidMatch?.[1] || "";
    os = ver ? `Android ${ver}` : "Android";

    const uaModelMatch = ua.match(/Android[^;)]*;\s*([^;)]+?)(?:\s+Build\/|\))/i);
    const parsedModel = cleanStr(uaModelMatch?.[1], 48);
    const cleanUaModel = parsedModel && parsedModel !== "K" && !/^wv$/i.test(parsedModel) ? parsedModel : "";
    model = cleanStr(uaData?.model, 48) || cleanUaModel || `Android (${minDim}x${maxDim})`;
  } else {
    if (/Mac OS X|macOS/i.test(ua) || /Mac/i.test(platform)) os = "macOS";
    else if (/Windows NT 10|Windows/i.test(ua) || /Win/i.test(platform)) {
      os = uaData?.platformVersion ? `Windows` : "Windows";
    } else if (/Linux/i.test(ua) || /Linux/i.test(platform)) os = "Linux";
    model = `${brandType} (${os})`;
  }

  const parts = [model || brandType, os, screenText, browser].filter(Boolean);
  return {
    summary: cleanStr(parts.join(" • "), 180),
    brandType,
    os,
    model: model || brandType,
    screen: screenText,
    browser,
    gpu,
    language,
    timezone,
    userAgent: ua
  };
}

export function getCachedDeviceInfo() {
  if (cachedTelemetry) return cachedTelemetry;
  return buildDeviceSnapshot(null);
}

/**
 * Collects visitor device hints (exact model code on Android Chrome via Client Hints,
 * screen-profile estimate + Apple GPU + In-App browser detection on iOS).
 */
export async function collectDeviceInfo() {
  if (cachedTelemetry) return cachedTelemetry;
  if (pendingPromise) return pendingPromise;

  pendingPromise = (async () => {
    let uaData = null;
    try {
      if (typeof navigator !== "undefined" && navigator.userAgentData?.getHighEntropyValues) {
        uaData = await Promise.race([
          navigator.userAgentData.getHighEntropyValues(["model", "platform", "platformVersion"]),
          new Promise((resolve) => setTimeout(() => resolve(null), 320))
        ]);
      }
    } catch {
      uaData = null;
    }
    cachedTelemetry = buildDeviceSnapshot(uaData);
    return cachedTelemetry;
  })();

  return pendingPromise;
}
