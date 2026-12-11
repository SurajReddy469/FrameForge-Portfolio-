"use client";
/**
 * Camera director.
 *  - story mode: scroll position (transient.story) drives a spline path between
 *    scene shots, with waypoints that route around slabs, eased holds on each scene,
 *    damping and gentle pointer parallax.
 *  - explore mode: user-driven orbit / zoom / touch via camera-controls, with smooth
 *    transitions to floors and rooms and per-room orbit limits.
 */
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { CameraControls, CameraControlsImpl } from "@react-three/drei";
import * as THREE from "three";
import { FLOOR_SHOTS, ROOM_BY_ID, STORY, type Shot } from "@/lib/villa";
import { transient, useVilla } from "@/stores/useVilla";

export const controlsRef: { current: CameraControlsImpl | null } = { current: null };

const smooth = (x: number) => x * x * x * (x * (x * 6 - 15) + 10); // smootherstep
const HOLD = 0.32;
// scratch vectors reused every frame (module scope: no per-frame allocation)
const tmp = { p: new THREE.Vector3(), t: new THREE.Vector3(), a: new THREE.Vector3(), b: new THREE.Vector3(), right: new THREE.Vector3(), up: new THREE.Vector3() }; // share of each scene's scroll range where the camera rests

/** responsive adaptation: portrait screens pull exterior shots back and widen fov */
function adapt(shot: Shot, aspect: number, interior: boolean): Shot {
  if (aspect >= 1) return shot;
  const k = interior ? 1 : THREE.MathUtils.lerp(1.45, 1.1, aspect);
  const pos: [number, number, number] = [
    shot.target[0] + (shot.pos[0] - shot.target[0]) * k,
    shot.target[1] + (shot.pos[1] - shot.target[1]) * k,
    shot.target[2] + (shot.pos[2] - shot.target[2]) * k,
  ];
  return { pos, target: shot.target, fov: Math.min(shot.fov + (interior ? 14 : 10), 72) };
}

export function CameraController() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const mode = useVilla((s) => s.mode);
  const floor = useVilla((s) => s.floor);
  const activeRoom = useVilla((s) => s.activeRoom);
  const ref = useRef<CameraControlsImpl>(null);

  const aspect = size.width / Math.max(size.height, 1);

  // pre-build one spline per story transition
  const paths = useMemo(
    () =>
      STORY.slice(0, -1).map((sc, i) => {
        const next = STORY[i + 1];
        const pts = [sc.shot.pos, ...(sc.via ?? []), next.shot.pos].map((p) => new THREE.Vector3(...p));
        return new THREE.CatmullRomCurve3(pts, false, "centripetal");
      }),
    [],
  );

  const cur = useRef({ pos: new THREE.Vector3(), target: new THREE.Vector3(), fov: 38, init: false });
  const desiredFov = useRef(38);

  useEffect(() => {
    controlsRef.current = ref.current;
    return () => {
      controlsRef.current = null;
    };
  }, []);

  // sync story camera state when returning from explore mode
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    if (mode === "story") {
      c.enabled = false;
      c.getPosition(cur.current.pos);
      c.getTarget(cur.current.target);
      cur.current.fov = camera.fov;
      cur.current.init = true;
    } else {
      c.enabled = true;
    }
  }, [mode, camera]);

  // explore-mode destinations
  useEffect(() => {
    const c = ref.current;
    if (!c || mode !== "explore") return;
    const room = activeRoom ? ROOM_BY_ID[activeRoom] : null;
    const shot = adapt(room ? room.shot : FLOOR_SHOTS[floor], aspect, !!room?.interior);
    desiredFov.current = shot.fov;
    c.normalizeRotations();
    if (room) {
      const dx = shot.pos[0] - shot.target[0];
      const dz = shot.pos[2] - shot.target[2];
      const dist = Math.hypot(dx, shot.pos[1] - shot.target[1], dz);
      const az = Math.atan2(dx, dz);
      c.minAzimuthAngle = az - 0.95;
      c.maxAzimuthAngle = az + 0.95;
      c.minPolarAngle = 0.6;
      c.maxPolarAngle = 1.75;
      c.minDistance = 0.4;
      c.maxDistance = dist * 1.35;
    } else {
      c.minAzimuthAngle = -Infinity;
      c.maxAzimuthAngle = Infinity;
      c.minPolarAngle = 0.15;
      c.maxPolarAngle = 1.45;
      c.minDistance = 6;
      c.maxDistance = 90;
    }
    c.smoothTime = transient.reducedMotion ? 0.01 : 0.9;
    c.setLookAt(...shot.pos, ...shot.target, true);
  }, [mode, floor, activeRoom, aspect]);

  // explicit reset event (camera reset button)
  useEffect(() => {
    const onReset = () => {
      const s = useVilla.getState();
      if (s.mode !== "explore") return;
      const room = s.activeRoom ? ROOM_BY_ID[s.activeRoom] : null;
      const shot = adapt(room ? room.shot : FLOOR_SHOTS[s.floor], aspect, !!room?.interior);
      ref.current?.setLookAt(...shot.pos, ...shot.target, true);
    };
    window.addEventListener("villa:reset", onReset);
    return () => window.removeEventListener("villa:reset", onReset);
  }, [aspect]);

  useFrame((state, dt) => {
    const camera = state.camera as THREE.PerspectiveCamera;
    const c = ref.current;
    if (!c) return;
    if (mode === "story") {
      const n = STORY.length;
      const s = THREE.MathUtils.clamp(transient.story, 0, n - 1);
      const i = Math.min(Math.floor(s), n - 2);
      const f = s - i;
      const k = smooth(THREE.MathUtils.clamp((f - HOLD) / (1 - HOLD), 0, 1));
      const A = adapt(STORY[i].shot, aspect, !!STORY[i].room && STORY[i].room !== "pool");
      const B = adapt(STORY[i + 1].shot, aspect, !!STORY[i + 1].room && STORY[i + 1].room !== "pool");

      // position along the routed spline (portrait screens blend toward adapted endpoints)
      tmp.p.copy(paths[i].getPoint(k));
      tmp.a.set(...A.pos).sub(tmp.b.set(...STORY[i].shot.pos)).multiplyScalar(1 - k);
      tmp.p.add(tmp.a);
      tmp.a.set(...B.pos).sub(tmp.b.set(...STORY[i + 1].shot.pos)).multiplyScalar(k);
      tmp.p.add(tmp.a);
      tmp.t.set(...A.target).lerp(tmp.b.set(...B.target), k);
      desiredFov.current = THREE.MathUtils.lerp(A.fov, B.fov, k);

      // slow cinematic drift while resting on a scene
      if (!transient.reducedMotion) {
        const tm = state.clock.elapsedTime;
        const interior = !!STORY[i].room;
        const amp = interior ? 0.12 : 0.6;
        tmp.p.x += Math.sin(tm * 0.11) * amp;
        tmp.p.y += Math.sin(tm * 0.07) * amp * 0.3;
        // pointer parallax
        const cam = camera;
        tmp.right.setFromMatrixColumn(cam.matrixWorld, 0);
        tmp.up.setFromMatrixColumn(cam.matrixWorld, 1);
        const par = interior ? 0.18 : 0.9;
        tmp.p.addScaledVector(tmp.right, transient.pointer.x * par);
        tmp.p.addScaledVector(tmp.up, transient.pointer.y * par * 0.5);
      }

      if (!cur.current.init) {
        cur.current.pos.copy(tmp.p);
        cur.current.target.copy(tmp.t);
        cur.current.init = true;
      }
      const lambda = transient.reducedMotion ? 30 : 4.5;
      const a = 1 - Math.exp(-lambda * dt);
      cur.current.pos.lerp(tmp.p, a);
      cur.current.target.lerp(tmp.t, a);
      c.setLookAt(
        cur.current.pos.x,
        cur.current.pos.y,
        cur.current.pos.z,
        cur.current.target.x,
        cur.current.target.y,
        cur.current.target.z,
        false,
      );
    }
    // fov easing (both modes)
    const nf = THREE.MathUtils.damp(camera.fov, desiredFov.current, 3, dt);
    if (Math.abs(nf - camera.fov) > 0.01) {
      camera.fov = nf;
      camera.updateProjectionMatrix();
    }
  });

  return <CameraControls ref={ref} makeDefault enabled={false} dollyToCursor draggingSmoothTime={0.12} />;
}
