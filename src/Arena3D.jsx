
import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export default function Arena3D() {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#080a12");
    scene.fog = new THREE.Fog("#080a12", 12, 35);

    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 7, 15);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight("#ffffff", 1.2));

    const goldLight = new THREE.PointLight("#d9a441", 100, 30);
    goldLight.position.set(0, 5, 3);
    scene.add(goldLight);

    const blueLight = new THREE.PointLight("#3159b8", 70, 25);
    blueLight.position.set(-7, 3, -4);
    scene.add(blueLight);

    const floorGeometry = new THREE.CylinderGeometry(9, 9, 0.5, 96);
    const floorMaterial = new THREE.MeshStandardMaterial({
      color: "#171722",
      metalness: 0.85,
      roughness: 0.3
    });

    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.position.y = -0.5;
    floor.receiveShadow = true;
    scene.add(floor);

    const ringMaterial = new THREE.MeshStandardMaterial({
      color: "#d9a441",
      metalness: 0.9,
      roughness: 0.2,
      emissive: "#6e4310",
      emissiveIntensity: 0.5
    });

    [4, 6, 8].forEach((radius, index) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.045, 12, 120),
        ringMaterial
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = -0.19 + index * 0.015;
      scene.add(ring);
    });

    const centerGeometry = new THREE.CylinderGeometry(2, 2.3, 0.65, 64);
    const center = new THREE.Mesh(centerGeometry, ringMaterial);
    center.position.y = 0.05;
    center.castShadow = true;
    scene.add(center);

    const monumentMaterial = new THREE.MeshStandardMaterial({
      color: "#282735",
      metalness: 0.8,
      roughness: 0.28
    });

    for (let i = 0; i < 9; i++) {
      const angle = (i / 9) * Math.PI * 2;
      const radius = 6.5;

      const group = new THREE.Group();

      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.85, 1, 0.35, 6),
        ringMaterial
      );
      base.position.y = 0.2;
      group.add(base);

      const pillar = new THREE.Mesh(
        new THREE.BoxGeometry(0.65, 2.1, 0.65),
        monumentMaterial
      );
      pillar.position.y = 1.35;
      group.add(pillar);

      const crown = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.65, 0),
        ringMaterial
      );
      crown.position.y = 2.8;
      group.add(crown);

      group.position.set(
        Math.cos(angle) * radius,
        0,
        Math.sin(angle) * radius
      );

      group.lookAt(0, 0, 0);
      scene.add(group);
    }

    const starsGeometry = new THREE.BufferGeometry();
    const starPositions = [];

    for (let i = 0; i < 500; i++) {
      starPositions.push(
        (Math.random() - 0.5) * 45,
        Math.random() * 18,
        (Math.random() - 0.5) * 45
      );
    }

    starsGeometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(starPositions, 3)
    );

    const stars = new THREE.Points(
      starsGeometry,
      new THREE.PointsMaterial({
        color: "#d9c28d",
        size: 0.045
      })
    );
    scene.add(stars);

    let animationId;

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      center.rotation.y += 0.003;
      renderer.render(scene, camera);
    };

    animate();

    const resize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };

    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
      renderer.dispose();
      container.removeChild(renderer.domElement);
      scene.traverse((object) => {
        object.geometry?.dispose();
        if (object.material) {
          if (Array.isArray(object.material)) {
            object.material.forEach((material) => material.dispose());
          } else {
            object.material.dispose();
          }
        }
      });
    };
  }, []);

  return (
    <div
      ref={mountRef}
      style={{
        width: "100%",
        height: "520px",
        overflow: "hidden",
        borderRadius: "20px",
        background: "#080a12"
      }}
    />
  );
}
