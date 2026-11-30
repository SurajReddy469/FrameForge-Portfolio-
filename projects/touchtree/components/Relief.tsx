'use client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useTexture, Float } from '@react-three/drei';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
const ratio = 1705 / 922;
function Terrain({ aim }: { aim: { x: number; y: number } }) {
  const texture = useTexture('/atlas.webp'),
    group = useRef<THREE.Group>(null),
    invalidate = useThree((s) => s.invalidate);
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(2 * ratio, 2, 192, 104),
      p = g.attributes.position;
    const canvas = document.createElement('canvas');
    canvas.width = 193;
    canvas.height = 105;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(texture.image, 0, 0, 193, 105);
    const data = ctx.getImageData(0, 0, 193, 105).data;
    for (let i = 0; i < p.count; i++) {
      const r = data[i * 4],
        gg = data[i * 4 + 1],
        b = data[i * 4 + 2];
      const land = THREE.MathUtils.clamp((r - b + 7) / 85, 0, 1);
      p.setZ(i, land * (0.018 + (Math.max(r, gg, b) / 255) * 0.052));
    }
    g.computeVertexNormals();
    return g;
  }, [texture]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => {
    invalidate();
  }, [aim, invalidate]);
  useFrame(() => {
    if (!group.current) return;
    const targetX = -aim.y * 0.022,
      targetY = aim.x * 0.025;
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, targetX, 0.15);
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, targetY, 0.15);
    if (
      Math.abs(group.current.rotation.x - targetX) + Math.abs(group.current.rotation.y - targetY) >
      0.0002
    )
      invalidate();
  });
  return (
    <group ref={group}>
      <mesh geometry={geometry}>
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      <Float speed={1} rotationIntensity={0.08} floatIntensity={0.04}>
        <group position={[0.67, -0.7, 0.09]} scale={0.016}>
          <mesh rotation={[0, 0, -0.16]}>
            <coneGeometry args={[0.48, 1.5, 3]} />
            <meshStandardMaterial color="#fff3d0" />
          </mesh>
          <mesh position={[0, -0.72, 0]} scale={[1, 0.23, 0.35]}>
            <sphereGeometry args={[0.8, 8, 6]} />
            <meshStandardMaterial color="#795234" />
          </mesh>
        </group>
      </Float>
    </group>
  );
}
export default function Relief({
  aim,
  onLoss,
}: {
  aim: { x: number; y: number };
  onLoss: () => void;
}) {
  return (
    <Canvas
      frameloop="demand"
      orthographic
      camera={{ position: [0, 0, 5], near: 0.1, far: 10 }}
      dpr={[1, 1.4]}
      gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}
      onCreated={({ gl, camera, size }) => {
        const c = camera as THREE.OrthographicCamera;
        c.zoom = size.height / 2;
        c.updateProjectionMatrix();
        gl.domElement.addEventListener('webglcontextlost', onLoss, { once: true });
      }}
      fallback={null}
    >
      <Fit />
      <ambientLight intensity={1.7} />
      <directionalLight position={[-2, 4, 3]} intensity={2} />
      <Terrain aim={aim} />
    </Canvas>
  );
}
function Fit() {
  const { camera, size, invalidate } = useThree();
  useEffect(() => {
    (camera as THREE.OrthographicCamera).zoom = size.height / 2;
    camera.updateProjectionMatrix();
    invalidate();
  }, [size, camera, invalidate]);
  return null;
}
