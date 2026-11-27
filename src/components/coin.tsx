"use client";

import { useEffect, useRef } from "react";
import { getMode, subscribeMode } from "@/lib/mode";
import { onEntered } from "./use-mode";
import { stage } from "@/lib/stage";

/**
 * The coin is the logo and the doorway. It starts small and spinning in the intro slot, above the
 * wordmark. As the visitor scrolls (stage.open 0 → 1) it turns face-on, grows until its rim lines
 * up exactly with the DOM rim of the vault, and its face dissolves to reveal the sections inside.
 *
 *   Aloud  → mirror chrome. It reflects everything, like a public ledger.
 *   Hushed → frosted and iridescent, like the ice rock on daikifujita.com: you can tell
 *            something is there, but not what.
 *
 * Switching voice flips the coin over while the material crossfades. The coin tilts toward the
 * pointer, can be spun by dragging, bobs slowly, and stops rendering when off screen.
 *
 * three.js is imported dynamically so it never weighs down the first paint.
 */

type Look = { metalness: number; roughness: number; iridescence: number; clearcoat: number; color: [number, number, number] };

const LOOKS: Record<"aloud" | "hushed", Look> = {
  aloud: { metalness: 1, roughness: 0.12, iridescence: 0, clearcoat: 0.4, color: [0.92, 0.92, 0.9] },
  hushed: { metalness: 0.9, roughness: 0.42, iridescence: 1, clearcoat: 0, color: [0.5, 0.55, 0.6] },
};

/** Draws the emblem used as the bump map on both faces: an italic S inside a ring of text. */
async function drawEmblem(size: number): Promise<HTMLCanvasElement> {
  try {
    await document.fonts.load(`300 italic ${size * 0.25}px Boska`);
  } catch {
    // Fall back to whatever serif is available.
  }
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const c = size / 2;

  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = "#fff";
  ctx.strokeStyle = "#fff";

  // Inner rings.
  ctx.lineWidth = size * 0.006;
  for (const r of [0.47, 0.36]) {
    ctx.beginPath();
    ctx.arc(c, c, size * r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Lettering around the edge.
  const ring = "SOTTO VOCE · PAY HUSHED · PAY ALOUD · SOLANA · ";
  ctx.font = `${size * 0.042}px "Fragment Mono", ui-monospace, monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const letters = [...ring];
  letters.forEach((ch, i) => {
    const a = (i / letters.length) * Math.PI * 2 - Math.PI / 2;
    ctx.save();
    ctx.translate(c + Math.cos(a) * size * 0.415, c + Math.sin(a) * size * 0.415);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
  });

  // The wordmark, struck into the face: the coin is the logo.
  ctx.font = `italic 300 ${size * 0.25}px Boska, "Bodoni 72", Didot, serif`;
  ctx.fillText("Sotto", c - size * 0.01, c + size * 0.01);
  ctx.font = `${size * 0.032}px "Fragment Mono", ui-monospace, monospace`;
  ctx.fillText("pp  ·  N°001  ·  ƒ", c, c + size * 0.2);

  // Soften slightly so the bump reads as struck metal, not a sharp decal.
  const soft = document.createElement("canvas");
  soft.width = soft.height = size;
  const sctx = soft.getContext("2d")!;
  sctx.filter = `blur(${size * 0.0025}px)`;
  sctx.drawImage(canvas, 0, 0);
  return soft;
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

      // --- renderer, camera, environment --------------------------------------------------
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      const env = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
      scene.environment = env;

      const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
      camera.position.set(0, 0, 6.2);

      const key = new THREE.DirectionalLight(0xffffff, 1.6);
      key.position.set(-3, 4, 5);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0xcfe3ee, 1.2);
      rim.position.set(4, -2, -3);
      scene.add(rim);

      // --- coin ---------------------------------------------------------------------------
      // Lathe profile (radius, height): recessed face, raised rim, rounded edge.
      const profile = [
        [0, 0.058], [0.8, 0.058], [0.83, 0.075], [0.86, 0.1], [0.97, 0.1], [0.995, 0.085],
        [1, 0.06], [1, -0.06], [0.995, -0.085], [0.97, -0.1], [0.86, -0.1], [0.83, -0.075],
        [0.8, -0.058], [0, -0.058],
      ].map(([x, y]) => new THREE.Vector2(x, y));
      const body = new THREE.LatheGeometry(profile, 160);

      const start = getMode();
      const look = { ...LOOKS[start] };
      const material = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(...look.color),
        metalness: look.metalness,
        roughness: look.roughness,
        iridescence: look.iridescence,
        iridescenceIOR: 1.6,
        iridescenceThicknessRange: [180, 620],
        clearcoat: look.clearcoat,
        clearcoatRoughness: 0.1,
        envMapIntensity: 1.25,
        transparent: true,
      });

      const emblem = new THREE.CanvasTexture(await drawEmblem(1024));
      if (disposed) return;
      emblem.anisotropy = 8;
      const faceMaterial = material.clone();
      faceMaterial.bumpMap = emblem;
      faceMaterial.bumpScale = 3.2;

      const coin = new THREE.Group();
      coin.add(new THREE.Mesh(body, material));
      const faceGeo = new THREE.CircleGeometry(0.8, 128);
      const front = new THREE.Mesh(faceGeo, faceMaterial);
      front.position.y = 0.0585;
      front.rotation.x = -Math.PI / 2;
      const back = new THREE.Mesh(faceGeo, faceMaterial);
      back.position.y = -0.0585;
      back.rotation.x = Math.PI / 2;
      back.rotation.z = Math.PI; // so the S reads correctly when flipped
      coin.add(front, back);
      coin.rotation.x = Math.PI / 2; // face the camera

      const pivot = new THREE.Group(); // pointer tilt + drag spin
      const flip = new THREE.Group(); // voice flips
      flip.add(coin);
      pivot.add(flip);
      scene.add(pivot);

      // --- sizing ---------------------------------------------------------------------------
      const resize = () => {
        const { width, height } = el.getBoundingClientRect();
        renderer.setSize(width, height, false);
        camera.aspect = width / Math.max(1, height);
        camera.updateProjectionMatrix();
      };
      const ro = new ResizeObserver(resize);
      ro.observe(el);
      resize();

      // --- interaction ----------------------------------------------------------------------
      const pointer = { x: 0, y: 0 };
      let spin = 0; // extra Y rotation from dragging
      let spinVelocity = 0;
      let dragging = false;
      let lastX = 0;

      const onMove = (e: PointerEvent) => {
        pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
        if (dragging) {
          spinVelocity = (e.clientX - lastX) * 0.012;
          spin += spinVelocity;
          lastX = e.clientX;
        }
      };
      const onDown = (e: PointerEvent) => {
        dragging = true;
        lastX = e.clientX;
        el.setPointerCapture(e.pointerId);
      };
      const onUp = () => (dragging = false);
      window.addEventListener("pointermove", onMove);
      el.addEventListener("pointerdown", onDown);
      el.addEventListener("pointerup", onUp);
      el.addEventListener("pointercancel", onUp);

      // --- voice changes: flip + material crossfade --------------------------------------
      let flipFrom = 0;
      let flipTo = 0;
      let flipStart = -1;
      let target = LOOKS[start];
      const unsubscribe = subscribeMode(() => {
        target = LOOKS[getMode()];
        flipFrom = flip.rotation.x;
        flipTo = flipTo + Math.PI;
        flipStart = performance.now();
      });

      // --- entrance -------------------------------------------------------------------------
      let enterStart = -1;
      let entrance = 0.001;
      const offEntered = onEntered(() => (enterStart = performance.now() + 250));

      // --- loop -----------------------------------------------------------------------------
      let visible = true;
      const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
      io.observe(el);

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
      const easeOutBack = (x: number) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
      const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

      let frame = 0;
      const clock = new THREE.Clock();
      const tick = () => {
        frame = requestAnimationFrame(tick);
        if (!visible || document.hidden) return;
        const t = clock.getElapsedTime();
        const now = performance.now();

        // Entrance: grow from nothing with a full spin.
        if (enterStart > 0 && now >= enterStart) {
          const k = Math.min(1, (now - enterStart) / 1600);
          entrance = Math.max(0.001, easeOutBack(k));
          coin.rotation.z = (1 - easeInOut(k)) * Math.PI * 3;
        }

        // Flip on voice change.
        if (flipStart > 0) {
          const k = Math.min(1, (now - flipStart) / 1100);
          flip.rotation.x = lerp(flipFrom, flipTo, easeInOut(k));
          if (k === 1) flipStart = -1;
        }

        // Material eases toward the current voice.
        const m = 0.06;
        look.metalness = lerp(look.metalness, target.metalness, m);
        look.roughness = lerp(look.roughness, target.roughness, m);
        look.iridescence = lerp(look.iridescence, target.iridescence, m);
        look.clearcoat = lerp(look.clearcoat, target.clearcoat, m);
        look.color = look.color.map((c, i) => lerp(c, target.color[i], m)) as Look["color"];
        for (const mat of [material, faceMaterial]) {
          mat.metalness = look.metalness;
          mat.roughness = look.roughness;
          mat.iridescence = look.iridescence;
          mat.clearcoat = look.clearcoat;
          mat.color.setRGB(...look.color);
        }

        // Opening: 0 → 0.6 turn face-on, travel to the centre and grow to the vault rim;
        // 0.45 → 0.65 the struck face filters away; 0.6 → 0.85 the body fades as the DOM rim takes over.
        const open = stage.open;
        const grow = easeInOut(Math.min(1, open / 0.6));
        const faceGone = Math.min(1, Math.max(0, (open - 0.45) / 0.2));
        const bodyGone = Math.min(1, Math.max(0, (open - 0.6) / 0.25));
        if (bodyGone >= 1) {
          renderer.domElement.style.visibility = "hidden";
          return;
        }
        renderer.domElement.style.visibility = "";

        // Pixel → world conversion on the z = 0 plane.
        const { width: W, height: H } = el.getBoundingClientRect();
        const unit = (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z) / Math.max(1, H);
        const cx = lerp(stage.slotX, W / 2, grow);
        const cy = lerp(stage.slotY, H / 2, grow);
        const radius = lerp(stage.slotR, stage.D / 2, grow);
        pivot.position.set((cx - W / 2) * unit, -(cy - H / 2) * unit + (reduced ? 0 : Math.sin(t * 1.1) * 0.05 * (1 - grow)), 0);
        const size = radius * unit;

        // Drag inertia, idle drift and pointer tilt, all fading out as the coin opens.
        if (!dragging) {
          spinVelocity *= 0.94;
          spin += spinVelocity;
        }
        spin = lerp(spin, Math.round(spin / (Math.PI * 2)) * Math.PI * 2, 0.05 * grow);
        const idle = reduced ? 0 : t * 0.25;
        const loose = 1 - grow;
        pivot.rotation.y = lerp(pivot.rotation.y, (Math.sin(idle) * 0.5 + pointer.x * 0.45) * loose + spin, 0.08);
        pivot.rotation.x = lerp(pivot.rotation.x, pointer.y * 0.3 * loose, 0.08);
        coin.rotation.z = lerp(coin.rotation.z, 0, 0.1 * grow);

        faceMaterial.opacity = 1 - faceGone;
        material.opacity = 1 - bodyGone;
        front.visible = back.visible = faceGone < 1;

        pivot.scale.setScalar(Math.max(0.001, size * entrance));
        renderer.render(scene, camera);
      };
      tick();

      cleanup = () => {
        cancelAnimationFrame(frame);
        unsubscribe();
        offEntered();
        io.disconnect();
        ro.disconnect();
        window.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerdown", onDown);
        el.removeEventListener("pointerup", onUp);
        el.removeEventListener("pointercancel", onUp);
        body.dispose();
        faceGeo.dispose();
        material.dispose();
        faceMaterial.dispose();
        emblem.dispose();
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

  return <div ref={host} className="vault__canvas" aria-label="The Sotto coin. Drag to spin." role="img" />;
}
