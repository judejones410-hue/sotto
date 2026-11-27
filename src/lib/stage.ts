/**
 * Shared state between the scroll-driven vault (DOM) and the 3D coin (WebGL).
 * Plain mutable object, written by CoinVault on scroll/resize and read by the coin every frame,
 * so scrolling never triggers React renders.
 */
export const stage = {
  /** 0 = closed coin in the intro, 1 = coin fully open (sections showing inside). */
  open: 0,
  /** Centre and radius (px, viewport space) of the intro slot the closed coin sits in. */
  slotX: 0,
  slotY: 0,
  slotR: 140,
  /** Diameter (px) of the open coin, the same size as the DOM rim. */
  D: 700,
};
