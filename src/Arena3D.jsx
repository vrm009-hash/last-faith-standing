
import React, { useEffect, useRef, useState } from "react";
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
  const previousVotes = useRef(null);
  const [pulsingFaction, setPulsingFaction] = useState(null);

  // Only show factions supplied by the server.
  const activeFactions = liveFactions
    .map(item => factions.find(f => f.id === item.id))
    .filter(Boolean);

  useEffect(() => {
    const currentVotes = Object.fromEntries(
      liveFactions.map(item => [
        item.id,
        Number(item.votes) || 0
      ])
    );

    if (previousVotes.current) {
      const changed = liveFactions.find(item => {
        const old = previousVotes.current[item.id] ?? 0;
        return Number(item.votes) > old;
      });

      if (changed) {
        setPulsingFaction(changed.id);
        const timer = setTimeout(() => setPulsingFaction(null), 1600);
        previousVotes.current = currentVotes;
        return () => clearTimeout(timer);
      }
    }

    previousVotes.current = currentVotes;
  }, [liveFactions]);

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

    const orbit1 = new THREE.Mesh(
      new THREE.TorusGeometry(3.2, 0.035, 12, 120),
      new THREE.MeshBasicMaterial({
        color: "#e6b85d",
        transparent: true,
        opacity: 0.85
      })
    );
    orbit1.rotation.x = 1.1;
    orbit1.rotation.y = 0.25;
    scene.add(orbit1);

    const orbit2 = new THREE.Mesh(
      new THREE.TorusGeometry(3.7, 0.025, 12, 120),
      new THREE.MeshBasicMaterial({
        color: "#438cff",
        transparent: true,
        opacity: 0.7
      })
    );
    orbit2.rotation.x = 0.8;
    orbit2.rotation.y = -0.5;
    scene.add(orbit2);

    const orbit3 = new THREE.Mesh(
      new THREE.TorusGeometry(4.3, 0.018, 12, 120),
      new THREE.MeshBasicMaterial({
        color: "#e6b85d",
        transparent: true,
        opacity: 0.7
      })
    );
    orbit3.rotation.x = 1.35;
    orbit3.rotation.y = 0.8;
    scene.add(orbit3);

    for (let i = 0; i < 9; i++) {
      const angle = (i / 9) * Math.PI * 2;

      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(
          Math.cos(angle) * 2.3, 0, Math.sin(angle) * 2.3
        ),
        new THREE.Vector3(
          Math.cos(angle) * 3.8, 0.7, Math.sin(angle) * 3.8
        ),
        new THREE.Vector3(
          Math.cos(angle) * 5.2, 0, Math.sin(angle) * 5.2
        )
      );

      scene.add(new THREE.Mesh(
        new THREE.TubeGeometry(curve, 32, 0.018, 6, false),
        new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? "#d9ad62" : "#477dff",
          transparent: true,
          opacity: 0.65
        })
      ));
    }

    const positions = new Float32Array(750 * 3);

    for (let i = 0; i < 750; i++) {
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

    const clock = new THREE.Clock();
    let animationId;

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      globe.rotation.y = t * 0.12;
      grid.rotation.y = -t * 0.09;
      core.rotation.y = t * 0.6;

      orbit1.rotation.z = t * 0.13;
      orbit2.rotation.z = -t * 0.1;
      orbit3.rotation.z = t * 0.07;

      particles.rotation.y = t * 0.009;

      camera.position.x = Math.sin(t * 0.16) * 0.45;
      camera.position.y = 5 + Math.sin(t * 0.22) * 0.2;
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

  const leader = liveFactions.reduce((best, item) =>
    !best || Number(item.votes) > Number(best.votes) ? item : best,
    null
  );

  return (
    <>
      <style>{`
        .faction-orb {
          transition: box-shadow .35s ease, border-color .35s ease;
        }

        .faction-orb.is-leading {
          border-color: #ffe09a;
          box-shadow:
            0 0 12px #ffc65e,
            0 0 32px #ffc65e99,
            inset 0 0 25px #ffc65e33;
          animation: leaderGlow 2s ease-in-out infinite;
        }

        .faction-orb.just-voted .faction-orb-symbol {
          animation: votePulse .8s ease-in-out 2;
        }

        @keyframes votePulse {
          0%, 100% {
            transform: scale(1);
            box-shadow: 0 0 18px #d9a44155;
          }
          50% {
            transform: scale(1.35);
            box-shadow: 0 0 35px #ffe19b;
          }
        }

        @keyframes leaderGlow {
          0%, 100% { filter: brightness(1); }
          50% { filter: brightness(1.35); }
        }

        @media (prefers-reduced-motion: reduce) {
          .faction-orb.is-leading,
          .faction-orb.just-voted .faction-orb-symbol {
            animation: none;
          }
        }
      `}</style>

      <div className="living-arena">
        <div className="living-arena-world" ref={mountRef} />

        <div className="living-arena-heading">
          <span>THE {activeFactions.length} ACTIVE TRADITIONS</span>
          <span>GLOBAL COMPETITION</span>
        </div>

        <div className="living-arena-center-label">
          <span>THE WORLD</span>
          <small>ONE SHARED ARENA</small>
        </div>

        {activeFactions.map((faction, index) => {
          const angle =
            (index / Math.max(activeFactions.length, 1)) *
            Math.PI * 2 - Math.PI / 2;

          const x = 50 + Math.cos(angle) * 43;
          const y = 50 + Math.sin(angle) * 43;

          const live = liveFactions.find(
            item => item.id === faction.id
          );

          const votes = live ? Number(live.votes) || 0 : 0;

          const isLeader =
            leader &&
            leader.id === faction.id &&
            votes > 0;

          const isPulsing = pulsingFaction === faction.id;

          return (
            <div
              className={[
                "faction-orb",
                isLeader ? "is-leading" : "",
                isPulsing ? "just-voted" : ""
              ].join(" ")}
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
          {activeFactions.length} ACTIVE FACTIONS
          <span>✦</span> ONE WORLD <span>✦</span> ONE GAME
        </div>
      </div>
    </>
  );
}
