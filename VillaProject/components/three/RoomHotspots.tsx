"use client";
/**
 * Explore-mode interaction layer: invisible room volumes that light up with a fine
 * champagne outline on hover, plus labelled hotspots. Click either to fly in.
 */
import { memo, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { LEVEL, ROOMS, type FloorId } from "@/lib/villa";

const FLOOR_VOLUMES: { id: Exclude<FloorId, "exterior">; rect: [number, number, number, number]; y: [number, number] }[] = [
  { id: "ground", rect: [-10, -5, 14, 6], y: [LEVEL.FL0, LEVEL.FL1 - 0.4] },
  { id: "first", rect: [-2, -5, 14, 3.5], y: [LEVEL.FL1, LEVEL.ROOF] },
];
import { useVilla } from "@/stores/useVilla";

function Volume({
  rect,
  y,
  hovered,
  onHover,
  onSelect,
}: {
  rect: [number, number, number, number];
  y: [number, number];
  hovered: boolean;
  onHover: (on: boolean) => void;
  onSelect: () => void;
}) {
  const [x0, z0, x1, z1] = rect;
  const [y0, y1] = y;
  const fill = useRef<THREE.MeshBasicMaterial>(null);
  const line = useRef<THREE.LineBasicMaterial>(null);

  const { geo, edges } = useMemo(() => {
    const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
    return { geo: g, edges: new THREE.EdgesGeometry(g) };
  }, [x0, x1, y0, y1, z0, z1]);

  useFrame((_, dt) => {
    const t = hovered ? 1 : 0;
    if (fill.current) fill.current.opacity = THREE.MathUtils.damp(fill.current.opacity, t * 0.14, 10, dt);
    if (line.current) line.current.opacity = THREE.MathUtils.damp(line.current.opacity, 0.12 + t * 0.88, 10, dt);
  });

  return (
    <group position={[(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]}>
      <mesh
        geometry={geo}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(true);
          document.body.dataset.cursor = "view";
        }}
        onPointerOut={() => {
          onHover(false);
          delete document.body.dataset.cursor;
        }}
        onClick={(e) => {
          e.stopPropagation();
          delete document.body.dataset.cursor;
          onSelect();
        }}
      >
        <meshBasicMaterial ref={fill} color="#B69B74" transparent opacity={0} depthWrite={false} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial ref={line} color="#E9D7B8" transparent opacity={0.12} depthWrite={false} />
      </lineSegments>
    </group>
  );
}

export const RoomHotspots = memo(function RoomHotspots() {
  const mode = useVilla((s) => s.mode);
  const floor = useVilla((s) => s.floor);
  const activeRoom = useVilla((s) => s.activeRoom);
  const hovered = useVilla((s) => s.hoveredRoom);
  const selectRoom = useVilla((s) => s.selectRoom);
  const setFloor = useVilla((s) => s.setFloor);
  const [hoverFloor, setHoverFloor] = useState<FloorId | null>(null);

  if (mode !== "explore" || activeRoom) return null;
  const rooms = ROOMS.filter((r) => floor === "exterior" || r.floor === floor);

  return (
    <group>
      {floor === "exterior"
        ? FLOOR_VOLUMES.map((f) => (
            <Volume
              key={f.id}
              rect={f.rect}
              y={f.y}
              hovered={hoverFloor === f.id}
              onHover={(on) => setHoverFloor(on ? f.id : null)}
              onSelect={() => setFloor(f.id)}
            />
          ))
        : rooms.map((r) => (
            <Volume
              key={r.id}
              rect={r.rect}
              y={r.y}
              hovered={hovered === r.id}
              onHover={(on) => useVilla.getState().setHovered(on ? r.id : null)}
              onSelect={() => selectRoom(r.id)}
            />
          ))}
      {rooms.map((r) => (
        <Html key={r.id} position={r.hotspot} center zIndexRange={[30, 20]}>
          <button
            type="button"
            className={`hotspot ${hovered === r.id ? "is-hover" : ""}`}
            onClick={() => selectRoom(r.id)}
            onPointerEnter={() => useVilla.getState().setHovered(r.id)}
            onPointerLeave={() => useVilla.getState().setHovered(null)}
            aria-label={`View ${r.name}`}
          >
            <span className="hotspot-dot" />
            <span className="hotspot-label">{r.short}</span>
          </button>
        </Html>
      ))}
    </group>
  );
});
