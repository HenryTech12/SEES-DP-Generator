"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { drawDP } from "@/lib/canvas";
import { loadHtmlImage, loadPhotoFile, type PhotoSource } from "@/lib/image";
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  PHOTO_SLOT,
  TEMPLATE_IMAGE_SRC,
} from "@/lib/template-config";

type PhotoStatus = "idle" | "loading" | "ready" | "error";

// Photo slot expressed as a % overlay so the scan/loading rings line up with
// the circle the canvas actually draws into, straight from the same config.
const SLOT_STYLE = {
  left: `${((PHOTO_SLOT.centerX - PHOTO_SLOT.radius) / CANVAS_WIDTH) * 100}%`,
  top: `${((PHOTO_SLOT.centerY - PHOTO_SLOT.radius) / CANVAS_HEIGHT) * 100}%`,
  width: `${((PHOTO_SLOT.radius * 2) / CANVAS_WIDTH) * 100}%`,
  height: `${((PHOTO_SLOT.radius * 2) / CANVAS_HEIGHT) * 100}%`,
};

function UploadIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
      <path d="M12 15V4M12 4L7.5 8.5M12 4l4.5 4.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
      <path d="M5 13l4.5 4.5L19 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
      <path d="M12 4v11M12 15l-4-4M12 15l4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

type Step = 1 | 2 | 3;

function StepRail({ step }: { step: Step }) {
  const labels: [string, string, string] = ["Photo", "Name", "Download"];
  return (
    <div className="mb-5 flex w-full items-center font-mono text-[10px] uppercase tracking-[0.15em]">
      {labels.map((label, i) => {
        const n = (i + 1) as Step;
        const state = n < step ? "done" : n === step ? "active" : "upcoming";
        return (
          <div key={label} className="flex flex-1 items-center last:flex-none">
            <div className="flex items-center gap-1.5">
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full border transition-colors motion-reduce:transition-none ${
                  state === "done"
                    ? "border-mint bg-mint text-ink"
                    : state === "active"
                    ? "border-mint text-mint"
                    : "border-mintDim/50 text-white/30"
                }`}
              >
                {state === "done" ? <CheckIcon /> : <span className="text-[9px]">{n}</span>}
              </span>
              <span className={state === "upcoming" ? "text-white/30" : "text-white/80"}>{label}</span>
            </div>
            {i < labels.length - 1 && (
              <span
                className={`mx-2 h-px flex-1 ${n < step ? "bg-mint" : "bg-mintDim/40"}`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function DPGenerator() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [templateImg, setTemplateImg] = useState<HTMLImageElement | null>(null);
  const [photo, setPhoto] = useState<PhotoSource | null>(null);
  const [photoStatus, setPhotoStatus] = useState<PhotoStatus>("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [downloadedMsg, setDownloadedMsg] = useState(false);
  const [fontFamily, setFontFamily] = useState<string>("sans-serif");

  // Canvas's `font` property can't resolve CSS custom properties, so resolve
  // the actual font-family name next/font injected into --font-display once.
  useEffect(() => {
    const resolved = getComputedStyle(document.documentElement)
      .getPropertyValue("--font-display")
      .trim();
    if (resolved) setFontFamily(resolved);
  }, []);

  // Load the background template once.
  useEffect(() => {
    let cancelled = false;
    loadHtmlImage(TEMPLATE_IMAGE_SRC)
      .then((img) => {
        if (!cancelled) setTemplateImg(img);
      })
      .catch(() => {
        if (!cancelled) setErrorMsg("Couldn't load the conference template.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Redraw whenever the template, photo, or name changes.
  useEffect(() => {
    if (!templateImg || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    if (!ctx) return;

    let cancelled = false;
    document.fonts.ready.then(() => {
      if (!cancelled) drawDP(ctx, templateImg, photo, name, fontFamily);
    });
    return () => {
      cancelled = true;
    };
  }, [templateImg, photo, name, fontFamily]);

  // Fade the download confirmation out on its own after a few seconds.
  useEffect(() => {
    if (!downloadedMsg) return;
    const t = setTimeout(() => setDownloadedMsg(false), 5000);
    return () => clearTimeout(t);
  }, [downloadedMsg]);

  const handleFiles = useCallback((files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMsg("Please choose an image file.");
      setPhotoStatus("error");
      return;
    }

    setErrorMsg(null);
    setPhotoStatus("loading");
    setDownloadedMsg(false);

    loadPhotoFile(file)
      .then((source) => {
        setPhoto(source);
        setPhotoStatus("ready");
      })
      .catch(() => {
        setPhotoStatus("error");
        setErrorMsg("Couldn't read that photo. Try a different one.");
      });
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const handleDownload = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "lightup-conference-2.0-dp.png";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setDownloadedMsg(true);
    }, "image/png");
  }, []);

  const hasPhoto = photoStatus === "ready";
  const hasName = name.trim().length > 0;
  const canDownload = hasPhoto && hasName;
  const step: Step = !hasPhoto ? 1 : !hasName ? 2 : 3;

  return (
    <div className="w-full max-w-md motion-safe:animate-fade-up">
      {/* Gradient-bordered glass card */}
      <div className="rounded-[28px] bg-gradient-to-br from-mint/40 via-mintDim/20 to-gold/20 p-px shadow-[0_0_70px_-25px_rgba(95,225,140,0.5)]">
        <div className="rounded-[27px] bg-panel/70 p-5 backdrop-blur-xl sm:p-6">
          <StepRail step={step} />

          {/* Live preview */}
          <div className="relative">
            <div
              className="relative w-full overflow-hidden rounded-2xl border border-mintDim/40 bg-well"
              style={{ aspectRatio: `${CANVAS_WIDTH} / ${CANVAS_HEIGHT}` }}
            >
              <canvas
                ref={canvasRef}
                width={CANVAS_WIDTH}
                height={CANVAS_HEIGHT}
                className="block h-full w-full"
              />

              {/* Circular overlay aligned to the photo slot */}
              {photoStatus !== "ready" && templateImg && (
                <div
                  className="absolute overflow-hidden rounded-full"
                  style={SLOT_STYLE}
                >
                  {photoStatus === "loading" ? (
                    <div className="flex h-full w-full items-center justify-center bg-black/50 backdrop-blur-sm">
                      <span className="h-6 w-6 animate-spin rounded-full border-2 border-mint border-t-transparent motion-reduce:animate-none" />
                    </div>
                  ) : (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/20 motion-safe:animate-pulse-glow">
                      <div className="absolute inset-x-0 h-1/3 bg-gradient-to-b from-transparent via-mint/25 to-transparent motion-safe:animate-scan" />
                      <span className="rounded-full bg-black/40 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-white/80">
                        Add your photo
                      </span>
                    </div>
                  )}
                </div>
              )}

              {!templateImg && (
                <div className="absolute inset-0 shimmer-bg animate-shimmer" />
              )}
            </div>

            {/* Blueprint corner marks */}
            <span className="pointer-events-none absolute -top-2.5 left-3 rounded bg-panel px-1.5 font-mono text-[9px] tracking-widest text-mint/50">
              DP-2.0
            </span>
            <span className="pointer-events-none absolute -top-2.5 right-3 rounded bg-panel px-1.5 font-mono text-[9px] tracking-widest text-mint/50">
              {CANVAS_WIDTH}&times;{CANVAS_HEIGHT}
            </span>
          </div>

          {/* Upload */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={onDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") fileInputRef.current?.click();
            }}
            className={`mt-5 flex w-full cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed px-4 py-4 transition-colors motion-reduce:transition-none ${
              isDragging
                ? "border-mint bg-mint/10"
                : hasPhoto
                ? "border-mint/50 bg-mint/5"
                : "border-mintDim/60 hover:border-mint/70 hover:bg-mint/5"
            }`}
          >
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                hasPhoto ? "bg-mint text-ink" : "bg-mintDim/30 text-mint"
              }`}
            >
              {hasPhoto ? <CheckIcon /> : <UploadIcon />}
            </span>
            <span className="text-left">
              <span className="block text-sm text-white/85">
                {hasPhoto ? "Photo added — tap to change it" : "Drag a photo here, or tap to choose one"}
              </span>
              <span className="block font-mono text-[10px] uppercase tracking-widest text-white/35">
                JPG or PNG from your camera roll
              </span>
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
          </div>

          {errorMsg && <p className="mt-2 text-sm text-red-400">{errorMsg}</p>}

          {/* Name input */}
          <label className="mt-5 block">
            <span className="mb-1.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">
              <span>Your name</span>
              <span>{name.length}/60</span>
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ada Lovelace"
              maxLength={60}
              className="w-full rounded-xl border border-mintDim/50 bg-well px-4 py-3 text-base text-white placeholder-white/30 outline-none transition-colors focus:border-mint focus:ring-2 focus:ring-mint/30 motion-reduce:transition-none"
            />
          </label>

          {/* Download */}
          <button
            onClick={handleDownload}
            disabled={!canDownload}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-mint to-mintBright py-3.5 text-base font-display font-bold text-ink shadow-[0_8px_30px_-10px_rgba(95,225,140,0.7)] transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-35 disabled:shadow-none motion-reduce:transition-none"
          >
            <DownloadIcon />
            Download
          </button>

          <p
            className={`mt-3 text-center text-sm text-mint transition-opacity motion-reduce:transition-none ${
              downloadedMsg ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
            aria-hidden={!downloadedMsg}
          >
            Downloaded! Share it and let&rsquo;s see you there.
          </p>
        </div>
      </div>
    </div>
  );
}
