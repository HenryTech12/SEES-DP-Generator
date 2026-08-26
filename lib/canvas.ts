import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  NAME_TEXT,
  PHOTO_SLOT,
} from "./template-config";
import type { PhotoSource } from "./image";

/** Draws `source` into the destination rect using object-fit: cover behavior. */
function drawCover(
  ctx: CanvasRenderingContext2D,
  source: PhotoSource,
  destX: number,
  destY: number,
  destSize: number
) {
  const { width: sw, height: sh } = source;
  const scale = Math.max(destSize / sw, destSize / sh);
  const cropW = destSize / scale;
  const cropH = destSize / scale;
  const cropX = (sw - cropW) / 2;
  const cropY = (sh - cropH) / 2;

  ctx.drawImage(
    source.image,
    cropX,
    cropY,
    cropW,
    cropH,
    destX,
    destY,
    destSize,
    destSize
  );
}

function drawPhoto(ctx: CanvasRenderingContext2D, photo: PhotoSource) {
  const { centerX, centerY, radius, ringColor, ringWidth } = PHOTO_SLOT;

  ctx.save();
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  drawCover(ctx, photo, centerX - radius, centerY - radius, radius * 2);
  ctx.restore();

  ctx.beginPath();
  ctx.arc(centerX, centerY, radius - ringWidth / 2, 0, Math.PI * 2);
  ctx.lineWidth = ringWidth;
  ctx.strokeStyle = ringColor;
  ctx.stroke();
}

/** Splits a long name into two roughly-balanced lines at a whitespace boundary. */
function splitIntoTwoLines(name: string): [string, string] {
  const spaceIndexes = [...name].reduce<number[]>((acc, ch, i) => {
    if (ch === " ") acc.push(i);
    return acc;
  }, []);

  if (spaceIndexes.length === 0) {
    const mid = Math.ceil(name.length / 2);
    return [name.slice(0, mid), name.slice(mid)];
  }

  const middle = name.length / 2;
  const splitAt = spaceIndexes.reduce((best, idx) =>
    Math.abs(idx - middle) < Math.abs(best - middle) ? idx : best
  );

  return [name.slice(0, splitAt).trim(), name.slice(splitAt + 1).trim()];
}

const HARD_MIN_FONT_SIZE = 20;

function fitFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  startSize: number,
  floorSize: number,
  fontFamily: string
): number {
  let size = startSize;
  ctx.font = `${NAME_TEXT.fontWeight} ${size}px ${fontFamily}`;
  while (ctx.measureText(text).width > maxWidth && size > floorSize) {
    size -= 2;
    ctx.font = `${NAME_TEXT.fontWeight} ${size}px ${fontFamily}`;
  }
  return size;
}

function drawName(ctx: CanvasRenderingContext2D, name: string, fontFamily: string) {
  const { centerX, centerY, maxWidth, maxFontSize, minFontSize, lineHeight, color } =
    NAME_TEXT;

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;

  const singleLineSize = fitFontSize(ctx, name, maxWidth, maxFontSize, minFontSize, fontFamily);
  ctx.font = `${NAME_TEXT.fontWeight} ${singleLineSize}px ${fontFamily}`;

  if (ctx.measureText(name).width <= maxWidth) {
    ctx.fillText(name, centerX, centerY);
    return;
  }

  // Name is still too wide even at the minimum single-line size: wrap to two lines.
  const [line1, line2] = splitIntoTwoLines(name);
  const size1 = fitFontSize(ctx, line1, maxWidth, minFontSize, HARD_MIN_FONT_SIZE, fontFamily);
  const size2 = fitFontSize(ctx, line2, maxWidth, minFontSize, HARD_MIN_FONT_SIZE, fontFamily);
  const size = Math.min(size1, size2);
  ctx.font = `${NAME_TEXT.fontWeight} ${size}px ${fontFamily}`;

  const gap = size * lineHeight;
  ctx.fillText(line1, centerX, centerY - gap / 2);
  ctx.fillText(line2, centerX, centerY + gap / 2);
}

export function drawDP(
  ctx: CanvasRenderingContext2D,
  template: HTMLImageElement,
  photo: PhotoSource | null,
  name: string,
  fontFamily: string = NAME_TEXT.fontFamily
) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.drawImage(template, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  if (photo) {
    drawPhoto(ctx, photo);
  }

  const trimmedName = name.trim();
  if (trimmedName) {
    drawName(ctx, trimmedName, fontFamily);
  }
}
