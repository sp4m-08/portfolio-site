import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Hero3DCanvas
 * An interactive 3D Holographic IoT / Embedded Processor Core.
 * Features:
 * - Nested geometric wireframe core (Icosahedron + Octahedron + Cyber Torus Rings)
 * - Glowing bioluminescent particle constellation
 * - 3D Gyroscopic mouse-tracking with inertial damping
 * - ScrollTrigger-driven 3D transformation (rotates, expands, and disassembles smoothly as user scrolls)
 * - Click / touch impulse boost
 * - Fallback for prefers-reduced-motion
 */
export default function Hero3DCanvas({ className = "" }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    // --- Three.js Scene Setup ---
    const scene = new THREE.Scene();

    const width = container.clientWidth || 500;
    const height = container.clientHeight || 500;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 7;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // --- Materials & Palettes ---
    const limeColor = new THREE.Color("#c6f432");
    const cyanColor = new THREE.Color("#00ADD8");
    const graphiteColor = new THREE.Color("#6f7a7a");
    const darkBoneColor = new THREE.Color("#efede8");

    // Master 3D Group
    const masterGroup = new THREE.Group();
    scene.add(masterGroup);

    // 1. Central Nested Core (Icosahedron + Inner Core)
    const coreGeo = new THREE.IcosahedronGeometry(1.4, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color: limeColor,
      wireframe: true,
      wireframeLinewidth: 1.5,
      emissive: limeColor,
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0.85,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    masterGroup.add(coreMesh);

    // Inner glowing solid node
    const innerGeo = new THREE.OctahedronGeometry(0.7, 0);
    const innerMat = new THREE.MeshStandardMaterial({
      color: cyanColor,
      emissive: cyanColor,
      emissiveIntensity: 0.6,
      roughness: 0.2,
      metalness: 0.8,
      wireframe: false,
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    masterGroup.add(innerMesh);

    // 2. Orbital Gyroscopic Rings
    const ring1Geo = new THREE.TorusGeometry(2.1, 0.02, 16, 100);
    const ring1Mat = new THREE.MeshBasicMaterial({
      color: limeColor,
      transparent: true,
      opacity: 0.6,
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.x = Math.PI / 3;
    masterGroup.add(ring1);

    const ring2Geo = new THREE.TorusGeometry(2.4, 0.018, 16, 100);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: cyanColor,
      transparent: true,
      opacity: 0.5,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.y = Math.PI / 4;
    masterGroup.add(ring2);

    const ring3Geo = new THREE.TorusGeometry(2.7, 0.015, 16, 100);
    const ring3Mat = new THREE.MeshBasicMaterial({
      color: graphiteColor,
      transparent: true,
      opacity: 0.4,
    });
    const ring3 = new THREE.Mesh(ring3Geo, ring3Mat);
    ring3.rotation.z = Math.PI / 6;
    masterGroup.add(ring3);

    // 3. Cybernetic Node Points on Outer Shell
    const pointsCount = 60;
    const pointsGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(pointsCount * 3);
    for (let i = 0; i < pointsCount; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 2.8 + Math.random() * 0.4;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    pointsGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const pointsMat = new THREE.PointsMaterial({
      color: limeColor,
      size: 0.08,
      transparent: true,
      opacity: 0.8,
    });
    const nodeParticles = new THREE.Points(pointsGeo, pointsMat);
    masterGroup.add(nodeParticles);

    // 4. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const pointLightLime = new THREE.PointLight(0xc6f432, 3, 10);
    pointLightLime.position.set(3, 3, 3);
    scene.add(pointLightLime);

    const pointLightCyan = new THREE.PointLight(0x00add8, 2.5, 10);
    pointLightCyan.position.set(-3, -2, 2);
    scene.add(pointLightCyan);

    // --- Interactive Mouse Dynamics ---
    let mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let impulse = 0;

    const onMouseMove = (e) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      mouse.targetX = nx * 0.8;
      mouse.targetY = ny * 0.8;
    };

    const onClick = () => {
      impulse = 1.8;
      gsap.to(innerMesh.scale, {
        x: 1.3,
        y: 1.3,
        z: 1.3,
        duration: 0.2,
        yoyo: true,
        repeat: 1,
        ease: "power2.out",
      });
    };

    window.addEventListener("mousemove", onMouseMove);
    container.addEventListener("click", onClick);

    // --- ScrollTrigger 3D Animation ---
    let scrollTween;
    if (!reducedMotion) {
      scrollTween = ScrollTrigger.create({
        trigger: container.closest("section") || container,
        start: "top top",
        end: "bottom top",
        scrub: 1,
        onUpdate: (self) => {
          const p = self.progress;
          // Rotate master group as user scrolls
          masterGroup.rotation.x = p * Math.PI * 1.5;
          masterGroup.rotation.y = p * Math.PI * 2;

          // Expand orbital rings outwards
          ring1.scale.setScalar(1 + p * 0.5);
          ring2.scale.setScalar(1 + p * 0.8);
          ring3.scale.setScalar(1 + p * 1.2);

          // Disassemble core
          coreMesh.rotation.y = p * Math.PI * 3;
          innerMesh.rotation.x = -p * Math.PI * 2.5;

          // Fade out slightly when leaving viewport
          renderer.domElement.style.opacity = `${Math.max(0, 1 - p * 1.1)}`;
        },
      });
    }

    // --- IntersectionObserver to pause loop when scrolled past (0% offscreen CPU) ---
    let isVisible = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { rootMargin: "120px" }
    );
    observer.observe(container);

    // --- Animation Loop ---
    let reqId;
    let clock = new THREE.Clock();

    const animate = () => {
      reqId = requestAnimationFrame(animate);
      if (!isVisible) return; // Skip rendering when off-screen to save 100% GPU/CPU load!

      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      // Smooth mouse interpolation
      mouse.x += (mouse.targetX - mouse.x) * 0.06;
      mouse.y += (mouse.targetY - mouse.y) * 0.06;

      // Base idle rotation + mouse offset + impulse
      impulse *= 0.94;
      const speedMult = 1 + impulse;

      if (!reducedMotion) {
        coreMesh.rotation.y += 0.008 * speedMult;
        coreMesh.rotation.x += 0.004 * speedMult;

        innerMesh.rotation.y -= 0.015 * speedMult;
        innerMesh.rotation.z += 0.01 * speedMult;

        ring1.rotation.z += 0.006 * speedMult;
        ring2.rotation.x += 0.009 * speedMult;
        ring3.rotation.y -= 0.005 * speedMult;

        nodeParticles.rotation.y += 0.003 * speedMult;

        // Subtle organic breathing float
        masterGroup.position.y = Math.sin(elapsed * 1.8) * 0.12;
        masterGroup.rotation.x = mouse.y * 0.7;
        masterGroup.rotation.y = mouse.x * 0.7;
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

    // --- Cleanup ---
    return () => {
      cancelAnimationFrame(reqId);
      observer.disconnect();
      window.removeEventListener("mousemove", onMouseMove);
      container.removeEventListener("click", onClick);
      window.removeEventListener("resize", onResize);
      if (scrollTween) scrollTween.kill();
      renderer.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      ring1Geo.dispose();
      ring1Mat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      ring3Geo.dispose();
      ring3Mat.dispose();
      pointsGeo.dispose();
      pointsMat.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`hero-3d-wrapper relative select-none flex items-center justify-center ${className}`}
      style={{ touchAction: "none" }}
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-grab active:cursor-grabbing transition-opacity duration-500"
      />
    </div>
  );
}
