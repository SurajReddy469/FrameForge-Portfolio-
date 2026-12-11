"use client";
/**
 * Day/night lighting rig. One animated value (transient.nightMix) drives the sun,
 * atmospheric sky dome with subtle cirrus clouds, fog, environment reflections,
 * stars and every emissive material.
 */
import { memo, useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, Stars } from "@react-three/drei";
import gsap from "gsap";
import * as THREE from "three";
import { transient, useVilla } from "@/stores/useVilla";
import { useMats } from "./kit";

const skyVert = /* glsl */ `
  varying vec3 vDir;
  void main(){
    vDir = normalize(position);
    vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_Position = p.xyww;
  }
`;
const skyFrag = /* glsl */ `
  uniform float uNight;
  uniform float uTime;
  uniform vec3 uSun;
  varying vec3 vDir;

  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    f = f*f*(3.0-2.0*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
  }
  float fbm(vec2 p){
    float v = 0.0, a = 0.5;
    for(int i=0;i<4;i++){ v += a*noise(p); p *= 2.03; a *= 0.5; }
    return v;
  }

  void main(){
    vec3 dir = normalize(vDir);
    float h = clamp(dir.y, -0.2, 1.0);
    vec3 dayZen = vec3(0.20, 0.44, 0.78);
    vec3 dayHor = vec3(0.83, 0.87, 0.90);
    vec3 nightZen = vec3(0.012, 0.016, 0.036);
    vec3 nightHor = vec3(0.095, 0.075, 0.082);
    float t = pow(max(h, 0.0), 0.46);
    vec3 day = mix(dayHor, dayZen, t);
    vec3 night = mix(nightHor, nightZen, pow(max(h,0.0), 0.35));

    // soft high-altitude cirrus clouds during daylight
    if (h > 0.03) {
      vec2 uv = dir.xz / (h + 0.18) * 1.4 + vec2(uTime * 0.004, uTime * 0.002);
      float cl = smoothstep(0.52, 0.82, fbm(uv));
      day = mix(day, vec3(0.98, 0.96, 0.92), cl * 0.34 * smoothstep(0.03, 0.25, h) * (1.0 - uNight));
    }

    vec3 col = mix(day, night, uNight);
    float s = max(dot(dir, normalize(uSun)), 0.0);
    col += vec3(1.0, 0.86, 0.62) * pow(s, 420.0) * 6.5 * (1.0 - uNight);
    col += vec3(1.0, 0.81, 0.56) * pow(s, 7.5) * 0.22 * (1.0 - uNight);
    // warm dusk band near the horizon at night
    col += vec3(0.26, 0.12, 0.06) * exp(-abs(h) * 14.0) * uNight;
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const SUN_DIR = new THREE.Vector3(0.55, 0.62, 0.56).normalize();

export const EnvironmentLighting = memo(function EnvironmentLighting({ quality }: { quality: "high" | "low" }) {
  const mats = useMats();
  const night = useVilla((s) => s.night);
  const scene = useThree((s) => s.scene);
  const sun = useRef<THREE.DirectionalLight>(null);
  const moon = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const stars = useRef<THREE.Points>(null);

  const skyMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: skyVert,
        fragmentShader: skyFrag,
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: { uNight: { value: 0 }, uTime: { value: 0 }, uSun: { value: SUN_DIR.clone() } },
      }),
    [],
  );

  const fog = useMemo(() => new THREE.FogExp2("#cfd9e0", 0.0024), []);
  const dayFog = useMemo(() => new THREE.Color("#ced8e0"), []);
  const nightFog = useMemo(() => new THREE.Color("#0b0c10"), []);

  useEffect(() => {
    scene.fog = fog;
    return () => {
      scene.fog = null;
    };
  }, [scene, fog]);

  // animate the day/night mix
  useEffect(() => {
    const tween = gsap.to(transient, {
      nightMix: night ? 1 : 0,
      duration: transient.reducedMotion ? 0.01 : 2.4,
      ease: "power2.inOut",
    });
    return () => {
      tween.kill();
    };
  }, [night]);

  useEffect(() => {
    const s = sun.current;
    if (!s) return;
    s.target.position.set(2, 0, 3);
    s.target.updateMatrixWorld();
  }, []);

  useFrame((_, dt) => {
    const n = transient.nightMix;
    const d = 1 - n;
    if (!transient.reducedMotion) skyMat.uniforms.uTime.value += dt;
    skyMat.uniforms.uNight.value = n;
    if (sun.current) sun.current.intensity = 3.9 * d;
    if (moon.current) moon.current.intensity = 0.38 * n;
    if (hemi.current) hemi.current.intensity = 0.48 * d + 0.09 * n;
    fog.color.copy(dayFog).lerp(nightFog, n);
    fog.density = 0.0024 + n * 0.004;
    scene.environmentIntensity = 0.78 * d + 0.14 * n;
    mats.glowWarm.emissiveIntensity = 0.38 * d + 2.4 * n;
    mats.led.emissiveIntensity = 0.06 * d + 6.2 * n;
    mats.uplight.emissiveIntensity = 8.2 * n;
    mats.fire.emissiveIntensity = 1.4 * d + 6.5 * n;
    mats.foliage.emissive.setRGB(0.35, 0.22, 0.1).multiplyScalar(0.14 * n);
    if (stars.current) {
      stars.current.visible = n > 0.35;
      stars.current.scale.setScalar(0.6 + 0.4 * n);
    }
  });

  const shadowSize = quality === "high" ? 2048 : 1024;

  return (
    <>
      <mesh material={skyMat} renderOrder={-1} frustumCulled={false}>
        <sphereGeometry args={[400, 32, 16]} />
      </mesh>
      <Stars ref={stars} radius={260} depth={60} count={2500} factor={6} fade speed={0} />
      <hemisphereLight ref={hemi} args={["#dfe9f2", "#bfb5a3", 0.55]} />
      <directionalLight
        ref={sun}
        position={SUN_DIR.clone().multiplyScalar(60).add(new THREE.Vector3(2, 0, 3))}
        color="#fff1dc"
        intensity={3.2}
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-camera-left={-36}
        shadow-camera-right={36}
        shadow-camera-top={36}
        shadow-camera-bottom={-36}
        shadow-camera-near={10}
        shadow-camera-far={140}
        shadow-bias={-0.00035}
        shadow-normalBias={0.025}
        shadow-radius={3}
      />
      <directionalLight ref={moon} position={[-30, 50, -20]} color="#8ea6d6" intensity={0} />
      {/* procedural studio sky environment for crisp PBR reflections */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.4} color="#dfe9f5" position={[0, 14, 0]} rotation-x={Math.PI / 2} scale={[45, 45, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#fff0dc" position={[22, 7, 22]} scale={[32, 9, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.95} color="#b9c6d4" position={[-22, 6, -12]} scale={[32, 9, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={6.5} color="#fff4e0" position={[18, 22, 16]} scale={4.5} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.75} color="#d8cfc0" position={[0, -2, 0]} rotation-x={-Math.PI / 2} scale={[60, 60, 1]} />
        <Lightformer form="rect" intensity={0.7} color="#6387a6" position={[0, 3, 28]} scale={[40, 4, 1]} target={[0, 0, 0]} />
      </Environment>
    </>
  );
});
