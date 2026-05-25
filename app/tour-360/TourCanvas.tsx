"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { Lote } from "../types/Lote";

type Props = {
  lotes: Lote[];
  hoverId: number | null;
  selectedId: number | null;
  onHover: (id: number | null) => void;
  onSelect: (id: number) => void;
  onClear: () => void;
};

export default function TourCanvas({
  lotes,
  hoverId,
  selectedId,
  onHover,
  onSelect,
  onClear,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  const stateRef = useRef({
    isUserInteracting: false,
    onPointerDownPointerX: 0,
    onPointerDownPointerY: 0,
    onPointerDownLon: 0,
    onPointerDownLat: 0,
    lon: 0,
    lat: 0,
    phi: 0,
    theta: 0,
    fov: 75,
  });

  const lotesRef = useRef(lotes);
  const isReadyRef = useRef(false);
  const hoverIdRef = useRef<number | null>(null);
  const clickedPolygonIdRef = useRef<number | null>(null);
  const callbacksRef = useRef({ onSelect, onClear });

  useEffect(() => {
    lotesRef.current = lotes;
    hoverIdRef.current = hoverId;
    callbacksRef.current = { onSelect, onClear };
  }, [lotes, hoverId, onSelect, onClear]);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;

    // Setup motor 3D
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const geometry = new THREE.SphereGeometry(500, 60, 40);
    geometry.scale(-1, 1, 1);

    const textureLoader = new THREE.TextureLoader();
    let imgWidth = 1920;
    let imgHeight = 1080;

    textureLoader.load("/assets/esfera1.jpg", (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      if (texture.image) {
        imgWidth = texture.image.width || 1920;
        imgHeight = texture.image.height || 1080;
      }
      const material = new THREE.MeshBasicMaterial({ map: texture });
      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);

      // --- Auto-focus camera on lotes ---
      if (lotesRef.current.length > 0) {
        let minX = Infinity, maxX = -Infinity;
        let minY = Infinity, maxY = -Infinity;

        for (const l of lotesRef.current) {
          if (!l.poligono) continue;
          const pointsStr = l.poligono.split(' ');
          for (const p of pointsStr) {
            const [x, y] = p.split(',').map(Number);
            if (isNaN(x) || isNaN(y)) continue;
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }

        if (minX !== Infinity) {
          const cx = (minX + maxX) / 2;
          const cy = (minY + maxY) / 2;

          const u = cx / imgWidth;
          const v = 1 - (cy / imgHeight);

          stateRef.current.lon = u * 360;
          stateRef.current.lat = (v - 0.5) * 180;
          stateRef.current.fov = 50;
        } else {
          stateRef.current.lon = 180;
          stateRef.current.lat = 0;
          stateRef.current.fov = 75;
        }
      } else {
        stateRef.current.lon = 180;
        stateRef.current.lat = 0;
        stateRef.current.fov = 75;
      }
      
      camera.fov = stateRef.current.fov;
      camera.updateProjectionMatrix();
      
      isReadyRef.current = true;
      if (svgRef.current) {
        svgRef.current.style.opacity = '1';
      }
    });

    const onPointerDown = (event: PointerEvent) => {
      let clickedId: number | null = null;
      const target = event.target as Element;
      if (target && target.tagName.toLowerCase() === 'polygon' && target.id.startsWith('poly-')) {
        clickedId = parseInt(target.id.replace('poly-', ''), 10);
      }
      clickedPolygonIdRef.current = clickedId;

      stateRef.current.isUserInteracting = true;
      stateRef.current.onPointerDownPointerX = event.clientX;
      stateRef.current.onPointerDownPointerY = event.clientY;
      stateRef.current.onPointerDownLon = stateRef.current.lon;
      stateRef.current.onPointerDownLat = stateRef.current.lat;
      container.setPointerCapture(event.pointerId);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (stateRef.current.isUserInteracting) {
        stateRef.current.lon = (stateRef.current.onPointerDownPointerX - event.clientX) * 0.1 + stateRef.current.onPointerDownLon;
        stateRef.current.lat = (event.clientY - stateRef.current.onPointerDownPointerY) * 0.1 + stateRef.current.onPointerDownLat;
      }
    };

    const onPointerUp = (event: PointerEvent) => {
      stateRef.current.isUserInteracting = false;
      container.releasePointerCapture(event.pointerId);

      const dx = event.clientX - stateRef.current.onPointerDownPointerX;
      const dy = event.clientY - stateRef.current.onPointerDownPointerY;
      const dist = Math.hypot(dx, dy);

      if (dist < 5) {
        if (clickedPolygonIdRef.current !== null) {
          callbacksRef.current.onSelect(clickedPolygonIdRef.current);
        } else {
          callbacksRef.current.onClear();
        }
      }
      clickedPolygonIdRef.current = null;
    };

    const onWheel = (event: WheelEvent) => {
      stateRef.current.fov += event.deltaY * 0.05;
      stateRef.current.fov = Math.max(20, Math.min(100, stateRef.current.fov));
      camera.fov = stateRef.current.fov;
      camera.updateProjectionMatrix();
    };

    const onResize = () => {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };

    container.addEventListener("pointerdown", onPointerDown);
    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerup", onPointerUp);
    container.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("resize", onResize);

    const updateCameraDirection = () => {
      const s = stateRef.current;
      s.lat = Math.max(-85, Math.min(85, s.lat));
      s.phi = THREE.MathUtils.degToRad(90 - s.lat);
      s.theta = THREE.MathUtils.degToRad(s.lon);

      const target = new THREE.Vector3(
        500 * Math.sin(s.phi) * Math.cos(s.theta),
        500 * Math.cos(s.phi),
        500 * Math.sin(s.phi) * Math.sin(s.theta)
      );

      camera.lookAt(target);
    };

    const forwardVec = new THREE.Vector3();

    const imageToScreen = (pt: { x: number, y: number }) => {
      if (!isReadyRef.current) return { sx: 0, sy: 0, isBehind: true };
      
      const u = pt.x / imgWidth;
      const v = 1 - (pt.y / imgHeight);

      const theta = u * 2 * Math.PI;
      const phi = (1 - v) * Math.PI;

      const R = 500;
      const x = R * Math.cos(theta) * Math.sin(phi);
      const y = R * Math.cos(phi);
      const z = R * Math.sin(theta) * Math.sin(phi);

      const vector = new THREE.Vector3(x, y, z);
      
      camera.getWorldDirection(forwardVec);
      const isBehind = vector.dot(forwardVec) <= 0;

      vector.project(camera);

      const sx = ((vector.x + 1) * container.clientWidth) / 2;
      const sy = (-(vector.y - 1) * container.clientHeight) / 2;

      return { sx, sy, isBehind };
    };

    let animationFrameId: number;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      updateCameraDirection();
      renderer.render(scene, camera);

      if (svgRef.current) {
        lotesRef.current.forEach((l) => {
          const polyEl = svgRef.current?.querySelector<SVGPolygonElement>(`#poly-${l.id}`);
          if (!polyEl || !l.poligono) return;

          const points = l.poligono.split(' ').map(p => {
            const [x, y] = p.split(',').map(Number);
            return { x, y };
          });

          let screenCoords = '';
          let anyPointBehind = false;

          for (const pt of points) {
            const { sx, sy, isBehind } = imageToScreen(pt);
            if (isBehind) anyPointBehind = true;
            screenCoords += `${sx},${sy} `;
          }

          if (!anyPointBehind) {
            polyEl.setAttribute("points", screenCoords.trim());
            polyEl.style.display = "block";
          } else {
            polyEl.style.display = "none";
          }
        });
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      container.removeEventListener("pointerdown", onPointerDown);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerup", onPointerUp);
      container.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", onResize);
      container.removeChild(renderer.domElement);
      geometry.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      className="relative h-full w-full select-none bg-slate-900"
      ref={containerRef}
      style={{ touchAction: "none" }}
    >
      <svg
        ref={svgRef}
        className="absolute inset-0 h-full w-full pointer-events-none transition-opacity duration-700 opacity-0"
        style={{ zIndex: 10 }}
      >
        {lotes.map((l) => {
          const isHover = hoverId === l.id;
          const isSelected = selectedId === l.id;

          const base =
            l.estado === "VENDIDO"
              ? { fill: "rgba(239,68,68,0.18)", stroke: "rgba(239,68,68,0.85)" }
              : l.estado === "DISPONIBLE"
                ? { fill: "rgba(34,197,94,0.18)", stroke: "rgba(34,197,94,0.85)" }
                : { fill: "rgba(234,179,8,0.18)", stroke: "rgba(234,179,8,0.85)" };

          const fill =
            isHover || isSelected ? base.fill.replace("0.18", "0.32") : base.fill;

          return (
            <polygon
              key={l.id}
              id={`poly-${l.id}`}
              fill={fill}
              stroke={base.stroke}
              strokeWidth={isHover || isSelected ? 3 : 2}
              className="cursor-pointer transition-all pointer-events-auto"
              onMouseEnter={() => onHover(l.id)}
              onMouseLeave={() => onHover(null)}
              style={{ display: "none" }}
            />
          );
        })}
      </svg>

      <div className="absolute left-4 top-4 z-20 rounded-full bg-black/45 px-4 py-2 text-sm text-white backdrop-blur pointer-events-none">
        Hover para resaltar • Click para ver detalles • Arrastra para explorar
      </div>
    </div>
  );
}