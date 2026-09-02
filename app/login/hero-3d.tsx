"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export function Hero3DBackground() {
  const containerRef = useRef<HTMLDivElement>(null);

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
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      55,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 0, 24);

    // ── ILUMINACIÓN CINEMÁTICA DE BOMBEROS (Balizas Roja y Azul) ───────────
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    // Luz de emergencia Roja (Cuartel / Camión)
    const redSirenLight = new THREE.PointLight(0xe8162f, 3.5, 40);
    redSirenLight.position.set(-10, 8, 10);
    scene.add(redSirenLight);

    // Luz de emergencia Azul (Baliza)
    const blueSirenLight = new THREE.PointLight(0x0284c7, 2.5, 40);
    blueSirenLight.position.set(10, 8, 10);
    scene.add(blueSirenLight);

    // Luz cálida de fondo
    const warmLight = new THREE.DirectionalLight(0xffedd5, 1.2);
    warmLight.position.set(0, 15, 15);
    scene.add(warmLight);

    // ── GRUPO PRINCIPAL 3D — ESCENA DE BOMBEROS ────────────────────────────
    const mainGroup = new THREE.Group();
    scene.add(mainGroup);

    // 1. Escalera de rescate 3D (Rieles metálicos estilizados)
    const ladderGroup = new THREE.Group();
    const railGeo = new THREE.CylinderGeometry(0.12, 0.12, 28, 16);
    const ladderMat = new THREE.MeshStandardMaterial({
      color: 0xc8102e,
      metalness: 0.6,
      roughness: 0.3,
    });

    const leftRail = new THREE.Mesh(railGeo, ladderMat);
    leftRail.position.x = -6;
    const rightRail = new THREE.Mesh(railGeo, ladderMat);
    rightRail.position.x = 6;
    ladderGroup.add(leftRail, rightRail);

    // Peldaños de la escalera
    const stepGeo = new THREE.CylinderGeometry(0.08, 0.08, 12, 12);
    const stepMat = new THREE.MeshStandardMaterial({
      color: 0xd4d4d8,
      metalness: 0.8,
      roughness: 0.2,
    });

    for (let y = -12; y <= 12; y += 2.5) {
      const step = new THREE.Mesh(stepGeo, stepMat);
      step.rotation.z = Math.PI / 2;
      step.position.y = y;
      ladderGroup.add(step);
    }

    ladderGroup.rotation.z = -Math.PI / 6;
    ladderGroup.position.set(0, 0, -8);
    mainGroup.add(ladderGroup);

    // 2. Personaje / Mascota Estilizada de Bomberos en 3D
    const mascotGroup = new THREE.Group();

    // Cuerpo curvado tipo plátano/bombero con traje protector amarillo reflectivo
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -3.5, 0),
      new THREE.Vector3(0.8, -1, 0.2),
      new THREE.Vector3(0.3, 1.8, 0.1),
      new THREE.Vector3(-0.6, 3.8, 0),
    ]);
    const bodyGeo = new THREE.TubeGeometry(curve, 32, 1.1, 16, false);
    const suitMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15, // Traje amarillo de bomberos
      roughness: 0.4,
      metalness: 0.1,
    });
    const bodyMesh = new THREE.Mesh(bodyGeo, suitMat);
    mascotGroup.add(bodyMesh);

    // Cintas reflectivas en el traje
    const stripeGeo = new THREE.TorusGeometry(1.15, 0.06, 16, 32);
    const stripeMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.9,
      roughness: 0.1,
    });
    const stripe1 = new THREE.Mesh(stripeGeo, stripeMat);
    stripe1.position.set(0.6, -0.5, 0.15);
    stripe1.rotation.x = Math.PI / 2;

    const stripe2 = new THREE.Mesh(stripeGeo, stripeMat);
    stripe2.position.set(0.2, 1.2, 0.1);
    stripe2.rotation.x = Math.PI / 2;
    mascotGroup.add(stripe1, stripe2);

    // Casco de bombero 3D (Rojo tradicional con visera y escudo)
    const helmetGroup = new THREE.Group();
    const helmetDomeGeo = new THREE.SphereGeometry(
      1.1,
      24,
      16,
      0,
      Math.PI * 2,
      0,
      Math.PI * 0.55
    );
    const helmetMat = new THREE.MeshStandardMaterial({
      color: 0xc8102e, // Rojo casco de bomberos
      roughness: 0.2,
      metalness: 0.3,
    });
    const helmetDome = new THREE.Mesh(helmetDomeGeo, helmetMat);

    // Ala ancha del casco
    const brimGeo = new THREE.CylinderGeometry(1.6, 1.6, 0.08, 32);
    const helmetBrim = new THREE.Mesh(brimGeo, helmetMat);
    helmetBrim.position.y = -0.05;

    // Escudo frontal dorado del casco
    const shieldGeo = new THREE.BoxGeometry(0.35, 0.45, 0.08);
    const shieldMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.8,
      roughness: 0.2,
    });
    const shield = new THREE.Mesh(shieldGeo, shieldMat);
    shield.position.set(0, 0.4, 1.05);
    shield.rotation.x = -0.2;

    helmetGroup.add(helmetDome, helmetBrim, shield);
    helmetGroup.position.set(-0.5, 3.6, 0);
    helmetGroup.rotation.z = -0.15;
    mascotGroup.add(helmetGroup);

    mascotGroup.position.set(9, -2, -2);
    mascotGroup.scale.set(1.1, 1.1, 1.1);
    mainGroup.add(mascotGroup);

    // ── 3. SISTEMA DE CHISPAS Y BRUMAS FLOTANTES ───────────────────────────
    const particleCount = 140;
    const pGeometry = new THREE.BufferGeometry();
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    const pSpeeds = new Float32Array(particleCount * 3);

    const cFire = new THREE.Color(0xc8102e);
    const cAmber = new THREE.Color(0xf59e0b);
    const cGold = new THREE.Color(0xfde047);

    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 40;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 30;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 20;

      pSpeeds[i * 3] = (Math.random() - 0.5) * 0.015;
      pSpeeds[i * 3 + 1] = Math.random() * 0.035 + 0.015;
      pSpeeds[i * 3 + 2] = (Math.random() - 0.5) * 0.015;

      const mix = Math.random();
      const col =
        mix < 0.5
          ? cFire.clone().lerp(cAmber, mix * 2)
          : cAmber.clone().lerp(cGold, (mix - 0.5) * 2);

      pColors[i * 3] = col.r;
      pColors[i * 3 + 1] = col.g;
      pColors[i * 3 + 2] = col.b;
    }

    pGeometry.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    pGeometry.setAttribute("color", new THREE.BufferAttribute(pColors, 3));

    const pCanvas = document.createElement("canvas");
    pCanvas.width = 64;
    pCanvas.height = 64;
    const pCtx = pCanvas.getContext("2d");
    if (pCtx) {
      const grad = pCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, "rgba(255, 255, 255, 1)");
      grad.addColorStop(0.3, "rgba(255, 200, 100, 0.8)");
      grad.addColorStop(0.8, "rgba(200, 20, 30, 0.2)");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      pCtx.fillStyle = grad;
      pCtx.fillRect(0, 0, 64, 64);
    }
    const pTexture = new THREE.CanvasTexture(pCanvas);

    const pMaterial = new THREE.PointsMaterial({
      size: 1.6,
      map: pTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particles = new THREE.Points(pGeometry, pMaterial);
    scene.add(particles);

    // ── PARALAJE CON EL MOUSE ──────────────────────────────────────────────
    let mouseX = 0;
    let mouseY = 0;
    let currentX = 0;
    let currentY = 0;

    const onMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", onMouseMove);

    // ── ANIMACIÓN CONTINUA EN BUCLE ────────────────────────────────────────
    let animId: number;
    const clock = new THREE.Clock();

    const renderLoop = () => {
      animId = requestAnimationFrame(renderLoop);
      const elapsed = clock.getElapsedTime();

      // Efecto giratorio de balizas de emergencia (Siren rotation)
      redSirenLight.position.x = Math.sin(elapsed * 4) * 12;
      redSirenLight.position.z = Math.cos(elapsed * 4) * 10 + 2;

      blueSirenLight.position.x = Math.sin(elapsed * 4 + Math.PI) * 12;
      blueSirenLight.position.z = Math.cos(elapsed * 4 + Math.PI) * 10 + 2;

      // Parallax suave
      currentX += (mouseX * 3 - currentX) * 0.04;
      currentY += (-mouseY * 3 - currentY) * 0.04;
      camera.position.x = currentX;
      camera.position.y = currentY;
      camera.lookAt(0, 0, 0);

      // Flotación y saludo de la mascota bombero 3D
      mascotGroup.position.y = -2 + Math.sin(elapsed * 1.5) * 0.4;
      mascotGroup.rotation.y = Math.sin(elapsed * 1.2) * 0.35 - 0.2;
      helmetGroup.rotation.z = -0.15 + Math.sin(elapsed * 2) * 0.08;

      // Movimiento suave de la escalera de fondo
      ladderGroup.position.y = Math.sin(elapsed * 0.8) * 0.3;

      // Movimiento de partículas
      const pAttr = pGeometry.attributes.position as THREE.BufferAttribute;
      const pArr = pAttr.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        pArr[i * 3 + 1] += pSpeeds[i * 3 + 1];
        pArr[i * 3] += Math.sin(elapsed + i) * 0.008;

        if (pArr[i * 3 + 1] > 18) {
          pArr[i * 3 + 1] = -18;
          pArr[i * 3] = (Math.random() - 0.5) * 40;
        }
      }
      pAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };

    renderLoop();

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(animId);

      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      style={{
        background:
          "radial-gradient(ellipse at 50% 25%, #ffffff 0%, #edf2ee 55%, #e1e7e3 100%)",
      }}
    />
  );
}

