import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Interactive3DCanvas
 * Interactive 3D WebGL component with GSAP ScrollTrigger parallax & velocity physics.
 * Modes:
 *  - "gyroscope" : Dual rotating nested gimbals + pulsing core + scroll velocity boost (Patents & Innovation)
 *  - "beacon"    : 3D rotating telemetry radar antenna + signal pulses (Contact & Embedded systems)
 *  - "cube"      : Holographic wireframe hypercube matrix with data vertices
 */
export default function Interactive3DCanvas({
  mode = "gyroscope",
  className = "",
  size = 280,
  accentColor = "#c6f432",
  secondaryColor = "#00ADD8",
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 5.5;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(size, size);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const masterGroup = new THREE.Group();
    scene.add(masterGroup);

    const c1 = new THREE.Color(accentColor);
    const c2 = new THREE.Color(secondaryColor);

    let mainMesh, ringA, ringB, pointsMesh;

    if (mode === "gyroscope") {
      // Patent / Innovation Gyroscope: Core + Dual Nested Gimbal Rings
      const sphereGeo = new THREE.IcosahedronGeometry(0.82, 1);
      const sphereMat = new THREE.MeshStandardMaterial({
        color: c1,
        wireframe: true,
        emissive: c1,
        emissiveIntensity: 0.45,
        roughness: 0.2,
      });
      mainMesh = new THREE.Mesh(sphereGeo, sphereMat);
      masterGroup.add(mainMesh);

      // Inner Gimbal Ring
      const ringAGeo = new THREE.TorusGeometry(1.4, 0.028, 16, 80);
      const ringAMat = new THREE.MeshStandardMaterial({
        color: c1,
        emissive: c1,
        emissiveIntensity: 0.5,
        roughness: 0.3,
        transparent: true,
        opacity: 0.85,
      });
      ringA = new THREE.Mesh(ringAGeo, ringAMat);
      masterGroup.add(ringA);

      // Outer Gimbal Ring
      const ringBGeo = new THREE.TorusGeometry(1.75, 0.022, 16, 80);
      const ringBMat = new THREE.MeshStandardMaterial({
        color: c2,
        emissive: c2,
        emissiveIntensity: 0.5,
        roughness: 0.3,
        transparent: true,
        opacity: 0.75,
      });
      ringB = new THREE.Mesh(ringBGeo, ringBMat);
      masterGroup.add(ringB);
    } else if (mode === "beacon") {
      // Contact Radar Beacon
      const coneGeo = new THREE.ConeGeometry(0.9, 1.6, 6, 1, true);
      const coneMat = new THREE.MeshStandardMaterial({
        color: c1,
        wireframe: true,
        emissive: c1,
        emissiveIntensity: 0.35,
      });
      mainMesh = new THREE.Mesh(coneGeo, coneMat);
      mainMesh.rotation.x = Math.PI / 4;
      masterGroup.add(mainMesh);

      const ringAGeo = new THREE.TorusGeometry(1.5, 0.02, 16, 64);
      const ringAMat = new THREE.MeshBasicMaterial({ color: c2, transparent: true, opacity: 0.6 });
      ringA = new THREE.Mesh(ringAGeo, ringAMat);
      masterGroup.add(ringA);
    } else {
      // Hypercube
      const boxGeo = new THREE.BoxGeometry(1.3, 1.3, 1.3);
      const boxMat = new THREE.MeshStandardMaterial({
        color: c1,
        wireframe: true,
        emissive: c1,
        emissiveIntensity: 0.35,
      });
      mainMesh = new THREE.Mesh(boxGeo, boxMat);
      masterGroup.add(mainMesh);

      const innerBoxGeo = new THREE.OctahedronGeometry(0.7, 0);
      const innerBoxMat = new THREE.MeshBasicMaterial({ color: c2, wireframe: true });
      ringA = new THREE.Mesh(innerBoxGeo, innerBoxMat);
      masterGroup.add(ringA);
    }

    // Ambient floating particles
    const pCount = 35;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 4.2;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 4.2;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 4.2;
    }
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    pointsMesh = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ color: c1, size: 0.05, transparent: true, opacity: 0.75 })
    );
    masterGroup.add(pointsMesh);

    // Lights
    const ambLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambLight);
    const pLight = new THREE.PointLight(accentColor, 2.5, 10);
    pLight.position.set(2, 2, 3);
    scene.add(pLight);

    // Mouse Interaction
    let mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const onMove = (e) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      mouse.targetX = nx * 0.7;
      mouse.targetY = ny * 0.7;
    };

    container.addEventListener("mousemove", onMove);

    // --- GSAP ScrollTrigger: Parallax Tilt & Velocity Boost ---
    let scrollProgress = 0;
    let scrollVelocityMultiplier = 1;
    let st;

    if (!reduced) {
      st = ScrollTrigger.create({
        trigger: container.closest("section") || container,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          scrollProgress = self.progress;
          // Calculate scroll velocity boost: scrolling fast accelerates the spin!
          const velocity = Math.abs(self.getVelocity() || 0);
          scrollVelocityMultiplier = Math.min(1 + velocity * 0.0035, 6.0);
        },
      });
    }

    // --- IntersectionObserver for 0% offscreen CPU ---
    let isVisible = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { rootMargin: "100px" }
    );
    observer.observe(container);

    // Render loop with physics
    let reqId;
    const clock = new THREE.Clock();

    const animate = () => {
      reqId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const elapsed = clock.getElapsedTime();

      // Smooth mouse damping
      mouse.x += (mouse.targetX - mouse.x) * 0.08;
      mouse.y += (mouse.targetY - mouse.y) * 0.08;

      // Friction damping on scroll velocity boost
      scrollVelocityMultiplier += (1 - scrollVelocityMultiplier) * 0.04;

      if (!reduced) {
        const speed = scrollVelocityMultiplier;

        if (mainMesh) {
          mainMesh.rotation.y += 0.012 * speed;
          mainMesh.rotation.x += 0.007 * speed;
        }
        if (ringA) {
          ringA.rotation.x += 0.015 * speed;
          ringA.rotation.z += 0.009 * speed;
        }
        if (ringB) {
          ringB.rotation.y += 0.011 * speed;
          ringB.rotation.z -= 0.013 * speed;
        }
        if (pointsMesh) {
          pointsMesh.rotation.y += 0.004 * speed;
        }

        // Float & Parallax rotation combining scroll progress and mouse position
        masterGroup.position.y = Math.sin(elapsed * 2) * 0.08;
        masterGroup.rotation.x = mouse.y * 0.5 + Math.sin(scrollProgress * Math.PI) * 0.45;
        masterGroup.rotation.y = mouse.x * 0.5 + (scrollProgress - 0.5) * Math.PI * 1.5;
        masterGroup.rotation.z = Math.sin(scrollProgress * Math.PI * 2) * 0.25;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(reqId);
      observer.disconnect();
      container.removeEventListener("mousemove", onMove);
      if (st) st.kill();
      renderer.dispose();
    };
  }, [mode, size, accentColor, secondaryColor]);

  return (
    <div
      ref={containerRef}
      className={`interactive-3d-box relative inline-flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
    >
      <canvas ref={canvasRef} className="cursor-grab active:cursor-grabbing w-full h-full" />
    </div>
  );
}
