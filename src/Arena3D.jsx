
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

const EARTH_TEXTURE =
  "https://unpkg.com/three-globe@2.27.4/example/img/earth-blue-marble.jpg";
const NIGHT_TEXTURE =
  "https://unpkg.com/three-globe@2.27.4/example/img/earth-night.jpg";
const CLOUD_TEXTURE =
  "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/textures/planets/earth_clouds_1024.png";

export default function Arena3D({
  liveFactions = [],
  onVote,
  selected = "",
  submitting = false,
  canVote = false
}) {
  const mountRef = useRef(null);
  const previousVotes = useRef(null);
  const slashTimer = useRef(null);

  const [pulsingFaction, setPulsingFaction] = useState(null);
  const [slashActive, setSlashActive] = useState(false);
  const [slashKey, setSlashKey] = useState(0);

  const activeFactions = liveFactions
    .map(item => factions.find(f => f.id === item.id))
    .filter(Boolean);

  const leader = liveFactions.reduce(
    (best, item) =>
      !best || Number(item.votes) > Number(best.votes)
        ? item
        : best,
    null
  );

  
  
  const handleEliminate = faction => {
    if (submitting || !canVote || selected) return;

    try {
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

      if (AudioContextClass) {
        const audio = new AudioContextClass();

        const playSound = async () => {
          await audio.resume();

          const now = audio.currentTime;

          // Metallic sword sweep
          const buffer = audio.createBuffer(
            1,
            audio.sampleRate * 0.5,
            audio.sampleRate
          );

          const data = buffer.getChannelData(0);

          for (let i = 0; i < data.length; i++) {
            data[i] = (Math.random() * 2 - 1) *
              (1 - i / data.length);
          }

          const noise = audio.createBufferSource();
          noise.buffer = buffer;

          const filter = audio.createBiquadFilter();
          filter.type = "bandpass";
          filter.frequency.setValueAtTime(2200, now);
          filter.frequency.exponentialRampToValueAtTime(250, now + 0.5);
          filter.Q.value = 0.8;

          const noiseGain = audio.createGain();
          noiseGain.gain.setValueAtTime(0.001, now);
          noiseGain.gain.linearRampToValueAtTime(0.3, now + 0.04);
          noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

          noise.connect(filter);
          filter.connect(noiseGain);
          noiseGain.connect(audio.destination);
          noise.start(now);

          // Deep cinematic impact
          const bass = audio.createOscillator();
          const bassGain = audio.createGain();

          bass.type = "sine";
          bass.frequency.setValueAtTime(110, now + 0.2);
          bass.frequency.exponentialRampToValueAtTime(38, now + 1);

          bassGain.gain.setValueAtTime(0.001, now);
          bassGain.gain.setValueAtTime(0.4, now + 0.2);
          bassGain.gain.exponentialRampToValueAtTime(0.001, now + 1);

          bass.connect(bassGain);
          bassGain.connect(audio.destination);
          bass.start(now + 0.2);
          bass.stop(now + 1.05);

          setTimeout(() => audio.close(), 1500);
        };

        playSound().catch(error => {
          console.warn("Audio playback failed:", error);
          audio.close();
        });
      }
    } catch (error) {
      console.warn("Elimination sound unavailable:", error);
    }

    setSlashKey(value => value + 1);
    setSlashActive(true);

    clearTimeout(slashTimer.current);
    slashTimer.current = setTimeout(() => {
      setSlashActive(false);
    }, 2300);

    onVote?.(faction.id, faction.name);
  };
  
  
    const currentVotes = Object.fromEntries(
      liveFactions.map(item => [
        item.id,
        Number(item.votes) || 0
      ])
    );

    if (previousVotes.current) {
      const changed = liveFactions.find(item => {
        return (
          (Number(item.votes) || 0) >
          (previousVotes.current[item.id] || 0)
        );
      });

      if (changed) {
        setPulsingFaction(changed.id);
        const timer = setTimeout(
          () => setPulsingFaction(null),
          1600
        );
        previousVotes.current = currentVotes;
        return () => clearTimeout(timer);
      }
    }

    previousVotes.current = currentVotes;
  }, [liveFactions]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let animationId;
    const loadedTextures = [];

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#070b19");
    scene.fog = new THREE.FogExp2("#070b19", 0.009);

    const width = container.clientWidth || 1;
    const height = container.clientHeight || 1;

    const camera = new THREE.PerspectiveCamera(
      40,
      width / height,
      0.1,
      100
    );
    camera.position.set(0, 5, 15);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true
    });

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight("#ffffff", 1.5));

    const sunlight = new THREE.DirectionalLight("#fff0d5", 3);
    sunlight.position.set(5, 4, 8);
    scene.add(sunlight);

    const blueFill = new THREE.DirectionalLight("#427dff", 1.1);
    blueFill.position.set(-7, 2, -5);
    scene.add(blueFill);

    const world = new THREE.Group();
    scene.add(world);

    const earthMaterial = new THREE.MeshPhongMaterial({
      color: "#ffffff",
      specular: new THREE.Color("#344b68"),
      shininess: 14
    });

    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(2.15, 96, 96),
      earthMaterial
    );
    world.add(earth);

    const nightMaterial = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    });

    const nightLights = new THREE.Mesh(
      new THREE.SphereGeometry(2.157, 96, 96),
      nightMaterial
    );
    nightLights.renderOrder = 1;
    world.add(nightLights);

    const cloudMaterial = new THREE.MeshPhongMaterial({
      transparent: true,
      opacity: 0.3,
      depthWrite: false
    });

    const clouds = new THREE.Mesh(
      new THREE.SphereGeometry(2.18, 96, 96),
      cloudMaterial
    );
    clouds.renderOrder = 2;
    world.add(clouds);

    const textureLoader = new THREE.TextureLoader();
    textureLoader.setCrossOrigin("anonymous");

    const loadTexture = (url, onLoad) => {
      const texture = textureLoader.load(
        url,
        loaded => {
          if (disposed) {
            loaded.dispose();
            return;
          }
          loaded.colorSpace = THREE.SRGBColorSpace;
          onLoad(loaded);
        },
        undefined,
        error => console.warn("Texture failed:", url, error)
      );
      loadedTextures.push(texture);
    };

    loadTexture(EARTH_TEXTURE, texture => {
      earthMaterial.map = texture;
      earthMaterial.needsUpdate = true;
    });

    loadTexture(NIGHT_TEXTURE, texture => {
      nightMaterial.map = texture;
      nightMaterial.needsUpdate = true;
    });

    loadTexture(CLOUD_TEXTURE, texture => {
      cloudMaterial.map = texture;
      cloudMaterial.needsUpdate = true;
    });

    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(2.23, 64, 64),
      new THREE.MeshBasicMaterial({
        color: "#4b9dff",
        transparent: true,
        opacity: 0.16,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    world.add(atmosphere);

    const outerGlow = new THREE.Mesh(
      new THREE.SphereGeometry(2.34, 64, 64),
      new THREE.MeshBasicMaterial({
        color: "#286bca",
        transparent: true,
        opacity: 0.055,
        side: THREE.BackSide,
        depthWrite: false
      })
    );
    world.add(outerGlow);

    const createOrbit = (radius, thickness, color, opacity) =>
      new THREE.Mesh(
        new THREE.TorusGeometry(radius, thickness, 12, 160),
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity
        })
      );

    const orbit1 = createOrbit(3.15, 0.025, "#e6b85d", 0.65);
    orbit1.rotation.x = 1.1;
    orbit1.rotation.y = 0.25;
    scene.add(orbit1);

    const orbit2 = createOrbit(3.65, 0.018, "#438cff", 0.48);
    orbit2.rotation.x = 0.8;
    orbit2.rotation.y = -0.5;
    scene.add(orbit2);

    const orbit3 = createOrbit(4.15, 0.014, "#e6b85d", 0.4);
    orbit3.rotation.x = 1.35;
    orbit3.rotation.y = 0.8;
    scene.add(orbit3);

    for (let i = 0; i < 9; i++) {
      const angle = (i / 9) * Math.PI * 2;

      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(
          Math.cos(angle) * 2.3,
          0,
          Math.sin(angle) * 2.3
        ),
        new THREE.Vector3(
          Math.cos(angle) * 3.8,
          0.7,
          Math.sin(angle) * 3.8
        ),
        new THREE.Vector3(
          Math.cos(angle) * 5.2,
          0,
          Math.sin(angle) * 5.2
        )
      );

      scene.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(curve, 32, 0.012, 6, false),
          new THREE.MeshBasicMaterial({
            color: i % 2 === 0 ? "#d9ad62" : "#477dff",
            transparent: true,
            opacity: 0.38
          })
        )
      );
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
        size: 0.045,
        transparent: true,
        opacity: 0.7
      })
    );
    scene.add(particles);

    const clock = new THREE.Clock();

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      earth.rotation.y = t * 0.10;
      nightLights.rotation.y = t * 0.10;
      clouds.rotation.y = t * 0.112;

      orbit1.rotation.z = t * 0.10;
      orbit2.rotation.z = -t * 0.08;
      orbit3.rotation.z = t * 0.06;

      particles.rotation.y = t * 0.008;

      camera.position.x = Math.sin(t * 0.12) * 0.35;
      camera.position.y = 5 + Math.sin(t * 0.18) * 0.15;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    animate();

    const resize = () => {
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      if (!newWidth || !newHeight) return;

      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(container);

    return () => {
      disposed = true;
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

      loadedTextures.forEach(texture => texture.dispose());
      renderer.dispose();

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <>
      <style>{`
        .living-arena {
          position: relative;
          width: 100%;
          min-height: 650px;
          overflow: hidden;
          isolation: isolate;
          border: 1px solid #b18a4a66;
          border-radius: 18px;
          background:
            radial-gradient(ellipse at center, #15284a 0%, #080d1e 55%, #030611 100%);
          color: #fff;
        }

        .living-arena-world {
          position: absolute;
          inset: 0;
          z-index: 0;
        }

        .living-arena-world canvas {
          display: block;
          width: 100%;
          height: 100%;
        }

        .living-arena-heading {
          position: absolute;
          top: 18px;
          left: 0;
          width: 100%;
          z-index: 2;
          text-align: center;
          color: #eac77e;
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 4px;
          text-shadow: 0 0 15px #d8a94c88;
        }

        .living-arena-center-label {
          position: absolute;
          top: 49%;
          left: 50%;
          z-index: 1;
          transform: translate(-50%, -50%);
          color: #d9c18c;
          font-size: 10px;
          letter-spacing: 3px;
          white-space: nowrap;
          text-shadow: 0 0 12px #000;
          pointer-events: none;
        }

        .faction-orb {
          position: absolute;
          z-index: 3;
          transform: translate(-50%, -50%);
          width: 112px;
          padding: 10px 8px;
          border: 1px solid #c59b5a99;
          border-radius: 12px;
          background: linear-gradient(145deg, #182746ee, #080e20f5);
          box-shadow: 0 8px 24px #0009, inset 0 0 15px #c59b5a18;
          text-align: center;
          transition: box-shadow .35s ease, border-color .35s ease;
          backdrop-filter: blur(8px);
        }

        .faction-orb.is-leading {
          border-color: #ffe09a;
          box-shadow: 0 0 12px #ffc65e, 0 0 32px #ffc65e99;
          animation: leaderGlow 2s ease-in-out infinite;
        }

        .faction-orb.just-voted .faction-orb-symbol {
          animation: votePulse .8s ease-in-out 2;
        }

        .faction-orb-symbol {
          font-size: 25px;
          line-height: 1.2;
          color: #f5d99b;
        }

        .faction-orb-name {
          margin-top: 4px;
          font-size: 11px;
          font-weight: 800;
          line-height: 1.25;
          text-align: center;
        }

        .faction-orb-votes {
          font-size: 10px;
          opacity: .8;
          margin-top: 3px;
        }

        .faction-orb-eliminate {
          width: 100%;
          margin-top: 7px;
          padding: 7px 4px;
          border: 1px solid #d9b66c;
          border-radius: 6px;
          background: linear-gradient(135deg, #f5d995, #bd8840 65%, #785024);
          color: #17110a;
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 1.2px;
          cursor: pointer;
        }

        .faction-orb-eliminate:disabled {
          opacity: .4;
          cursor: not-allowed;
        }

        .lfs-vote-cinematic {
          position: fixed;
          inset: 0;
          z-index: 99999;
          pointer-events: none;
          overflow: hidden;
          background: radial-gradient(ellipse at center, #65000d55 0%, #210006dd 65%, #050003 100%);
          animation: lfsRedDarkness 2.3s ease-out forwards;
        }

        .lfs-vote-flash {
          position: absolute;
          inset: 0;
          background: #b00020;
          opacity: 0;
          animation: lfsRedFlash .65s ease-out forwards;
        }

        .lfs-vote-sword {
          position: absolute;
          left: 50%;
          top: 50%;
          font-size: clamp(115px, 25vw, 270px);
          line-height: 1;
          color: white;
          text-shadow: 0 0 12px white, 0 0 28px #ff001e, 0 0 65px #ff001e, 0 0 100px #a00018;
          transform: translate(-50%, -50%) rotate(-35deg) translateX(-150vw) scale(.65);
          animation: lfsSwordStrike 1.05s cubic-bezier(.16,.8,.25,1) forwards;
          filter: drop-shadow(0 0 20px #ff001e);
          white-space: nowrap;
        }

        .lfs-vote-slash {
          position: absolute;
          width: 170%;
          height: 12px;
          left: -35%;
          top: 50%;
          transform: rotate(-24deg) scaleX(0);
          background: linear-gradient(90deg, transparent, #ff172f 18%, white 50%, #ff172f 82%, transparent);
          box-shadow: 0 0 12px #ff001e, 0 0 35px #ff001e, 0 0 75px #ff001e;
          animation: lfsSlashStrike .9s .18s cubic-bezier(.15,.8,.2,1) forwards;
        }

        .lfs-vote-ring {
          position: absolute;
          width: 20vmin;
          height: 20vmin;
          left: 50%;
          top: 50%;
          border: 3px solid #ff1b36;
          border-radius: 50%;
          box-shadow: 0 0 35px #ff001e;
          transform: translate(-50%, -50%) scale(.2);
          animation: lfsShockwave 1.25s .15s ease-out forwards;
        }

        .lfs-vote-label {
          position: absolute;
          left: 0;
          top: 50%;
          width: 100%;
          padding: 0 12px;
          box-sizing: border-box;
          text-align: center;
          white-space: nowrap;
          transform: translateY(-50%);
          color: white;
          font-size: clamp(20px, 6vw, 64px);
          font-weight: 1000;
          letter-spacing: clamp(2px, 1.2vw, 10px);
          text-shadow: 0 0 10px #ff001e, 0 0 30px #ff001e, 0 0 60px #8b0015;
          animation: lfsLabelReveal 1.5s .65s ease-out forwards;
          opacity: 0;
        }

        .lfs-vote-embers {
          position: absolute;
          inset: 0;
          background-image:
            radial-gradient(circle, #ff3348 1px, transparent 3px),
            radial-gradient(circle, #ff8a8a 1px, transparent 3px),
            radial-gradient(circle, #a00018 2px, transparent 4px);
          background-size: 83px 97px, 127px 139px, 181px 167px;
          background-position: 0 0, 40px 50px, 90px 20px;
          opacity: 0;
          animation: lfsEmbers 2s ease-out forwards;
        }

        @keyframes lfsRedDarkness {
          0% { opacity: 0; }
          10%, 75% { opacity: 1; }
          100% { opacity: 0; }
        }

        @keyframes lfsRedFlash {
          0%, 100% { opacity: 0; }
          12% { opacity: .55; }
        }

        @keyframes lfsSwordStrike {
          0% {
            transform: translate(-50%, -50%) rotate(-35deg) translateX(-150vw) scale(.65);
            opacity: 0;
          }
          18% { opacity: 1; }
          55% {
            transform: translate(-50%, -50%) rotate(-35deg) translateX(0) scale(1.15);
            opacity: 1;
          }
          100% {
            transform: translate(-50%, -50%) rotate(-35deg) translateX(150vw) scale(.9);
            opacity: 0;
          }
        }

        @keyframes lfsSlashStrike {
          0% { transform: rotate(-24deg) scaleX(0); }
          35% { transform: rotate(-24deg) scaleX(1); }
          100% { transform: rotate(-24deg) scaleX(1); opacity: 0; }
        }

        @keyframes lfsShockwave {
          0% { transform: translate(-50%, -50%) scale(.2); opacity: 1; }
          100% { transform: translate(-50%, -50%) scale(7); opacity: 0; }
        }

        @keyframes lfsLabelReveal {
          0% { opacity: 0; letter-spacing: .8em; }
          25%, 75% { opacity: 1; }
          100% { opacity: 0; }
        }

        @keyframes lfsEmbers {
          0% { opacity: 0; transform: scale(.8); }
          25% { opacity: .95; }
          100% { opacity: 0; transform: scale(1.2); }
        }

        @keyframes votePulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.35); }
        }

        @keyframes leaderGlow {
          0%, 100% { filter: brightness(1); }
          50% { filter: brightness(1.35); }
        }

        @media (max-width: 600px) {
          .living-arena {
            min-height: 720px;
          }
          .faction-orb {
            width: 98px;
            padding: 8px 5px;
          }
          .faction-orb-name {
            font-size: 10px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .faction-orb.is-leading,
          .faction-orb.just-voted .faction-orb-symbol {
            animation: none;
          }
        }
      `}</style>

      {slashActive && (
        <div className="lfs-vote-cinematic" key={slashKey}>
          <div className="lfs-vote-flash" />
          <div className="lfs-vote-embers" />
          <div className="lfs-vote-ring" />
          <div className="lfs-vote-sword">⚔️</div>
          <div className="lfs-vote-slash" />
          <div className="lfs-vote-label">ELIMINATE</div>
        </div>
      )}

      <div className="living-arena">
        <div className="living-arena-world" ref={mountRef} />

        <div className="living-arena-heading">
          <span>GLOBAL COMPETITION</span>
        </div>

        <div className="living-arena-center-label">
          <small>ONE SHARED ARENA</small>
        </div>

        {activeFactions.map((faction, index) => {
          const angle =
            (index / Math.max(activeFactions.length, 1)) *
              Math.PI * 2 -
            Math.PI / 2;

          const x = 50 + Math.cos(angle) * 43;
          const y = 50 + Math.sin(angle) * 43;

          const live = liveFactions.find(
            item => item.id === faction.id
          );

          const votes = live ? Number(live.votes) || 0 : 0;

                    const isLeader =
            leader && leader.id === faction.id && votes > 0;

          const isPulsing = pulsingFaction === faction.id;

          return (
            <div
              className={`faction-orb ${isLeader ? "is-leading" : ""} ${isPulsing ? "just-voted" : ""}`}
              key={faction.id}
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              <div className="faction-orb-symbol">{faction.symbol}</div>
              <div className="faction-orb-name">{faction.name}</div>
              <div className="faction-orb-votes">
                {votes.toLocaleString()} VOTES
              </div>
              <button
  type="button"
  className="faction-orb-eliminate"
  onClick={() => handleEliminate(faction)}
  disabled={!canVote || submitting || Boolean(selected)}
>
  {submitting ? "SUBMITTING..." : "ELIMINATE"}
</button>
            </div>
          );
        })}
      </div>
    </>
  );
}
