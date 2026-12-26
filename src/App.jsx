import { useCallback, useEffect, useRef, useState } from "react";
import HeroBouquet from "./components/HeroBouquet";
import FireflyCanvas from "./components/FireflyCanvas";
import ParallaxGarden from "./components/ParallaxGarden";
import FallingPetalsCanvas from "./components/FallingPetalsCanvas";
import ButterflyCanvas from "./components/ButterflyCanvas";
import ConfettiCanvas from "./components/ConfettiCanvas";
import HolidayFinaleOverlay from "./components/HolidayFinaleOverlay";
import {
  GIFT_BOXES,
  NEW_YEAR_STORAGE_KEY,
  claimGlobalGiftBox,
  fetchGlobalGiftState,
  logVisitToSheet,
  notifyGiftSelection,
  readEventState
} from "./components/NewYearGifts";

export default function App() {
  const scrollProgressRef = useRef(0);
  const scrollVelocityRef = useRef(0);
  const mouseRef = useRef({ x: 0, y: 0 });
  const backgroundPausedRef = useRef(false);
  const autoScrollDoneRef = useRef(false);
  const autoScrollRafRef = useRef(0);
  const cancelAutoScrollRef = useRef(null);
  const finaleTimerRef = useRef(0);
  const curtainPauseTimerRef = useRef(0);
  const replayRafRef = useRef(0);
  const [replayKey, setReplayKey] = useState(0);
  const [eventState, setEventState] = useState(() => readEventState());
  const eventStateRef = useRef(eventState);
  eventStateRef.current = eventState;
  const claimingRef = useRef(false);
  const localClaimThisSessionRef = useRef(false);
  const [confettiBurst, setConfettiBurst] = useState(null);
  const [finaleGift, setFinaleGift] = useState(null);
  const [isCurtainOpaque, setIsCurtainOpaque] = useState(false);
  const [themeMode, setThemeMode] = useState("day");
  const [showThemeToggle, setShowThemeToggle] = useState(false);
  const themeModeRef = useRef(themeMode);
  themeModeRef.current = themeMode;

  useEffect(() => {
    function handlePointerMove(e) {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      mouseRef.current = { x: nx, y: ny };
    }

    function handleLeave() {
      mouseRef.current = { x: 0, y: 0 };
    }

    function handleStorage(e) {
      if (e.key === NEW_YEAR_STORAGE_KEY) {
        setEventState(readEventState());
      }
    }

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);
    window.addEventListener("storage", handleStorage);

    let active = true;
    void logVisitToSheet();
    fetchGlobalGiftState()
      .then((remote) => {
        if (!active) return;
        if (remote.locked && remote.boxId) {
          const synced = { openedIds: [remote.boxId], lastOpenedAt: Date.now() };
          eventStateRef.current = synced;
          try {
            window.localStorage.setItem(NEW_YEAR_STORAGE_KEY, JSON.stringify(synced));
          } catch {
            // Ignore storage errors
          }
          setEventState(synced);
        } else if (!localClaimThisSessionRef.current && !claimingRef.current) {
          const cleared = { openedIds: [], lastOpenedAt: null };
          eventStateRef.current = cleared;
          try {
            window.localStorage.removeItem(NEW_YEAR_STORAGE_KEY);
          } catch {
            // Ignore storage errors
          }
          setEventState(cleared);
        }
      })
      .catch(() => {
        // Keep cached state if remote sync temporarily unreachable
      });

    return () => {
      active = false;
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseleave", handleLeave);
      window.removeEventListener("storage", handleStorage);
      if (cancelAutoScrollRef.current) cancelAutoScrollRef.current();
      if (finaleTimerRef.current) window.clearTimeout(finaleTimerRef.current);
      if (curtainPauseTimerRef.current) window.clearTimeout(curtainPauseTimerRef.current);
      if (replayRafRef.current) cancelAnimationFrame(replayRafRef.current);
    };
  }, []);

  const cancelAutoScroll = useCallback(() => {
    if (cancelAutoScrollRef.current) {
      cancelAutoScrollRef.current();
      cancelAutoScrollRef.current = null;
    }
  }, []);

  const handleIntroComplete = useCallback(() => {
    if (autoScrollDoneRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.scrollY > 40) {
      autoScrollDoneRef.current = true;
      return;
    }
    autoScrollDoneRef.current = true;

    const startY = window.scrollY;
    const durationMs = 4200;
    const t0 = performance.now();
    let stopped = false;

    function onUserInterrupt(e) {
      if (e.type === "keydown") {
        const navKeys = ["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Space", "Home", "End", " "];
        if (!navKeys.includes(e.key)) return;
      }
      cleanup();
    }

    function cleanup() {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(autoScrollRafRef.current);
      window.removeEventListener("wheel", onUserInterrupt);
      window.removeEventListener("touchstart", onUserInterrupt);
      window.removeEventListener("pointerdown", onUserInterrupt);
      window.removeEventListener("keydown", onUserInterrupt);
      cancelAutoScrollRef.current = null;
    }

    cancelAutoScrollRef.current = cleanup;
    window.addEventListener("wheel", onUserInterrupt, { passive: true });
    window.addEventListener("touchstart", onUserInterrupt, { passive: true });
    window.addEventListener("pointerdown", onUserInterrupt, { passive: true });
    window.addEventListener("keydown", onUserInterrupt, { passive: true });

    function stepGlide(now) {
      if (stopped) return;
      const elapsed = now - t0;
      const p = Math.min(1, elapsed / durationMs);
      const eased = 0.5 - 0.5 * Math.cos(Math.PI * p);
      const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      window.scrollTo(0, Math.round(startY + (maxY - startY) * eased));

      if (p < 1) {
        autoScrollRafRef.current = requestAnimationFrame(stepGlide);
      } else {
        cleanup();
      }
    }

    autoScrollRafRef.current = requestAnimationFrame(stepGlide);
  }, []);

  const handleReplayTop = useCallback(() => {
    cancelAutoScroll();
    if (finaleTimerRef.current) window.clearTimeout(finaleTimerRef.current);
    if (curtainPauseTimerRef.current) window.clearTimeout(curtainPauseTimerRef.current);
    if (replayRafRef.current) cancelAnimationFrame(replayRafRef.current);
    backgroundPausedRef.current = false;
    setIsCurtainOpaque(false);
    setFinaleGift(null);
    setShowThemeToggle(false);
    scrollProgressRef.current = 0;
    scrollVelocityRef.current = 0;
    autoScrollDoneRef.current = false;
    window.scrollTo({ top: 0, behavior: "instant" });
    replayRafRef.current = requestAnimationFrame(() => {
      replayRafRef.current = 0;
      window.scrollTo({ top: 0, behavior: "instant" });
      setReplayKey((k) => k + 1);
    });
  }, [cancelAutoScroll]);

  const launchBoxFinale = useCallback((selectedBox, origin) => {
    const now = Date.now();
    setFinaleGift(null);
    backgroundPausedRef.current = false;
    setIsCurtainOpaque(false);
    if (finaleTimerRef.current) window.clearTimeout(finaleTimerRef.current);
    if (curtainPauseTimerRef.current) window.clearTimeout(curtainPauseTimerRef.current);

    setConfettiBurst({
      id: now + Math.random(),
      boxId: selectedBox.id,
      x: origin?.x,
      y: origin?.y
    });

    finaleTimerRef.current = window.setTimeout(() => {
      setFinaleGift(selectedBox);
    }, 350);
    curtainPauseTimerRef.current = window.setTimeout(() => {
      backgroundPausedRef.current = true;
      setIsCurtainOpaque(true);
    }, 3320);
  }, []);

  const handleOpenBox = useCallback(
    async (boxId, origin) => {
      const prev = eventStateRef.current;
      const selectedBox = GIFT_BOXES.find((b) => b.id === boxId);
      if (!selectedBox) return { status: "error" };

      const alreadyOpened = prev.openedIds.includes(boxId);
      if (alreadyOpened) {
        launchBoxFinale(selectedBox, origin);
        return { status: "reopened" };
      }

      if (prev.openedIds.length > 0) {
        return { status: "already_claimed", claimedBoxId: prev.openedIds[0] };
      }

      if (claimingRef.current) {
        return { status: "busy" };
      }
      claimingRef.current = true;
      localClaimThisSessionRef.current = true;

      try {
        const res = await claimGlobalGiftBox(boxId, selectedBox);
        const now = Date.now();

        if (res?.ok) {
          const nextState = { openedIds: [boxId], lastOpenedAt: now };
          eventStateRef.current = nextState;
          try {
            window.localStorage.setItem(NEW_YEAR_STORAGE_KEY, JSON.stringify(nextState));
          } catch {
            // Ignore quota errors
          }
          setEventState(nextState);
          notifyGiftSelection(selectedBox, now);
          launchBoxFinale(selectedBox, origin);
          return { status: "opened" };
        }

        const existingId = Number(res?.boxId || 0);
        if (res?.alreadyClaimed && [1, 2, 3].includes(existingId)) {
          const synced = { openedIds: [existingId], lastOpenedAt: now };
          eventStateRef.current = synced;
          try {
            window.localStorage.setItem(NEW_YEAR_STORAGE_KEY, JSON.stringify(synced));
          } catch {
            // Ignore quota errors
          }
          setEventState(synced);
          return { status: "already_claimed", claimedBoxId: existingId };
        }

        return { status: "error" };
      } catch {
        return { status: "error" };
      } finally {
        claimingRef.current = false;
      }
    },
    [launchBoxFinale]
  );

  const handleCloseFinale = useCallback(() => {
    if (finaleTimerRef.current) window.clearTimeout(finaleTimerRef.current);
    if (curtainPauseTimerRef.current) window.clearTimeout(curtainPauseTimerRef.current);
    backgroundPausedRef.current = false;
    setIsCurtainOpaque(false);
    setFinaleGift(null);
  }, []);

  return (
    <main
      data-replay-key={replayKey}
      className="relative min-h-screen w-full"
      style={{
        background: "linear-gradient(180deg, #05120E 0%, #071A19 50%, #091124 100%)"
      }}
    >
      {/* Floating Emoji-Only Day / Night Toggle — fades in cleanly in the lower garden screen */}
      <div
        data-testid="theme-mode-toggle"
        role="group"
        aria-label="Gündüz ve Gece Modu"
        className={`select-none fixed top-3 right-3 sm:top-5 sm:right-6 z-40 inline-flex items-center gap-0.5 p-1 rounded-full bg-[#120D14]/90 border border-[#F6D28B]/35 shadow-[0_8px_22px_rgba(0,0,0,0.42)] transition-all duration-500 ${
          showThemeToggle
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 -translate-y-2 pointer-events-none"
        }`}
      >
        <button
          type="button"
          data-testid="mode-day-btn"
          aria-label="Gündüz modu"
          title="Gündüz modu"
          aria-pressed={themeMode === "day"}
          onClick={() => setThemeMode("day")}
          className={`inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full transition-colors cursor-pointer ${
            themeMode === "day"
              ? "bg-[#F6D28B]/95 shadow-sm"
              : "opacity-75 hover:opacity-100 hover:bg-white/10"
          }`}
        >
          <span aria-hidden="true" className="text-[15px] sm:text-[17px] leading-none">
            ☀️
          </span>
        </button>
        <button
          type="button"
          data-testid="mode-night-btn"
          aria-label="Gece modu"
          title="Gece modu"
          aria-pressed={themeMode === "night"}
          onClick={() => setThemeMode("night")}
          className={`inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full transition-colors cursor-pointer ${
            themeMode === "night"
              ? "bg-[#23325A] border border-[#F6D28B]/45 shadow-sm"
              : "opacity-75 hover:opacity-100 hover:bg-white/10"
          }`}
        >
          <span aria-hidden="true" className="text-[15px] sm:text-[17px] leading-none">
            🌙
          </span>
        </button>
      </div>

      {/* Fixed 60 FPS ambient golden fireflies / pollen, butterflies & scroll-reactive crimson rose petals */}
      <FireflyCanvas
        scrollProgressRef={scrollProgressRef}
        mouseRef={mouseRef}
        themeModeRef={themeModeRef}
        backgroundPausedRef={backgroundPausedRef}
      />
      <FallingPetalsCanvas
        scrollProgressRef={scrollProgressRef}
        scrollVelocityRef={scrollVelocityRef}
        backgroundPausedRef={backgroundPausedRef}
      />
      <ButterflyCanvas
        scrollProgressRef={scrollProgressRef}
        scrollVelocityRef={scrollVelocityRef}
        themeModeRef={themeModeRef}
        backgroundPausedRef={backgroundPausedRef}
      />
      <ConfettiCanvas burstSignal={confettiBurst} />
      <HolidayFinaleOverlay gift={finaleGift} onClose={handleCloseFinale} />

      {/* Section 1: Deep Night Rose Bouquet Emergence */}
      <HeroBouquet
        key={`hero-${replayKey}`}
        mouseRef={mouseRef}
        onIntroComplete={handleIntroComplete}
        backgroundPausedRef={backgroundPausedRef}
      />

      {/* Section 2: Sunrise / Moonlit Flower Garden + Overhead Yilbasi Gift Boxes */}
      <ParallaxGarden
        key={`garden-${replayKey}`}
        scrollProgressRef={scrollProgressRef}
        scrollVelocityRef={scrollVelocityRef}
        mouseRef={mouseRef}
        onReplayTop={handleReplayTop}
        eventState={eventState}
        onOpenBox={handleOpenBox}
        onGiftsVisibilityChange={setShowThemeToggle}
        themeMode={themeMode}
        themeModeRef={themeModeRef}
        backgroundPausedRef={backgroundPausedRef}
        isBackgroundPaused={isCurtainOpaque}
      />
    </main>
  );
}
