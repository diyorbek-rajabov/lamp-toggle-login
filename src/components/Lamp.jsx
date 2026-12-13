import { useEffect, useRef } from "react";
import {
  motion,
  animate,
  useMotionValue,
  useTransform,
  useReducedMotion,
} from "framer-motion";

/* ---------- Geometry (px) ---------- */
const W = 340; // lamp stage width
const H = 270; // lamp stage height
const CX = W / 2; // horizontal centre
const SHADE_W = 95;
const SHADE_H = 8;
const SHADE_TOP = 24;
const SHADE_BOTTOM = SHADE_TOP + SHADE_H;
const POLE_H = 190;
const BASE_W = 70;
const BASE_H = 8;
const BASE_TOP = SHADE_BOTTOM + POLE_H;
const FLOOR_Y = BASE_TOP + BASE_H;
const CONE_BOTTOM_W = 320;
const STRING_LEN = 55;
const PULL_THRESHOLD = 20;

const SPRING = { type: "spring", stiffness: 200, damping: 20 };

/* Tiny synthesized "click" so we don't need an audio file */
let audioCtx;
function playClick(turningOn) {
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(turningOn ? 1900 : 1500, t);
    osc.frequency.exponentialRampToValueAtTime(350, t + 0.03);
    gain.gain.setValueAtTime(0.06, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.06);
  } catch {
    /* audio is optional */
  }
}

export default function Lamp({ isOn, onToggle }) {
  const reduceMotion = useReducedMotion();

  /* One shared value drives every light element, so they flicker together */
  const glow = useMotionValue(0);

  /* String / bead motion */
  const pullY = useMotionValue(0);
  const swing = useMotionValue(0);
  const stringHeight = useTransform(pullY, (v) => STRING_LEN + v);
  const dragged = useRef(false);
  const busy = useRef(false);

  /* Light fade in (with flicker) / fade out */
  useEffect(() => {
    let controls;
    if (isOn) {
      controls = reduceMotion
        ? animate(glow, 1, { duration: 0.3, ease: "easeOut" })
        : animate(glow, [0, 0.7, 0.3, 0.85, 1], {
            duration: 0.6,
            times: [0, 0.1, 0.25, 0.42, 1],
            ease: "easeOut",
          });
    } else {
      controls = animate(glow, 0, {
        duration: reduceMotion ? 0.2 : 0.5,
        ease: "easeOut",
      });
    }
    return () => controls.stop();
  }, [isOn, reduceMotion, glow]);

  const toggle = () => {
    playClick(!isOn);
    onToggle();
  };

  const swingBead = () => {
    if (reduceMotion) return;
    animate(swing, [0, -8, 8, 0], { duration: 0.7, ease: "easeInOut" });
  };

  /* Click / keyboard: stretch down ~25px, toggle, spring back, swing */
  const pull = async () => {
    if (busy.current) return;
    busy.current = true;
    if (reduceMotion) {
      toggle();
    } else {
      await animate(pullY, 25, { duration: 0.12, ease: "easeOut" });
      toggle();
      animate(pullY, 0, SPRING);
      swingBead();
    }
    busy.current = false;
  };

  const handleDragEnd = () => {
    if (pullY.get() > PULL_THRESHOLD) toggle();
    animate(pullY, 0, SPRING);
    swingBead();
    // let the trailing native click event see the flag, then clear it
    setTimeout(() => (dragged.current = false), 0);
  };

  const handleClick = () => {
    if (dragged.current) return;
    pull();
  };

  const handleKey = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pull();
    }
  };

  const stringX = CX + SHADE_W / 2 - 3; // hangs from the shade's right edge
  const coneLeftPct = ((CONE_BOTTOM_W - SHADE_W) / 2 / CONE_BOTTOM_W) * 100;

  return (
    <div className="relative shrink-0" style={{ width: W, height: H }}>
      {/* Ambient warm wash over the whole scene, centred on the lamp */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute"
        style={{
          opacity: glow,
          width: 2000,
          height: 2000,
          left: CX - 1000,
          top: 130 - 1000,
          background:
            "radial-gradient(circle at center, rgba(120,95,40,0.35) 0%, rgba(90,72,30,0.15) 30%, transparent 60%)",
        }}
      />

      {/* Floor glow */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute rounded-[50%]"
        style={{
          opacity: glow,
          width: 440,
          height: 80,
          left: CX - 220,
          top: FLOOR_Y - 40,
          background:
            "radial-gradient(ellipse at center, rgba(255,205,120,0.45) 0%, rgba(255,190,100,0.15) 40%, transparent 70%)",
        }}
      />

      {/* Light cone: blur on the wrapper, clip-path on the child = soft edges */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute"
        style={{
          opacity: glow,
          width: CONE_BOTTOM_W,
          height: FLOOR_Y - SHADE_BOTTOM,
          left: CX - CONE_BOTTOM_W / 2,
          top: SHADE_BOTTOM - 2,
          filter: reduceMotion ? "blur(4px)" : "blur(6px)",
        }}
      >
        <div
          className="h-full w-full"
          style={{
            clipPath: `polygon(${coneLeftPct}% 0, ${100 - coneLeftPct}% 0, 100% 100%, 0 100%)`,
            background:
              "linear-gradient(to bottom, rgba(255,210,120,0.55), rgba(255,200,100,0.05))",
          }}
        />
      </motion.div>

      {/* Base shadow */}
      <div
        aria-hidden
        className="absolute rounded-[50%]"
        style={{
          width: 96,
          height: 10,
          left: CX - 48,
          top: FLOOR_Y - 4,
          background: "rgba(0,0,0,0.9)",
          filter: "blur(4px)",
        }}
      />

      {/* Pole */}
      <div
        className="absolute overflow-hidden"
        style={{
          width: 4,
          height: POLE_H,
          left: CX - 2,
          top: SHADE_BOTTOM,
          background: "#151517",
        }}
      >
        <motion.div
          className="h-full w-full"
          style={{
            opacity: glow,
            background:
              "linear-gradient(90deg, rgba(255,215,140,0.45), rgba(120,95,50,0.25) 50%, rgba(255,215,140,0.35))",
          }}
        />
      </div>

      {/* Base */}
      <div
        className="absolute overflow-hidden rounded-[50%]"
        style={{
          width: BASE_W,
          height: BASE_H,
          left: CX - BASE_W / 2,
          top: BASE_TOP,
          background: "#1a1a1c",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.04)",
        }}
      >
        <motion.div
          className="h-full w-full"
          style={{
            opacity: glow,
            background:
              "linear-gradient(to bottom, rgba(255,215,140,0.45), rgba(90,70,35,0.15))",
          }}
        />
      </div>

      {/* Shade */}
      <div
        className="absolute rounded-full"
        style={{
          width: SHADE_W,
          height: SHADE_H,
          left: CX - SHADE_W / 2,
          top: SHADE_TOP,
          background: "linear-gradient(to bottom, #26262a, #1c1c1e 45%, #141416)",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08)",
        }}
      />

      {/* Shade underside bulb glow */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute rounded-[50%]"
        style={{
          opacity: glow,
          width: SHADE_W - 14,
          height: 4,
          left: CX - (SHADE_W - 14) / 2,
          top: SHADE_BOTTOM - 2,
          background: "#fff6d5",
          boxShadow: "0 0 30px 10px rgba(255,214,120,0.8)",
        }}
      />

      {/* Pull string + bead (swings from its anchor point) */}
      <motion.div
        className="absolute"
        style={{
          left: stringX,
          top: SHADE_BOTTOM - 2,
          width: 0,
          rotate: swing,
          transformOrigin: "0 0",
          zIndex: 5,
        }}
      >
        {/* the string itself, with a wide invisible hit zone */}
        <motion.div
          onClick={handleClick}
          className="absolute cursor-pointer"
          style={{ left: -8, top: 0, width: 16, height: stringHeight }}
        >
          <div
            className="mx-auto h-full"
            style={{
              width: 1,
              background:
                "linear-gradient(to bottom, rgba(200,200,205,0.35), rgba(220,220,225,0.7))",
            }}
          />
        </motion.div>

        {/* draggable bead handle (bigger padded hit area) */}
        <motion.div
          role="switch"
          aria-checked={isOn}
          aria-label={isOn ? "Turn the lamp off" : "Turn the lamp on"}
          tabIndex={0}
          drag="y"
          dragConstraints={{ top: 0, bottom: 40 }}
          dragElastic={0.15}
          dragMomentum={false}
          onDragStart={() => (dragged.current = true)}
          onDragEnd={handleDragEnd}
          onClick={handleClick}
          onKeyDown={handleKey}
          className="absolute flex cursor-grab touch-none items-start justify-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[#d4a54a]/60 active:cursor-grabbing"
          style={{
            y: pullY,
            left: -14,
            top: STRING_LEN - 4,
            width: 28,
            height: 26,
            paddingTop: 4,
          }}
        >
          <div
            style={{
              width: 8,
              height: 12,
              borderRadius: 999,
              background:
                "radial-gradient(circle at 35% 30%, #ffe7a8 0%, #e8bb5c 30%, #d4a54a 55%, #8f6a22 100%)",
              boxShadow: isOn
                ? "0 0 8px rgba(255,200,100,0.6)"
                : "0 0 3px rgba(212,165,74,0.35)",
              transition: "box-shadow .5s ease",
            }}
          />
        </motion.div>
      </motion.div>
    </div>
  );
}
