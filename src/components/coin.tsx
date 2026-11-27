"use client";

import { useEffect, useRef } from "react";
import { getMode, subscribeMode } from "@/lib/mode";
import { stage } from "@/lib/stage";
import { createCoinBody } from "@/lib/coin-physics";

/**
 * The coin scene: the full-bleed backdrop of the home dashboard.
 *
 * One struck coin, filmed close and lit from a low angle so its relief reads like carved stone
 * (after the slow, dark disc on primal-instinct.net). The camera never "pages"; it drifts between
 * a handful of framings ("shots"), chosen by whatever the dashboard is showing (stage.shot), and
 * steps the coin aside when the folio panel opens (stage.folio).
 *
 *   Hushed → dark graphite, almost stone, one raking light: you see the shape, not the detail.
 *   Aloud  → bright struck silver on paper.
 *
 * The face is engraved from a canvas: a ring of cells holding the dynamics marks (ppp … fff),
 * the motto round the edge, a five-line staff, and the wordmark. The coin is the logo.
 *
 * Motion comes from a small rigid-body simulation (src/lib/coin-physics.ts), not tweens:
 *   entry     it drops in tumbling, bounces, and rattles flat like a coin settling on a table
 *   grab      drag turns it freely in any direction, under your pointer; let go and it keeps
 *             the spin you gave it, so you can flip it over and over
 *   flick     a fast upward flick throws it; a tap tosses it end over end
 *   wheel     spins it in its own plane
 *   voice     switching tosses it while metal and light crossfade
 *   light     the key light slowly circles, and every few seconds a glint runs across the relief
 *
 * three.js is imported dynamically so it never weighs down the first paint.
 */

type Look = { metalness: number; roughness: number; env: number; key: number; color: [number, number, number] };

const LOOKS: Record<"aloud" | "hushed", Look> = {
  aloud: { metalness: 1, roughness: 0.3, env: 1.1, key: 2, color: [0.9, 0.9, 0.88] },
  hushed: { metalness: 0.6, roughness: 0.55, env: 0.16, key: 2.3, color: [0.12, 0.12, 0.13] },
};

/** A framing of the coin: its position, rotation (x: 0 = lying flat, π/2 = facing you) and size. */
type Shot = { pos: [number, number, number]; rot: [number, number, number]; scale: number };

const SHOTS: Shot[] = [
  { pos: [0.75, -0.35, 0], rot: [0.62, 0, 0.32], scale: 2.25 }, // lying back, filling the frame
  { pos: [-1.2, 1.1, 0.6], rot: [1.15, 0.22, -0.25], scale: 2.4 }, // close on the upper rim
  { pos: [0.55, 0.05, 1.1], rot: [1.38, -0.3, 0.12], scale: 1.75 }, // nearly face-on, the wordmark
  { pos: [1.5, -1.35, 0], rot: [0.32, 0, -0.55], scale: 3 }, // grazing light across the cells
  { pos: [0.3, 0.25, -0.3], rot: [0.9, 0.55, 0.6], scale: 1.6 }, // the whole coin, turned
];

/** Where the coin goes while the folio panel is open: left of centre, turned toward the panel. */
const FOLIO_SHOT: Shot = { pos: [-1.35, 0, 0], rot: [1.0, 0.35, 0], scale: 1.5 };

const MARKS = ["ppp", "pp", "p", "mp", "mf", "f", "ff", "fff", "sfz", "fp", "pp", "p", "mp", "mf", "f", "ff"];

/** Draws the engraving used as the bump map on both faces (white = raised). */
async function drawEmblem(size: number): Promise<HTMLCanvasElement> {
  try {
    await Promise.all([document.fonts.load(`300 italic ${size * 0.2}px Boska`), document.fonts.load(`700 italic ${size * 0.04}px Boska`)]);
  } catch {
    // Fall back to whatever serif is available.
  }
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const c = size / 2;
  const R = (r: number) => size * r;

  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, size, size);

  // Grain: tiny pits and specks so the field reads as worn metal, not plastic.
  for (let i = 0; i < 26000; i++) {
    ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.22})`;
    ctx.fillRect(Math.random() * size, Math.random() * size, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }

  ctx.strokeStyle = "#fff";
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const ring = (r: number, w: number) => {
    ctx.lineWidth = R(w);
    ctx.beginPath();
    ctx.arc(c, c, R(r), 0, Math.PI * 2);
    ctx.stroke();
  };

  // Outer band of cells, one dynamics mark in each.
  ring(0.485, 0.006);
  ring(0.4, 0.005);
  const cells = MARKS.length;
  for (let i = 0; i < cells; i++) {
    const a0 = (i / cells) * Math.PI * 2 - Math.PI / 2;
    ctx.lineWidth = R(0.004);
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(a0) * R(0.4), c + Math.sin(a0) * R(0.4));
    ctx.lineTo(c + Math.cos(a0) * R(0.485), c + Math.sin(a0) * R(0.485));
    ctx.stroke();

    const a = a0 + Math.PI / cells;
    ctx.save();
    ctx.translate(c + Math.cos(a) * R(0.443), c + Math.sin(a) * R(0.443));
    ctx.rotate(a + Math.PI / 2);
    ctx.font = `italic 700 ${R(0.045)}px Boska, "Bodoni 72", Didot, serif`;
    ctx.fillText(MARKS[i], 0, 0);
    ctx.restore();
  }

  // The motto, lettered round the inside of the band.
  ring(0.375, 0.003);
  const motto = [..."SOTTO VOCE · PAY HUSHED · PAY ALOUD · SOLANA · N°001 · "];
  ctx.font = `${R(0.026)}px "Fragment Mono", ui-monospace, monospace`;
  motto.forEach((ch, i) => {
    const a = (i / motto.length) * Math.PI * 2 - Math.PI / 2;
    ctx.save();
    ctx.translate(c + Math.cos(a) * R(0.35), c + Math.sin(a) * R(0.35));
    ctx.rotate(a + Math.PI / 2);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
  });
  ring(0.322, 0.004);

  // A five-line staff across the field, clipped to the inner circle.
  ctx.save();
  ctx.beginPath();
  ctx.arc(c, c, R(0.3), 0, Math.PI * 2);
  ctx.clip();
  ctx.lineWidth = R(0.0025);
  for (let i = -2; i <= 2; i++) {
    const y = c + R(0.002) + i * R(0.036);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }
  ctx.restore();

  // The wordmark, struck over the staff, with a clear margin cut round it.
  ctx.font = `italic 300 ${R(0.2)}px Boska, "Bodoni 72", Didot, serif`;
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  ctx.lineWidth = R(0.03);
  ctx.strokeText("Sotto", c - R(0.008), c + R(0.006));
  ctx.restore();
  ctx.fillText("Sotto", c - R(0.008), c + R(0.006));
  ctx.font = `${R(0.026)}px "Fragment Mono", ui-monospace, monospace`;
  ctx.fillText("pp  ·  ƒ", c, c + R(0.19));

  // Soften a touch so the bump reads as struck metal, not a sharp decal.
  const soft = document.createElement("canvas");
  soft.width = soft.height = size;
  const sctx = soft.getContext("2d")!;
  sctx.filter = `blur(${size * 0.0012}px)`;
  sctx.drawImage(canvas, 0, 0);
  return soft;
}

/** Vertical reeding for the coin's edge. */
function drawReeds(): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 4;
  const ctx = canvas.getContext("2d")!;
  for (let x = 0; x < 2048; x += 8) {
    const g = ctx.createLinearGradient(x, 0, x + 8, 0);
    g.addColorStop(0, "#000");
    g.addColorStop(0.5, "#fff");
    g.addColorStop(1, "#000");
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 8, 4);
  }
  return canvas;
}

export function Coin() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");
      if (disposed) return;

      // --- renderer, camera, light ----------------------------------------------------------
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = env;

      const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);
      const CAMERA_Z = 6;
      camera.position.set(0, 0, 9);

      // One low, raking key light does the drama; a cold rim separates the edge from the dark.
      const key = new THREE.DirectionalLight(0xfff4e6, LOOKS[getMode()].key);
      key.position.set(-6, 2.2, 0.9);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0xcfe3ee, 1.1);
      rim.position.set(4, -1.5, -3);
      scene.add(rim);
      scene.add(new THREE.HemisphereLight(0xffffff, 0x000000, 0.12));
      // The glint: a small hot light that runs across the face now and then.
      const glint = new THREE.PointLight(0xffffff, 0, 9, 2);
      scene.add(glint);

      // --- coin -----------------------------------------------------------------------------
      // Lathe profile (radius, height): recessed field, raised rim, rounded edge.
      const profile = [
        [0, 0.058], [0.86, 0.058], [0.88, 0.075], [0.9, 0.1], [0.975, 0.1], [0.996, 0.085],
        [1, 0.06], [1, -0.06], [0.996, -0.085], [0.975, -0.1], [0.9, -0.1], [0.88, -0.075],
        [0.86, -0.058], [0, -0.058],
      ].map(([x, y]) => new THREE.Vector2(x, y));
      const body = new THREE.LatheGeometry(profile, 220);

      const start = getMode();
      const look: Look = { ...LOOKS[start], color: [...LOOKS[start].color] };

      const reeds = new THREE.CanvasTexture(drawReeds());
      reeds.wrapS = THREE.RepeatWrapping;
      const material = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(...look.color),
        metalness: look.metalness,
        roughness: look.roughness,
        envMapIntensity: look.env,
        bumpMap: reeds,
        bumpScale: 1.2,
      });

      const emblem = new THREE.CanvasTexture(await drawEmblem(2048));
      if (disposed) return;
      emblem.anisotropy = renderer.capabilities.getMaxAnisotropy();
      const faceMaterial = material.clone();
      faceMaterial.bumpMap = emblem;
      faceMaterial.bumpScale = 4;

      const coin = new THREE.Group(); // the rigid body: its orientation comes from the physics
      coin.add(new THREE.Mesh(body, material));
      const faceGeo = new THREE.CircleGeometry(0.86, 160);
      const front = new THREE.Mesh(faceGeo, faceMaterial);
      front.position.y = 0.0585;
      front.rotation.x = -Math.PI / 2;
      const back = new THREE.Mesh(faceGeo, faceMaterial);
      back.position.y = -0.0585;
      back.rotation.x = Math.PI / 2;
      coin.add(front, back);

      const holder = new THREE.Group(); // the shot: position, tilt, size
      holder.add(coin);
      scene.add(holder);

      // --- sizing ---------------------------------------------------------------------------
      let aspect = 1;
      const resize = () => {
        const { width, height } = el.getBoundingClientRect();
        renderer.setSize(width, height, false);
        aspect = width / Math.max(1, height);
        camera.aspect = aspect;
        camera.updateProjectionMatrix();
      };
      const ro = new ResizeObserver(resize);
      ro.observe(el);
      resize();

      // --- the body, and your hand on it ----------------------------------------------------
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const physics = createCoinBody(THREE);
      const pointer = { x: 0, y: 0 };
      // Converts a direction on screen into the holder's frame, where the physics lives.
      const toHolder = new THREE.Quaternion();
      const local = (x: number, y: number, z: number) => {
        holder.getWorldQuaternion(toHolder).invert();
        return new THREE.Vector3(x, y, z).normalize().applyQuaternion(toHolder);
      };
      // A flick upward throws the coin; a tap tosses it end over end.
      const throwIt = (speed: number, spin: number) => {
        physics.toss(speed, local(1, 0, (Math.random() - 0.5) * 0.4), spin);
      };

      let drag: { x: number; y: number; at: number; last: number; moved: number; vy: number } | null = null;
      const onMove = (e: PointerEvent) => {
        pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
        if (!drag) return;
        const now = performance.now();
        const dx = e.clientX - drag.x;
        const dy = e.clientY - drag.y;
        const dist = Math.hypot(dx, dy);
        const dt = Math.max(1, now - drag.last) / 1000;
        if (dist > 0) {
          // Grab-and-turn, like rolling a ball under your hand: the coin turns about the axis
          // at right angles to the drag, by an amount that keeps the face under the pointer.
          physics.turn(local(dy, dx, 0), dist * (3.4 / Math.max(320, el.clientHeight * 0.55)), dt);
        }
        drag.vy = drag.vy * 0.5 + (dy / dt) * 0.5;
        drag.moved += dist;
        drag.x = e.clientX;
        drag.y = e.clientY;
        drag.last = now;
      };
      const onDown = (e: PointerEvent) => {
        const now = performance.now();
        drag = { x: e.clientX, y: e.clientY, at: now, last: now, moved: 0, vy: 0 };
        physics.grab();
        el.setPointerCapture(e.pointerId);
        el.dataset.dragging = "true";
      };
      const onUp = () => {
        if (!drag) return;
        const now = performance.now();
        const tap = drag.moved < 6 && now - drag.at < 300;
        const still = now - drag.last > 70; // you stopped before letting go
        physics.release(still);
        if (!reduced) {
          if (tap) throwIt(3, 15.7 * (Math.random() < 0.5 ? 1 : -1) * (0.9 + Math.random() * 0.25));
          else if (!still && drag.vy < -900) physics.toss(Math.min(4.2, 2.2 + (-drag.vy - 900) / 900));
        }
        drag = null;
        delete el.dataset.dragging;
      };
      const onWheel = (e: WheelEvent) => {
        const normal = new THREE.Vector3(0, 1, 0).applyQuaternion(physics.q);
        physics.w.addScaledVector(normal, Math.max(-1.2, Math.min(1.2, e.deltaY * 0.01)));
      };
      window.addEventListener("pointermove", onMove);
      el.addEventListener("pointerdown", onDown);
      el.addEventListener("pointerup", onUp);
      el.addEventListener("pointercancel", onUp);
      el.addEventListener("wheel", onWheel, { passive: true });

      // --- voice changes: the coin is tossed while metal and light crossfade ----------------
      let target = LOOKS[start];
      const unsubscribe = subscribeMode(() => {
        target = LOOKS[getMode()];
        if (!reduced && !physics.held) throwIt(3.2, 2 * Math.PI * 1.25);
      });

      // --- loop -----------------------------------------------------------------------------
      const easeOut = (x: number) => 1 - Math.pow(1 - x, 4);
      const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

      // Start on the first shot so there is no swoop from the origin, with the coin dropping in.
      const cur: Shot = { pos: [...SHOTS[0].pos], rot: [...SHOTS[0].rot], scale: SHOTS[0].scale };
      holder.rotation.set(...cur.rot);
      if (!reduced) physics.drop(3.2, local(6, 0, 2).multiplyScalar(Math.hypot(6, 2)));
      const enterStart = performance.now();
      const ENTER = 2200;

      let frame = 0;
      const clock = new THREE.Clock();
      const tick = () => {
        frame = requestAnimationFrame(tick);
        if (document.hidden) {
          clock.getDelta(); // don't let a hidden tab's gap become one huge physics step
          return;
        }
        const dt = Math.min(1 / 15, clock.getDelta());
        const t = clock.elapsedTime;
        const now = performance.now();

        // Entry: fade up from the dark and ease the camera in while the coin falls.
        const k = reduced ? 1 : Math.min(1, (now - enterStart) / ENTER);
        renderer.toneMappingExposure = lerp(0, 1.05, Math.min(1, k * 2.2));

        // Fixed small substeps: fast spins stay smooth and a slow device runs at true speed.
        const steps = Math.ceil(dt * 240);
        for (let i = 0; i < steps; i++) physics.step(dt / steps);
        coin.quaternion.copy(physics.q);

        // Material and light ease toward the current voice.
        const m = 0.05;
        look.metalness = lerp(look.metalness, target.metalness, m);
        look.roughness = lerp(look.roughness, target.roughness, m);
        look.env = lerp(look.env, target.env, m);
        look.key = lerp(look.key, target.key, m);
        look.color = look.color.map((c, i) => lerp(c, target.color[i], m)) as Look["color"];
        for (const mat of [material, faceMaterial]) {
          mat.metalness = look.metalness;
          mat.roughness = look.roughness;
          mat.envMapIntensity = look.env;
          mat.color.setRGB(...look.color);
        }
        key.intensity = look.key;

        // The key light circles slowly round the left, so shadows creep across the relief.
        const drift = reduced ? 0 : t;
        const a = Math.PI + Math.sin(drift * 0.16) * 0.75;
        key.position.set(Math.cos(a) * 6.4, 2.2 + Math.sin(drift * 0.11) * 1.4, 0.9 + Math.sin(a) * 1.5);

        // A glint runs across the face every nine seconds.
        const g = ((drift + 3) % 9) / 2.4;
        if (g < 1 && !reduced) {
          glint.position.set(lerp(-3.5, 3.5, g), cur.pos[1] + 0.9 - g * 0.8, 1.6);
          glint.intensity = Math.sin(Math.PI * g) * (target === LOOKS.hushed ? 26 : 14);
        } else glint.intensity = 0;

        // Drift toward the chosen shot. Narrow screens pull the coin in and shrink it a little.
        const want = stage.folio ? FOLIO_SHOT : SHOTS[stage.shot % SHOTS.length];
        const narrow = Math.min(1, Math.max(0.5, aspect / 1.6));
        const d = reduced ? 1 : 0.03;
        for (let i = 0; i < 3; i++) {
          cur.pos[i] = lerp(cur.pos[i], want.pos[i] * (i === 0 ? narrow : 1), d);
          cur.rot[i] = lerp(cur.rot[i], want.rot[i], d);
        }
        cur.scale = lerp(cur.scale, want.scale * (0.5 + 0.5 * narrow), d);

        holder.position.set(cur.pos[0], cur.pos[1] + Math.sin(drift * 0.4) * 0.03 + physics.y, cur.pos[2]);
        holder.rotation.set(cur.rot[0] + pointer.y * 0.05, cur.rot[1] + pointer.x * 0.07, cur.rot[2]);
        holder.scale.setScalar(cur.scale);
        camera.position.set(
          lerp(camera.position.x, pointer.x * 0.12, 0.04),
          lerp(camera.position.y, -pointer.y * 0.08, 0.04),
          lerp(9, CAMERA_Z, easeOut(k)),
        );
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
      };
      tick();

      cleanup = () => {
        cancelAnimationFrame(frame);
        unsubscribe();
        ro.disconnect();
        window.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerdown", onDown);
        el.removeEventListener("pointerup", onUp);
        el.removeEventListener("pointercancel", onUp);
        el.removeEventListener("wheel", onWheel);
        body.dispose();
        faceGeo.dispose();
        material.dispose();
        faceMaterial.dispose();
        emblem.dispose();
        reeds.dispose();
        env.dispose();
        pmrem.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return <div ref={host} className="console__scene" aria-hidden title="Grab the coin to spin it; flick or tap to toss it" />;
}
