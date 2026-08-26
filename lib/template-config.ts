/**
 * All layout numbers the composited DP depends on live here.
 * Swap TEMPLATE_IMAGE_SRC for the designer's final artwork and adjust
 * PHOTO_SLOT / NAME_TEXT to match its real coordinates — nothing in the
 * rendering code should need to change.
 */

// Final export size in pixels. Must match the template image's aspect ratio.
export const CANVAS_WIDTH = 1080;
export const CANVAS_HEIGHT = 1350;

// Background artwork drawn as the base layer, full-bleed. Placeholder until
// the designer delivers the final template.
export const TEMPLATE_IMAGE_SRC = "/templates/lightup-template.svg";

// Circular frame the user's photo is cropped/centered into.
export const PHOTO_SLOT = {
  centerX: 540,
  centerY: 560,
  radius: 324, // ~60% of CANVAS_WIDTH in diameter
  ringColor: "#5fe18c",
  ringWidth: 12,
};

// Name text drawn under the "WILL BE ATTENDING" line baked into the template.
export const NAME_TEXT = {
  centerX: 540,
  centerY: 1040,
  maxWidth: 920,
  maxFontSize: 88,
  minFontSize: 34,
  lineHeight: 1.05,
  fontWeight: 800,
  fontFamily: "var(--font-display), sans-serif",
  color: "#f4fff8",
};

// Optional foreground layer (e.g. a decorative ring/frame) drawn on top of
// the photo, once the designer provides a template with a true transparent
// photo cutout. Leave null until then.
export const TEMPLATE_OVERLAY_IMAGE_SRC: string | null = null;
