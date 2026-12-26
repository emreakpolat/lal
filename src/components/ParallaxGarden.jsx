import { memo, useEffect, useId, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  DaisyFlower,
  LavenderSpike,
  MeadowGrassCluster,
  RoseBud,
  RoseHead,
  TulipFlower
} from "./BotanicalFlowers";
import HorizonMeadowCanvas from "./HorizonMeadowCanvas";
import MeadowCreaturesCanvas from "./MeadowCreaturesCanvas";
import NewYearGifts from "./NewYearGifts";

gsap.registerPlugin(ScrollTrigger);

/**
 * Stemmed rose wrapper for the scrolling garden beds. Uses bounded SVG boxes so
 * browsers lock SVG raster bitmaps in GPU memory instead of re-tessellating per frame.
 */
function StemmedGardenRose({ variant = "crimson", height = 240, roseSize = 116, curve = 14, isBud = false, flipLeaf = false }) {
  const stemColorTop = "#3E8450";
  const stemColorBot = "#144226";
  const uid = useId().replace(/:/g, "");
  const boxW = roseSize + 72;

  return (
    <div className="relative flex flex-col items-center" style={{ width: `${boxW}px`, height: `${height}px` }}>
      <svg
        width={boxW}
        height={height}
        viewBox={`0 0 ${boxW} ${height}`}
        overflow="hidden"
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`gs-${uid}`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor={stemColorBot} />
            <stop offset="100%" stopColor={stemColorTop} />
          </linearGradient>
        </defs>
        <path
          d={`M${boxW / 2},${height} Q${boxW / 2 + curve},${height * 0.55} ${boxW / 2},${isBud ? roseSize * 0.84 : roseSize * 0.42}`}
          fill="none"
          stroke={`url(#gs-${uid})`}
          strokeWidth={isBud ? 4 : 4.8}
          strokeLinecap="round"
        />
        <g transform={`translate(${boxW / 2 + curve * 0.42}, ${height * 0.65}) rotate(${flipLeaf ? -42 : 42})`}>
          <path d="M0,0 C-14,-18 -14,-44 0,-58 C14,-44 14,-18 0,0 Z" fill="#286B3E" />
          <path d="M0,-4 L0,-50" stroke="rgba(190,235,195,0.34)" strokeWidth="1" />
        </g>
        <g transform={`translate(${boxW / 2 + curve * 0.25}, ${height * 0.8}) rotate(${flipLeaf ? 46 : -46}) scale(0.84)`}>
          <path d="M0,0 C-14,-18 -14,-44 0,-58 C14,-44 14,-18 0,0 Z" fill="#1C5330" />
        </g>
      </svg>

      <div
        className="relative z-10 pointer-events-none"
        style={{
          marginTop: isBud ? `-${roseSize * 0.14}px` : `-${roseSize * 0.08}px`
        }}
      >
        {isBud ? (
          <RoseBud variant={variant} size={roseSize} />
        ) : (
          <RoseHead variant={variant} size={roseSize} />
        )}
      </div>
    </div>
  );
}

const BACK_FLORA = [
  { id: "b1", left: "4%", bottom: "4%", type: "lavender", scale: 1.05, sway: "wind-breeze", dur: "5.2s", delay: "-1.2s", deskOnly: true },
  { id: "b2", left: "11%", bottom: "5%", type: "grass-back", scale: 1.15, sway: "wind-grass", dur: "4.8s", delay: "-0.4s", deskOnly: true },
  { id: "b3", left: "16%", bottom: "5%", type: "tulip-champagne", scale: 0.98, sway: "wind-gentle", dur: "5.0s", delay: "-1.7s" },
  { id: "b4", left: "28%", bottom: "5%", type: "lavender", scale: 1.06, sway: "wind-breeze", dur: "5.5s", delay: "-2.1s", deskOnly: true },
  { id: "b5", left: "36%", bottom: "5%", type: "rose-crimson", size: 92, h: 225, curve: -10, sway: "wind-gentle", dur: "5.4s", delay: "-0.9s", deskOnly: true },
  { id: "b6", left: "44%", bottom: "6%", type: "daisy", scale: 0.9, sway: "wind-gentle", dur: "5.8s", delay: "-1.8s", deskOnly: true },
  { id: "b7", left: "51%", bottom: "4%", type: "lavender", scale: 1.04, sway: "wind-breeze", dur: "4.9s", delay: "-0.7s" },
  { id: "b8", left: "61%", bottom: "6%", type: "rose-pink-bud", size: 78, h: 220, curve: 10, sway: "wind-gentle", dur: "5.1s", delay: "-1.4s", deskOnly: true },
  { id: "b9", left: "70%", bottom: "5%", type: "grass-back", scale: 1.12, sway: "wind-grass", dur: "4.5s", delay: "-2.9s", deskOnly: true },
  { id: "b10", left: "82%", bottom: "5%", type: "tulip-plum", scale: 0.96, sway: "wind-gentle", dur: "5.1s", delay: "-2.3s" },
  { id: "b11", left: "87%", bottom: "6%", type: "daisy", scale: 0.92, sway: "wind-gentle", dur: "5.3s", delay: "-1.1s", deskOnly: true },
  { id: "b12", left: "95%", bottom: "5%", type: "lavender", scale: 1.05, sway: "wind-breeze", dur: "5.6s", delay: "-2.4s", deskOnly: true }
];

const MID_FLORA = [
  { id: "m1", left: "3%", bottom: "2%", type: "tulip-champagne", scale: 1.1, sway: "wind-breeze", dur: "4.6s", delay: "-1.5s", deskOnly: true },
  { id: "m2", left: "14%", bottom: "1%", type: "rose-pink", size: 116, h: 256, curve: -12, sway: "wind-gentle", dur: "5.2s", delay: "-0.9s" },
  { id: "m3", left: "19%", bottom: "2%", type: "lavender", scale: 1.14, sway: "wind-breeze", dur: "4.4s", delay: "-1.9s", deskOnly: true },
  { id: "m4", left: "27%", bottom: "2%", type: "daisy", scale: 1.06, sway: "wind-breeze", dur: "4.3s", delay: "-2.6s", deskOnly: true },
  { id: "m5", left: "37%", bottom: "1%", type: "tulip-coral", scale: 1.08, sway: "wind-gentle", dur: "5.0s", delay: "-1.1s" },
  { id: "m6", left: "44%", bottom: "2%", type: "lavender", scale: 1.12, sway: "wind-breeze", dur: "4.8s", delay: "-2.0s", deskOnly: true },
  { id: "m7", left: "51%", bottom: "2%", type: "rose-crimson", size: 126, h: 276, curve: 14, sway: "wind-gentle", dur: "5.4s", delay: "-2.2s", deskOnly: true },
  { id: "m8", left: "60%", bottom: "2%", type: "daisy", scale: 1.04, sway: "wind-gentle", dur: "4.9s", delay: "-0.9s", deskOnly: true },
  { id: "m9", left: "66%", bottom: "1%", type: "tulip-plum", scale: 1.06, sway: "wind-breeze", dur: "4.7s", delay: "-0.5s" },
  { id: "m10", left: "77%", bottom: "2%", type: "rose-pink-bud", size: 84, h: 248, curve: -10, sway: "wind-breeze", dur: "4.4s", delay: "-3.1s", deskOnly: true },
  { id: "m11", left: "86%", bottom: "1%", type: "daisy", scale: 1.0, sway: "wind-gentle", dur: "5.1s", delay: "-1.7s" },
  { id: "m12", left: "95%", bottom: "2%", type: "tulip-champagne", scale: 1.14, sway: "wind-breeze", dur: "4.5s", delay: "-2.3s", deskOnly: true }
];

const FRONT_FLORA = [
  { id: "f1", left: "2%", bottom: "-2%", type: "grass-dark", scale: 1.32, sway: "wind-grass", dur: "3.7s", delay: "-0.8s" },
  { id: "f2", left: "10%", bottom: "-2%", type: "rose-crimson", size: 136, h: 280, curve: 18, sway: "wind-gentle", dur: "5.1s", delay: "-1.9s", deskOnly: true },
  { id: "f3", left: "18%", bottom: "-2%", type: "tulip-coral", scale: 1.18, sway: "wind-breeze", dur: "4.5s", delay: "-1.2s", deskOnly: true },
  { id: "f4", left: "26%", bottom: "-2%", type: "lavender", scale: 1.24, sway: "wind-breeze", dur: "4.1s", delay: "-2.5s" },
  { id: "f5", left: "34%", bottom: "-1%", type: "grass-mid", scale: 1.26, sway: "wind-grass", dur: "3.9s", delay: "-1.3s", deskOnly: true },
  { id: "f6", left: "44%", bottom: "-2%", type: "daisy", scale: 1.14, sway: "wind-breeze", dur: "4.3s", delay: "-0.6s" },
  { id: "f7", left: "54%", bottom: "-2%", type: "rose-pink", size: 126, h: 266, curve: -12, sway: "wind-gentle", dur: "5.0s", delay: "-2.0s" },
  { id: "f8", left: "60%", bottom: "-2%", type: "tulip-coral", scale: 1.26, sway: "wind-gentle", dur: "4.8s", delay: "-2.7s", deskOnly: true },
  { id: "f9", left: "69%", bottom: "-1%", type: "grass-mid", scale: 1.28, sway: "wind-grass", dur: "3.6s", delay: "-1.6s", deskOnly: true },
  { id: "f10", left: "78%", bottom: "-2%", type: "rose-crimson", size: 132, h: 274, curve: -16, sway: "wind-gentle", dur: "5.3s", delay: "-0.4s" },
  { id: "f11", left: "87%", bottom: "-1%", type: "rose-pink", size: 128, h: 268, curve: 14, sway: "wind-gentle", dur: "4.9s", delay: "-1.5s", deskOnly: true },
  { id: "f12", left: "93%", bottom: "0%", type: "lavender", scale: 1.24, sway: "wind-breeze", dur: "4.2s", delay: "-2.1s", deskOnly: true },
  { id: "f13", left: "98%", bottom: "-2%", type: "grass-dark", scale: 1.32, sway: "wind-grass", dur: "3.8s", delay: "-1.1s" }
];

function renderSpecimen(item) {
  switch (item.type) {
    case "lavender":
      return <LavenderSpike scale={item.scale} />;
    case "daisy":
      return <DaisyFlower scale={item.scale} />;
    case "tulip-coral":
      return <TulipFlower variant="coral" scale={item.scale} />;
    case "tulip-champagne":
      return <TulipFlower variant="champagne" scale={item.scale} />;
    case "tulip-plum":
      return <TulipFlower variant="plum" scale={item.scale} />;
    case "rose-crimson":
      return <StemmedGardenRose variant="crimson" roseSize={item.size} height={item.h} curve={item.curve} />;
    case "rose-pink":
      return <StemmedGardenRose variant="pink" roseSize={item.size} height={item.h} curve={item.curve} flipLeaf />;
    case "rose-pink-bud":
      return <StemmedGardenRose variant="pink" roseSize={item.size} height={item.h} curve={item.curve} isBud />;
    case "grass-back":
      return <MeadowGrassCluster variant="back" scale={item.scale} />;
    case "grass-mid":
      return <MeadowGrassCluster variant="mid" scale={item.scale} />;
    case "grass-dark":
    default:
      return <MeadowGrassCluster variant="dark" scale={item.scale} />;
  }
}

const FloraSpecimenItem = memo(function FloraSpecimenItem({ item, mobileScale }) {
  return (
    <div
      className={`absolute -translate-x-1/2 ${item.deskOnly ? "hidden md:block" : ""}`}
      style={{ left: item.left, bottom: item.bottom }}
    >
      <div className={`${mobileScale} origin-bottom`}>
        <div
          className={item.sway}
          style={{ animationDuration: item.dur, animationDelay: item.delay }}
        >
          {renderSpecimen(item)}
        </div>
      </div>
    </div>
  );
});

/**
 * Scroll-driven multi-layer botanical garden.
 * Animates ONLY 3 pure GPU depth plane wrappers (translate3d + opacity, ZERO SVG scaleY invalidation)
 * over the sprite-cached HorizonMeadowCanvas so mobile & desktop scroll smoothly at 60 FPS.
 */
function ParallaxGarden({
  scrollProgressRef,
  scrollVelocityRef,
  mouseRef,
  onReplayTop,
  eventState,
  onOpenBox,
  onGiftsVisibilityChange,
  themeMode = "day",
  themeModeRef,
  backgroundPausedRef,
  isBackgroundPaused = false
}) {
  const isNight = themeMode === "night";
  const sectionRef = useRef(null);
  const twilightSkyRef = useRef(null);
  const sunriseSkyRef = useRef(null);
  const sunOrbRef = useRef(null);
  const hillsRef = useRef(null);
  const backPlaneRef = useRef(null);
  const midPlaneRef = useRef(null);
  const frontPlaneRef = useRef(null);
  const skyGiftsRef = useRef(null);
  const replayBtnRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lastGiftsVis = false;

    const ctx = gsap.context(() => {
      if (reducedMotion) {
        gsap.set([sunriseSkyRef.current, sunOrbRef.current, replayBtnRef.current, skyGiftsRef.current], {
          opacity: 1,
          y: 0,
          pointerEvents: "auto"
        });
        gsap.set([backPlaneRef.current, midPlaneRef.current, frontPlaneRef.current], {
          y: 0,
          opacity: 1
        });
        if (onGiftsVisibilityChange) onGiftsVisibilityChange(true);
        return;
      }

      gsap.set(twilightSkyRef.current, { opacity: 0 });
      gsap.set(sunriseSkyRef.current, { opacity: 0 });
      gsap.set(sunOrbRef.current, { opacity: 0, y: 120 });
      gsap.set(replayBtnRef.current, { opacity: 0, y: 14, pointerEvents: "none" });
      gsap.set(skyGiftsRef.current, { opacity: 0, y: 20, pointerEvents: "none" });
      gsap.set(hillsRef.current, { y: 70 });

      // Keep plants anchored low to the ground without rising further up into the screen as you scroll
      gsap.set(backPlaneRef.current, { y: 95, opacity: 0 });
      gsap.set(midPlaneRef.current, { y: 125, opacity: 0 });
      gsap.set(frontPlaneRef.current, { y: 155, opacity: 0 });

      const master = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 80%",
          end: "bottom bottom",
          scrub: 0.55,
          fastScrollEnd: true,
          onUpdate: (self) => {
            if (scrollProgressRef) scrollProgressRef.current = self.progress;
            if (scrollVelocityRef) scrollVelocityRef.current = self.getVelocity();
            const isVis = self.progress >= 0.44;
            if (isVis !== lastGiftsVis) {
              lastGiftsVis = isVis;
              if (onGiftsVisibilityChange) onGiftsVisibilityChange(isVis);
            }
          }
        }
      });

      master.to(twilightSkyRef.current, { opacity: 1, duration: 0.42, ease: "sine.inOut" }, 0);
      master.to(sunriseSkyRef.current, { opacity: 1, duration: 0.56, ease: "power1.inOut" }, 0.34);
      master.to(sunOrbRef.current, { opacity: 0.92, y: -26, duration: 0.65, ease: "power2.out" }, 0.35);

      master.to(hillsRef.current, { y: 0, duration: 0.65, ease: "power2.out" }, 0);

      master.to(backPlaneRef.current, { y: 0, opacity: 0.9, duration: 0.48, ease: "power2.out" }, 0.08);
      master.to(midPlaneRef.current, { y: 0, opacity: 1, duration: 0.52, ease: "power2.out" }, 0.18);
      master.to(frontPlaneRef.current, { y: 0, opacity: 1, duration: 0.54, ease: "power2.out" }, 0.30);

      master.to(
        skyGiftsRef.current,
        {
          opacity: 1,
          y: 0,
          pointerEvents: "auto",
          duration: 0.34,
          ease: "power2.out"
        },
        0.48
      );

      master.to(replayBtnRef.current, {
        opacity: 1,
        y: 0,
        pointerEvents: "auto",
        duration: 0.22,
        ease: "power2.out"
      }, 0.68);
    }, sectionRef);

    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let smoothX = 0;
    let smoothY = 0;
    let rafId = 0;
    let gardenActive = false;

    const gardenVis =
      typeof IntersectionObserver !== "undefined" && sectionRef.current
        ? new IntersectionObserver(
            (entries) => {
              gardenActive = entries.some((e) => e.isIntersecting);
            },
            { threshold: 0.01 }
          )
        : null;
    if (gardenVis && sectionRef.current) gardenVis.observe(sectionRef.current);

    function tickMouse() {
      rafId = requestAnimationFrame(tickMouse);
      if (document.hidden || !gardenActive || backgroundPausedRef?.current) return;
      const target = mouseRef?.current ?? { x: 0, y: 0 };
      smoothX += (target.x - smoothX) * 0.075;
      smoothY += (target.y - smoothY) * 0.075;

      if (backPlaneRef.current) {
        backPlaneRef.current.style.setProperty("--mx", `${smoothX * -9}px`);
        backPlaneRef.current.style.setProperty("--my", `${smoothY * -5}px`);
      }
      if (midPlaneRef.current) {
        midPlaneRef.current.style.setProperty("--mx", `${smoothX * -20}px`);
        midPlaneRef.current.style.setProperty("--my", `${smoothY * -9}px`);
      }
      if (frontPlaneRef.current) {
        frontPlaneRef.current.style.setProperty("--mx", `${smoothX * -34}px`);
        frontPlaneRef.current.style.setProperty("--my", `${smoothY * -14}px`);
      }
    }
    if (!reducedMotion && canHover) rafId = requestAnimationFrame(tickMouse);

    return () => {
      cancelAnimationFrame(rafId);
      if (gardenVis) gardenVis.disconnect();
      ctx.revert();
    };
  }, [scrollProgressRef, scrollVelocityRef, mouseRef, onGiftsVisibilityChange, backgroundPausedRef]);

  return (
    <section
      ref={sectionRef}
      className="relative w-full h-[260vh]"
      aria-label="Gün Doğumuna Açılan Çiçek Bahçesi ve Yılbaşı Kutuları"
    >
      <div
        className={`sticky top-0 h-[100dvh] w-full overflow-hidden ${
          isBackgroundPaused ? "finale-bg-paused" : ""
        }`}
      >
        {/* Background Stage 0: Deep Night */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background: "linear-gradient(180deg, #040E0C 0%, #071918 55%, #06101F 100%)"
          }}
        />

        {/* Background Stage 1: Indigo & Rose-Plum Twilight */}
        <div
          ref={twilightSkyRef}
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none will-change-[opacity]"
          style={{
            background: "linear-gradient(180deg, #161C3C 0%, #442C52 46%, #884962 82%, #1D2520 100%)"
          }}
        />

        {/* Background Stage 2: Pastel Sunrise Garden */}
        <div
          ref={sunriseSkyRef}
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none will-change-[opacity]"
          style={{
            background:
              "linear-gradient(180deg, #8DA0C8 0%, #D997A7 34%, #F6C3AC 62%, #FCE8CB 85%, #C9D8B8 100%)"
          }}
        />

        {/* Radiant Morning Sunrise Sun & Atmospheric Mist */}
        <div
          ref={sunOrbRef}
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 bottom-[20%] -translate-x-1/2 w-[min(115vw,760px)] h-[min(115vw,760px)] rounded-full will-change-transform transition-opacity duration-700 ${
            isNight ? "!opacity-0" : ""
          }`}
          style={{
            background:
              "radial-gradient(circle, rgba(255, 250, 228, 0.94) 0%, rgba(255, 217, 158, 0.62) 24%, rgba(246, 166, 154, 0.24) 52%, rgba(255, 232, 204, 0) 74%)"
          }}
        />

        {/* Nocturnal Starlit Moonlit Garden Sky (Pure GPU opacity cross-fade in Night mode) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-[1] transition-opacity duration-700 ${
            isNight ? "opacity-100" : "opacity-0"
          }`}
          style={{
            background:
              "linear-gradient(180deg, #040818 0%, #081229 38%, #0B1E30 68%, #051412 100%)"
          }}
        >
          {/* Full Moon + silver-gold moonlight halo placed in unobstructed starry sky */}
          <div
            className="absolute right-[10%] top-[44%] sm:right-auto sm:left-[12%] sm:top-[16%] w-[min(62vw,340px)] h-[min(62vw,340px)] -translate-y-1/2 rounded-full pointer-events-none"
            style={{
              background:
                "radial-gradient(circle, rgba(255, 250, 228, 0.2) 0%, rgba(168, 198, 255, 0.08) 38%, rgba(8, 18, 41, 0) 72%)"
            }}
          />
          <div
            className="absolute right-[14%] top-[43%] sm:right-auto sm:left-[13%] sm:top-[15%] w-8 h-8 sm:w-12 sm:h-12 rounded-full"
            style={{
              background: "radial-gradient(circle at 35% 35%, #FFFDF2 0%, #F3E4B8 68%, #C4AF7C 100%)",
              boxShadow: "0 0 32px rgba(245, 230, 178, 0.48)"
            }}
          />
          <div
            className="absolute inset-0 opacity-75"
            style={{
              backgroundImage:
                "radial-gradient(1.5px 1.5px at 14% 12%, #FFF9E6 80%, transparent 100%), radial-gradient(1px 1px at 26% 24%, #DDE8FF 80%, transparent 100%), radial-gradient(1.8px 1.8px at 41% 9%, #FFF7DB 80%, transparent 100%), radial-gradient(1.2px 1.2px at 56% 19%, #E6EEFF 80%, transparent 100%), radial-gradient(1.5px 1.5px at 66% 11%, #FFF8E0 80%, transparent 100%), radial-gradient(1px 1px at 88% 22%, #DDE8FF 80%, transparent 100%), radial-gradient(1.4px 1.4px at 9% 32%, #E8F0FF 80%, transparent 100%), radial-gradient(1.2px 1.2px at 92% 35%, #FFF8E4 80%, transparent 100%), radial-gradient(1px 1px at 34% 34%, #E8F0FF 80%, transparent 100%), radial-gradient(1.4px 1.4px at 61% 31%, #FFF8E4 80%, transparent 100%)"
            }}
          />
        </div>

        {/* Soft Continuous Sunlit Valley & Meadow Slope (Zero oval edges or SVG raster overhead) */}
        <div ref={hillsRef} className="pointer-events-none absolute inset-x-0 bottom-0 h-[34vh] sm:h-[52vh] will-change-transform">
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(114, 152, 114, 0) 0%, rgba(102, 144, 104, 0.24) 22%, rgba(68, 114, 76, 0.68) 46%, rgba(34, 80, 48, 0.94) 70%, rgba(15, 46, 26, 0.99) 88%, #07190E 100%)"
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(130% 80% at 50% 100%, rgba(12, 42, 24, 0.96) 0%, rgba(28, 70, 42, 0.55) 48%, rgba(86, 130, 92, 0) 85%)"
            }}
          />
        </div>

        {/* Procedural Endless Wildflower Horizon Field */}
        <HorizonMeadowCanvas
          scrollProgressRef={scrollProgressRef}
          mouseRef={mouseRef}
          backgroundPausedRef={backgroundPausedRef}
        />

        {/* Meadow Wildlife: Grazing Lambs (Day) & Nocturnal Roaming Fox (Night) */}
        <MeadowCreaturesCanvas
          scrollProgressRef={scrollProgressRef}
          themeModeRef={themeModeRef}
          backgroundPausedRef={backgroundPausedRef}
        />

        {/* LAYER 1: Back Horizon Meadow */}
        <div
          ref={backPlaneRef}
          className="layer-back pointer-events-none absolute inset-0 will-change-transform"
          style={{ translate: "var(--mx, 0px) var(--my, 0px)" }}
        >
          {BACK_FLORA.map((item) => (
            <FloraSpecimenItem key={item.id} item={item} mobileScale="scale-[0.44] sm:scale-[0.86] lg:scale-100" />
          ))}
        </div>

        {/* LAYER 2: Midground Blooming Flower Bed */}
        <div
          ref={midPlaneRef}
          className="layer-mid pointer-events-none absolute inset-0 will-change-transform"
          style={{ translate: "var(--mx, 0px) var(--my, 0px)" }}
        >
          {MID_FLORA.map((item) => (
            <FloraSpecimenItem key={item.id} item={item} mobileScale="scale-[0.46] sm:scale-[0.86] lg:scale-100" />
          ))}
        </div>

        {/* LAYER 3: Foreground Close-Up Floral Frame */}
        <div
          ref={frontPlaneRef}
          className="layer-front pointer-events-none absolute inset-0 z-10 will-change-transform"
          style={{ translate: "var(--mx, 0px) var(--my, 0px)" }}
        >
          {FRONT_FLORA.map((item) => (
            <FloraSpecimenItem key={item.id} item={item} mobileScale="scale-[0.48] sm:scale-[0.88] lg:scale-100" />
          ))}
        </div>

        {/* Moonlight Midnight Shading Veil over Garden Flowers in Night Mode */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-[12] transition-opacity duration-700 ${
            isNight ? "opacity-100" : "opacity-0"
          }`}
          style={{
            background:
              "linear-gradient(180deg, rgba(4, 9, 26, 0.2) 0%, rgba(5, 14, 34, 0.48) 55%, rgba(3, 12, 18, 0.62) 100%)"
          }}
        />

        {/* 3 Timed Yilbasi Gift Boxes Floating Over the Sunrise Flower Meadow */}
        <div
          ref={skyGiftsRef}
          className="sky-gifts-stage absolute inset-x-0 top-0 z-[25] will-change-[opacity,transform]"
        >
          <NewYearGifts
            eventState={eventState}
            onOpenBox={onOpenBox}
            backgroundPausedRef={backgroundPausedRef}
          />
        </div>

        {/* Dawn Finale Soft Replay Pill */}
        <div
          ref={replayBtnRef}
          className="absolute top-3 left-3 sm:top-5 sm:left-6 z-40"
        >
          <button
            type="button"
            data-testid="replay-top-btn"
            aria-label="Başa dön ve siteyi yeniden başlat"
            onClick={onReplayTop}
            className="select-none inline-flex items-center gap-1.5 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full bg-[#1C1216]/75 hover:bg-[#1C1216]/90 text-[#FFF8F0] border border-white/25 text-[11px] sm:text-xs font-medium tracking-[0.14em] uppercase transition-all shadow-lg cursor-pointer"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-3.5 h-3.5 shrink-0"
              aria-hidden="true"
            >
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
            <span>Başa Dön</span>
          </button>
        </div>
      </div>
    </section>
  );
}

export default memo(ParallaxGarden);
