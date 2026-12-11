"use client";
/**
 * Infinity-pool water: multi-layered animated ripple normals, Schlick Fresnel sky
 * reflection, shallow lounge-ledge depth tinting, caustic shimmer by day and
 * underwater LED glow by night. Plus the overflow sheet and catch trough.
 */
import { memo, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { transient } from "@/stores/useVilla";

const vert = /* glsl */ `
  varying vec3 vWorld;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const frag = /* glsl */ `
  uniform float uTime;
  uniform float uNight;
  uniform float uFlow;
  uniform vec2 uSize;
  varying vec3 vWorld;
  varying vec2 vUv;

  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    f = f*f*(3.0-2.0*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
  }
  float height(vec2 p){
    float t = uTime;
    float h = noise(p*1.25 + vec2(t*0.32, t*0.2 + uFlow*t*2.4)) * 0.5;
    h += noise(p*3.0 - vec2(t*0.38, -t*0.28 + uFlow*t*1.2)) * 0.26;
    h += noise(p*6.8 + vec2(-t*0.55, t*0.46)) * 0.14;
    h += noise(p*13.0 + vec2(t*0.7, -t*0.5)) * 0.06;
    return h;
  }

  void main() {
    vec2 p = vWorld.xz;
    float e = 0.04;
    float h = height(p);
    vec3 n = normalize(vec3(
      height(p - vec2(e,0.)) - height(p + vec2(e,0.)),
      0.38,
      height(p - vec2(0.,e)) - height(p + vec2(0.,e))
    ));
    vec3 V = normalize(cameraPosition - vWorld);
    float fres = pow(1.0 - max(dot(n, V), 0.0), 4.5);
    fres = mix(0.04, 1.0, fres);

    // reflected sky
    vec3 R = reflect(-V, n);
    float up = clamp(R.y, 0.0, 1.0);
    vec3 skyDay = mix(vec3(0.84,0.89,0.93), vec3(0.32,0.55,0.82), pow(up, 0.55));
    vec3 skyNight = mix(vec3(0.06,0.07,0.10), vec3(0.012,0.018,0.036), up);
    vec3 sky = mix(skyDay, skyNight, uNight);

    // body colour: shallower over the east sun-shelf (x > 7.2, z < 11.4) and perimeter
    vec2 edge = min(vUv, 1.0 - vUv) * uSize;
    float d = clamp(min(edge.x, edge.y) / 1.5, 0.0, 1.0);
    float shelf = smoothstep(6.8, 7.6, vWorld.x) * (1.0 - smoothstep(11.0, 11.8, vWorld.z));
    d *= mix(1.0, 0.25, shelf);
    vec3 shallow = vec3(0.38, 0.77, 0.77);
    vec3 deep = vec3(0.04, 0.34, 0.43);
    vec3 body = mix(shallow, deep, d);

    // crisp caustics
    float c1 = sin((p.x + h*1.8)*3.2 + uTime*1.1) * sin((p.y - h*1.8)*3.5 - uTime*0.9);
    float c2 = sin((p.x*1.4 - h*1.5)*2.7 - uTime*0.8) * cos((p.y*1.3 + h*1.4)*2.9 + uTime*0.7);
    float c = pow(abs(c1 * 0.65 + c2 * 0.35), 4.5);
    body += c * 0.22 * (1.0 - uNight);

    // night: underwater LED glow concentrated along north wall niches
    float wallGlow = exp(-max(vWorld.z - 9.0, 0.0) * 0.45);
    vec3 glow = vec3(0.14, 0.78, 0.88) * (0.65 + 0.75 * wallGlow) + c * vec3(0.18, 0.5, 0.52);
    body = mix(body, glow * 0.82, uNight);

    // sun & moon glint
    vec3 L = normalize(vec3(0.55, 0.62, 0.56));
    float spec = pow(max(dot(R, L), 0.0), 260.0) * (1.0 - uNight) * 3.4;
    float moonSpec = pow(max(dot(R, normalize(vec3(-0.4, 0.7, -0.3))), 0.0), 160.0) * uNight * 0.45;

    // subtle weir crest shimmer when flowing
    float crest = uFlow * 0.14 * (0.5 + 0.5 * sin(p.x * 8.0 + uTime * 3.0));
    vec3 col = mix(body, sky, fres * 0.68) + spec + moonSpec + crest;
    gl_FragColor = vec4(col, 0.9);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function makeMat(size: [number, number], flow = 0) {
  return new THREE.ShaderMaterial({
    vertexShader: vert,
    fragmentShader: frag,
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uNight: { value: 0 },
      uFlow: { value: flow },
      uSize: { value: new THREE.Vector2(...size) },
    },
  });
}

export const PoolWater = memo(function PoolWater() {
  const main = useMemo(() => makeMat([18, 4.5]), []);
  const sheet = useMemo(() => makeMat([18, 0.6], 1), []);
  const trough = useMemo(() => makeMat([18, 0.7]), []);

  useFrame((_, dt) => {
    const step = transient.reducedMotion ? 0 : dt;
    for (const m of [main, sheet, trough]) {
      m.uniforms.uTime.value += step;
      m.uniforms.uNight.value = transient.nightMix;
    }
  });

  return (
    <group name="pool">
      <mesh material={main} rotation={[-Math.PI / 2, 0, 0]} position={[1, 0.36, 11.25]}>
        <planeGeometry args={[18, 4.5, 1, 1]} />
      </mesh>
      {/* overflow sheet over the weir */}
      <mesh material={sheet} position={[1, 0.0, 13.71]}>
        <planeGeometry args={[18.4, 0.7]} />
      </mesh>
      <mesh material={trough} rotation={[-Math.PI / 2, 0, 0]} position={[1, -0.15, 14.05]}>
        <planeGeometry args={[18.4, 0.7]} />
      </mesh>
    </group>
  );
});
