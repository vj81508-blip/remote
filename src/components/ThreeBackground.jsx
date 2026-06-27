import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Animated 3D background: a dark "deep space" scene — a twinkling, glowing
 * star field (3 depth layers) plus soft, slowly drifting nebula glow clouds
 * in blue / cyan / purple. Pair with a dark page background (see CSS) so
 * the glow has somewhere to breathe and pop.
 *
 * Requires the three.js package:
 *   npm install three
 */
function ThreeBackground() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = 55;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setClearColor(0x000000, 0); // force transparent clear (fixes opaque-grey canvas on some GPU/driver combos)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    mount.appendChild(renderer.domElement);

    // ---------------------------------------------------------------
    // Star field (3 depth layers) — shader-driven soft glow + twinkle
    // ---------------------------------------------------------------
    const starVertexShader = `
      attribute float size;
      attribute vec3 color;
      attribute float phase;
      uniform float time;
      uniform float twinkleSpeed;
      varying vec3 vColor;
      varying float vTwinkle;

      void main() {
        vColor = color;
        float t = 0.5 + 0.5 * sin(time * twinkleSpeed + phase * 6.2831853);
        vTwinkle = t;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = size * (300.0 / -mvPosition.z) * (0.55 + 0.55 * t);
        gl_Position = projectionMatrix * mvPosition;
      }
    `;

    const starFragmentShader = `
      varying vec3 vColor;
      varying float vTwinkle;

      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float dist = length(uv);
        float core = smoothstep(0.18, 0.0, dist);
        float halo = smoothstep(0.5, 0.0, dist) * 0.5;
        float alpha = (core + halo) * (0.35 + 0.65 * vTwinkle);
        vec3 finalColor = vColor + vec3(core * 0.6);
        gl_FragColor = vec4(finalColor, alpha);
      }
    `;

    const palette = [0x4cc9f0, 0x4361ee, 0x6c5ce7, 0x9d4edd, 0x2bd9c2, 0x00b4d8];
    const colorObjs = palette.map((hex) => new THREE.Color(hex));

    function makeStarLayer({ count, spread, sizeRange, twinkleSpeed, zRange }) {
      const positions = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);
      const sizes = new Float32Array(count);
      const phases = new Float32Array(count);

      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * spread;
        positions[i * 3 + 1] = (Math.random() - 0.5) * spread;
        positions[i * 3 + 2] = (Math.random() - 0.5) * zRange;

        const c = colorObjs[Math.floor(Math.random() * colorObjs.length)];
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;

        sizes[i] = sizeRange[0] + Math.random() * (sizeRange[1] - sizeRange[0]);
        phases[i] = Math.random();
      }

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      geometry.setAttribute("size", new THREE.BufferAttribute(sizes, 1));
      geometry.setAttribute("phase", new THREE.BufferAttribute(phases, 1));

      const material = new THREE.ShaderMaterial({
        uniforms: { time: { value: 0 }, twinkleSpeed: { value: twinkleSpeed } },
        vertexShader: starVertexShader,
        fragmentShader: starFragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      return { points: new THREE.Points(geometry, material), material, geometry };
    }

    const farLayer = makeStarLayer({ count: 1400, spread: 160, sizeRange: [0.6, 1.6], twinkleSpeed: 0.5, zRange: 140 });
    const midLayer = makeStarLayer({ count: 500, spread: 120, sizeRange: [1.4, 2.6], twinkleSpeed: 0.9, zRange: 110 });
    const nearLayer = makeStarLayer({ count: 120, spread: 90, sizeRange: [2.6, 4.5], twinkleSpeed: 1.6, zRange: 90 });

    const starGroup = new THREE.Group();
    starGroup.add(farLayer.points, midLayer.points, nearLayer.points);
    const starLayers = [farLayer, midLayer, nearLayer];

    // ---------------------------------------------------------------
    // Nebula glow clouds — soft, large, slowly drifting colour blobs
    // that sit behind the stars and give the scene depth/atmosphere
    // ---------------------------------------------------------------
    function createGlowTexture() {
      const size = 256;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      gradient.addColorStop(0, "rgba(255,255,255,1)");
      gradient.addColorStop(0.35, "rgba(255,255,255,0.45)");
      gradient.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, size, size);
      return new THREE.CanvasTexture(canvas);
    }

    const glowTexture = createGlowTexture();
    const nebulaColors = [0x4361ee, 0x9d4edd, 0x2bd9c2, 0x6c5ce7, 0x00b4d8];
    const nebulaGroup = new THREE.Group();
    const nebulaClouds = [];

    const NEBULA_COUNT = 7;
    for (let i = 0; i < NEBULA_COUNT; i++) {
      const baseOpacity = 0.10 + Math.random() * 0.10;
      const material = new THREE.SpriteMaterial({
        map: glowTexture,
        color: nebulaColors[i % nebulaColors.length],
        transparent: true,
        opacity: baseOpacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(material);
      const scale = 55 + Math.random() * 55;
      sprite.scale.set(scale, scale, 1);
      sprite.position.set(
        (Math.random() - 0.5) * 110,
        (Math.random() - 0.5) * 90,
        -30 - Math.random() * 60 // push behind the stars
      );
      sprite.renderOrder = 0;
      nebulaGroup.add(sprite);
      nebulaClouds.push({
        sprite,
        material,
        baseOpacity,
        phase: Math.random() * Math.PI * 2,
        driftRadius: 3 + Math.random() * 4,
        driftSpeed: 0.04 + Math.random() * 0.03,
        startX: sprite.position.x,
        startY: sprite.position.y,
      });
    }

    starGroup.children.forEach((p) => (p.renderOrder = 1));

    scene.add(nebulaGroup);
    scene.add(starGroup);

    const clock = new THREE.Clock();
    let frameId;
    const animate = () => {
      const t = clock.getElapsedTime();

      starLayers.forEach((l) => (l.material.uniforms.time.value = t));
      starGroup.rotation.y = t * 0.012;
      starGroup.rotation.x = Math.sin(t * 0.05) * 0.05;
      nearLayer.points.rotation.y = t * 0.02;
      farLayer.points.rotation.y = -t * 0.006;

      nebulaClouds.forEach((n) => {
        n.sprite.position.x = n.startX + Math.sin(t * n.driftSpeed + n.phase) * n.driftRadius;
        n.sprite.position.y = n.startY + Math.cos(t * n.driftSpeed * 0.8 + n.phase) * n.driftRadius;
        n.material.opacity = n.baseOpacity * (0.7 + 0.3 * Math.sin(t * 0.15 + n.phase));
      });
      nebulaGroup.rotation.y = t * 0.004;

      frameId = requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
      mount.removeChild(renderer.domElement);
      starLayers.forEach((l) => {
        l.geometry.dispose();
        l.material.dispose();
      });
      nebulaClouds.forEach((n) => n.material.dispose());
      glowTexture.dispose();
      renderer.dispose();
    };
  }, []);

  return <div className="three-bg" ref={mountRef} />;
}

export default ThreeBackground;