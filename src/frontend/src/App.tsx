import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

// ====== Types ======
interface FloatingHeart {
  id: number;
  x: number;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  rot: number;
  color: string;
}

interface Confetti {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  color: string;
  shape: "circle" | "rect" | "heart";
}

interface BokehDot {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
  color: string;
}

const HEART_COLORS = [
  "oklch(0.62 0.118 5)",
  "oklch(0.82 0.065 5)",
  "oklch(0.36 0.135 12)",
  "oklch(0.72 0.095 65)",
  "oklch(0.48 0.095 8)",
];

const CONFETTI_COLORS = [
  "#D86C7A",
  "#8B1F2D",
  "#C9A36A",
  "#F2B6BF",
  "#6B2E3A",
  "#F9EFEF",
  "#ff69b4",
  "#ffd700",
];

function generateHearts(count: number): FloatingHeart[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    size: 14 + Math.random() * 22,
    duration: 6 + Math.random() * 8,
    delay: Math.random() * 5,
    drift: (Math.random() - 0.5) * 80,
    rot: (Math.random() - 0.5) * 40,
    color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
  }));
}

function generateBokeh(count: number): BokehDot[] {
  const colors = [
    "oklch(0.62 0.118 5 / 0.5)",
    "oklch(0.82 0.065 5 / 0.4)",
    "oklch(0.72 0.095 65 / 0.45)",
    "oklch(0.48 0.095 8 / 0.35)",
    "oklch(0.94 0.022 5 / 0.5)",
  ];
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: 20 + Math.random() * 60,
    duration: 3 + Math.random() * 4,
    delay: Math.random() * 4,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));
}

function generateConfetti(count: number): Confetti[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: 30 + Math.random() * 40,
    y: 40 + Math.random() * 20,
    vx: (Math.random() - 0.5) * 300,
    vy: -(80 + Math.random() * 250),
    rot: Math.random() * 720,
    color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    shape: (["circle", "rect", "heart"] as const)[
      Math.floor(Math.random() * 3)
    ],
  }));
}

// ====== Sub-components ======

function HeartSVG({ color, size }: { color: string; size: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color}
    >
      <path d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z" />
    </svg>
  );
}

function FloatingHearts({ hearts }: { hearts: FloatingHeart[] }) {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-10">
      {hearts.map((h) => (
        <div
          key={h.id}
          className="absolute bottom-0"
          style={
            {
              left: `${h.x}%`,
              animation: `float-heart ${h.duration}s linear ${h.delay}s infinite`,
              "--drift": `${h.drift}px`,
              "--rot": `${h.rot}deg`,
            } as React.CSSProperties
          }
        >
          <HeartSVG color={h.color} size={h.size} />
        </div>
      ))}
    </div>
  );
}

function BokehLayer({ dots }: { dots: BokehDot[] }) {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {dots.map((d) => (
        <div
          key={d.id}
          className="absolute rounded-full blur-xl"
          style={{
            left: `${d.x}%`,
            top: `${d.y}%`,
            width: d.size,
            height: d.size,
            background: d.color,
            animation: `shimmer-bokeh ${d.duration}s ease-in-out ${d.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
}

function ConfettiBurst({
  pieces,
  show,
}: { pieces: Confetti[]; show: boolean }) {
  if (!show) return null;
  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {pieces.map((p) => (
        <motion.div
          key={p.id}
          className="absolute"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.shape === "rect" ? 10 : 12,
            height: p.shape === "rect" ? 6 : 12,
            background: p.shape === "heart" ? "transparent" : p.color,
            borderRadius:
              p.shape === "circle" ? "50%" : p.shape === "rect" ? 2 : 0,
          }}
          initial={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
          animate={{ opacity: 0, x: p.vx, y: p.vy, rotate: p.rot, scale: 0.3 }}
          transition={{ duration: 1.8, ease: "easeOut" }}
        >
          {p.shape === "heart" && <HeartSVG color={p.color} size={12} />}
        </motion.div>
      ))}
    </div>
  );
}

function KissMark() {
  return (
    <svg
      aria-hidden="true"
      width="80"
      height="50"
      viewBox="0 0 80 50"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-sm"
    >
      <path
        d="M10 22 C10 10, 25 4, 30 10 C33 14, 37 16, 40 14 C43 16, 47 14, 50 10 C55 4, 70 10, 70 22"
        fill="oklch(0.55 0.18 12)"
      />
      <path
        d="M32 12 C35 8, 40 10, 40 14 C40 10, 45 8, 48 12"
        fill="oklch(0.48 0.16 12)"
      />
      <ellipse cx="40" cy="32" rx="30" ry="14" fill="oklch(0.58 0.19 12)" />
      <ellipse
        cx="32"
        cy="26"
        rx="8"
        ry="3"
        fill="oklch(0.75 0.10 10 / 0.45)"
      />
      <path
        d="M10 22 Q40 26 70 22"
        stroke="oklch(0.42 0.15 12)"
        strokeWidth="1"
        fill="none"
      />
    </svg>
  );
}

function StringLights() {
  const lights = Array.from({ length: 18 }, (_, i) => i);
  const colors = [
    "#D86C7A",
    "#C9A36A",
    "#F2B6BF",
    "#8B1F2D",
    "#F9EFEF",
    "#C9A36A",
  ];
  return (
    <div
      className="absolute top-0 left-0 right-0 overflow-hidden pointer-events-none"
      style={{ height: 60 }}
    >
      <svg
        aria-hidden="true"
        width="100%"
        height="60"
        viewBox="0 0 1000 60"
        preserveAspectRatio="none"
      >
        <path
          d="M0 15 Q250 25 500 15 Q750 5 1000 15"
          stroke="oklch(0.36 0.135 12 / 0.6)"
          strokeWidth="1.5"
          fill="none"
        />
        {lights.map((i) => {
          const x = (i / (lights.length - 1)) * 1000;
          const y = 15 + Math.sin((i / (lights.length - 1)) * Math.PI) * 10;
          const color = colors[i % colors.length];
          return (
            <g key={i}>
              <line
                x1={x}
                y1={y}
                x2={x}
                y2={y + 10}
                stroke="oklch(0.36 0.135 12 / 0.5)"
                strokeWidth="1"
              />
              <ellipse
                cx={x}
                cy={y + 16}
                rx={5}
                ry={7}
                fill={color}
                style={{
                  filter: `drop-shadow(0 0 4px ${color})`,
                  animation: `string-light-flicker ${2 + (i % 3)}s ease-in-out ${i * 0.2}s infinite`,
                }}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function EnvelopeBody() {
  return (
    <>
      {/* Bottom fold lines */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg
          aria-hidden="true"
          width="100%"
          height="130"
          viewBox="0 0 320 130"
          preserveAspectRatio="none"
        >
          <polygon
            points="0,130 160,60 0,0"
            fill="oklch(0.84 0.032 8)"
            stroke="oklch(0.78 0.042 8 / 0.5)"
            strokeWidth="1"
          />
          <polygon
            points="320,130 160,60 320,0"
            fill="oklch(0.86 0.028 8)"
            stroke="oklch(0.78 0.042 8 / 0.5)"
            strokeWidth="1"
          />
          <polygon
            points="0,130 320,130 160,60"
            fill="oklch(0.90 0.026 6)"
            stroke="oklch(0.78 0.042 8 / 0.5)"
            strokeWidth="1"
          />
        </svg>
      </div>
      {/* Kiss mark */}
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{ paddingTop: 20 }}
      >
        <KissMark />
      </div>
    </>
  );
}

function Envelope({ onOpen }: { onOpen: () => void }) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      className="relative cursor-pointer select-none"
      style={{ width: 320, height: 230 }}
      onHoverStart={() => {
        setHovered(true);
      }}
      onHoverEnd={() => {
        setHovered(false);
      }}
      animate={
        hovered
          ? { y: -10, rotate: 1, scale: 1.02 }
          : { y: 0, rotate: 0, scale: 1 }
      }
      transition={{ type: "spring", stiffness: 200, damping: 20 }}
      onClick={onOpen}
      data-ocid="envelope.open_modal_button"
    >
      <div
        className="absolute inset-0 rounded-lg overflow-hidden"
        style={{
          background:
            "linear-gradient(145deg, oklch(0.94 0.022 5), oklch(0.88 0.038 5))",
          boxShadow: `0 ${hovered ? 24 : 16}px ${hovered ? 48 : 32}px oklch(0.36 0.135 12 / 0.3), 0 4px 8px oklch(0.20 0.020 15 / 0.2)`,
          border: "1px solid oklch(0.82 0.065 5 / 0.8)",
          transition: "box-shadow 0.3s ease",
        }}
      >
        <EnvelopeBody />

        {/* Top flap (sealed) */}
        <div className="absolute top-0 left-0 right-0">
          <svg
            aria-hidden="true"
            width="100%"
            height="100"
            viewBox="0 0 320 100"
            preserveAspectRatio="none"
          >
            <polygon
              points="0,0 320,0 160,90"
              fill="oklch(0.88 0.030 7)"
              stroke="oklch(0.78 0.042 8 / 0.5)"
              strokeWidth="1"
            />
            <line
              x1="0"
              y1="0"
              x2="160"
              y2="90"
              stroke="oklch(0.78 0.042 8 / 0.4)"
              strokeWidth="1"
            />
            <line
              x1="320"
              y1="0"
              x2="160"
              y2="90"
              stroke="oklch(0.78 0.042 8 / 0.4)"
              strokeWidth="1"
            />
          </svg>
        </div>
      </div>

      {/* Wax seal */}
      <div className="absolute left-1/2 -translate-x-1/2" style={{ top: 62 }}>
        <motion.div
          animate={{ scale: [1, 1.05, 1] }}
          transition={{
            duration: 2,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
        >
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center"
            style={{
              background:
                "radial-gradient(circle at 35% 35%, oklch(0.48 0.095 8), oklch(0.36 0.135 12) 60%, oklch(0.28 0.10 12))",
              boxShadow:
                "0 3px 12px oklch(0.20 0.020 15 / 0.5), inset 0 1px 3px oklch(0.55 0.08 10 / 0.3)",
            }}
          >
            <div
              className="w-12 h-12 rounded-full border-2 flex items-center justify-center"
              style={{ borderColor: "oklch(0.72 0.095 65 / 0.7)" }}
            >
              <span className="text-lg">💋</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* For You text */}
      <div className="absolute bottom-4 left-0 right-0 text-center">
        <span
          className="script-font text-2xl"
          style={{ color: "oklch(0.48 0.095 8)" }}
        >
          For You, PIchii ✨
        </span>
      </div>

      <AnimatePresence>
        {hovered && (
          <motion.div
            className="absolute inset-0 rounded-lg pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              boxShadow:
                "0 0 40px oklch(0.62 0.118 5 / 0.5), 0 0 80px oklch(0.72 0.095 65 / 0.2)",
            }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function EnvelopeOpening({ onDone }: { onDone: () => void }) {
  const doneRef = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!doneRef.current) {
        doneRef.current = true;
        onDone();
      }
    }, 1800);
    return () => {
      clearTimeout(timer);
    };
  }, [onDone]);

  return (
    <div className="relative" style={{ width: 320, height: 230 }}>
      <div
        className="absolute inset-0 rounded-lg overflow-hidden"
        style={{
          background:
            "linear-gradient(145deg, oklch(0.94 0.022 5), oklch(0.88 0.038 5))",
          boxShadow: "0 16px 32px oklch(0.36 0.135 12 / 0.3)",
          border: "1px solid oklch(0.82 0.065 5 / 0.8)",
        }}
      >
        {/* Side folds */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg
            aria-hidden="true"
            width="100%"
            height="130"
            viewBox="0 0 320 130"
            preserveAspectRatio="none"
          >
            <polygon points="0,130 160,60 0,0" fill="oklch(0.84 0.032 8)" />
            <polygon points="320,130 160,60 320,0" fill="oklch(0.86 0.028 8)" />
            <polygon points="0,130 320,130 160,60" fill="oklch(0.90 0.026 6)" />
          </svg>
        </div>

        {/* Animated flap opening */}
        <div
          className="absolute top-0 left-0 right-0 origin-top"
          style={{
            animation: "flap-open 0.8s ease-in forwards",
            transformStyle: "preserve-3d",
          }}
        >
          <svg
            aria-hidden="true"
            width="100%"
            height="100"
            viewBox="0 0 320 100"
            preserveAspectRatio="none"
          >
            <polygon points="0,0 320,0 160,90" fill="oklch(0.88 0.030 7)" />
          </svg>
        </div>

        {/* Letter peeking out */}
        <motion.div
          className="absolute left-4 right-4"
          initial={{ y: 60, opacity: 0 }}
          animate={{ y: -20, opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.8, ease: "easeOut" }}
        >
          <div
            className="rounded-sm h-20"
            style={{
              background: "oklch(0.97 0.008 5)",
              border: "1px solid oklch(0.88 0.038 5)",
              boxShadow: "0 4px 16px oklch(0.36 0.135 12 / 0.15)",
            }}
          />
        </motion.div>

        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ paddingTop: 20 }}
        >
          <KissMark />
        </div>
      </div>

      {/* Wax seal popping */}
      <motion.div
        className="absolute left-1/2 -translate-x-1/2"
        style={{ top: 62 }}
        initial={{ scale: 1, opacity: 1 }}
        animate={{ scale: [1, 1.4, 0], opacity: [1, 0.9, 0] }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center"
          style={{
            background:
              "radial-gradient(circle at 35% 35%, oklch(0.48 0.095 8), oklch(0.36 0.135 12) 60%, oklch(0.28 0.10 12))",
            boxShadow: "0 3px 12px oklch(0.20 0.020 15 / 0.5)",
          }}
        >
          <div
            className="w-12 h-12 rounded-full border-2 flex items-center justify-center"
            style={{ borderColor: "oklch(0.72 0.095 65 / 0.7)" }}
          >
            <span className="text-lg">💋</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// ====== Birthday Cake Component ======
const CANDLE_COUNT = 7; // represent 26 with label
const CANDLE_IDS = Array.from(
  { length: CANDLE_COUNT },
  (_, i) => `candle-${i}`,
);

function CandleFlame({ blown, index }: { blown: boolean; index: number }) {
  return (
    <AnimatePresence>
      {!blown ? (
        <motion.div
          key="flame"
          className="absolute -top-4 left-1/2 -translate-x-1/2"
          initial={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0, y: -10 }}
          transition={{ duration: 0.4, delay: index * 0.08 }}
        >
          <div
            style={{
              width: 8,
              height: 12,
              background:
                "radial-gradient(ellipse at 50% 80%, #ffd700, #ff8c00 50%, transparent)",
              borderRadius: "50% 50% 30% 30%",
              filter: "blur(0.5px)",
              boxShadow: "0 0 6px 2px rgba(255,200,0,0.7)",
              animation: `flicker-flame ${0.6 + Math.random() * 0.4}s ease-in-out infinite alternate`,
            }}
          />
        </motion.div>
      ) : (
        <motion.div
          key="smoke"
          className="absolute -top-5 left-1/2 -translate-x-1/2 text-xs"
          initial={{ opacity: 1, y: 0 }}
          animate={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.8, delay: index * 0.08 }}
        >
          💨
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function BirthdayCake() {
  const [blownMap, setBlownMap] = useState<Record<string, boolean>>(
    Object.fromEntries(CANDLE_IDS.map((id) => [id, false])),
  );
  const [naughtyVisible, setNaughtyVisible] = useState(false);
  const allBlown = CANDLE_IDS.every((id) => blownMap[id]);

  const handleBlow = useCallback(() => {
    // Blow candles out one by one with stagger
    CANDLE_IDS.forEach((id, i) => {
      setTimeout(() => {
        setBlownMap((prev) => ({ ...prev, [id]: true }));
      }, i * 120);
    });
    // Show naughty message after all blown
    setTimeout(
      () => {
        setNaughtyVisible(true);
      },
      CANDLE_COUNT * 120 + 600,
    );
  }, []);

  const handleRelight = useCallback(() => {
    setBlownMap(Object.fromEntries(CANDLE_IDS.map((id) => [id, false])));
    setNaughtyVisible(false);
  }, []);

  return (
    <div
      className="mt-8 flex flex-col items-center gap-4"
      data-ocid="cake.section"
    >
      <div
        className="text-center mb-2"
        style={{ color: "oklch(0.62 0.118 5)" }}
      >
        <div className="script-font text-2xl">Make a Wish, PIchii! 🎂</div>
        <div className="text-sm mt-1" style={{ color: "oklch(0.55 0.040 10)" }}>
          Blow out the candles!
        </div>
      </div>

      {/* Cake SVG */}
      <div className="relative flex flex-col items-center select-none">
        {/* Candles row */}
        <div className="flex gap-3 mb-1 relative">
          {CANDLE_IDS.map((id, i) => (
            <div key={id} className="relative flex flex-col items-center">
              <CandleFlame blown={blownMap[id]} index={i} />
              {/* Candle body */}
              <div
                style={{
                  width: 10,
                  height: 28,
                  background: `hsl(${(i * 51) % 360}, 70%, 70%)`,
                  borderRadius: "3px 3px 2px 2px",
                  boxShadow: "inset -2px 0 4px rgba(0,0,0,0.15)",
                }}
              />
              {/* Candle base */}
              <div
                style={{
                  width: 12,
                  height: 4,
                  background: "oklch(0.88 0.030 7)",
                  borderRadius: "0 0 3px 3px",
                }}
              />
            </div>
          ))}
        </div>

        {/* "26" label candle in center */}
        <div
          className="absolute -right-10 top-0 flex flex-col items-center"
          style={{ marginTop: "-4px" }}
        >
          <div
            className="font-bold text-xs px-1 rounded"
            style={{
              background: "oklch(0.62 0.118 5)",
              color: "white",
              fontSize: 9,
            }}
          >
            26!
          </div>
        </div>

        {/* Cake tiers */}
        <div className="flex flex-col items-center">
          {/* Top tier */}
          <div
            style={{
              width: 120,
              height: 36,
              background:
                "linear-gradient(180deg, oklch(0.92 0.040 355), oklch(0.85 0.060 355))",
              borderRadius: "8px 8px 0 0",
              border: "2px solid oklch(0.78 0.080 355)",
              borderBottom: "none",
              boxShadow: "inset 0 2px 8px oklch(0.95 0.020 355 / 0.6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 18,
            }}
          >
            🌹
          </div>
          {/* Frosting drip */}
          <div
            style={{
              width: 130,
              height: 10,
              background: "oklch(0.96 0.015 355)",
              borderRadius: "0 0 12px 12px",
              border: "2px solid oklch(0.88 0.040 355)",
              borderTop: "none",
              marginTop: -2,
            }}
          />
          {/* Bottom tier */}
          <div
            style={{
              width: 160,
              height: 48,
              background:
                "linear-gradient(180deg, oklch(0.88 0.065 5), oklch(0.78 0.090 5))",
              borderRadius: "6px 6px 0 0",
              border: "2px solid oklch(0.70 0.100 5)",
              borderBottom: "none",
              marginTop: 4,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              fontSize: 14,
            }}
          >
            <span>💕</span>
            <span
              style={{
                color: "oklch(0.36 0.135 12)",
                fontWeight: 700,
                fontSize: 11,
                fontFamily: "serif",
              }}
            >
              PIchii
            </span>
            <span>💕</span>
          </div>
          {/* Plate */}
          <div
            style={{
              width: 180,
              height: 14,
              background:
                "linear-gradient(180deg, oklch(0.92 0.025 60), oklch(0.82 0.040 60))",
              borderRadius: "0 0 80px 80px",
              border: "2px solid oklch(0.75 0.055 60)",
              borderTop: "none",
            }}
          />
        </div>
      </div>

      {/* Blow / Re-light buttons */}
      <div className="flex gap-3 mt-2">
        {!allBlown ? (
          <motion.button
            type="button"
            onClick={handleBlow}
            className="px-6 py-3 rounded-full font-semibold text-sm tracking-wide"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.62 0.118 5), oklch(0.36 0.135 12))",
              color: "oklch(0.97 0.010 5)",
              boxShadow: "0 4px 16px oklch(0.36 0.135 12 / 0.4)",
            }}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.96 }}
            data-ocid="cake.primary_button"
          >
            Blow the Candles 🎂
          </motion.button>
        ) : (
          <motion.button
            type="button"
            onClick={handleRelight}
            className="px-5 py-2 rounded-full font-medium text-sm"
            style={{
              background: "oklch(0.94 0.022 5)",
              color: "oklch(0.36 0.135 12)",
              border: "1px solid oklch(0.78 0.042 8 / 0.5)",
            }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            data-ocid="cake.secondary_button"
          >
            Re-light 🕯️
          </motion.button>
        )}
      </div>

      {/* Naughty message */}
      <AnimatePresence>
        {naughtyVisible && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ type: "spring", stiffness: 200, damping: 18 }}
            className="text-center px-4 py-3 rounded-2xl"
            style={{
              background: "oklch(0.95 0.030 355 / 0.8)",
              border: "1px solid oklch(0.78 0.080 355 / 0.6)",
              maxWidth: 320,
            }}
            data-ocid="cake.success_state"
          >
            <div className="text-2xl mb-1">😏🎂</div>
            <p
              className="italic font-semibold text-base"
              style={{ color: "oklch(0.48 0.130 355)" }}
            >
              &ldquo;IM gonna blow my fav cake tommorow hehehe&rdquo;
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function LoveLetter({ onReplay }: { onReplay: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 60, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, ease: [0.34, 1.56, 0.64, 1] }}
      className="w-full max-w-2xl mx-auto"
      data-ocid="letter.card"
    >
      <div
        className="rounded-2xl overflow-hidden"
        style={{
          background: "oklch(0.97 0.008 5)",
          boxShadow:
            "0 24px 64px oklch(0.36 0.135 12 / 0.25), 0 8px 24px oklch(0.36 0.135 12 / 0.12)",
          border: "1px solid oklch(0.88 0.038 5)",
        }}
      >
        {/* Letter header */}
        <div
          className="px-8 pt-8 pb-6 text-center"
          style={{ borderBottom: "2px solid oklch(0.82 0.065 5 / 0.5)" }}
        >
          <div
            className="script-font text-4xl mb-1"
            style={{ color: "oklch(0.62 0.118 5)" }}
          >
            A Love Letter
          </div>
          <div
            className="text-sm tracking-widest uppercase"
            style={{ color: "oklch(0.72 0.095 65)" }}
          >
            ✦ For PIchii ✦
          </div>
        </div>

        {/* Letter body */}
        <div className="px-8 py-6 lined-paper relative">
          {/* Pink margin line */}
          <div
            className="absolute top-0 bottom-0"
            style={{
              left: 48,
              width: 2,
              background: "oklch(0.82 0.065 5 / 0.45)",
            }}
          />

          <div className="pl-8 relative z-10">
            <h1
              className="serif-font font-bold text-2xl md:text-3xl mb-5 leading-tight"
              style={{ color: "oklch(0.36 0.135 12)" }}
            >
              Happyy 26&apos;th pichiii san ❤️❤️❤️
            </h1>

            <div
              className="letter-text space-y-5"
              style={{ color: "oklch(0.25 0.025 12)" }}
            >
              <p>
                Its pichiii day today ! From always loving south indian food to
                loving a south indian guy , manifestation does work , universe
                gave me my best southindian snack for life now ❤️ I mean i feel
                having a bite now n then .....
              </p>

              <p>
                Pichi , I love doing everything and anything with you and I mean
                it . When i go home i just sit like that for sometime , because
                my clothes smell like you , its more than a drug{" "}
                <strong>NOT EVEN KIDDING.</strong>
              </p>

              <p>
                Pichii I LOVE the person YOU are ; extremely kind{" "}
                <span
                  className="italic"
                  style={{ color: "oklch(0.48 0.095 8)" }}
                >
                  ( but still makes me pay for fortune kookie )
                </span>
                , giving{" "}
                <span
                  className="italic"
                  style={{ color: "oklch(0.48 0.095 8)" }}
                >
                  ( my progress on weighing machine says it all )
                </span>
                , strict{" "}
                <span
                  className="italic"
                  style={{ color: "oklch(0.48 0.095 8)" }}
                >
                  ( be like keeps us both in check &amp; order but behaves like
                  papppa )
                </span>
                , always learning &amp; thriving{" "}
                <span
                  className="italic"
                  style={{ color: "oklch(0.48 0.095 8)" }}
                >
                  ( &amp; teaching me hundresds of stuff too, hot ass nigaaa )
                </span>
                , chatgpt{" "}
                <span
                  className="italic"
                  style={{ color: "oklch(0.48 0.095 8)" }}
                >
                  ( the way you explain everything in detail and articulate
                  muahhhh )
                </span>
                , lawfully good boyfie hai mera ye and how did if forgot to add
                fashionitaaa best dressed man wherever i go and the best dressed
                man i have ever seen and who genuinley takes interest in fashion{" "}
                <strong>JACKPOT OR WHOT</strong>
              </p>

              <p>
                Im so into you that even small things remind me of you and i
                wish to stay like that ; i dont mind people calling me mad if im
                staring at hide n seek buisciuit and making sexy faces because
                they dont know im thinking about doing bad things to my babay 🙈
              </p>

              <p>
                THANKYOU uncle , aunty and universe for giving me this boy , who
                makes my day <strong>100x amazing</strong> just by exisiting ,
                helps in reducing stress by <strong>100x</strong> just by
                hugging me and heals me <strong>10000x</strong> by kissing me
                like he just melted in my mouth .
              </p>

              <p
                className="font-semibold"
                style={{ color: "oklch(0.36 0.135 12)" }}
              >
                Im fucking grateful for your existence 🌹
              </p>

              <div className="pt-4 pb-2">
                <p className="mb-4" style={{ color: "oklch(0.36 0.135 12)" }}>
                  Happy birthday again love 💕
                </p>
                <div
                  className="script-font text-3xl"
                  style={{ color: "oklch(0.62 0.118 5)" }}
                >
                  Always yours, forever &amp; ever ❤️
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Letter footer */}
        <div
          className="px-8 py-5 flex items-center justify-between"
          style={{ background: "oklch(0.94 0.022 5)" }}
        >
          <div
            className="script-font text-xl"
            style={{ color: "oklch(0.48 0.095 8)" }}
          >
            26th Birthday Special 🎂
          </div>
          <button
            type="button"
            onClick={onReplay}
            className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all"
            style={{
              background: "oklch(0.36 0.135 12)",
              color: "oklch(0.96 0.010 5)",
              boxShadow: "0 2px 12px oklch(0.36 0.135 12 / 0.3)",
            }}
            data-ocid="letter.replay.button"
          >
            💌 Open Again
          </button>
        </div>
      </div>

      {/* Birthday Cake Section */}
      <div
        className="mt-6 rounded-2xl px-8 pb-8 pt-6"
        style={{
          background: "oklch(0.97 0.008 5)",
          boxShadow: "0 8px 32px oklch(0.36 0.135 12 / 0.12)",
          border: "1px solid oklch(0.88 0.038 5)",
        }}
      >
        <BirthdayCake />
      </div>
    </motion.div>
  );
}

type Stage = "sealed" | "opening" | "revealed";

export default function App() {
  const [stage, setStage] = useState<Stage>("sealed");
  const [hearts] = useState(() => generateHearts(15));
  const [bokeh] = useState(() => generateBokeh(20));
  const [confetti, setConfetti] = useState<Confetti[]>([]);
  const [showConfetti, setShowConfetti] = useState(false);

  const handleOpen = useCallback(() => {
    if (stage === "sealed") {
      setStage("opening");
    }
  }, [stage]);

  const handleOpenDone = useCallback(() => {
    const pieces = generateConfetti(60);
    setConfetti(pieces);
    setShowConfetti(true);
    setStage("revealed");
    setTimeout(() => {
      setShowConfetti(false);
    }, 2200);
  }, []);

  const handleReplay = useCallback(() => {
    setStage("sealed");
  }, []);

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "oklch(0.97 0.008 5)" }}
    >
      {/* HEADER */}
      <header
        className="relative z-30 py-3 px-6 flex items-center gap-3"
        style={{
          background: "oklch(0.95 0.018 6)",
          borderBottom: "1px solid oklch(0.88 0.030 7)",
          boxShadow: "0 2px 8px oklch(0.36 0.135 12 / 0.08)",
        }}
      >
        <span className="text-2xl">💗</span>
        <div>
          <div
            className="serif-font font-bold text-base tracking-wide"
            style={{ color: "oklch(0.36 0.135 12)" }}
          >
            HAPPY BIRTHDAY
          </div>
          <div
            className="script-font text-lg leading-none"
            style={{ color: "oklch(0.62 0.118 5)" }}
          >
            My Love!
          </div>
        </div>
        <nav className="ml-auto flex gap-4">
          <a
            href="#hero"
            className="text-sm font-medium"
            style={{ color: "oklch(0.48 0.095 8)" }}
            data-ocid="nav.our_story.link"
          >
            Our Story
          </a>
          <a
            href="#letter"
            className="text-sm font-medium"
            style={{ color: "oklch(0.48 0.095 8)" }}
            data-ocid="nav.the_message.link"
          >
            The Message
          </a>
        </nav>
      </header>

      {/* HERO */}
      <main id="hero" className="flex-1 relative overflow-hidden">
        {/* Background */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(160deg, oklch(0.36 0.135 12) 0%, oklch(0.42 0.115 10) 30%, oklch(0.52 0.095 8) 60%, oklch(0.62 0.085 8) 80%, oklch(0.48 0.095 8) 100%)",
          }}
        />

        <BokehLayer dots={bokeh} />
        <StringLights />
        <FloatingHearts hearts={hearts} />
        <ConfettiBurst pieces={confetti} show={showConfetti} />

        {/* Rose corner decorations */}
        <div
          className="absolute bottom-0 left-0 text-7xl opacity-60 select-none pointer-events-none"
          style={{ transform: "rotate(-15deg) translate(-10px, 10px)" }}
        >
          🌹
        </div>
        <div
          className="absolute bottom-0 right-0 text-7xl opacity-60 select-none pointer-events-none"
          style={{ transform: "rotate(15deg) translate(10px, 10px)" }}
        >
          🌹
        </div>
        <div
          className="absolute bottom-4 left-16 text-5xl opacity-40 select-none pointer-events-none"
          style={{ transform: "rotate(-8deg)" }}
        >
          🌸
        </div>
        <div
          className="absolute bottom-4 right-16 text-5xl opacity-40 select-none pointer-events-none"
          style={{ transform: "rotate(8deg)" }}
        >
          🌸
        </div>

        {/* Center content */}
        <div className="relative z-20 flex flex-col items-center justify-center min-h-[calc(100vh-60px)] px-4 py-16 gap-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-center"
          >
            <div
              className="script-font text-4xl md:text-5xl mb-2"
              style={{
                color: "oklch(0.92 0.040 55)",
                textShadow: "0 2px 12px oklch(0.20 0.020 15 / 0.4)",
              }}
            >
              Happy 26th Birthday
            </div>
            <div
              className="serif-font font-bold text-5xl md:text-7xl"
              style={{
                color: "oklch(0.97 0.010 5)",
                textShadow: "0 4px 24px oklch(0.20 0.020 15 / 0.5)",
              }}
            >
              PIchii 🎂
            </div>
            <div
              className="mt-3 text-lg"
              style={{ color: "oklch(0.85 0.040 6)" }}
            >
              ✨ A little something just for you ✨
            </div>
          </motion.div>

          <div id="letter">
            <AnimatePresence mode="wait">
              {stage === "sealed" && (
                <motion.div
                  key="sealed"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9, y: -20 }}
                  transition={{ duration: 0.5 }}
                  className="flex flex-col items-center gap-6"
                >
                  <Envelope onOpen={handleOpen} />
                  <motion.button
                    type="button"
                    onClick={handleOpen}
                    className="px-8 py-4 rounded-full font-semibold text-base tracking-wide"
                    style={{
                      background:
                        "linear-gradient(135deg, oklch(0.62 0.118 5), oklch(0.36 0.135 12))",
                      color: "oklch(0.97 0.010 5)",
                      boxShadow:
                        "0 4px 20px oklch(0.36 0.135 12 / 0.5), 0 0 0 2px oklch(0.72 0.095 65 / 0.4)",
                    }}
                    whileHover={{
                      scale: 1.05,
                      boxShadow:
                        "0 8px 32px oklch(0.36 0.135 12 / 0.6), 0 0 0 3px oklch(0.72 0.095 65 / 0.5)",
                    }}
                    whileTap={{ scale: 0.97 }}
                    data-ocid="envelope.primary_button"
                  >
                    Click to Open Your Birthday Love Letter 💋
                  </motion.button>
                </motion.div>
              )}

              {stage === "opening" && (
                <motion.div
                  key="opening"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center"
                >
                  <EnvelopeOpening onDone={handleOpenDone} />
                </motion.div>
              )}

              {stage === "revealed" && (
                <motion.div
                  key="revealed"
                  className="w-full px-4"
                  style={{ maxWidth: 680 }}
                >
                  <LoveLetter onReplay={handleReplay} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer
        className="relative z-30 py-5 px-6 text-center"
        style={{
          background: "oklch(0.95 0.018 6)",
          borderTop: "1px solid oklch(0.88 0.030 7)",
        }}
      >
        <p
          className="serif-font text-lg font-medium mb-1"
          style={{ color: "oklch(0.36 0.135 12)" }}
        >
          Happy Birthday, PIchii ❤️
        </p>
        <p className="text-xs" style={{ color: "oklch(0.55 0.040 10)" }}>
          © {new Date().getFullYear()}. Built with{" "}
          <span style={{ color: "oklch(0.62 0.118 5)" }}>♥</span> using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: "oklch(0.48 0.095 8)",
              textDecoration: "underline",
            }}
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
