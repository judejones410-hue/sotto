import type * as Three from "three";

/**
 * The coin as a rigid body, so it moves like a thing with weight instead of a tween.
 *
 * State, all in the holder's frame (the frame of the current camera shot):
 *   q   orientation; the coin's faces point along its local y
 *   w   angular velocity, rad/s (axis = direction, speed = length)
 *   y   height above its resting place, with vy, under gravity
 *
 * While you hold it, it follows your pointer exactly (grab and turn). When you let go it keeps the
 * angular velocity you gave it and tumbles freely. As it slows, a restoring torque, like gravity on a
 * coin lying on a table, pulls whichever face is nearer back up; it is underdamped and the wobble
 * is made to precess, so the coin rattles round and settles the way a real one does. A toss
 * throws it up with a flip and it bounces when it lands.
 *
 * The three.js module is passed in so this file never imports it statically: the coin scene loads
 * three.js on demand, and this stays testable in Node.
 */

const G = 7.5; // gravity, scene units/s²
const BOUNCE = 0.32; // how much of the falling speed survives a landing
const K = 36; // restoring stiffness once the coin is slow
const SETTLE = 5; // rad/s: below this speed the restoring torque takes over
const PRECESS = 3; // rad/s: how fast the settling wobble runs round
const IDLE_SPIN = 0.06; // rad/s: the slow turn in its own plane when it is left alone
const MAX_SPIN = 32;

export type CoinBody = ReturnType<typeof createCoinBody>;

export function createCoinBody(THREE: typeof Three) {
  const q = new THREE.Quaternion();
  const w = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const n = new THREE.Vector3();
  const tilt = new THREE.Vector3();
  const torque = new THREE.Vector3();
  const step = new THREE.Quaternion();
  const axis = new THREE.Vector3();
  let held = false;
  let y = 0;
  let vy = 0;

  /** Rotates the coin by `angle` about `about` (a unit vector in the holder's frame). */
  const rotate = (about: Three.Vector3, angle: number) => {
    step.setFromAxisAngle(about, angle);
    q.premultiply(step).normalize();
  };

  return {
    q,
    w,
    get y() {
      return y;
    },
    get held() {
      return held;
    },

    grab() {
      held = true;
      w.set(0, 0, 0);
    },

    /** One pointer move while held: turn by `angle` about `about`, over `dt` seconds. */
    turn(about: Three.Vector3, angle: number, dt: number) {
      rotate(about, angle);
      // Smoothed, so the speed you let go at is the speed you were moving at, not one jittery frame.
      axis.copy(about).multiplyScalar(angle / Math.max(dt, 1 / 240));
      w.lerp(axis, 0.45);
    },

    /** Let go. `still` means the pointer had stopped before release, so the coin stops too. */
    release(still: boolean) {
      held = false;
      if (still) w.set(0, 0, 0);
      if (w.length() > MAX_SPIN) w.setLength(MAX_SPIN);
    },

    /** Throw it up at `speed`, adding a spin of `spin` rad/s about `about`. */
    toss(speed: number, about?: Three.Vector3, spin = 0) {
      held = false;
      vy = Math.max(vy, speed);
      if (about) w.addScaledVector(about, spin);
    },

    /** Starts the coin `height` above its place, tumbling at `spin`. */
    drop(height: number, spin: Three.Vector3) {
      y = height;
      vy = 0;
      w.copy(spin);
    },

    step(dt: number) {
      const airborne = y > 0 || vy > 0;
      if (airborne) {
        vy -= G * dt;
        y += vy * dt;
        if (y <= 0) {
          y = 0;
          // A hard landing bounces and scuffs off some spin; a soft one just stops.
          if (vy < -1.4) {
            vy = -vy * BOUNCE;
            w.multiplyScalar(0.72);
          } else vy = 0;
        }
      }

      if (!held) {
        n.set(0, 1, 0).applyQuaternion(q);
        const spin = w.dot(n);
        tilt.copy(w).addScaledVector(n, -spin); // the tumbling part, as opposed to the in-plane spin
        if (!airborne) {
          const speed = tilt.length();
          const give = 1 / (1 + (speed / SETTLE) ** 2); // ~0 while tumbling fast, 1 when slow
          // Pull the nearer face back up; the torque goes as sin(angle off flat).
          torque.crossVectors(n, n.y >= 0 ? up : axis.copy(up).negate()).multiplyScalar(K * give);
          tilt.addScaledVector(torque, dt);
          tilt.multiplyScalar(Math.exp(-(0.9 + 4.5 * give) * dt));
          // Run the wobble round the face, so it settles with the rattle of a coin, not a see-saw.
          tilt.applyAxisAngle(n, PRECESS * give * dt);
        } else tilt.multiplyScalar(Math.exp(-0.05 * dt));
        // In-plane spin slows toward a slow idle turn.
        const towards = IDLE_SPIN + (spin - IDLE_SPIN) * Math.exp(-(airborne ? 0.05 : 0.55) * dt);
        w.copy(tilt).addScaledVector(n, towards);
      }

      const speed = w.length();
      if (!held && speed > 1e-6) rotate(axis.copy(w).divideScalar(speed), speed * dt);
    },
  };
}
