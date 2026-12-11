import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { cn } from "../../lib/utils";

const RADIUS = 2.0;
const MOON_TEXTURE_URL =
  "https://cdn.21st.dev/assets/mirror/fc/fcb0f1f5548e6e18d40063dd55c6aacd3daedf2407b181dab85b61e22bf9fe57.jpg";

function createProceduralMoonTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#8a8d93";
    ctx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 420; i++) {
      const x = (Math.sin(i * 91.7) * 0.5 + 0.5) * 512;
      const y = (Math.cos(i * 47.3) * 0.5 + 0.5) * 256;
      const r = 2 + ((i * 17) % 18);
      const shade = 95 + ((i * 29) % 75);
      ctx.fillStyle = `rgba(${shade},${shade},${shade + 4},0.35)`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

class TextureErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function TexturedMoonMesh({ onClick, reducedMotion, lowPower = false }) {
  const meshRef = useRef(null);
  const colorMap = useTexture(MOON_TEXTURE_URL);

  useFrame((_, delta) => {
    if (meshRef.current && !reducedMotion) {
      meshRef.current.rotation.y += delta * 0.06;
    }
  });

  const segments = lowPower ? 32 : 64;

  return (
    <mesh
      ref={meshRef}
      castShadow={!lowPower}
      receiveShadow={!lowPower}
      onClick={onClick}
      onPointerOver={() => {
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      <sphereGeometry args={[RADIUS, segments, segments]} />
      <meshStandardMaterial
        map={colorMap}
        bumpMap={lowPower ? undefined : colorMap}
        bumpScale={lowPower ? 0 : 0.02}
        roughness={0.82}
        metalness={0.08}
      />
    </mesh>
  );
}

function FallbackMoonMesh({ onClick, reducedMotion, lowPower = false }) {
  const meshRef = useRef(null);
  const proceduralMap = useMemo(() => createProceduralMoonTexture(), []);

  useEffect(() => {
    return () => proceduralMap.dispose();
  }, [proceduralMap]);

  useFrame((_, delta) => {
    if (meshRef.current && !reducedMotion) {
      meshRef.current.rotation.y += delta * 0.06;
    }
  });

  const segments = lowPower ? 28 : 48;

  return (
    <mesh ref={meshRef} castShadow={!lowPower} receiveShadow={!lowPower} onClick={onClick}>
      <sphereGeometry args={[RADIUS, segments, segments]} />
      <meshStandardMaterial
        map={proceduralMap}
        bumpMap={lowPower ? undefined : proceduralMap}
        bumpScale={lowPower ? 0 : 0.02}
        roughness={0.82}
        metalness={0.08}
      />
    </mesh>
  );
}

function createRingAttributes(particleCount) {
  const pos = new Float32Array(particleCount * 3);
  const col = new Float32Array(particleCount * 3);
  const rnd = new Float32Array(particleCount);

  for (let i = 0; i < particleCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const rDist = Math.pow(Math.random(), 1.5);
    const radius = 2.2 + rDist * 2.2;

    const thickness = 0.4 - rDist * 0.2;
    const ySpread = Math.random() + Math.random() + Math.random() - 1.5;
    const y = ySpread * thickness;

    pos[i * 3] = Math.cos(angle) * radius;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = Math.sin(angle) * radius;

    const intensity = 1.0 - rDist;
    const paletteType = Math.random();
    let baseR;
    let baseG;
    let baseB;

    if (paletteType < 0.8) {
      baseR = 0.25;
      baseG = 0.3;
      baseB = 0.35;
    } else if (paletteType < 0.92) {
      baseR = 0.0;
      baseG = 0.6;
      baseB = 0.8;
    } else {
      baseR = 0.6;
      baseG = 0.2;
      baseB = 0.8;
    }

    baseR = Math.min(1.0, Math.max(0.0, baseR + (Math.random() - 0.5) * 0.1));
    baseG = Math.min(1.0, Math.max(0.0, baseG + (Math.random() - 0.5) * 0.1));
    baseB = Math.min(1.0, Math.max(0.0, baseB + (Math.random() - 0.5) * 0.1));

    const sparkle = Math.random() > 0.95 ? 2.5 : 1.0;

    col[i * 3] = baseR * intensity * sparkle;
    col[i * 3 + 1] = baseG * intensity * sparkle;
    col[i * 3 + 2] = baseB * intensity * sparkle;
    rnd[i] = Math.random();
  }
  return [pos, col, rnd];
}

function ParticleRing({ ringState, massiveAsteroidsRef, reducedMotion, lowPower = false }) {
  const particleCount = lowPower ? 4500 : 28000;
  const asteroidInteractions = lowPower ? 20 : 75;
  const pointsRef = useRef(null);
  const materialRef = useRef(null);
  const [ringPositions, ringColors, ringRandoms] = useMemo(
    () => createRingAttributes(particleCount),
    [particleCount]
  );
  const invMatRef = useRef(null);
  const astVecRef = useRef(null);
  const uniformsRef = useRef({
    uProgress: { value: ringState === "visible" ? 1.0 : 0.0 },
    uAsteroids: { value: new Float32Array(75 * 4) },
    time: { value: 0 },
  });

  useEffect(() => {
    const mat = materialRef.current;
    if (!mat) return;
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uProgress = uniformsRef.current.uProgress;
      shader.uniforms.uAsteroids = uniformsRef.current.uAsteroids;
      shader.uniforms.time = uniformsRef.current.time;

      shader.vertexShader = `
        uniform float uProgress;
        uniform vec4 uAsteroids[75];
        uniform float time;
        attribute float aRandom;
        varying float vProgress;
        ${shader.vertexShader}
      `;

      shader.vertexShader = shader.vertexShader.replace(
        `#include <begin_vertex>`,
        `
        vec3 transformed = vec3(position);

        float angle = atan(transformed.x, transformed.z);
        float normalizedAngle = abs(angle) / 3.14159265359;
        float spawnThreshold = 1.0 - normalizedAngle;

        float progressValue = (uProgress * 1.4) - spawnThreshold;
        float particleProgress = smoothstep(0.0, 0.4, progressValue);
        vProgress = particleProgress;

        transformed.y += sin(angle * 10.0 + time) * 0.05 * aRandom;

        if (uProgress > 0.5) {
          for(int i = 0; i < ${asteroidInteractions}; i++) {
            vec4 astData = uAsteroids[i];
            vec3 delta = transformed - astData.xyz;
            float dist = length(delta);

            float rad = astData.w * 2.0 + 0.15;

            if (dist < rad) {
               float force = pow((rad - dist) / rad, 2.0);
               transformed += normalize(delta) * force * 0.4;
               transformed.y += force * 0.20 * (aRandom - 0.5);
            }
          }
        }

        float swirl = (1.0 - particleProgress) * 4.0;
        float s = sin(swirl);
        float c = cos(swirl);
        transformed.xz = mat2(c, -s, s, c) * transformed.xz;

        transformed.y += (1.0 - particleProgress) * (transformed.y >= 0.0 ? 1.0 : -1.0);

        vec3 moonSurface = normalize(transformed) * 2.1;
        transformed = mix(moonSurface, transformed, particleProgress);
        `
      );

      shader.fragmentShader = `
        varying float vProgress;
        ${shader.fragmentShader}
      `;

      shader.fragmentShader = shader.fragmentShader.replace(
        `#include <color_fragment>`,
        `
        #include <color_fragment>
        diffuseColor.a *= vProgress;
        `
      );
    };
    mat.customProgramCacheKey = () =>
      lowPower ? "lunar-particle-ring-mobile-v1" : "lunar-particle-ring-v1";
    mat.needsUpdate = true;
  }, [lowPower, asteroidInteractions]);

  useFrame((state, delta) => {
    const uniforms = uniformsRef.current;
    if (pointsRef.current) {
      if (!reducedMotion) {
        pointsRef.current.rotation.y -= delta * 0.02;
      }
      pointsRef.current.updateMatrix();

      if (!invMatRef.current) invMatRef.current = new THREE.Matrix4();
      if (!astVecRef.current) astVecRef.current = new THREE.Vector3();
      const invMat = invMatRef.current.copy(pointsRef.current.matrix).invert();
      const ast = astVecRef.current;
      const localAsteroids = uniforms.uAsteroids.value;
      const srcAsteroids = massiveAsteroidsRef.current;
      for (let i = 0; i < asteroidInteractions; i++) {
        ast.set(
          srcAsteroids[i * 4],
          srcAsteroids[i * 4 + 1],
          srcAsteroids[i * 4 + 2]
        );
        ast.applyMatrix4(invMat);
        localAsteroids[i * 4] = ast.x;
        localAsteroids[i * 4 + 1] = ast.y;
        localAsteroids[i * 4 + 2] = ast.z;
        localAsteroids[i * 4 + 3] = srcAsteroids[i * 4 + 3];
      }
    }
    uniforms.time.value = reducedMotion ? 0 : state.clock.elapsedTime;

    if (ringState === "animating") {
      uniforms.uProgress.value = Math.min(1.0, uniforms.uProgress.value + delta * 0.42);
    } else if (ringState === "visible") {
      uniforms.uProgress.value = 1.0;
    } else {
      uniforms.uProgress.value = 0.0;
    }
  });

  return (
    <points ref={pointsRef} key={particleCount} rotation={[-Math.PI / 2, 0, 0]}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={ringPositions}
          itemSize={3}
          args={[ringPositions, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          count={particleCount}
          array={ringColors}
          itemSize={3}
          args={[ringColors, 3]}
        />
        <bufferAttribute
          attach="attributes-aRandom"
          count={particleCount}
          array={ringRandoms}
          itemSize={1}
          args={[ringRandoms, 1]}
        />
      </bufferGeometry>
      <pointsMaterial
        ref={materialRef}
        size={lowPower ? 0.024 : 0.015}
        vertexColors
        transparent
        opacity={0.85}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

const generateAsteroids = (count) => {
  const data = [];
  for (let i = 0; i < count; i++) {
    const baseRadius = 2.8 + Math.random() * 2.0;
    const radialAmplitude = 0.5 + Math.random() * 1.5;
    const radialSpeed = 0.15 + Math.random() * 0.25;
    const phase = Math.random() * Math.PI * 2;
    const angle = Math.random() * Math.PI * 2;
    const zOffset = (Math.random() - 0.5) * 0.8;
    const speed = (0.04 + Math.random() * 0.08) * (Math.random() > 0.5 ? 1 : -1);

    data.push({
      angle,
      baseRadius,
      radialAmplitude,
      radialSpeed,
      phase,
      zOffset,
      speed,
      rx: Math.random() * Math.PI,
      ry: Math.random() * Math.PI,
      rz: Math.random() * Math.PI,
      rsx: (Math.random() - 0.5) * 0.05,
      rsy: (Math.random() - 0.5) * 0.05,
      rsz: (Math.random() - 0.5) * 0.05,
      scale: 0.02 + Math.pow(Math.random(), 4) * 0.18,
    });
  }
  data.sort((a, b) => b.scale - a.scale);
  return data;
};

function AsteroidBeltMesh({ ringState, massiveAsteroidsRef, reducedMotion, useFallback }) {
  const meshRef = useRef(null);
  const count = 75;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const [asteroids] = useState(() => generateAsteroids(count));
  const scaleRef = useRef(0);

  return (
    <AsteroidBeltInner
      meshRef={meshRef}
      count={count}
      dummy={dummy}
      asteroids={asteroids}
      scaleRef={scaleRef}
      ringState={ringState}
      massiveAsteroidsRef={massiveAsteroidsRef}
      reducedMotion={reducedMotion}
      useFallback={useFallback}
    />
  );
}

function AsteroidBeltTextured({
  meshRef,
  count,
  dummy,
  asteroids,
  scaleRef,
  ringState,
  massiveAsteroidsRef,
  reducedMotion,
}) {
  const [colorMap, bumpMap] = useTexture([MOON_TEXTURE_URL, MOON_TEXTURE_URL]);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const targetScale = ringState === "hidden" ? 0 : 1;
    const lerpSpeed = ringState === "hidden" ? 5 : 2.2;
    scaleRef.current = THREE.MathUtils.lerp(scaleRef.current, targetScale, delta * lerpSpeed);

    if (scaleRef.current < 0.01) {
      meshRef.current.visible = false;
      return;
    }
    meshRef.current.visible = true;

    asteroids.forEach((ast, i) => {
      if (!reducedMotion) {
        ast.angle += ast.speed * delta;
        ast.phase += ast.radialSpeed * delta;
        ast.rx += ast.rsx;
        ast.ry += ast.rsy;
        ast.rz += ast.rsz;
      }

      let currentRadius = ast.baseRadius + Math.sin(ast.phase) * ast.radialAmplitude;
      if (currentRadius < 2.15) {
        const penetration = 2.15 - currentRadius;
        currentRadius = 2.15 + penetration * 0.85;
      }

      const x = Math.cos(ast.angle) * currentRadius;
      const y = Math.sin(ast.angle) * currentRadius;

      massiveAsteroidsRef.current[i * 4] = x;
      massiveAsteroidsRef.current[i * 4 + 1] = y;
      massiveAsteroidsRef.current[i * 4 + 2] = ast.zOffset;
      massiveAsteroidsRef.current[i * 4 + 3] = ast.scale;

      dummy.position.set(x, y, ast.zOffset);
      dummy.rotation.set(ast.rx, ast.ry, ast.rz);
      dummy.scale.setScalar(ast.scale * scaleRef.current);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} castShadow receiveShadow>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial
        map={colorMap}
        bumpMap={bumpMap}
        bumpScale={0.08}
        color="#ffffff"
        roughness={0.7}
        metalness={0.1}
      />
    </instancedMesh>
  );
}

function AsteroidBeltFallback({
  meshRef,
  count,
  dummy,
  asteroids,
  scaleRef,
  ringState,
  massiveAsteroidsRef,
  reducedMotion,
}) {
  const fallbackMap = useMemo(() => createProceduralMoonTexture(), []);

  useEffect(() => {
    return () => fallbackMap.dispose();
  }, [fallbackMap]);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const targetScale = ringState === "hidden" ? 0 : 1;
    scaleRef.current = THREE.MathUtils.lerp(scaleRef.current, targetScale, delta * 2.2);
    if (scaleRef.current < 0.01) {
      meshRef.current.visible = false;
      return;
    }
    meshRef.current.visible = true;
    asteroids.forEach((ast, i) => {
      if (!reducedMotion) {
        ast.angle += ast.speed * delta;
        ast.phase += ast.radialSpeed * delta;
      }
      const r = Math.max(2.15, ast.baseRadius + Math.sin(ast.phase) * ast.radialAmplitude);
      const x = Math.cos(ast.angle) * r;
      const y = Math.sin(ast.angle) * r;
      massiveAsteroidsRef.current[i * 4] = x;
      massiveAsteroidsRef.current[i * 4 + 1] = y;
      massiveAsteroidsRef.current[i * 4 + 2] = ast.zOffset;
      massiveAsteroidsRef.current[i * 4 + 3] = ast.scale;
      dummy.position.set(x, y, ast.zOffset);
      dummy.rotation.set(ast.rx, ast.ry, ast.rz);
      dummy.scale.setScalar(ast.scale * scaleRef.current);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} castShadow receiveShadow>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial map={fallbackMap} roughness={0.75} metalness={0.1} />
    </instancedMesh>
  );
}

function AsteroidBeltInner(props) {
  if (props.useFallback) {
    return <AsteroidBeltFallback {...props} />;
  }
  return (
    <TextureErrorBoundary fallback={<AsteroidBeltFallback {...props} />}>
      <AsteroidBeltTextured {...props} />
    </TextureErrorBoundary>
  );
}

function ResponsiveLunarCamera({ portraitScale = false }) {
  const { camera, size } = useThree();

  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    if (portraitScale) {
      const z = aspect < 1 ? 12.6 / Math.max(0.75, aspect) : 11.2;
      const y = 4.2 * (z / 10);
      camera.position.set(0, y, z);
    } else {
      camera.position.set(0, 4, 10);
    }
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height, portraitScale]);

  return null;
}

export function LunarGravityScene({ autoStartRing = false, portraitScale = true, active = true }) {
  const wrapperRef = useRef(null);
  const [ringState, setRingState] = useState(() => (autoStartRing ? "animating" : "hidden"));
  const massiveAsteroidsRef = useRef(new Float32Array(75 * 4));
  const [isInView, setIsInView] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(
    () => (typeof document !== "undefined" ? !document.hidden : true)
  );
  const [reducedMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const [isFinePointer, setIsFinePointer] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(pointer: fine)").matches
  );
  const [isNarrowViewport, setIsNarrowViewport] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 768
  );

  useEffect(() => {
    const node = wrapperRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { rootMargin: "120px" }
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const onVisibility = () => setIsTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(pointer: fine)");
    const onChange = () => setIsFinePointer(mq.matches);
    const onResize = () => setIsNarrowViewport(window.innerWidth < 768);
    mq.addEventListener("change", onChange);
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      mq.removeEventListener("change", onChange);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    if (autoStartRing && ringState === "hidden") {
      const timer = setTimeout(() => {
        setRingState(reducedMotion ? "visible" : "animating");
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [autoStartRing, ringState, reducedMotion]);

  const handleMoonClick = () => {
    setRingState((prev) => (prev === "hidden" ? "animating" : "visible"));
  };

  const isLowPowerMobile = !isFinePointer || isNarrowViewport;
  const shouldAnimate = active && isInView && isTabVisible;

  return (
    <div ref={wrapperRef} className="h-full w-full">
      <Canvas
        shadows={!isLowPowerMobile}
        frameloop={shouldAnimate ? "always" : "never"}
        camera={{ position: [0, 4.6, 12.2], fov: 46 }}
        dpr={isLowPowerMobile ? [1, 1] : [1, 1.5]}
        style={{ touchAction: "pan-y" }}
      >
      <ResponsiveLunarCamera portraitScale={portraitScale} />

      {/* Self-contained studio Lightformer environment (zero external HDR CDN dependency) */}
      <Environment resolution={isLowPowerMobile ? 32 : 64}>
        <Lightformer
          intensity={1.6}
          color="#ffffff"
          position={[8, 6, 6]}
          scale={[6, 6, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          intensity={0.7}
          color="#60a5fa"
          position={[-8, -3, -4]}
          scale={[6, 6, 1]}
          target={[0, 0, 0]}
        />
      </Environment>

      <ambientLight intensity={0.04} />
      <directionalLight
        position={[8, 5, 5]}
        intensity={1.65}
        color="#ffffff"
        castShadow={!isLowPowerMobile}
        shadow-mapSize={[512, 512]}
      />
      <directionalLight position={[-5, -3, -5]} intensity={0.22} color="#4a90e2" />

      {isFinePointer && (
        <OrbitControls enableZoom={false} enablePan={false} autoRotate={false} />
      )}

      <group rotation={[Math.PI / 8, 0, 0]}>
        <Suspense
          fallback={
            <FallbackMoonMesh
              onClick={handleMoonClick}
              reducedMotion={reducedMotion}
              lowPower={isLowPowerMobile}
            />
          }
        >
          <TextureErrorBoundary
            fallback={
              <FallbackMoonMesh
                onClick={handleMoonClick}
                reducedMotion={reducedMotion}
                lowPower={isLowPowerMobile}
              />
            }
          >
            <TexturedMoonMesh
              onClick={handleMoonClick}
              reducedMotion={reducedMotion}
              lowPower={isLowPowerMobile}
            />
          </TextureErrorBoundary>
          <ParticleRing
            ringState={ringState}
            massiveAsteroidsRef={massiveAsteroidsRef}
            reducedMotion={reducedMotion}
            lowPower={isLowPowerMobile}
          />
          <AsteroidBeltMesh
            ringState={ringState}
            massiveAsteroidsRef={massiveAsteroidsRef}
            reducedMotion={reducedMotion}
            useFallback={false}
          />
        </Suspense>
      </group>
      </Canvas>
    </div>
  );
}

export default function LunarGravityCard({
  className,
  title = (
    <>
      <span className="text-zinc-50">Lunar</span>
      <br />
      <span className="text-zinc-300">Gravity.</span>
    </>
  ),
  description = "Interactive 3D astrophysics with 60,000 orbital particles and instanced asteroid physics.",
  autoStartRing = false,
}) {
  return (
    <div
      className={cn(
        "relative flex min-h-[540px] w-full max-w-[1000px] flex-col overflow-hidden rounded-[2rem] border border-white/10 bg-[#050608] md:h-[540px] md:flex-row",
        className
      )}
    >
      <div className="pointer-events-none absolute top-0 left-0 z-10 h-[55%] w-full bg-gradient-to-b from-[#050608] via-[#050608]/90 to-transparent md:inset-y-0 md:h-full md:w-[58%] md:bg-gradient-to-r" />

      <div className="relative z-20 flex w-full flex-col justify-center px-8 py-10 pointer-events-none md:w-[45%] md:pl-14">
        <h2 className="mb-5 text-[3.5rem] md:text-[4.8rem] font-bold tracking-tight leading-[0.94]">
          {title}
        </h2>
        <p className="max-w-[340px] text-sm md:text-base font-medium leading-relaxed text-zinc-400">
          {description}
        </p>
      </div>

      <div className="relative z-0 flex h-[380px] w-full items-center justify-center pointer-events-auto md:absolute md:top-0 md:right-0 md:h-full md:w-[65%]">
        <LunarGravityScene autoStartRing={autoStartRing} portraitScale={false} />
      </div>
    </div>
  );
}

export { LunarGravityCard as Component };
