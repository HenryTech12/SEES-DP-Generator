import DPGenerator from "@/components/DPGenerator";
import Marquee from "@/components/Marquee";

function ChipIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none">
      <rect x="7" y="7" width="10" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <rect x="10" y="10" width="4" height="4" rx="0.5" fill="currentColor" />
      <line x1="2" y1="9" x2="7" y2="9" stroke="currentColor" strokeWidth="1.5" />
      <line x1="2" y1="15" x2="7" y2="15" stroke="currentColor" strokeWidth="1.5" />
      <line x1="17" y1="9" x2="22" y2="9" stroke="currentColor" strokeWidth="1.5" />
      <line x1="17" y1="15" x2="22" y2="15" stroke="currentColor" strokeWidth="1.5" />
      <line x1="9" y1="2" x2="9" y2="7" stroke="currentColor" strokeWidth="1.5" />
      <line x1="15" y1="2" x2="15" y2="7" stroke="currentColor" strokeWidth="1.5" />
      <line x1="9" y1="17" x2="9" y2="22" stroke="currentColor" strokeWidth="1.5" />
      <line x1="15" y1="17" x2="15" y2="22" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center">
      <Marquee />

      <div className="flex w-full flex-1 flex-col items-center px-4 pb-16 pt-10 sm:pt-14">
        <header className="mb-9 flex w-full max-w-md flex-col items-center text-center motion-safe:animate-fade-up">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-mintDim/50 bg-panel/60 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-mint/80">
            <ChipIcon />
            SEES &middot; Unilag
          </span>

          <h1 className="mt-4 font-display text-3xl font-extrabold uppercase leading-tight tracking-tight sm:text-4xl">
            <span className="bg-gradient-to-b from-mintBright via-mint to-mintDim bg-clip-text text-transparent text-glow">
              Lightup Conference
            </span>{" "}
            <span className="text-gold">2.0</span>
          </h1>

          <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.25em] text-white/40">
            I&rsquo;ll-be-attending DP generator
          </p>
        </header>

        <DPGenerator />

        <footer className="mt-12 max-w-md text-center font-mono text-[10px] uppercase tracking-[0.2em] text-white/25">
          Runs entirely in your browser &middot; nothing is uploaded
        </footer>
      </div>
    </main>
  );
}
