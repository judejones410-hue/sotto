/**
 * Shared, mutable state between the dashboard (DOM) and the WebGL coin scene.
 * The scene reads it every frame, so writing here never re-renders React.
 *
 *   shot   which camera shot of the coin to frame (index into SHOTS in coin.tsx)
 *   folio  the side panel is open, so the coin moves aside
 *   level  0–1 loudness of the score player, so the coin's light can breathe with it
 */
export const stage = { shot: 0, folio: false, level: 0 };
