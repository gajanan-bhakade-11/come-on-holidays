import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { geoContains, geoEquirectangular, geoGraticule10, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import worldAtlas from "world-atlas/countries-110m.json";
import type { Destination } from "@shared/types";

export type GlobeFilter = "all" | "india" | "international";

interface Props {
  destinations: Destination[];
  filter: GlobeFilter;
  selectedSlug: string | null;
  onSelectDestination: (dest: Destination) => void;
  onSelectOtherCountry?: (countryName: string) => void;
  onWebGLUnavailable?: () => void;
  zoomCommand?: { id: number; action: "in" | "out" | "reset" } | null;
}

const GLOBE_RADIUS = 1.6;
const TEX_W = 2048;
const TEX_H = 1024;

// Map destination slugs -> world-atlas ISO numeric IDs for country polygon highlighting
const SLUG_TO_ATLAS_IDS: Record<string, string[]> = {
  kashmir: ["356"],
  "himachal-pradesh": ["356"],
  manali: ["356"],
  kerala: ["356"],
  rajasthan: ["356"],
  goa: ["356"],
  "leh-ladakh": ["356"],
  uttarakhand: ["356"],
  andaman: ["356"],
  meghalaya: ["356"],
  switzerland: ["756"],
  europe: ["250", "276", "380", "056", "528", "040", "724", "826"],
  dubai: ["784"],
  bali: ["360"],
  thailand: ["764"],
  vietnam: ["704"],
  malaysia: ["458"],
  japan: ["392"],
  australia: ["036"],
  africa: ["404", "710"],
  turkey: ["792"],
  france: ["250"],
  italy: ["380"],
  "united-kingdom": ["826"],
};

const LABEL_ANCHORS: { name: string; coords: [number, number]; size?: number }[] = [
  { name: "INDIA", coords: [79, 22], size: 22 },
  { name: "EUROPE", coords: [12, 50], size: 18 },
  { name: "SWITZERLAND", coords: [8.2, 46.8], size: 12 },
  { name: "DUBAI", coords: [55.3, 25.2], size: 13 },
  { name: "TURKEY", coords: [35.2, 39], size: 14 },
  { name: "JAPAN", coords: [139, 36], size: 14 },
  { name: "THAILAND", coords: [100.5, 13.8], size: 12 },
  { name: "VIETNAM", coords: [106.5, 16.5], size: 12 },
  { name: "MALAYSIA", coords: [102, 4], size: 11 },
  { name: "SINGAPORE", coords: [104, 1.3], size: 10 },
  { name: "BALI", coords: [115.2, -8.5], size: 11 },
  { name: "MALDIVES", coords: [73.2, 3.2], size: 10 },
  { name: "AUSTRALIA", coords: [134.5, -25.5], size: 18 },
  { name: "AFRICA", coords: [23, 2], size: 20 },
  { name: "AMERICAS", coords: [-96, 38], size: 16 },
];

function latLonToVec3(lon: number, lat: number, radius: number): THREE.Vector3 {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lon + 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

function vec3ToLonLat(vec: THREE.Vector3): [number, number] {
  const n = vec.clone().normalize();
  const lat = 90 - THREE.MathUtils.radToDeg(Math.acos(THREE.MathUtils.clamp(n.y, -1, 1)));
  const theta = Math.atan2(n.z, -n.x);
  let lon = THREE.MathUtils.radToDeg(theta) - 180;
  if (lon < -180) lon += 360;
  if (lon > 180) lon -= 360;
  return [lon, lat];
}

export function InteractiveGlobe3D({
  destinations,
  filter,
  selectedSlug,
  onSelectDestination,
  onSelectOtherCountry,
  onWebGLUnavailable,
  zoomCommand,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [tooltip, setTooltip] = useState<{ label: string; sub: string; x: number; y: number } | null>(null);
  const [ready, setReady] = useState(false);

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const targetCamPosRef = useRef<THREE.Vector3 | null>(null);
  const textureRef = useRef<THREE.CanvasTexture | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pinGroupRef = useRef<THREE.Group | null>(null);
  const hitMeshesRef = useRef<{ mesh: THREE.Object3D; dest: Destination }[]>([]);
  const pulseRingsRef = useRef<{ mesh: THREE.Mesh; phase: number; active: boolean }[]>([]);
  const lastInteractRef = useRef(0);
  const isInteractingRef = useRef(false);

  const worldFeatures = useMemo(() => {
    const topo = worldAtlas as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
    return feature(topo, topo.objects.countries).features.filter((f) => f.properties?.name !== "Antarctica");
  }, []);

  // Latest props ref for event listeners inside Three effect
  const onSelectDestRef = useRef(onSelectDestination);
  const onSelectOtherRef = useRef(onSelectOtherCountry);
  onSelectDestRef.current = onSelectDestination;
  onSelectOtherRef.current = onSelectOtherCountry;

  const paintTexture = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Deep luxury navy ocean backdrop (#071B35 -> #0B2545)
    const oceanGrad = ctx.createLinearGradient(0, 0, 0, TEX_H);
    oceanGrad.addColorStop(0, "#051428");
    oceanGrad.addColorStop(0.5, "#0B2545");
    oceanGrad.addColorStop(1, "#040F1F");
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, TEX_W, TEX_H);

    const proj = geoEquirectangular().fitSize([TEX_W, TEX_H], { type: "Sphere" });
    const path = geoPath(proj, ctx);

    // Subtle gold graticule lines
    ctx.beginPath();
    path(geoGraticule10());
    ctx.strokeStyle = "rgba(245, 185, 76, 0.11)";
    ctx.lineWidth = 0.85;
    ctx.stroke();

    // Determine highlighted atlas IDs based on active filter & selected destination
    const activeIds = new Set<string>();
    for (const d of destinations) {
      if (filter === "india" && d.region !== "india") continue;
      if (filter === "international" && d.region !== "international") continue;
      (SLUG_TO_ATLAS_IDS[d.slug] || []).forEach((id) => activeIds.add(id));
    }

    const selectedIds = new Set<string>(selectedSlug ? SLUG_TO_ATLAS_IDS[selectedSlug] || [] : []);

    for (const feat of worldFeatures) {
      const idStr = String(feat.id ?? "").padStart(3, "0");
      const isSelected = selectedIds.has(idStr);
      const isActive = activeIds.has(idStr);

      ctx.beginPath();
      path(feat);

      if (isSelected) {
        ctx.fillStyle = "#F5B94C";
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 2.0;
      } else if (isActive) {
        ctx.fillStyle = filter === "all" ? "#A37B2C" : "#D49B34";
        ctx.strokeStyle = "rgba(255, 255, 255, 0.42)";
        ctx.lineWidth = 1.05;
      } else {
        ctx.fillStyle = filter === "all" ? "#16335A" : "#0F2442";
        ctx.strokeStyle = "rgba(245, 185, 76, 0.16)";
        ctx.lineWidth = 0.7;
      }
      ctx.fill();
      ctx.stroke();
    }

    // Crisp geographic labels
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const lbl of LABEL_ANCHORS) {
      const pt = proj(lbl.coords);
      if (!pt) continue;
      ctx.font = `600 ${lbl.size || 13}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(6, 17, 32, 0.85)";
      ctx.strokeText(lbl.name, pt[0], pt[1]);
      ctx.fillStyle = "rgba(250, 248, 244, 0.78)";
      ctx.fillText(lbl.name, pt[0], pt[1]);
    }

    if (textureRef.current) {
      textureRef.current.needsUpdate = true;
    }
  };

  // Mount Three.js WebGL Globe once
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Test WebGL availability gracefully
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      onWebGLUnavailable?.();
      return;
    }

    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const width = container.clientWidth || 640;
    const height = container.clientHeight || 560;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    // Start nicely framed facing India & Europe/Asia
    const initialPos = latLonToVec3(65, 22, 4.9);
    camera.position.copy(initialPos);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.45;
    controls.maxDistance = 6.8;
    controls.rotateSpeed = 0.55;
    controls.zoomSpeed = 0.75;
    controls.addEventListener("start", () => {
      isInteractingRef.current = true;
      targetCamPosRef.current = null;
      lastInteractRef.current = Date.now();
    });
    controls.addEventListener("end", () => {
      isInteractingRef.current = false;
      lastInteractRef.current = Date.now();
    });
    controlsRef.current = controls;

    // Luxury Studio Lighting
    scene.add(new THREE.AmbientLight(0xf6f0e4, 0.95));
    const sun = new THREE.DirectionalLight(0xffe9be, 1.35);
    sun.position.set(6, 4, 5);
    scene.add(sun);
    const rim = new THREE.DirectionalLight(0x6391c9, 0.7);
    rim.position.set(-5, -2, -5);
    scene.add(rim);

    // Subtle deep-space starfield
    const starGeo = new THREE.BufferGeometry();
    const starCount = 700;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 14 + Math.random() * 18;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xe6d3a7, size: 0.045, transparent: true, opacity: 0.45 });
    scene.add(new THREE.Points(starGeo, starMat));

    // Offscreen Canvas Equirectangular World Texture
    const offscreen = document.createElement("canvas");
    offscreen.width = TEX_W;
    offscreen.height = TEX_H;
    canvasRef.current = offscreen;

    const texture = new THREE.CanvasTexture(offscreen);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    textureRef.current = texture;

    // Main Globe Sphere
    const globeGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 72, 48);
    const globeMat = new THREE.MeshPhongMaterial({
      map: texture,
      specular: new THREE.Color(0x284366),
      shininess: 18,
    });
    const globeMesh = new THREE.Mesh(globeGeo, globeMat);
    scene.add(globeMesh);

    // Atmospheric Fresnel Glow Halo (blue + gold sunset rim)
    const atmoGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.09, 64, 48);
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
          float intensity = pow(0.65 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.0);
          vec3 blueRim = vec3(0.28, 0.62, 0.98);
          vec3 goldRim = vec3(0.96, 0.72, 0.30);
          float mixVal = smoothstep(-0.2, 0.85, vNormal.x + vNormal.y * 0.4);
          gl_FragColor = vec4(mix(blueRim, goldRim, mixVal * 0.75), 0.78) * intensity;
        }
      `,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    });
    scene.add(new THREE.Mesh(atmoGeo, atmoMat));

    // Elegant Orbital Rings around the 3D Explorer Globe
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(GLOBE_RADIUS * 1.24, 0.0038, 8, 128),
      new THREE.MeshBasicMaterial({ color: 0xf5b94c, transparent: true, opacity: 0.25 })
    );
    ring1.rotation.x = Math.PI * 0.44;
    ring1.rotation.y = Math.PI * 0.1;
    scene.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(GLOBE_RADIUS * 1.36, 0.0026, 8, 128),
      new THREE.MeshBasicMaterial({ color: 0xff9b54, transparent: true, opacity: 0.17 })
    );
    ring2.rotation.x = Math.PI * 0.64;
    ring2.rotation.y = -Math.PI * 0.18;
    scene.add(ring2);

    // Subtle flight arcs from Latur HQ to major regions
    const laturHub = latLonToVec3(76.56, 18.4, GLOBE_RADIUS + 0.008);
    const arcTargets: [number, number][] = [
      [8.23, 46.82],   // Switzerland
      [2.35, 48.85],   // Paris
      [55.27, 25.2],   // Dubai
      [103.82, 1.35],  // Singapore
      [115.19, -8.41], // Bali
      [139.69, 35.69], // Japan
      [151.21, -33.86], // Australia
    ];
    arcTargets.forEach(([lon, lat], i) => {
      const end = latLonToVec3(lon, lat, GLOBE_RADIUS + 0.008);
      const mid = laturHub.clone().add(end).multiplyScalar(0.5);
      mid.normalize().multiplyScalar(GLOBE_RADIUS + 0.1 + laturHub.distanceTo(end) * 0.2);
      const curve = new THREE.QuadraticBezierCurve3(laturHub, mid, end);
      const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(40));
      scene.add(
        new THREE.Line(
          geo,
          new THREE.LineBasicMaterial({
            color: i % 2 === 0 ? 0xf5b94c : 0xff9b54,
            transparent: true,
            opacity: 0.34,
          })
        )
      );
    });

    // Pin group
    const pinGroup = new THREE.Group();
    scene.add(pinGroup);
    pinGroupRef.current = pinGroup;

    // Initial texture paint
    paintTexture();
    setReady(true);

    // Raycasting for click & hover
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const getPointerNDC = (ev: PointerEvent) => {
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
      const local = getPointerNDC(ev);
      raycaster.setFromCamera(pointer, camera);

      const pinHits = raycaster.intersectObjects(hitMeshesRef.current.map((h) => h.mesh), false);
      if (pinHits.length > 0) {
        const hitObj = pinHits[0].object;
        const found = hitMeshesRef.current.find((h) => h.mesh === hitObj);
        if (found) {
          renderer.domElement.style.cursor = "pointer";
          setTooltip({
            label: found.dest.name,
            sub: `${found.dest.country} · Click to explore`,
            x: local.x,
            y: local.y,
          });
          return;
        }
      }

      const globeHits = raycaster.intersectObject(globeMesh, false);
      if (globeHits.length > 0) {
        const [lon, lat] = vec3ToLonLat(globeHits[0].point);
        const feat = worldFeatures.find((f) => {
          try { return geoContains(f, [lon, lat]); } catch { return false; }
        });
        if (feat) {
          renderer.domElement.style.cursor = "pointer";
          setTooltip({
            label: feat.properties?.name || "Destination",
            sub: "Click to explore",
            x: local.x,
            y: local.y,
          });
          return;
        }
      }

      renderer.domElement.style.cursor = "grab";
      setTooltip(null);
    };

    const onPointerUp = (ev: PointerEvent) => {
      const moved = Math.hypot(ev.clientX - downX, ev.clientY - downY);
      if (moved > 6) return; // ignore drag gestures

      getPointerNDC(ev);
      raycaster.setFromCamera(pointer, camera);

      // Priority 1: Exact destination pin hit
      const pinHits = raycaster.intersectObjects(hitMeshesRef.current.map((h) => h.mesh), false);
      if (pinHits.length > 0) {
        const hitObj = pinHits[0].object;
        const found = hitMeshesRef.current.find((h) => h.mesh === hitObj);
        if (found) {
          onSelectDestRef.current(found.dest);
          return;
        }
      }

      // Priority 2: Country polygon hit on sphere
      const globeHits = raycaster.intersectObject(globeMesh, false);
      if (globeHits.length > 0) {
        const [lon, lat] = vec3ToLonLat(globeHits[0].point);
        const feat = worldFeatures.find((f) => {
          try { return geoContains(f, [lon, lat]); } catch { return false; }
        });
        if (feat) {
          const atlasId = String(feat.id ?? "").padStart(3, "0");
          const matchedDest = destinations.find((d) => (SLUG_TO_ATLAS_IDS[d.slug] || []).includes(atlasId));
          if (matchedDest) {
            onSelectDestRef.current(matchedDest);
          } else if (onSelectOtherRef.current) {
            onSelectOtherRef.current(feat.properties?.name || "Destination");
          }
        }
      }
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("pointerleave", () => setTooltip(null));

    // Resize observer for full responsiveness
    const ro = new ResizeObserver(() => {
      if (!container) return;
      const nw = container.clientWidth;
      const nh = container.clientHeight;
      if (nw > 0 && nh > 0) {
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
      }
    });
    ro.observe(container);

    // Animation Loop
    let raf = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Smooth camera fly-to target
      if (targetCamPosRef.current) {
        camera.position.lerp(targetCamPosRef.current, 0.06);
        if (camera.position.distanceTo(targetCamPosRef.current) < 0.02) {
          targetCamPosRef.current = null;
        }
      } else if (!reducedMotion && !isInteractingRef.current && Date.now() - lastInteractRef.current > 2800) {
        // Gentle idle auto-rotation
        const rot = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.0014);
        camera.position.applyQuaternion(rot);
      }

      // Pulse active/selected ring halos
      for (const pr of pulseRingsRef.current) {
        if (!pr.active) {
          pr.mesh.visible = false;
          continue;
        }
        pr.mesh.visible = true;
        const p = (t * 0.75 + pr.phase) % 1;
        const s = 1 + p * 2.2;
        pr.mesh.scale.set(s, s, 1);
        (pr.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.85;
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
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Repaint country borders/highlights & rebuild gold markers whenever destinations/filter/selection change
  useEffect(() => {
    paintTexture();

    const pinGroup = pinGroupRef.current;
    if (!pinGroup) return;

    while (pinGroup.children.length > 0) {
      pinGroup.remove(pinGroup.children[0]);
    }
    hitMeshesRef.current = [];
    pulseRingsRef.current = [];

    for (let i = 0; i < destinations.length; i++) {
      const dest = destinations[i];
      if (!dest.map_coords || dest.map_coords.length !== 2) continue;
      const [lon, lat] = dest.map_coords;

      const matchesFilter =
        filter === "all" ||
        (filter === "india" && dest.region === "india") ||
        (filter === "international" && dest.region === "international");
      const isSelected = dest.slug === selectedSlug;

      const basePos = latLonToVec3(lon, lat, GLOBE_RADIUS + 0.004);
      const normal = basePos.clone().normalize();
      const group = new THREE.Group();
      group.position.copy(basePos);
      group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);

      // Pin stem
      const stemH = isSelected ? 0.14 : matchesFilter ? 0.075 : 0.035;
      const stemGeo = new THREE.CylinderGeometry(0.0045, 0.0045, stemH, 8);
      stemGeo.rotateX(Math.PI / 2);
      stemGeo.translate(0, 0, stemH / 2);
      const stemMat = new THREE.MeshBasicMaterial({
        color: isSelected ? 0xfaf8f4 : 0xc8a45d,
        transparent: true,
        opacity: matchesFilter ? 0.95 : 0.25,
      });
      group.add(new THREE.Mesh(stemGeo, stemMat));

      // Glowing gold head sphere
      const headR = isSelected ? 0.034 : matchesFilter ? 0.022 : 0.013;
      const headGeo = new THREE.SphereGeometry(headR, 14, 14);
      headGeo.translate(0, 0, stemH);
      const headMat = new THREE.MeshStandardMaterial({
        color: isSelected ? 0xfaf8f4 : 0xd8b566,
        emissive: isSelected ? 0xc8a45d : 0x7c5e24,
        emissiveIntensity: isSelected ? 0.9 : 0.45,
        metalness: 0.5,
        roughness: 0.25,
        transparent: true,
        opacity: matchesFilter ? 1 : 0.3,
      });
      group.add(new THREE.Mesh(headGeo, headMat));

      // Pulsing ring halo for selected pin
      const ringGeo = new THREE.RingGeometry(0.028, 0.042, 24);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xe6c67a,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.set(0, 0, 0.004);
      group.add(ring);
      pulseRingsRef.current.push({ mesh: ring, phase: (i * 0.17) % 1, active: isSelected });

      // Generous invisible touch hit-sphere for easy mobile tap & desktop click
      const hitGeo = new THREE.SphereGeometry(0.085, 8, 8);
      hitGeo.translate(0, 0, stemH);
      const hitMesh = new THREE.Mesh(
        hitGeo,
        new THREE.MeshBasicMaterial({ visible: false })
      );
      group.add(hitMesh);
      hitMeshesRef.current.push({ mesh: hitMesh, dest });

      pinGroup.add(group);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [destinations, filter, selectedSlug]);

  // Smoothly rotate camera toward selected destination
  useEffect(() => {
    if (!selectedSlug || !cameraRef.current) return;
    const found = destinations.find((d) => d.slug === selectedSlug);
    if (!found?.map_coords) return;
    const [lon, lat] = found.map_coords;
    const curDist = cameraRef.current.position.length();
    const targetDist = Math.min(curDist, found.region === "india" ? 3.9 : 4.25);
    targetCamPosRef.current = latLonToVec3(lon, lat, targetDist);
    lastInteractRef.current = Date.now();
  }, [selectedSlug, destinations]);

  // Handle zoom toolbar buttons
  useEffect(() => {
    if (!zoomCommand || !cameraRef.current) return;
    const cam = cameraRef.current;
    if (zoomCommand.action === "reset") {
      targetCamPosRef.current = latLonToVec3(65, 22, 4.9);
      return;
    }
    const dir = cam.position.clone().normalize();
    const curDist = cam.position.length();
    const nextDist = THREE.MathUtils.clamp(
      zoomCommand.action === "in" ? curDist * 0.78 : curDist * 1.25,
      2.45,
      6.8
    );
    targetCamPosRef.current = dir.multiplyScalar(nextDist);
  }, [zoomCommand]);

  return (
    <div className="relative h-[460px] w-full overflow-hidden rounded-3xl border border-[#F5B94C]/28 bg-[radial-gradient(circle_at_50%_45%,#0F2C52_0%,#071B35_65%,#040F1F_100%)] shadow-[0_24px_70px_-20px_rgba(0,0,0,0.65)] sm:h-[560px] lg:h-[620px]">
      {!ready && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#071B35] text-white">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#F5B94C] border-t-transparent" />
          <p className="mt-3 text-xs uppercase tracking-[0.2em] text-[#F5B94C]">Rendering 3D World Atlas</p>
        </div>
      )}

      <div ref={containerRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {tooltip && (
        <div
          style={{ left: Math.min(tooltip.x + 14, 480), top: Math.max(tooltip.y - 48, 12) }}
          className="pointer-events-none absolute z-30 rounded-xl border border-[#F5B94C]/55 bg-[#071B35]/95 px-3.5 py-1.5 text-xs text-white shadow-xl backdrop-blur-md"
        >
          <p className="font-serif text-sm font-semibold text-white">{tooltip.label}</p>
          <p className="text-[0.62rem] font-semibold uppercase tracking-wider text-[#F5B94C]">{tooltip.sub}</p>
        </div>
      )}
    </div>
  );
}
