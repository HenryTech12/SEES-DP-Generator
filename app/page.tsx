import DPGenerator from "@/components/DPGenerator";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center px-4 pb-16 pt-8 sm:pt-12">
      <header className="w-full max-w-md text-center mb-6 sm:mb-8">
        <p className="text-xs sm:text-sm tracking-[0.2em] text-mint/80 uppercase">
          SEES Unilag presents
        </p>
        <h1 className="text-lg sm:text-xl font-display font-bold text-white/90 mt-1">
          Lightup Conference 2.0 — DP Generator
        </h1>
      </header>

      <DPGenerator />
    </main>
  );
}
