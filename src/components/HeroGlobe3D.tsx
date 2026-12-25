import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { geoEquirectangular, geoGraticule10, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import worldAtlas from "world-atlas/countries-110m.json";
import { Globe2 } from "lucide-react";

export interface HeroBeacon {
  id: string;
  name: string;
  country: string;
  coords: [number, number]; // [lon, lat]
  to: string;
  color?: string;
}

const LATUR_HUB: [number, number] = [76.56, 18.4];

export const HERO_BEACONS: HeroBeacon[] = [
  { id: "latur", name: "Latur HQ", country: "India", coords: LATUR_HUB, to: "/contact", color: "#FF9B54" },
  { id: "kashmir", name: "Kashmir", country: "India", coords: [74.79, 34.08], to: "/destinations/kashmir" },
  { id: "goa", name: "Goa", country: "India", coords: [73.83, 15.49], to: "/destinations/goa" },
  { id: "dubai", name: "Dubai", country: "UAE", coords: [55.27, 25.2], to: "/destinations/dubai" },
  { id: "paris", name: "Paris", country: "France", coords: [2.35, 48.85], to: "/tours/europe" },
  { id: "switzerland", name: "Switzerland", country: "Europe", coords: [8.23, 46.82], to: "/destinations/switzerland" },
  { id: "singapore", name: "Singapore", country: "Singapore", coords: [103.82, 1.35], to: "/destinations/singapore" },
  { id: "bali", name: "Bali", country: "Indonesia", coords: [115.19, -8.41], to: "/destinations/bali" },
  { id: "japan", name: "Tokyo & Kyoto", country: "Japan", coords: [139.69, 35.69], to: "/destinations/japan" },
  { id: "australia", name: "Australia", country: "Australia", coords: [151.21, -33.86], to: "/destinations/australia" },
  { id: "africa", name: "Kenya Safari", country: "Africa", coords: [36.82, -1.29], to: "/destinations/africa" },
];

// Golden city light clusters for nocturnal luxury Earth realism
const CITY_CLUSTERS: [number, number, number][] = [
  [77.2, 28.6, 18], [72.8, 19.1, 20], [77.6, 12.9, 14], [88.3, 22.5, 14], [78.4, 17.4, 12],
  [2.3, 48.8, 18], [0.1, 51.5, 16], [12.5, 41.9, 16], [8.5, 47.4, 12], [13.4, 52.5, 14],
  [55.3, 25.2, 18], [46.7, 24.7, 10], [28.9, 41.0, 14], [31.2, 30.0, 12],
  [103.8, 1.3, 14], [100.5, 13.7, 12], [115.2, -8.4, 10], [106.8, -6.2, 10],
  [139.7, 35.7, 20], [121.5, 31.2, 18], [114.2, 22.3, 16], [126.9, 37.5, 12],
  [151.2, -33.8, 10], [144.9, -37.8, 8], [28.0, -26.2, 9], [36.8, -1.3, 8],
  [-74.0, 40.7, 18], [-118.2, 34.0, 14], [-87.6, 41.8, 12], [-46.6, -23.5, 10],
];

const GLOBE_R = 1.65;

function latLonToVec3(lon: number, lat: number, radius: number): THREE.Vector3 {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lon + 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

interface HeroGlobe3DProps {
  onSelectBeacon?: (beacon: HeroBeacon) => void;
  focusCoords?: [number, number] | null;
}

export function HeroGlobe3D({ onSelectBeacon, focusCoords }: HeroGlobe3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [tooltip, setTooltip] = useState<{ beacon: HeroBeacon; x: number; y: number } | null>(null);
  const [webglError, setWebglError] = useState(false);
  const [ready, setReady] = useState(false);

  const globeGroupRef = useRef<THREE.Group | null>(null);
  const cameraTargetRef = useRef<THREE.Vector3 | null>(null);
  const onSelectRef = useRef(onSelectBeacon);
  onSelectRef.current = onSelectBeacon;

  const worldFeatures = useMemo(() => {
    const topo = worldAtlas as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
    return feature(topo, topo.objects.countries).features.filter((f) => f.properties?.name !== "Antarctica");
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglError(true);
      return;
    }

    const isMobile = window.innerWidth < 768;
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const width = container.clientWidth || 560;
    const height = container.clientHeight || 560;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    // Frame facing India, Dubai, Europe & SE Asia immediately
    camera.position.copy(latLonToVec3(62, 21, isMobile ? 5.6 : 5.05));

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.enablePan = false;
    controls.enableZoom = false; // Never hijack hero vertical page scrolling
    controls.rotateSpeed = 0.48;

    let isDragging = false;
    let lastInteract = 0;
    controls.addEventListener("start", () => {
      isDragging = true;
      cameraTargetRef.current = null;
      lastInteract = Date.now();
    });
    controls.addEventListener("end", () => {
      isDragging = false;
      lastInteract = Date.now();
    });

    // Cinematic lighting
    scene.add(new THREE.AmbientLight(0x9ec0f0, 0.72));
    const sunKey = new THREE.DirectionalLight(0xffe1a6, 1.55);
    sunKey.position.set(6, 3.6, 5);
    scene.add(sunKey);
    const sunsetRim = new THREE.DirectionalLight(0xff9b54, 0.85);
    sunsetRim.position.set(-5.5, 1.5, -3.5);
    scene.add(sunsetRim);
    const oceanFill = new THREE.DirectionalLight(0x3f82c4, 0.65);
    oceanFill.position.set(-2, -4, 4);
    scene.add(oceanFill);

    // Master globe container
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);
    globeGroupRef.current = globeGroup;

    // 1. Procedural Luxury Earth Texture
    const TEX_W = isMobile ? 1024 : 2048;
    const TEX_H = isMobile ? 512 : 1024;
    const earthCanvas = document.createElement("canvas");
    earthCanvas.width = TEX_W;
    earthCanvas.height = TEX_H;
    const ectx = earthCanvas.getContext("2d");

    if (ectx) {
      const ocean = ectx.createLinearGradient(0, 0, 0, TEX_H);
      ocean.addColorStop(0, "#051428");
      ocean.addColorStop(0.28, "#0A2342");
      ocean.addColorStop(0.5, "#0E3159");
      ocean.addColorStop(0.72, "#0A2342");
      ocean.addColorStop(1, "#040F1F");
      ectx.fillStyle = ocean;
      ectx.fillRect(0, 0, TEX_W, TEX_H);

      const proj = geoEquirectangular().fitSize([TEX_W, TEX_H], { type: "Sphere" });
      const path = geoPath(proj, ectx);

      // Graticule grid
      ectx.beginPath();
      path(geoGraticule10());
      ectx.strokeStyle = "rgba(245, 185, 76, 0.09)";
      ectx.lineWidth = isMobile ? 0.6 : 0.9;
      ectx.stroke();

      // Continents with soft glowing coastal rim
      for (const feat of worldFeatures) {
        ectx.beginPath();
        path(feat);
        const idStr = String(feat.id ?? "").padStart(3, "0");
        const isIndia = idStr === "356";
        ectx.fillStyle = isIndia ? "#284B7A" : "#153257";
        ectx.fill();
        ectx.strokeStyle = isIndia ? "rgba(245, 185, 76, 0.9)" : "rgba(245, 185, 76, 0.32)";
        ectx.lineWidth = isIndia ? 2.1 : 1.05;
        ectx.stroke();
      }

      // Warm golden city-light speckles
      let seed = 42;
      const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (const [lon, lat, count] of CITY_CLUSTERS) {
        for (let i = 0; i < count; i++) {
          const jLon = lon + (rand() - 0.5) * 6.5;
          const jLat = lat + (rand() - 0.5) * 4.5;
          const pt = proj([jLon, jLat]);
          if (!pt) continue;
          const r = (isMobile ? 1.1 : 1.8) + rand() * (isMobile ? 1.6 : 2.6);
          const g = ectx.createRadialGradient(pt[0], pt[1], 0, pt[0], pt[1], r * 2.4);
          g.addColorStop(0, "rgba(255, 224, 150, 0.95)");
          g.addColorStop(0.45, "rgba(245, 185, 76, 0.42)");
          g.addColorStop(1, "rgba(255, 155, 84, 0)");
          ectx.fillStyle = g;
          ectx.beginPath();
          ectx.arc(pt[0], pt[1], r * 2.4, 0, Math.PI * 2);
          ectx.fill();
        }
      }
    }

    const earthTex = new THREE.CanvasTexture(earthCanvas);
    earthTex.colorSpace = THREE.SRGBColorSpace;
    earthTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const earthGeo = new THREE.SphereGeometry(GLOBE_R, isMobile ? 48 : 72, isMobile ? 36 : 52);
    const earthMat = new THREE.MeshPhongMaterial({
      map: earthTex,
      specular: new THREE.Color(0x3a6fa8),
      shininess: 22,
      emissive: new THREE.Color(0x040d1b),
      emissiveIntensity: 0.45,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    globeGroup.add(earthMesh);

    // 2. Subtle Rotating Atmospheric Cloud Layer
    const cloudCanvas = document.createElement("canvas");
    cloudCanvas.width = 512;
    cloudCanvas.height = 256;
    const cctx = cloudCanvas.getContext("2d");
    if (cctx) {
      let cseed = 1337;
      const crand = () => {
        cseed = (cseed * 16807) % 2147483647;
        return (cseed - 1) / 2147483646;
      };
      for (let i = 0; i < 65; i++) {
        const x = crand() * 512;
        const y = 30 + crand() * 196;
        const rx = 18 + crand() * 48;
        const ry = 6 + crand() * 16;
        const grad = cctx.createRadialGradient(x, y, 0, x, y, rx);
        grad.addColorStop(0, "rgba(255, 255, 255, 0.14)");
        grad.addColorStop(1, "rgba(255, 255, 255, 0)");
        cctx.save();
        cctx.translate(x, y);
        cctx.scale(1, ry / rx);
        cctx.fillStyle = grad;
        cctx.beginPath();
        cctx.arc(0, 0, rx, 0, Math.PI * 2);
        cctx.fill();
        cctx.restore();
      }
    }
    const cloudTex = new THREE.CanvasTexture(cloudCanvas);
    const cloudMesh = new THREE.Mesh(
      new THREE.SphereGeometry(GLOBE_R * 1.018, 40, 28),
      new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.42, depthWrite: false })
    );
    globeGroup.add(cloudMesh);

    // 3. Dual-tone Fresnel Atmospheric Halo (sky blue + warm gold/sunset rim)
    const atmoGeo = new THREE.SphereGeometry(GLOBE_R * 1.11, 56, 40);
    const atmoMat = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        void main() {
          float fresnel = pow(0.66 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.0);
          vec3 blueRim = vec3(0.28, 0.62, 0.98);
          vec3 goldRim = vec3(0.96, 0.72, 0.30);
          float mixVal = smoothstep(-0.3, 0.85, vNormal.x + vNormal.y * 0.4);
          vec3 color = mix(blueRim, goldRim, mixVal * 0.75);
          gl_FragColor = vec4(color, 1.0) * fresnel * 0.9;
        }
      `,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    });
    globeGroup.add(new THREE.Mesh(atmoGeo, atmoMat));

    // 4. Elegant Tilted Orbital Rings
    const orbitGroup = new THREE.Group();
    const orbitRing1 = new THREE.Mesh(
      new THREE.TorusGeometry(GLOBE_R * 1.24, 0.0042, 8, 128),
      new THREE.MeshBasicMaterial({ color: 0xf5b94c, transparent: true, opacity: 0.32 })
    );
    orbitRing1.rotation.x = Math.PI * 0.42;
    orbitRing1.rotation.y = Math.PI * 0.12;
    orbitGroup.add(orbitRing1);

    const orbitRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(GLOBE_R * 1.36, 0.003, 8, 128),
      new THREE.MeshBasicMaterial({ color: 0xff9b54, transparent: true, opacity: 0.22 })
    );
    orbitRing2.rotation.x = Math.PI * 0.62;
    orbitRing2.rotation.y = -Math.PI * 0.18;
    orbitGroup.add(orbitRing2);
    scene.add(orbitGroup);

    // Subtle orbiting satellite spark on ring 1
    const satGeo = new THREE.SphereGeometry(0.028, 12, 12);
    const satMat = new THREE.MeshBasicMaterial({ color: 0xffe4a0 });
    const satMesh = new THREE.Mesh(satGeo, satMat);
    orbitRing1.add(satMesh);

    // 5. Starfield surrounding the globe
    const starCount = isMobile ? 260 : 520;
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 6.5 + Math.random() * 14;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      starPos[i * 3 + 1] = r * Math.cos(ph);
      starPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xf5dfb0, size: 0.036, transparent: true, opacity: 0.6 });
    scene.add(new THREE.Points(starGeo, starMat));

    // 6. Curved Great-Circle Flight Arcs from Latur HQ + Animated Pulses
    const arcPulses: { curve: THREE.QuadraticBezierCurve3; mesh: THREE.Mesh; speed: number; offset: number }[] = [];
    const hubVec = latLonToVec3(LATUR_HUB[0], LATUR_HUB[1], GLOBE_R + 0.01);

    HERO_BEACONS.filter((b) => b.id !== "latur").forEach((b, idx) => {
      const endVec = latLonToVec3(b.coords[0], b.coords[1], GLOBE_R + 0.01);
      const dist = hubVec.distanceTo(endVec);
      const mid = hubVec.clone().add(endVec).multiplyScalar(0.5);
      const arcHeight = GLOBE_R + 0.12 + dist * 0.24;
      mid.normalize().multiplyScalar(arcHeight);

      const curve = new THREE.QuadraticBezierCurve3(hubVec, mid, endVec);
      const points = curve.getPoints(44);
      const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
      const lineMat = new THREE.LineBasicMaterial({
        color: idx % 3 === 0 ? 0xff9b54 : 0xf5b94c,
        transparent: true,
        opacity: 0.42,
      });
      globeGroup.add(new THREE.Line(lineGeo, lineMat));

      // Traveling light pulse along arc
      const pulseMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.02, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xfff3c9 })
      );
      globeGroup.add(pulseMesh);
      arcPulses.push({ curve, mesh: pulseMesh, speed: 0.22 + (idx % 4) * 0.045, offset: (idx * 0.17) % 1 });
    });

    // 7. Interactive Glowing Destination Markers
    const hitMeshes: { mesh: THREE.Mesh; beacon: HeroBeacon }[] = [];
    const pulseHalos: { mesh: THREE.Mesh; phase: number }[] = [];

    HERO_BEACONS.forEach((b, idx) => {
      const pos = latLonToVec3(b.coords[0], b.coords[1], GLOBE_R + 0.006);
      const normal = pos.clone().normalize();
      const markerGroup = new THREE.Group();
      markerGroup.position.copy(pos);
      markerGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);

      const isHub = b.id === "latur";
      const colorHex = isHub ? 0xff9b54 : 0xf5b94c;

      // Glowing core dot
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(isHub ? 0.04 : 0.028, 12, 12),
        new THREE.MeshBasicMaterial({ color: isHub ? 0xffffff : colorHex })
      );
      dot.position.z = 0.015;
      markerGroup.add(dot);

      // Pulsing ring halo
      const halo = new THREE.Mesh(
        new THREE.RingGeometry(isHub ? 0.042 : 0.03, isHub ? 0.062 : 0.044, 24),
        new THREE.MeshBasicMaterial({
          color: colorHex,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.85,
        })
      );
      halo.position.z = 0.006;
      markerGroup.add(halo);
      pulseHalos.push({ mesh: halo, phase: (idx * 0.21) % 1 });

      // Invisible hit target for effortless clicking/hovering
      const hitMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 8, 8),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitMesh.position.z = 0.02;
      markerGroup.add(hitMesh);
      hitMeshes.push({ mesh: hitMesh, beacon: b });

      globeGroup.add(markerGroup);
    });

    // Raycaster interactions
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const getNDC = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      return { x: ev.clientX - rect.left, y: ev.clientY - rect.top };
    };

    const onPointerDown = (ev: PointerEvent) => {
      downX = ev.clientX;
      downY = ev.clientY;
    };

    const onPointerMove = (ev: PointerEvent) => {
      const local = getNDC(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes.map((h) => h.mesh), false);
      if (hits.length > 0) {
        const found = hitMeshes.find((h) => h.mesh === hits[0].object);
        if (found) {
          renderer.domElement.style.cursor = "pointer";
          setTooltip({ beacon: found.beacon, x: local.x, y: local.y });
          return;
        }
      }
      renderer.domElement.style.cursor = isDragging ? "grabbing" : "grab";
      setTooltip(null);
    };

    const onPointerUp = (ev: PointerEvent) => {
      if (Math.hypot(ev.clientX - downX, ev.clientY - downY) > 6) return;
      getNDC(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes.map((h) => h.mesh), false);
      if (hits.length > 0) {
        const found = hitMeshes.find((h) => h.mesh === hits[0].object);
        if (found && onSelectRef.current) {
          onSelectRef.current(found.beacon);
        }
      }
    };

    const onPointerLeave = () => setTooltip(null);
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("pointerleave", onPointerLeave);

    const ro = new ResizeObserver(() => {
      const nw = container.clientWidth;
      const nh = container.clientHeight;
      if (nw > 0 && nh > 0) {
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
      }
    });
    ro.observe(container);

    setReady(true);

    // Animation loop
    let raf = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (cameraTargetRef.current) {
        camera.position.lerp(cameraTargetRef.current, 0.055);
        if (camera.position.distanceTo(cameraTargetRef.current) < 0.02) {
          cameraTargetRef.current = null;
        }
      } else if (!reducedMotion && !isDragging && Date.now() - lastInteract > 2200) {
        const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.0017);
        camera.position.applyQuaternion(q);
      }

      if (!reducedMotion) {
        cloudMesh.rotation.y = t * 0.022;
        orbitRing1.rotation.z = t * 0.06;
        orbitRing2.rotation.z = -t * 0.04;
        satMesh.position.set(
          Math.cos(t * 0.65) * GLOBE_R * 1.24,
          Math.sin(t * 0.65) * GLOBE_R * 1.24,
          0
        );

        for (const ap of arcPulses) {
          const p = (t * ap.speed + ap.offset) % 1;
          ap.curve.getPoint(p, ap.mesh.position);
        }

        for (const ph of pulseHalos) {
          const p = (t * 0.72 + ph.phase) % 1;
          const s = 1 + p * 1.85;
          ph.mesh.scale.set(s, s, 1);
          (ph.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.85;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
      earthTex.dispose();
      cloudTex.dispose();
      renderer.dispose();
    };
  }, [worldFeatures]);

  // Smooth camera focus when user hovers a floating destination card
  useEffect(() => {
    if (!focusCoords) return;
    const isMobile = window.innerWidth < 768;
    cameraTargetRef.current = latLonToVec3(focusCoords[0], focusCoords[1], isMobile ? 5.6 : 5.05);
  }, [focusCoords]);

  if (webglError) {
    return (
      <div className="relative mx-auto flex aspect-square max-w-[440px] items-center justify-center rounded-full border border-[#F5B94C]/35 bg-[radial-gradient(circle_at_35%_35%,#133A6D_0%,#071B35_72%)] shadow-[0_0_80px_rgba(245,185,76,0.25)]">
        <div className="text-center">
          <Globe2 className="mx-auto h-20 w-20 text-[#F5B94C]" />
          <p className="mt-3 font-serif text-2xl text-white">Global Journeys</p>
          <p className="mt-1 text-xs uppercase tracking-[0.2em] text-[#F5B94C]">23+ Curated Destinations</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-[340px] w-full sm:h-[460px] lg:h-[560px]">
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-12 w-12 animate-spin rounded-full border-2 border-[#F5B94C] border-t-transparent" />
        </div>
      )}
      <div ref={containerRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {tooltip && (
        <div
          style={{ left: Math.min(tooltip.x + 14, 340), top: Math.max(tooltip.y - 52, 10) }}
          className="pointer-events-none absolute z-30 rounded-xl border border-[#F5B94C]/55 bg-[#071B35]/94 px-3.5 py-2 shadow-2xl backdrop-blur-md"
        >
          <p className="font-serif text-base font-semibold leading-none text-white">{tooltip.beacon.name}</p>
          <p className="mt-1 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#F5B94C]">
            {tooltip.beacon.country} · Explore →
          </p>
        </div>
      )}
    </div>
  );
}
