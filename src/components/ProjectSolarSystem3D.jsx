import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ArrowUpRight, X, RotateCcw, Eye, Pause, Play } from "lucide-react";
import CodeSnippetBox from "./CodeSnippetBox";
import { projects } from "../data/content";

const PLANET_CONFIGS = [
  {
    radius: 0.65,
    orbitRadius: 3.2,
    speed: 0.5,
    color: "#E76F00",
    emissive: "#FFA000",
    hasRing: true,
    ringColor: "#FFD54F",
  },
  {
    radius: 0.75,
    orbitRadius: 4.8,
    speed: 0.38,
    color: "#7C3AED",
    emissive: "#A78BFA",
    hasRing: false,
  },
  {
    radius: 0.7,
    orbitRadius: 6.3,
    speed: 0.3,
    color: "#00ADD8",
    emissive: "#38BDF8",
    hasRing: true,
    ringColor: "#67E8F9",
  },
  {
    radius: 0.85,
    orbitRadius: 7.8,
    speed: 0.24,
    color: "#10B981",
    emissive: "#34D399",
    hasRing: true,
    ringColor: "#6EE7B7",
  },
  {
    radius: 0.8,
    orbitRadius: 9.4,
    speed: 0.18,
    color: "#E7352C",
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
  const isOrbitPausedRef = useRef(false);
  const syncLoopRef = useRef(null);
  const renderFrameRef = useRef(null);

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

  const zoomIntoPlanet = useCallback(
    (proj) => {
      const state = sceneStateRef.current;
      if (!state.camera) return;

      state.isZoomed = true;
      setIsZooming(true);
      setTargetPlanetInfo(proj);
      setHoveredProject(null);

      const targetMesh = state.planets.find((p) => p.userData?.project?.index === proj.index);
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

      gsap.to(state.camera.position, {
        x: targetX,
        y: targetY,
        z: targetZ,
        duration: 0.9,
        ease: "power2.inOut",
        onUpdate: () => {
          renderFrameRef.current?.();
        },
        onComplete: () => {
          setIsZooming(false);
          setSelectedProject(proj);
          setShowModal(true);
          renderFrameRef.current?.();
          if (onSelectProject) onSelectProject(proj);
        },
      });
    },
    [onSelectProject]
  );

  const zoomIntoPlanetRef = useRef(zoomIntoPlanet);
  useEffect(() => {
    zoomIntoPlanetRef.current = zoomIntoPlanet;
  }, [zoomIntoPlanet]);

  useEffect(() => {
    isOrbitPausedRef.current = isOrbitPaused;
    syncLoopRef.current?.();
  }, [isOrbitPaused]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile =
      (container.clientWidth || window.innerWidth) < 768 ||
      (window.matchMedia && !window.matchMedia("(pointer: fine)").matches);
    const width = container.clientWidth || 800;
    const height = container.clientHeight || 540;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 11, 18);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !isMobile,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isMobile ? 1 : Math.min(window.devicePixelRatio, 1.5));

    const state = sceneStateRef.current;
    state.scene = scene;
    state.camera = camera;
    state.renderer = renderer;

    const universeGroup = new THREE.Group();
    scene.add(universeGroup);
    state.universeGroup = universeGroup;

    const sun = new THREE.Mesh(
      new THREE.SphereGeometry(1.4, 32, 32),
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#60A5FA"),
        emissive: new THREE.Color("#3B82F6"),
        emissiveIntensity: 0.75,
        roughness: 0.15,
        wireframe: true,
      })
    );
    universeGroup.add(sun);
    state.sun = sun;

    const corona = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.05, 2),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#FFFFFF"),
        wireframe: true,
        transparent: true,
        opacity: 0.38,
      })
    );
    sun.add(corona);

    scene.add(new THREE.PointLight(0xffffff, 2.8, 50));
    scene.add(new THREE.AmbientLight(0xffffff, 0.95));

    const dustCount = isMobile ? 80 : 200;
    const dustGeo = new THREE.BufferGeometry();
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 44;
      dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 28;
      dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 44;
    }
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
    scene.add(
      new THREE.Points(
        dustGeo,
        new THREE.PointsMaterial({ color: 0x64748b, size: 0.08, transparent: true, opacity: 0.65 })
      )
    );

    const planets = [];
    const orbitGroups = [];
    const orbitSegments = isMobile ? 56 : 100;
    const sphereSegs = isMobile ? 18 : 28;

    projects.forEach((proj, idx) => {
      const cfg = PLANET_CONFIGS[idx % PLANET_CONFIGS.length];
      const orbitCurve = new THREE.EllipseCurve(0, 0, cfg.orbitRadius, cfg.orbitRadius, 0, 2 * Math.PI, false, 0);
      const orbitGeo = new THREE.BufferGeometry().setFromPoints(
        orbitCurve.getPoints(orbitSegments).map((p) => new THREE.Vector3(p.x, 0, p.y))
      );
      universeGroup.add(
        new THREE.Line(
          orbitGeo,
          new THREE.LineBasicMaterial({
            color: new THREE.Color(cfg.color),
            transparent: true,
            opacity: 0.28,
          })
        )
      );

      const orbitPivot = new THREE.Group();
      orbitPivot.rotation.y = (idx * Math.PI * 2) / projects.length;
      universeGroup.add(orbitPivot);
      orbitGroups.push({ pivot: orbitPivot, speed: cfg.speed });

      const planetMesh = new THREE.Mesh(
        new THREE.SphereGeometry(cfg.radius, sphereSegs, sphereSegs),
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(cfg.color),
          emissive: new THREE.Color(cfg.emissive),
          emissiveIntensity: 0.45,
          roughness: 0.25,
          metalness: 0.4,
        })
      );
      planetMesh.position.set(cfg.orbitRadius, 0, 0);
      planetMesh.userData = { project: proj, index: idx, config: cfg, mesh: planetMesh };
      orbitPivot.add(planetMesh);
      planets.push(planetMesh);

      if (cfg.hasRing) {
        const ringMesh = new THREE.Mesh(
          new THREE.RingGeometry(cfg.radius * 1.3, cfg.radius * 1.8, 32),
          new THREE.MeshBasicMaterial({
            color: new THREE.Color(cfg.ringColor || cfg.color),
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.6,
          })
        );
        ringMesh.rotation.x = Math.PI / 2.5;
        planetMesh.add(ringMesh);
      }

      planetMesh.add(
        new THREE.Mesh(
          new THREE.SphereGeometry(cfg.radius * 1.25, 16, 16),
          new THREE.MeshBasicMaterial({
            color: new THREE.Color(cfg.color),
            wireframe: true,
            transparent: true,
            opacity: 0.32,
          })
        )
      );
    });

    state.planets = planets;
    state.orbitGroups = orbitGroups;

    let isVisible = true;
    let isTabHidden = typeof document !== "undefined" ? document.hidden : false;
    let lastHoveredIdx = -1;
    let reqId = 0;

    const shouldRunContinuous = () =>
      isVisible && !isTabHidden && !isOrbitPausedRef.current;

    const stepFrame = () => {
      reqId = 0;
      if (!isVisible || isTabHidden) return;

      let needsAnotherFrame = shouldRunContinuous();

      if (!state.isDragging) {
        if (
          Math.abs(state.rotationVelocity.x) > 0.0001 ||
          Math.abs(state.rotationVelocity.y) > 0.0001
        ) {
          state.rotationVelocity.x *= 0.92;
          state.rotationVelocity.y *= 0.92;
          universeGroup.rotation.y += state.rotationVelocity.y;
          universeGroup.rotation.x += state.rotationVelocity.x;
          needsAnotherFrame = true;
        } else {
          state.rotationVelocity.x = 0;
          state.rotationVelocity.y = 0;
        }
      } else {
        needsAnotherFrame = true;
      }

      if (!reducedMotion && !isOrbitPausedRef.current) {
        if (sun) {
          sun.rotation.y += 0.006;
          corona.rotation.x += 0.01;
        }
        if (!state.isZoomed) {
          orbitGroups.forEach((og) => {
            og.pivot.rotation.y += 0.0055 * og.speed;
          });
        }
        planets.forEach((p) => {
          p.rotation.y += 0.012;
        });
      }

      if (!state.isDragging && !state.isZoomed && state.mouse.x > -2) {
        state.raycaster.setFromCamera(state.mouse, camera);
        const intersects = state.raycaster.intersectObjects(planets, true);
        let nextProj = null;
        let nextIdx = -1;
        if (intersects.length > 0) {
          let hitMesh = intersects[0].object;
          while (hitMesh && !hitMesh.userData.project && hitMesh.parent) hitMesh = hitMesh.parent;
          if (hitMesh?.userData?.project) {
            nextProj = hitMesh.userData.project;
            nextIdx = hitMesh.userData.index;
          }
        }
        if (nextIdx !== lastHoveredIdx) {
          lastHoveredIdx = nextIdx;
          canvas.style.cursor = nextProj ? "pointer" : "grab";
          setHoveredProject(nextProj);
          planets.forEach((p, idx) =>
            p.scale.setScalar(idx === nextIdx ? 1.22 : 1.0)
          );
        }
      }

      renderer.render(scene, camera);

      if (needsAnotherFrame && isVisible && !isTabHidden) {
        reqId = requestAnimationFrame(stepFrame);
      }
    };

    const requestFrame = () => {
      if (!reqId && isVisible && !isTabHidden) {
        reqId = requestAnimationFrame(stepFrame);
      }
    };

    const syncLoop = () => {
      if (shouldRunContinuous()) {
        requestFrame();
      } else if ((!isVisible || isTabHidden) && reqId) {
        cancelAnimationFrame(reqId);
        reqId = 0;
      }
    };

    syncLoopRef.current = syncLoop;
    renderFrameRef.current = requestFrame;

    const onMouseDown = (e) => {
      state.isDragging = true;
      state.prevMousePos = { x: e.clientX, y: e.clientY };
      requestFrame();
    };
    const onMouseUp = () => {
      state.isDragging = false;
    };
    const onMouseMove = (e) => {
      const rect = container.getBoundingClientRect();
      state.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      state.mouse.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

      if (state.isDragging && !state.isZoomed) {
        const deltaX = e.clientX - state.prevMousePos.x;
        const deltaY = e.clientY - state.prevMousePos.y;
        state.rotationVelocity.y = deltaX * 0.005;
        state.rotationVelocity.x = deltaY * 0.005;
        universeGroup.rotation.y += state.rotationVelocity.y;
        universeGroup.rotation.x += state.rotationVelocity.x;
        state.prevMousePos = { x: e.clientX, y: e.clientY };
      }
      requestFrame();
    };

    const onCanvasClick = (e) => {
      if (state.isZoomed) return;
      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      state.raycaster.setFromCamera({ x, y }, camera);
      const intersects = state.raycaster.intersectObjects(planets, true);
      if (intersects.length > 0) {
        let hitMesh = intersects[0].object;
        while (hitMesh && !hitMesh.userData.project && hitMesh.parent) hitMesh = hitMesh.parent;
        if (hitMesh?.userData?.project) zoomIntoPlanetRef.current(hitMesh.userData.project);
      }
    };

    const onWheel = (e) => {
      e.preventDefault();
      if (state.isZoomed) return;
      const zoomDelta = e.deltaY * 0.015;
      const newZ = Math.max(9, Math.min(28, camera.position.z + zoomDelta));
      camera.position.z = newZ;
      camera.position.y = (newZ / 18) * 11;
      requestFrame();
    };

    let touchStart = { x: 0, y: 0 };
    const onTouchStart = (e) => {
      if (e.touches.length === 1) touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };
    const onTouchMove = (e) => {
      if (e.touches.length === 1 && !state.isZoomed) {
        const dx = e.touches[0].clientX - touchStart.x;
        const dy = e.touches[0].clientY - touchStart.y;
        if (Math.abs(dx) > Math.abs(dy)) {
          universeGroup.rotation.y += dx * 0.008;
          requestFrame();
        }
        touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };

    canvas.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    canvas.addEventListener("mousemove", onMouseMove);
    canvas.addEventListener("click", onCanvasClick);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    canvas.addEventListener("touchstart", onTouchStart, { passive: true });
    canvas.addEventListener("touchmove", onTouchMove, { passive: true });

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        syncLoop();
      },
      { rootMargin: "140px" }
    );
    observer.observe(container);

    const onVisibilityChange = () => {
      isTabHidden = document.hidden;
      syncLoop();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    requestFrame();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestFrame();
    };
    window.addEventListener("resize", onResize);

    return () => {
      if (reqId) cancelAnimationFrame(reqId);
      syncLoopRef.current = null;
      renderFrameRef.current = null;
      gsap.killTweensOf(camera.position);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      canvas.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      canvas.removeEventListener("mousemove", onMouseMove);
      canvas.removeEventListener("click", onCanvasClick);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("touchstart", onTouchStart);
      canvas.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("resize", onResize);

      scene.traverse((obj) => {
        if (obj.geometry) {
          obj.geometry.dispose();
        }
        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach((mat) => mat.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      scene.clear();
      renderer.dispose();
      state.scene = null;
      state.camera = null;
      state.renderer = null;
      state.planets = [];
      state.sun = null;
      state.universeGroup = null;
      state.orbitGroups = [];
    };
  }, []);

  const zoomBackToOrbit = () => {
    setShowModal(false);
    setTimeout(() => {
      setSelectedProject(null);
      setTargetPlanetInfo(null);
      const state = sceneStateRef.current;
      if (state.camera) {
        gsap.to(state.camera.position, {
          x: 0,
          y: 11,
          z: 18,
          duration: 0.9,
          ease: "power3.out",
          onUpdate: () => {
            renderFrameRef.current?.();
          },
          onComplete: () => {
            state.isZoomed = false;
            renderFrameRef.current?.();
          },
        });
      } else {
        state.isZoomed = false;
      }
    }, 150);
  };

  useEffect(() => {
    if (!showModal) return;
    const onKey = (e) => {
      if (e.key === "Escape") zoomBackToOrbit();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showModal]);

  return (
    <div className="relative w-full select-none">
      {/* Control strip */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-xs text-[var(--color-muted)]">
          Drag to rotate 3D orbits · Scroll to zoom · Select a node to inspect
        </p>

        <button
          type="button"
          onClick={() => setIsOrbitPaused((prev) => !prev)}
          aria-pressed={isOrbitPaused}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 font-mono text-xs font-medium text-[var(--color-foreground)] transition-colors hover:border-[var(--color-accent)]"
        >
          {isOrbitPaused ? (
            <>
              <Play size={13} aria-hidden="true" />
              <span>Resume Orbit</span>
            </>
          ) : (
            <>
              <Pause size={13} aria-hidden="true" />
              <span>Pause Orbit</span>
            </>
          )}
        </button>
      </div>

      {/* 3D WebGL Observatory Viewport */}
      <div
        ref={containerRef}
        className="relative h-[460px] sm:h-[560px] w-full overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[#0B0E14]"
      >
        <canvas
          ref={canvasRef}
          className="block h-full w-full"
          style={{ touchAction: "pan-y" }}
        />

        {isZooming && targetPlanetInfo && (
          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
            <div className="rounded-xl border border-white/20 bg-[#12151C] px-5 py-3 font-mono text-xs font-medium tracking-wider text-white uppercase">
              Approaching {targetPlanetInfo.index}: {targetPlanetInfo.shortTitle}
            </div>
          </div>
        )}

        {hoveredProject && !selectedProject && !isZooming && (
          <div className="pointer-events-none absolute bottom-5 left-1/2 z-20 -translate-x-1/2 rounded-xl border border-white/15 bg-[#12151C]/95 px-4 py-2.5 text-center text-white">
            <span className="block font-mono text-[11px] uppercase tracking-wider text-[#93C5FD]">
              {hoveredProject.index} · {hoveredProject.category}
            </span>
            <p className="mt-0.5 text-sm font-semibold">{hoveredProject.title}</p>
            <span className="mt-0.5 inline-flex items-center gap-1 font-mono text-[11px] text-[#9CA3AF]">
              <Eye size={11} aria-hidden="true" /> Click to inspect
            </span>
          </div>
        )}

        {/* Modal Overlay inside Viewport */}
        {selectedProject && showModal && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="orbit-modal-title"
            className="absolute inset-0 z-30 flex items-center justify-center overflow-y-auto bg-black/80 p-4 sm:p-6 backdrop-blur-md"
            onClick={zoomBackToOrbit}
          >
            <div
              className="my-auto w-full max-w-2xl rounded-2xl border border-[var(--color-border)] bg-[var(--color-background)] p-5 sm:p-7 text-[var(--color-foreground)] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-7 items-center rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2 font-mono text-xs font-semibold text-[var(--color-accent)]">
                    {selectedProject.index}
                  </span>
                  <span className="font-mono text-xs uppercase tracking-wider text-[var(--color-muted)]">
                    {selectedProject.category} · {selectedProject.date}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={zoomBackToOrbit}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 font-mono text-xs text-[var(--color-foreground)] hover:border-[var(--color-accent)]"
                  aria-label="Return to orbit view"
                >
                  <X size={14} aria-hidden="true" />
                  <span>Orbit View</span>
                </button>
              </div>

              <h3 id="orbit-modal-title" className="mt-5 text-xl sm:text-2xl font-semibold leading-snug">
                {selectedProject.title}
              </h3>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[var(--color-muted)]">
                {selectedProject.description}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {selectedProject.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 font-mono text-xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {selectedProject.code && (
                <div className="mt-5">
                  <CodeSnippetBox lines={selectedProject.code} file={selectedProject.file} />
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4">
                <a
                  href={selectedProject.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--color-foreground)] px-4 text-sm font-semibold text-[var(--color-background)]"
                >
                  <span>View repository</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={zoomBackToOrbit}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--color-border)] px-3.5 font-mono text-xs text-[var(--color-foreground)] hover:border-[var(--color-accent)]"
                >
                  <RotateCcw size={13} aria-hidden="true" />
                  <span>Back to Orbit</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quick Orbit Selector Ribbon */}
      <div className="mt-4 flex flex-wrap items-center justify-start sm:justify-center gap-2">
        {projects.map((p, idx) => {
          const cfg = PLANET_CONFIGS[idx % PLANET_CONFIGS.length];
          const isCurrent =
            selectedProject?.index === p.index || targetPlanetInfo?.index === p.index;
          return (
            <button
              key={p.index}
              type="button"
              onClick={() => zoomIntoPlanet(p)}
              disabled={isZooming}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 py-2 font-mono text-xs transition-colors ${
                isCurrent
                  ? "border-[var(--color-accent)] bg-[var(--color-surface)] text-[var(--color-accent)] font-semibold"
                  : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-foreground)] hover:border-[var(--color-accent)]"
              }`}
            >
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: cfg.color }}
                aria-hidden="true"
              />
              <span>
                {p.index} {p.shortTitle}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
