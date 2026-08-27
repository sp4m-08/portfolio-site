import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ArrowUpRight, X, RotateCcw, Eye, Sparkles, Compass, Layers, Rocket } from "lucide-react";
import ArrowButton from "./ArrowButton";
import { projects } from "../data/content";

function CodeWindow({ lines }) {
  if (!lines || lines.length === 0) return null;
  return (
    <div className="code-window mt-6">
      <div className="flex items-center gap-1.5 px-4 py-3 border-b border-bone/10">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
        <span className="ml-2 font-mono text-[0.68rem] text-graphite">preview.cpp</span>
      </div>
      <div className="px-5 py-4 overflow-x-auto">
        {lines.map(([text, kind], i) => (
          <div
            key={i}
            className={`code-line ${
              kind === "comment"
                ? "code-line--comment text-graphite italic"
                : kind === "dim"
                  ? "code-line--dim text-bone/70"
                  : kind === "accent"
                    ? "code-line--accent text-lime font-medium"
                    : "text-bone/90"
            }`}
          >
            {text}
          </div>
        ))}
      </div>
    </div>
  );
}

// Color schemes and planet properties for each project
const PLANET_CONFIGS = [
  {
    radius: 0.65,
    orbitRadius: 3.2,
    speed: 0.5,
    color: "#E76F00", // Booklease (Amber / Go)
    emissive: "#FFA000",
    hasRing: true,
    ringColor: "#FFD54F",
  },
  {
    radius: 0.75,
    orbitRadius: 4.8,
    speed: 0.38,
    color: "#7C3AED", // Smart Crop (Violet / LangGraph AI)
    emissive: "#A78BFA",
    hasRing: false,
  },
  {
    radius: 0.7,
    orbitRadius: 6.3,
    speed: 0.3,
    color: "#00ADD8", // TransitOps (Electric Blue / Redis)
    emissive: "#38BDF8",
    hasRing: true,
    ringColor: "#67E8F9",
  },
  {
    radius: 0.85,
    orbitRadius: 7.8,
    speed: 0.24,
    color: "#C6F432", // Spectra (Bioluminescent Lime / ESP8266)
    emissive: "#A3E635",
    hasRing: true,
    ringColor: "#D9F99D",
  },
  {
    radius: 0.8,
    orbitRadius: 9.4,
    speed: 0.18,
    color: "#E7352C", // 4-DOF Robotic Arm (Ruby / ESP32 CV)
    emissive: "#F87171",
    hasRing: false,
  },
];

export default function ProjectSolarSystem3D({ onSelectProject }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [hoveredProject, setHoveredProject] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [isZooming, setIsZooming] = useState(false);
  const [targetPlanetInfo, setTargetPlanetInfo] = useState(null);
  const [isOrbitPaused, setIsOrbitPaused] = useState(false);

  const sceneStateRef = useRef({
    scene: null,
    camera: null,
    renderer: null,
    planets: [],
    sun: null,
    universeGroup: null,
    orbitGroups: [],
    raycaster: new THREE.Raycaster(),
    mouse: new THREE.Vector2(-100, -100),
    isDragging: false,
    prevMousePos: { x: 0, y: 0 },
    rotationVelocity: { x: 0, y: 0 },
    isZoomed: false,
  });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 550;

    // --- Scene & Camera ---
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 11, 18);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const state = sceneStateRef.current;
    state.scene = scene;
    state.camera = camera;
    state.renderer = renderer;

    // Master universe container
    const universeGroup = new THREE.Group();
    scene.add(universeGroup);
    state.universeGroup = universeGroup;

    // --- Central Glowing Star (The Core) ---
    const sunGeo = new THREE.SphereGeometry(1.4, 32, 32);
    const sunMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#c6f432"),
      emissive: new THREE.Color("#c6f432"),
      emissiveIntensity: 0.8,
      roughness: 0.1,
      wireframe: true,
    });
    const sun = new THREE.Mesh(sunGeo, sunMat);
    universeGroup.add(sun);
    state.sun = sun;

    // Inner fiery corona
    const coronaGeo = new THREE.IcosahedronGeometry(1.1, 2);
    const coronaMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#ffffff"),
      wireframe: true,
      transparent: true,
      opacity: 0.4,
    });
    const corona = new THREE.Mesh(coronaGeo, coronaMat);
    sun.add(corona);

    // Star point light
    const sunLight = new THREE.PointLight(0xffffff, 2.8, 50);
    scene.add(sunLight);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    // Background cosmic particle dust
    const dustCount = 220;
    const dustGeo = new THREE.BufferGeometry();
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 44;
      dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 28;
      dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 44;
    }
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0x758080,
      size: 0.08,
      transparent: true,
      opacity: 0.6,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // --- Create Orbiting Project Planets ---
    const planets = [];
    const orbitGroups = [];

    projects.forEach((proj, idx) => {
      const cfg = PLANET_CONFIGS[idx % PLANET_CONFIGS.length];

      // Orbit track line
      const orbitCurve = new THREE.EllipseCurve(
        0, 0,
        cfg.orbitRadius, cfg.orbitRadius,
        0, 2 * Math.PI,
        false,
        0
      );
      const orbitPoints = orbitCurve.getPoints(100);
      const orbitGeo = new THREE.BufferGeometry().setFromPoints(
        orbitPoints.map((p) => new THREE.Vector3(p.x, 0, p.y))
      );
      const orbitMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(cfg.color),
        transparent: true,
        opacity: 0.25,
      });
      const orbitLine = new THREE.Line(orbitGeo, orbitMat);
      universeGroup.add(orbitLine);

      // Orbit Pivot Group (rotates around sun)
      const orbitPivot = new THREE.Group();
      orbitPivot.rotation.y = (idx * Math.PI * 2) / projects.length;
      universeGroup.add(orbitPivot);
      orbitGroups.push({ pivot: orbitPivot, speed: cfg.speed });

      // Planet Mesh
      const planetGeo = new THREE.SphereGeometry(cfg.radius, 28, 28);
      const planetMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(cfg.color),
        emissive: new THREE.Color(cfg.emissive),
        emissiveIntensity: 0.45,
        roughness: 0.25,
        metalness: 0.4,
      });
      const planetMesh = new THREE.Mesh(planetGeo, planetMat);
      planetMesh.position.set(cfg.orbitRadius, 0, 0);
      planetMesh.userData = { project: proj, index: idx, config: cfg, mesh: planetMesh };
      orbitPivot.add(planetMesh);
      planets.push(planetMesh);

      // Optional Planetary Ring
      if (cfg.hasRing) {
        const ringGeo = new THREE.RingGeometry(cfg.radius * 1.3, cfg.radius * 1.8, 32);
        const ringMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(cfg.ringColor || cfg.color),
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.6,
        });
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.rotation.x = Math.PI / 2.5;
        planetMesh.add(ringMesh);
      }

      // Floating Glow Halo
      const haloGeo = new THREE.SphereGeometry(cfg.radius * 1.25, 16, 16);
      const haloMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(cfg.color),
        wireframe: true,
        transparent: true,
        opacity: 0.35,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      planetMesh.add(halo);
    });

    state.planets = planets;
    state.orbitGroups = orbitGroups;

    // --- Interactive Mouse & Drag Rotation ---
    const onMouseDown = (e) => {
      state.isDragging = true;
      state.prevMousePos = { x: e.clientX, y: e.clientY };
    };

    const onMouseUp = () => {
      state.isDragging = false;
    };

    const onMouseMove = (e) => {
      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      state.mouse.x = x;
      state.mouse.y = y;

      if (state.isDragging && !state.isZoomed) {
        const deltaX = e.clientX - state.prevMousePos.x;
        const deltaY = e.clientY - state.prevMousePos.y;

        state.rotationVelocity.y = deltaX * 0.005;
        state.rotationVelocity.x = deltaY * 0.005;

        universeGroup.rotation.y += state.rotationVelocity.y;
        universeGroup.rotation.x += state.rotationVelocity.x;

        state.prevMousePos = { x: e.clientX, y: e.clientY };
      }
    };

    // Click handler on canvas (Raycasting to zoom into planet)
    const onCanvasClick = (e) => {
      if (state.isZoomed) return;

      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

      state.raycaster.setFromCamera({ x, y }, camera);
      const intersects = state.raycaster.intersectObjects(planets, true);

      if (intersects.length > 0) {
        let hitMesh = intersects[0].object;
        while (hitMesh && !hitMesh.userData.project && hitMesh.parent) {
          hitMesh = hitMesh.parent;
        }
        if (hitMesh && hitMesh.userData.project) {
          zoomIntoPlanet(hitMesh.userData.project);
        }
      }
    };

    // Wheel zoom
    const onWheel = (e) => {
      e.preventDefault();
      if (state.isZoomed) return;
      const zoomDelta = e.deltaY * 0.015;
      const newZ = Math.max(9, Math.min(28, camera.position.z + zoomDelta));
      const newY = (newZ / 18) * 11;
      camera.position.z = newZ;
      camera.position.y = newY;
    };

    canvas.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    canvas.addEventListener("mousemove", onMouseMove);
    canvas.addEventListener("click", onCanvasClick);
    canvas.addEventListener("wheel", onWheel, { passive: false });

    // Touch support for mobile devices
    let touchStart = { x: 0, y: 0 };
    const onTouchStart = (e) => {
      if (e.touches.length === 1) {
        touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };
    const onTouchMove = (e) => {
      if (e.touches.length === 1 && !state.isZoomed) {
        const dx = e.touches[0].clientX - touchStart.x;
        const dy = e.touches[0].clientY - touchStart.y;
        universeGroup.rotation.y += dx * 0.008;
        universeGroup.rotation.x += dy * 0.008;
        touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };
    canvas.addEventListener("touchstart", onTouchStart);
    // --- IntersectionObserver to pause loop when scrolled past (0% offscreen CPU) ---
    let isVisible = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { rootMargin: "140px" }
    );
    observer.observe(container);

    // --- Animation Render Loop ---
    let reqId;
    const clock = new THREE.Clock();

    const animate = () => {
      reqId = requestAnimationFrame(animate);
      if (!isVisible) return; // Skip rendering when off-screen to save 100% GPU/CPU load!

      const delta = clock.getDelta();

      // Inertial damping for mouse rotation
      if (!state.isDragging) {
        state.rotationVelocity.x *= 0.92;
        state.rotationVelocity.y *= 0.92;
        universeGroup.rotation.y += state.rotationVelocity.y;
        universeGroup.rotation.x += state.rotationVelocity.x;
      }

      // Rotate sun
      if (sun) {
        sun.rotation.y += 0.008;
        corona.rotation.x += 0.012;
      }

      // Orbit planetary movement (pause if user paused or is zooming)
      if (!isOrbitPaused && !state.isZoomed) {
        orbitGroups.forEach((og) => {
          og.pivot.rotation.y += 0.006 * og.speed;
        });
      }

      // Self-rotate each planet
      planets.forEach((p) => {
        p.rotation.y += 0.015;
      });

      // Raycasting for hover state
      if (!state.isDragging && !state.isZoomed) {
        state.raycaster.setFromCamera(state.mouse, camera);
        const intersects = state.raycaster.intersectObjects(planets, true);

        if (intersects.length > 0) {
          let hitMesh = intersects[0].object;
          while (hitMesh && !hitMesh.userData.project && hitMesh.parent) {
            hitMesh = hitMesh.parent;
          }
          if (hitMesh && hitMesh.userData.project) {
            canvas.style.cursor = "pointer";
            setHoveredProject(hitMesh.userData.project);
            hitMesh.scale.setScalar(1.25);
          }
        } else {
          canvas.style.cursor = state.isDragging ? "grabbing" : "grab";
          setHoveredProject(null);
          planets.forEach((p) => p.scale.setScalar(1.0));
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    // --- Resize Handler ---
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(reqId);
      observer.disconnect();
      canvas.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      canvas.removeEventListener("mousemove", onMouseMove);
      canvas.removeEventListener("click", onCanvasClick);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("touchstart", onTouchStart);
      canvas.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    };
  }, [isOrbitPaused]);

  // Two-phase cinematic zoom: First zoom the 3D camera completely in, then open card modal
  const zoomIntoPlanet = (proj) => {
    const state = sceneStateRef.current;
    if (!state.camera) return;

    state.isZoomed = true;
    setIsZooming(true);
    setTargetPlanetInfo(proj);
    setHoveredProject(null);

    // Find the planet mesh in the scene
    const targetMesh = state.planets.find(
      (p) => p.userData?.project?.index === proj.index
    );

    let targetX = 0;
    let targetY = 3.5;
    let targetZ = 6.5;

    if (targetMesh) {
      const worldPos = new THREE.Vector3();
      targetMesh.getWorldPosition(worldPos);
      targetX = worldPos.x * 0.45;
      targetY = worldPos.y * 0.45 + 2.0;
      targetZ = worldPos.z * 0.45 + 5.5;
    }

    // Step 1: Smooth 3D fly-in camera animation (1.3s)
    gsap.to(state.camera.position, {
      x: targetX,
      y: targetY,
      z: targetZ,
      duration: 1.35,
      ease: "power2.inOut",
      onComplete: () => {
        // Step 2: Now that camera has zoomed fully in, open the detailed project modal!
        setIsZooming(false);
        setSelectedProject(proj);
        setShowModal(true);

        if (onSelectProject) {
          onSelectProject(proj);
        }
      },
    });
  };

  // Zoom back out to full celestial solar system view
  const zoomBackToOrbit = () => {
    setShowModal(false);

    // Fade out modal first, then zoom camera back out
    setTimeout(() => {
      setSelectedProject(null);
      setTargetPlanetInfo(null);
      const state = sceneStateRef.current;

      if (state.camera) {
        gsap.to(state.camera.position, {
          x: 0,
          y: 11,
          z: 18,
          duration: 1.25,
          ease: "power3.out",
          onComplete: () => {
            state.isZoomed = false;
          },
        });
      } else {
        state.isZoomed = false;
      }
    }, 200);
  };

  return (
    <div className="relative w-full overflow-visible select-none py-4">
      {/* Top Solar Status Hint - Floating cleanly without container box */}
      <div className="flex items-center justify-between pointer-events-auto mb-3">
        <div className="flex items-center gap-2 font-mono text-xs text-bone/80">
          <span className="h-2 w-2 rounded-full bg-lime animate-pulse" />
          <span className="text-lime font-bold tracking-wider">3D PROJECT GALAXY</span>
          <span className="text-graphite hidden sm:inline">&bull; Drag to rotate in 3D &bull; Click planet to fly in</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsOrbitPaused(!isOrbitPaused)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-bone/15 text-bone/90 hover:text-lime hover:border-lime/40 text-xs font-mono backdrop-blur-md transition-colors"
            title={isOrbitPaused ? "Resume planetary orbit" : "Pause planetary orbit"}
          >
            <RotateCcw size={12} className={isOrbitPaused ? "" : "animate-spin"} style={{ animationDuration: "8s" }} />
            <span>{isOrbitPaused ? "Resume Orbit" : "Orbiting"}</span>
          </button>
        </div>
      </div>

      {/* 3D WebGL Canvas Viewport - Borderless & Floating in transparent space */}
      <div
        ref={containerRef}
        className="relative w-full h-[540px] sm:h-[620px] flex items-center justify-center cursor-grab active:cursor-grabbing"
      >
        <canvas ref={canvasRef} className="w-full h-full" />

        {/* Warp / Flying-In HUD Indicator during the 3D zoom camera animation */}
        {isZooming && targetPlanetInfo && (
          <div className="absolute inset-0 pointer-events-none z-20 flex flex-col items-center justify-center bg-ink/30 backdrop-blur-[2px] animate-in fade-in duration-300">
            <div className="flex items-center gap-2.5 px-6 py-3 rounded-2xl border border-lime/60 bg-ink/90 backdrop-blur-xl shadow-[0_0_40px_rgba(198,244,50,0.35)] animate-pulse">
              <Rocket size={16} className="text-lime animate-bounce" />
              <span className="font-mono text-xs font-bold tracking-widest text-lime uppercase">
                APPROACHING PLANET {targetPlanetInfo.index} &bull; {targetPlanetInfo.title.split("—")[0].trim()}...
              </span>
            </div>
          </div>
        )}

        {/* Hover Tooltip Overlay (when idle and not zooming) */}
        {hoveredProject && !selectedProject && !isZooming && (
          <div className="absolute bottom-16 left-1/2 -translate-x-1/2 pointer-events-none z-20 flex flex-col items-center gap-1 px-5 py-2.5 rounded-2xl border border-lime/50 bg-ink/90 backdrop-blur-xl shadow-[0_10px_30px_rgba(198,244,50,0.25)] animate-in fade-in zoom-in-95 duration-150">
            <span className="font-mono text-[0.68rem] tracking-widest text-lime uppercase">
              Planet {hoveredProject.index} &bull; {hoveredProject.category}
            </span>
            <p className="font-medium text-bone text-base text-center">
              {hoveredProject.title}
            </p>
            <span className="font-mono text-[0.65rem] text-graphite flex items-center gap-1 mt-0.5">
              <Eye size={10} /> Click to zoom in &amp; inspect project
            </span>
          </div>
        )}
      </div>

      {/* Bottom Planet Quick-Selector Ribbon - Clean floating pills */}
      <div className="mt-4 flex items-center justify-start sm:justify-center gap-2 overflow-x-auto py-2">
        <span className="font-mono text-[0.7rem] uppercase tracking-widest text-graphite hidden md:inline mr-2">
          Orbits:
        </span>
        {projects.map((p, idx) => {
          const cfg = PLANET_CONFIGS[idx % PLANET_CONFIGS.length];
          const isCurrent = (selectedProject?.index === p.index) || (targetPlanetInfo?.index === p.index);
          return (
            <button
              key={p.index}
              onClick={() => zoomIntoPlanet(p)}
              disabled={isZooming}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-mono transition-all duration-200 shrink-0 ${
                isCurrent
                  ? "border-lime bg-lime/10 text-lime shadow-[0_0_15px_rgba(198,244,50,0.2)]"
                  : "border-bone/10 bg-bone/[0.02] text-bone/80 hover:border-lime/40 hover:text-bone"
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: cfg.color, boxShadow: `0 0 8px ${cfg.color}` }}
              />
              <span>{p.index} {p.title.split("—")[0].trim()}</span>
            </button>
          );
        })}
      </div>

      {/* --- Cinematic Detail Modal Card (Opens ONLY after the 3D zoom camera completes!) --- */}
      {selectedProject && showModal && (
        <div
          className="absolute inset-0 z-30 flex items-center justify-center p-4 sm:p-8 bg-ink/85 backdrop-blur-2xl animate-in fade-in zoom-in-95 duration-300 overflow-y-auto"
          onClick={zoomBackToOrbit}
        >
          <div
            className="relative w-full max-w-3xl rounded-3xl border border-lime/40 bg-ink/95 p-6 sm:p-10 shadow-[0_25px_90px_rgba(0,0,0,0.9)] text-bone my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header & Back to Orbit */}
            <div className="flex items-center justify-between border-b border-bone/10 pb-5">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-lime/10 border border-lime/40 font-mono text-sm font-bold text-lime">
                  {selectedProject.index}
                </span>
                <span className="font-mono text-xs uppercase tracking-widest text-graphite">
                  {selectedProject.category} &bull; {selectedProject.date}
                </span>
              </div>
              <button
                onClick={zoomBackToOrbit}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-bone/20 text-graphite hover:text-bone hover:border-lime transition-colors text-xs font-mono"
                aria-label="Back to orbit"
              >
                <X size={14} />
                <span>Orbit View</span>
              </button>
            </div>

            {/* Title & Description */}
            <div className="mt-6">
              <h3 className="text-2xl sm:text-3xl font-bold leading-snug text-bone">
                {selectedProject.title}
              </h3>
              <p className="mt-4 leading-relaxed text-bone/80 text-base sm:text-lg">
                {selectedProject.description}
              </p>
            </div>

            {/* Tags */}
            <div className="mt-6 flex flex-wrap gap-2">
              {selectedProject.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-full border border-bone/15 bg-bone/[0.04] text-xs font-mono text-lime"
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Interactive Code Window */}
            {selectedProject.code && <CodeWindow lines={selectedProject.code} />}

            {/* CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-4 pt-5 border-t border-bone/10">
              <ArrowButton
                href={selectedProject.github}
                label="View Source Code"
                ariaLabel={`View ${selectedProject.title} on GitHub`}
              />
              {selectedProject.live && (
                <ArrowButton
                  href={selectedProject.live}
                  label="Live Deployment"
                  ariaLabel={`View ${selectedProject.title} live demo`}
                />
              )}
              <button
                onClick={zoomBackToOrbit}
                className="ghost-btn ml-auto text-xs"
              >
                Close &amp; Back to Orbit &rarr;
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
