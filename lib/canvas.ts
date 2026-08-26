import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  NAME_PLATE,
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
  const { centerX, centerY, radius } = PHOTO_SLOT;

  // The template already bakes in the decorative ring around this circle;
  // clipping a little inside its outer edge keeps that ring visible as a
  // frame once the photo is drawn on top.
  ctx.save();
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  drawCover(ctx, photo, centerX - radius, centerY - radius, radius * 2);
  ctx.restore();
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

const HARD_MIN_FONT_SIZE = 13;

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

/** Traces a rounded-rect path manually — broader mobile Safari support than ctx.roundRect. */
function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

/**
 * The template bakes in a "SEES UNILAG" placeholder inside the name pill.
 * We paint over just that text with the pill's own color, then draw either
 * the attendee's name or a faint placeholder in its place — the pill's
 * border/shadow (part of the template art) is left untouched.
 */
function drawNamePlate(ctx: CanvasRenderingContext2D, name: string, fontFamily: string) {
  const { x, y, width, height, cornerRadius, fillColor, placeholder, placeholderColor } =
    NAME_PLATE;

  ctx.save();
  ctx.fillStyle = fillColor;
  roundedRectPath(ctx, x, y, width, height, cornerRadius);
  ctx.fill();
  ctx.restore();

  if (name) {
    drawName(ctx, name, fontFamily);
  } else {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = placeholderColor;
    ctx.font = `${NAME_TEXT.fontWeight} ${NAME_TEXT.minFontSize + 4}px ${fontFamily}`;
    ctx.fillText(placeholder, NAME_TEXT.centerX, NAME_TEXT.centerY);
  }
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

  drawNamePlate(ctx, name.trim(), fontFamily);
}
