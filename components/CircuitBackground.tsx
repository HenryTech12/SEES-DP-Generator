/**
 * Decorative full-viewport PCB-trace background. Pure SVG + CSS animation
 * (no JS), so prefers-reduced-motion in globals.css freezes it for free.
 * Sits behind all page content — purely atmospheric, never interactive.
 */

const STATIC_TRACES = [
  "M40,60 H260 V300 H120 V640",
  "M760,90 H520 V380 H700 V820",
  "M60,940 H320 V1220 H180 V1560",
  "M740,1460 H500 V1180 H660 V840",
  "M420,20 V240 H620 V480",
  "M0,700 H160 V920 H40",
  "M800,600 H600 V300",
  "M180,1700 V1480 H380",
];

const SIGNAL_TRACES = [
  { d: "M40,60 H260 V300 H120 V640", duration: "6.5s", delay: "0s" },
  { d: "M760,90 H520 V380 H700 V820", duration: "8s", delay: "1.2s" },
  { d: "M60,940 H320 V1220 H180 V1560", duration: "7.2s", delay: "2.4s" },
  { d: "M420,20 V240 H620 V480", duration: "5.5s", delay: "0.6s" },
  { d: "M800,600 H600 V300", duration: "6s", delay: "3s" },
];

const PADS = [
  [40, 60], [260, 60], [260, 300], [120, 300], [120, 640],
  [760, 90], [520, 90], [520, 380], [700, 380], [700, 820],
  [60, 940], [320, 940], [320, 1220], [180, 1220], [180, 1560],
  [420, 20], [420, 240], [620, 240], [620, 480],
  [800, 600], [600, 600], [600, 300],
];

export default function CircuitBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div className="absolute inset-0 blueprint-grid" />
      <svg
        className="absolute inset-0 h-full w-full opacity-70"
        viewBox="0 0 800 1600"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <defs>
          <linearGradient id="signal-gradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#5fe18c" stopOpacity="0" />
            <stop offset="50%" stopColor="#8ff5b4" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#5fe18c" stopOpacity="0" />
          </linearGradient>
        </defs>

        {STATIC_TRACES.map((d, i) => (
          <path
            key={i}
            d={d}
            stroke="#2f6b48"
            strokeOpacity="0.35"
            strokeWidth="1.5"
          />
        ))}

        {PADS.map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r="3.5" fill="#2f6b48" fillOpacity="0.45" />
        ))}

        {SIGNAL_TRACES.map((t, i) => (
          <path
            key={i}
            d={t.d}
            stroke="url(#signal-gradient)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="90 900"
            className="motion-safe:animate-trace-flow"
            style={{ animationDuration: t.duration, animationDelay: t.delay }}
          />
        ))}
      </svg>
    </div>
  );
}
