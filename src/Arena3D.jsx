
import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export default function Arena3D() {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#050711");
    scene.fog = new THREE.FogExp2("#080b18", 0.018);

    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / container.clientHeight,
      0.1,
      150
    );
    camera.position.set(0, 11, 23);
    camera.lookAt(0, 1, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    container.appendChild(renderer.domElement);

    const gold = new THREE.MeshStandardMaterial({
      color: "#c99a48",
      metalness: 0.9,
      roughness: 0.22,
      emissive: "#5a3510",
      emissiveIntensity: 0.35
    });

    const darkMetal = new THREE.MeshStandardMaterial({
      color: "#171d30",
      metalness: 0.85,
      roughness: 0.3
    });

    const stone = new THREE.MeshStandardMaterial({
      color: "#25283b",
      metalness: 0.5,
      roughness: 0.65
    });

    const blue = new THREE.MeshStandardMaterial({
      color: "#416fe0",
      metalness: 0.7,
      roughness: 0.25,
      emissive: "#173b9a",
      emissiveIntensity: 1.3
    });

    const lights = [
      new THREE.AmbientLight("#9ba9d4", 1.1),
      new THREE.HemisphereLight("#a9bbff", "#17101a", 1.5)
    ];
    lights.forEach(light => scene.add(light));

    const addPointLight = (color, intensity, position, distance) => {
      const light = new THREE.PointLight(color, intensity, distance);
      light.position.set(...position);
      scene.add(light);
    };

    addPointLight("#e8ae55", 160, [0, 11, 1], 35);
    addPointLight("#315fff", 180, [-11, 7, -5], 30);
    addPointLight("#d28b35", 130, [11, 6, 4], 28);
    addPointLight("#668bff", 90, [0, 5, -12], 25);

    // Ground
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(32, 100),
      new THREE.MeshStandardMaterial({
        color: "#070a14",
        metalness: 0.4,
        roughness: 0.8
      })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -1.05;
    scene.add(ground);

    // Main arena platform
    const platform = new THREE.Mesh(
      new THREE.CylinderGeometry(11, 12, 0.8, 128),
      darkMetal
    );
    platform.position.y = -0.65;
    platform.receiveShadow = true;
    scene.add(platform);

    // Layered arena steps
    for (let i = 0; i < 5; i++) {
      const radius = 12 + i * 1.1;
      const tier = new THREE.Mesh(
        new THREE.CylinderGeometry(
          radius + 0.45,
          radius + 0.85,
          0.55,
          128
        ),
        i % 2 === 0 ? stone : darkMetal
      );
      tier.position.y = -0.2 + i * 0.46;
      scene.add(tier);

      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(radius + 0.45, 0.055, 12, 160),
        gold
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.08 + i * 0.46;
      scene.add(rim);
    }

    // Arena floor
    const arenaFloor = new THREE.Mesh(
      new THREE.CylinderGeometry(10.5, 11, 0.3, 128),
      new THREE.MeshStandardMaterial({
        color: "#111629",
        metalness: 0.8,
        roughness: 0.32
      })
    );
    arenaFloor.position.y = -0.12;
    scene.add(arenaFloor);

    // Geometric floor rings
    [3.2, 5.5, 7.8, 9.7].forEach((r, i) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(r, i === 0 ? 0.08 : 0.045, 12, 140),
        gold
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.05;
      scene.add(ring);
    });

    // Central championship platform
    const center = new THREE.Group();

    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(2.2, 2.7, 0.55, 8),
      gold
    );
    base.position.y = 0.28;
    center.add(base);

    const upper = new THREE.Mesh(
      new THREE.CylinderGeometry(1.65, 2.05, 0.45, 8),
      darkMetal
    );
    upper.position.y = 0.75;
    center.add(upper);

    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.15, 1),
      new THREE.MeshStandardMaterial({
        color: "#f1c77b",
        metalness: 0.85,
        roughness: 0.12,
        emissive: "#a55b12",
        emissiveIntensity: 1.5
      })
    );
    core.position.y = 2.3;
    center.add(core);

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(1.65, 0.065, 16, 100),
      blue
    );
    halo.position.y = 2.3;
    halo.rotation.x = Math.PI / 2.5;
    center.add(halo);

    const halo2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.1, 0.035, 12, 100),
      gold
    );
    halo2.position.y = 2.3;
    halo2.rotation.x = Math.PI / 2.5;
    center.add(halo2);

    scene.add(center);

    // Nine illuminated faction monuments
    const monuments = [];

    for (let i = 0; i < 9; i++) {
      const angle = (i / 9) * Math.PI * 2;
      const radius = 8.5;
      const group = new THREE.Group();

      const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(0.8, 1.05, 0.55, 8),
        gold
      );
      pedestal.position.y = 0.25;
      group.add(pedestal);

      const shaft = new THREE.Mesh(
        new THREE.BoxGeometry(0.65, 2.5, 0.65),
        darkMetal
      );
      shaft.position.y = 1.65;
      group.add(shaft);

      const trim = new THREE.Mesh(
        new THREE.TorusGeometry(0.57, 0.07, 12, 48),
        blue
      );
      trim.position.y = 2.8;
      group.add(trim);

      const crown = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.62, 1),
        gold
      );
      crown.position.y = 3.25;
      group.add(crown);

      const topLight = new THREE.PointLight("#d6a34e", 22, 5);
      topLight.position.y = 3.2;
      group.add(topLight);

      group.position.set(
        Math.cos(angle) * radius,
        0,
        Math.sin(angle) * radius
      );

      group.lookAt(0, 0, 0);
      scene.add(group);
      monuments.push(group);
    }

    // Colosseum outer columns
    for (let i = 0; i < 36; i++) {
      const angle = (i / 36) * Math.PI * 2;
      const radius = 17.5;

      const column = new THREE.Group();

      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.34, 5.2, 12),
        stone
      );
      shaft.position.y = 2.3;
      column.add(shaft);

      const capital = new THREE.Mesh(
        new THREE.CylinderGeometry(0.52, 0.42, 0.3, 12),
        gold
      );
      capital.position.y = 4.95;
      column.add(capital);

      const foot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.5, 0.3, 12),
        gold
      );
      foot.position.y = -0.25;
      column.add(foot);

      column.position.set(
        Math.cos(angle) * radius,
        0,
        Math.sin(angle) * radius
      );

      scene.add(column);
    }

    // Floating atmosphere particles
    const particleCount = 900;
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 45;
      positions[i * 3 + 1] = Math.random() * 18;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 45;
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );

    const particles = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({
        color: "#e8c68d",
        size: 0.075,
        transparent: true,
        opacity: 0.8
      })
    );
    scene.add(particles);

    // Distant architectural arches
    for (let i = 0; i < 18; i++) {
      const angle = (i / 18) * Math.PI * 2;
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(1.8, 0.16, 12, 48, Math.PI),
        gold
      );

      arch.position.set(
        Math.cos(angle) * 18,
        5.2,
        Math.sin(angle) * 18
      );
      arch.rotation.y = -angle;
      scene.add(arch);
    }

    // Animation
    const clock = new THREE.Clock();
    let animationId;

    const animate = () => {
      animationId = requestAnimationFrame(animate);

      const time = clock.getElapsedTime();

      center.rotation.y = time * 0.18;
      core.rotation.y = time * 0.42;
      core.rotation.x = Math.sin(time * 0.5) * 0.12;

      halo.rotation.z = time * 0.35;
      halo2.rotation.z = -time * 0.22;

      monuments.forEach((monument, i) => {
        const crown = monument.children[3];
        crown.rotation.y = time * 0.4 + i;
        crown.position.y = 3.25 + Math.sin(time * 1.3 + i) * 0.09;
      });

      particles.rotation.y = time * 0.012;

      camera.position.x = Math.sin(time * 0.12) * 1.1;
      camera.position.y = 11 + Math.sin(time * 0.2) * 0.3;
      camera.lookAt(0, 1.1, 0);

      renderer.render(scene, camera);
    };

    animate();

    const resize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);

      scene.traverse(object => {
        if (object.geometry) object.geometry.dispose();

        if (object.material) {
          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];

          materials.forEach(material => material.dispose());
        }
      });

      renderer.dispose();

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      style={{
        width: "100%",
        height: "520px",
        overflow: "hidden",
        borderRadius: "16px",
        background: "#050711"
      }}
    />
  );
}
