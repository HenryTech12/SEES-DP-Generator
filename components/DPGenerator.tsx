"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { drawDP } from "@/lib/canvas";
import { loadHtmlImage, loadPhotoFile, type PhotoSource } from "@/lib/image";
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  TEMPLATE_IMAGE_SRC,
} from "@/lib/template-config";

type PhotoStatus = "idle" | "loading" | "ready" | "error";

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

  const canDownload = photoStatus === "ready" && name.trim().length > 0;

  return (
    <div className="w-full max-w-md flex flex-col items-center gap-6">
      {/* Live preview */}
      <div
        className="w-full rounded-2xl overflow-hidden border border-mintDim/50 bg-panel shadow-[0_0_40px_-15px_rgba(95,225,140,0.35)] relative"
        style={{ aspectRatio: `${CANVAS_WIDTH} / ${CANVAS_HEIGHT}` }}
      >
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className="w-full h-full block"
        />

        {photoStatus === "loading" && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="flex items-center gap-2 text-sm text-white/90 bg-black/50 px-4 py-2 rounded-full">
              <span className="h-3 w-3 rounded-full border-2 border-mint border-t-transparent animate-spin motion-reduce:animate-none" />
              Adding your photo…
            </div>
          </div>
        )}

        {!templateImg && (
          <div className="absolute inset-0 flex items-center justify-center text-white/50 text-sm">
            Loading template…
          </div>
        )}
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
        className={`w-full rounded-xl border-2 border-dashed px-4 py-6 text-center cursor-pointer transition-colors motion-reduce:transition-none ${
          isDragging
            ? "border-mint bg-mint/10"
            : "border-mintDim/60 hover:border-mint/70"
        }`}
      >
        <p className="text-sm text-white/80">
          {photoStatus === "ready" ? "Photo added — tap to change it" : "Drag a photo here, or tap to choose one"}
        </p>
        <p className="text-xs text-white/40 mt-1">JPG or PNG, from your camera roll</p>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {errorMsg && <p className="text-sm text-red-400 -mt-3 w-full">{errorMsg}</p>}

      {/* Name input */}
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Your name"
        maxLength={60}
        className="w-full rounded-xl bg-panel border border-mintDim/50 px-4 py-3 text-base text-white placeholder-white/40 outline-none focus:border-mint focus:ring-2 focus:ring-mint/30 transition-colors motion-reduce:transition-none"
      />

      {/* Download */}
      <button
        onClick={handleDownload}
        disabled={!canDownload}
        className="w-full rounded-xl bg-mint text-ink font-display font-bold py-3 text-base disabled:opacity-40 disabled:cursor-not-allowed hover:bg-mint/90 active:scale-[0.99] transition motion-reduce:transition-none"
      >
        Download
      </button>

      {downloadedMsg && (
        <p className="text-sm text-mint text-center -mt-3">
          Downloaded! Share it and let&rsquo;s see you there.
        </p>
      )}
    </div>
  );
}
