
import React, { useEffect, useRef } from "react";
import * as THREE from "three";

// Approximate geographic centres of commonly represented countries.
const countryCoordinates = {
  IN: [20.6, 78.9],
  US: [39.8, -98.6],
  GB: [55.4, -3.4],
  CA: [56.1, -106.3],
  AU: [-25.3, 133.8],
  BR: [-10.8, -52.9],
  DE: [51.2, 10.4],
  FR: [46.2, 2.2],
  JP: [36.2, 138.2],
  PK: [30.4, 69.3],
  BD: [23.7, 90.4],
  ID: [-0.8, 113.9],
  NG: [9.1, 8.7],
  ZA: [-30.6, 22.9],
  MX: [23.6, -102.5],
  IT: [41.9, 12.6],
  ES: [40.5, -3.7],
  NL: [52.1, 5.3],
  SG: [1.35, 103.8],
  MY: [4.2, 102.0],
  LK: [7.9, 80.7],
  NP: [28.4, 84.1],
  AE: [23.4, 53.8],
  SA: [23.9, 45.1],
  EG: [26.8, 30.8],
  KE: [-0.02, 37.9],
  GH: [7.9, -1.0],
  NZ: [-40.9, 174.9],
  KR: [35.9, 127.8],
  RU: [61.5, 105.3],
  CN: [35.9, 104.2],
  TR: [38.9, 35.2],
  AR: [-38.4, -63.6],
  CL: [-35.7, -71.5],
  CO: [4.6, -74.1],
  PH: [12.9, 121.8],
  TH: [15.9, 100.9],
  VN: [14.1, 108.3],
  IE: [53.1, -8.2],
  SE: [60.1, 18.6],
  NO: [60.5, 8.5],
  CH: [46.8, 8.2],
  PL: [51.9, 19.1]
};

function getPosition(latitude, longitude, radius) {
  const phi = (90 - latitude) * Math.PI / 180;
  const theta = (longitude + 180) * Math.PI / 180;

  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

export default function GlobalGlobe({ countries = [] }) {
  const mountRef = useRef(null);
  const markerGroupRef = useRef(null);

  useEffect(() => {
    const group = markerGroupRef.current;
    if (!group) return;

    while (group.children.length) {
      const child = group.children[0];
      group.remove(child);
      child.geometry?.dispose();

      if (child.material) {
        child.material.dispose();
      }
    }

    countries.forEach(country => {
      const code = country.countryCode;
      const coordinates = countryCoordinates[code];
      const count = Number(country.voterCount) || 0;

      // Only show markers for countries with known coordinates
      // and actual recorded participants.
      if (!coordinates || count <= 0) return;

      const position = getPosition(
        coordinates[0],
        coordinates[1],
        2.045
      );

      const marker = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 16, 16),
        new THREE.MeshStandardMaterial({
          color: "#ffe3a0",
          emissive: "#ffb83f",
          emissiveIntensity: 3
        })
      );

      marker.position.copy(position);
      group.add(marker);

      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(0.085, 0.009, 8, 32),
        new THREE.MeshBasicMaterial({
          color: "#ffd477",
          transparent: true,
          opacity: 0.9
        })
      );

      halo.position.copy(position);
      halo.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 0, 1),
        position.clone().normalize()
      );

      group.add(halo);
    });
  }, [countries]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      38,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );

    camera.position.set(0, 0, 7.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true
    });

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, 2)
    );

    renderer.setSize(
      container.clientWidth,
      container.clientHeight
    );

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight("#8aa9e8", 1.7));

    const goldLight = new THREE.PointLight(
      "#ffc66e",
      65,
      20
    );

    goldLight.position.set(3, 3, 5);
    scene.add(goldLight);

    const blueLight = new THREE.PointLight(
      "#2769ff",
      90,
      20
    );

    blueLight.position.set(-4, -2, -4);
    scene.add(blueLight);

    const world = new THREE.Group();
    scene.add(world);

    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(2, 72, 72),
      new THREE.MeshPhysicalMaterial({
        color: "#123c70",
        metalness: 0.35,
        roughness: 0.4,
        emissive: "#061c42",
        emissiveIntensity: 0.65,
        clearcoat: 1,
        clearcoatRoughness: 0.2
      })
    );

    world.add(globe);

    const grid = new THREE.Mesh(
      new THREE.SphereGeometry(2.018, 32, 24),
      new THREE.MeshBasicMaterial({
        color: "#65baff",
        wireframe: true,
        transparent: true,
        opacity: 0.17
      })
    );

    world.add(grid);

    const markerGroup = new THREE.Group();
    world.add(markerGroup);
    markerGroupRef.current = markerGroup;

    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(2.12, 64, 64),
      new THREE.MeshBasicMaterial({
        color: "#438cff",
        transparent: true,
        opacity: 0.055,
        side: THREE.BackSide
      })
    );

    world.add(atmosphere);

    const orbit = new THREE.Mesh(
      new THREE.TorusGeometry(2.75, 0.018, 10, 120),
      new THREE.MeshBasicMaterial({
        color: "#d9ad62",
        transparent: true,
        opacity: 0.7
      })
    );

    orbit.rotation.x = 1.1;
    orbit.rotation.y = 0.25;
    scene.add(orbit);

    const secondOrbit = new THREE.Mesh(
      new THREE.TorusGeometry(3.05, 0.012, 10, 120),
      new THREE.MeshBasicMaterial({
        color: "#438cff",
        transparent: true,
        opacity: 0.55
      })
    );

    secondOrbit.rotation.x = 0.8;
    secondOrbit.rotation.y = -0.5;
    scene.add(secondOrbit);

    const starPositions = new Float32Array(450 * 3);

    for (let i = 0; i < 450; i++) {
      starPositions[i * 3] =
        (Math.random() - 0.5) * 18;

      starPositions[i * 3 + 1] =
        (Math.random() - 0.5) * 12;

      starPositions[i * 3 + 2] =
        (Math.random() - 0.5) * 15;
    }

    const starGeometry = new THREE.BufferGeometry();

    starGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(starPositions, 3)
    );

    const stars = new THREE.Points(
      starGeometry,
      new THREE.PointsMaterial({
        color: "#e8d5aa",
        size: 0.035,
        transparent: true,
        opacity: 0.8
      })
    );

    scene.add(stars);

    const clock = new THREE.Clock();
    let animationId;

    const animate = () => {
      animationId = requestAnimationFrame(animate);

      const time = clock.getElapsedTime();

      world.rotation.y = time * 0.12;
      orbit.rotation.z = time * 0.09;
      secondOrbit.rotation.z = -time * 0.07;
      stars.rotation.y = time * 0.008;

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

      markerGroupRef.current = null;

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
    <div className="global-globe-shell">
      <div className="global-globe-caption">
        <span>LIVE WORLD NETWORK</span>
        <span className="global-globe-status">
          <i /> CONNECTED
        </span>
      </div>

      <div
        className="global-globe-canvas"
        ref={mountRef}
      />

      <div className="global-globe-legend">
        <span className="global-globe-dot" />
        GOLD MARKERS · RECORDED PARTICIPANTS
      </div>
    </div>
  );
}
