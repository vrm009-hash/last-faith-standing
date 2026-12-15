
import React, { useEffect, useRef } from "react";
import * as THREE from "three";

const factions = [
  { id: "christianity", name: "Christianity", symbol: "✝" },
  { id: "islam", name: "Islam", symbol: "☾" },
  { id: "hinduism", name: "Hinduism", symbol: "ॐ" },
  { id: "buddhism", name: "Buddhism", symbol: "☸" },
  { id: "sikhism", name: "Sikhism", symbol: "☬" },
  { id: "judaism", name: "Judaism", symbol: "✡" },
  { id: "jainism", name: "Jainism", symbol: "✋" },
  { id: "shinto", name: "Shinto", symbol: "⛩" },
  { id: "taoism", name: "Taoism", symbol: "☯" }
];

export default function Arena3D({ liveFactions = [] }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#070b19");
    scene.fog = new THREE.FogExp2("#070b19", 0.012);

    const camera = new THREE.PerspectiveCamera(
      40,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 5, 15);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight("#8294c9", 1.5));

    const goldLight = new THREE.PointLight("#ffc66e", 100, 30);
    goldLight.position.set(0, 5, 4);
    scene.add(goldLight);

    const blueLight = new THREE.PointLight("#356bff", 150, 30);
    blueLight.position.set(-6, 2, -5);
    scene.add(blueLight);

    // Central world
    const world = new THREE.Group();

    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(2.15, 64, 64),
      new THREE.MeshPhysicalMaterial({
        color: "#173c70",
        metalness: 0.55,
        roughness: 0.28,
        emissive: "#092451",
        emissiveIntensity: 0.8,
        clearcoat: 1
      })
    );
    world.add(globe);

    // Glowing world grid
    const grid = new THREE.Mesh(
      new THREE.SphereGeometry(2.19, 24, 16),
      new THREE.MeshBasicMaterial({
        color: "#65baff",
        wireframe: true,
        transparent: true,
        opacity: 0.25
      })
    );
    world.add(grid);

    // Central golden core
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.48, 2),
      new THREE.MeshStandardMaterial({
        color: "#ffe2a0",
        emissive: "#e9a63e",
        emissiveIntensity: 2,
        metalness: 0.8,
        roughness: 0.15
      })
    );
    world.add(core);

    scene.add(world);

    // Orbital rings
    const ringMaterials = [
      new THREE.MeshBasicMaterial({
        color: "#e6b85d",
        transparent: true,
        opacity: 0.85
      }),
      new THREE.MeshBasicMaterial({
        color: "#438cff",
        transparent: true,
        opacity: 0.7
      })
    ];

    const orbit1 = new THREE.Mesh(
      new THREE.TorusGeometry(3.2, 0.035, 12, 120),
      ringMaterials[0]
    );
    orbit1.rotation.x = 1.1;
    orbit1.rotation.y = 0.25;
    scene.add(orbit1);

    const orbit2 = new THREE.Mesh(
      new THREE.TorusGeometry(3.7, 0.025, 12, 120),
      ringMaterials[1]
    );
    orbit2.rotation.x = 0.8;
    orbit2.rotation.y = -0.5;
    scene.add(orbit2);

    const orbit3 = new THREE.Mesh(
      new THREE.TorusGeometry(4.3, 0.018, 12, 120),
      ringMaterials[0]
    );
    orbit3.rotation.x = 1.35;
    orbit3.rotation.y = 0.8;
    scene.add(orbit3);

    // Energy links between the world and nine factions
    const links = [];

    for (let i = 0; i < 9; i++) {
      const angle = (i / 9) * Math.PI * 2;
      const radius = 5.2;

      const start = new THREE.Vector3(
        Math.cos(angle) * 2.3,
        0,
        Math.sin(angle) * 2.3
      );

      const end = new THREE.Vector3(
        Math.cos(angle) * radius,
        0,
        Math.sin(angle) * radius
      );

      const curve = new THREE.QuadraticBezierCurve3(
        start,
        new THREE.Vector3(
          Math.cos(angle) * 3.8,
          0.7,
          Math.sin(angle) * 3.8
        ),
        end
      );

      const line = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 32, 0.018, 6, false),
        new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? "#d9ad62" : "#477dff",
          transparent: true,
          opacity: 0.65
        })
      );

      scene.add(line);
      links.push(line);
    }

    // Floating energy particles
    const particleCount = 750;
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 13;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 24;
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );

    const particles = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({
        color: "#e9c98e",
        size: 0.055,
        transparent: true,
        opacity: 0.8
      })
    );

    scene.add(particles);

    // Animation
    const clock = new THREE.Clock();
    let animationId;

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const time = clock.getElapsedTime();

      globe.rotation.y = time * 0.12;
      grid.rotation.y = -time * 0.09;
      core.rotation.y = time * 0.6;

      orbit1.rotation.z = time * 0.13;
      orbit2.rotation.z = -time * 0.1;
      orbit3.rotation.z = time * 0.07;

      particles.rotation.y = time * 0.009;

      camera.position.x = Math.sin(time * 0.16) * 0.45;
      camera.position.y = 5 + Math.sin(time * 0.22) * 0.2;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    animate();

    const resize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (!width || !height) return;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(container);

    return () => {
      cancelAnimationFrame(animationId);
      observer.disconnect();

      scene.traverse(object => {
        object.geometry?.dispose();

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
    <div className="living-arena">
      <div className="living-arena-world" ref={mountRef} />

      <div className="living-arena-heading">
        <span>THE NINE TRADITIONS</span>
        <span>GLOBAL COMPETITION</span>
      </div>

      <div className="living-arena-center-label">
        <span>THE WORLD</span>
        <small>ONE SHARED ARENA</small>
      </div>

      {factions.map((faction, index) => {
        const angle = (index / 9) * Math.PI * 2 - Math.PI / 2;
        const x = 50 + Math.cos(angle) * 43;
        const y = 50 + Math.sin(angle) * 43;

        const live = liveFactions.find(
          item => item.id === faction.id
        );

        const votes = live ? Number(live.votes) || 0 : 0;

        return (
          <div
            className="faction-orb"
            key={faction.id}
            style={{
              left: `${x}%`,
              top: `${y}%`,
              "--orb-delay": `${index * 0.18}s`
            }}
          >
            <div className="faction-orb-symbol">
              {faction.symbol}
            </div>
            <div className="faction-orb-name">
              {faction.name}
            </div>
            <div className="faction-orb-votes">
              {votes.toLocaleString()} <span>VOTES</span>
            </div>
          </div>
        );
      })}

      <div className="living-arena-footer">
        NINE FACTIONS <span>✦</span> ONE WORLD <span>✦</span> ONE GAME
      </div>
    </div>
  );
}
