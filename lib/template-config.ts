/**
 * All layout numbers the composited DP depends on live here.
 * Swap TEMPLATE_IMAGE_SRC for a new design and update the coordinates below
 * to match it — nothing in the rendering code should need to change.
 *
 * Current coordinates were measured directly off the designer's flyer
 * (public/templates/lightup-template.jpg, native 1022x1280) by sampling
 * pixel colors to find the photo ring and the "SEES UNILAG" name plate.
 */

// Matches the template image's native resolution exactly, so it's drawn
// 1:1 with no upscale blur.
export const CANVAS_WIDTH = 1022;
export const CANVAS_HEIGHT = 1280;

export const TEMPLATE_IMAGE_SRC = "/templates/lightup-template.jpg";

// Circular frame the user's photo is cropped/centered into. The template
// already draws the decorative green-to-gold ring baked around this circle
// (outer radius ~199px) — the photo is clipped a little inside it (186px)
// so that ring stays visible as a frame around the photo.
export const PHOTO_SLOT = {
  centerX: 511,
  centerY: 368,
  radius: 186,
};

// The template bakes in a placeholder "SEES UNILAG" pill under
// "WILL BE ATTENDING". We paint over just that text with the same pill
// color, then draw the attendee's name in its place — the pill itself
// (border/shadow) stays part of the template art.
export const NAME_PLATE = {
  x: 278,
  y: 582,
  width: 472,
  height: 45,
  cornerRadius: 12,
  fillColor: "#c5fff1",
  placeholder: "Your name here",
  placeholderColor: "rgba(10, 35, 28, 0.35)",
};

export const NAME_TEXT = {
  centerX: NAME_PLATE.x + NAME_PLATE.width / 2,
  centerY: NAME_PLATE.y + NAME_PLATE.height / 2,
  maxWidth: NAME_PLATE.width - 48,
  maxFontSize: 32,
  minFontSize: 16,
  lineHeight: 1.05,
  fontWeight: 800,
  fontFamily: "var(--font-display), sans-serif",
  color: "#0a231c",
};
