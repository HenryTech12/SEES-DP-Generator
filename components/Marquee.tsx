const ITEMS = [
  "AUG 27 2026 · 09:00",
  "JELILI ADEBISI OMOTOLA HALL",
  "BEYOND INNOVATION: BRIDGING IDEAS TO IMPACT",
  "SEES UNILAG",
];

function Segment() {
  return (
    <span className="flex items-center gap-3 shrink-0">
      {ITEMS.map((item, i) => (
        <span key={i} className="flex items-center gap-3">
          <span className="text-mint/70">{item}</span>
          <span className="text-mintDim">/</span>
        </span>
      ))}
    </span>
  );
}

export default function Marquee() {
  return (
    <div className="w-full overflow-hidden border-y border-mintDim/30 bg-panel/60 py-2.5">
      <div className="flex w-max gap-3 whitespace-nowrap font-mono text-[11px] tracking-[0.15em] motion-safe:animate-marquee">
        <Segment />
        <Segment />
      </div>
    </div>
  );
}
