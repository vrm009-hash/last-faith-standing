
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

// NASA Blue Marble-derived Earth texture distributed by Three Globe.
const EARTH_TEXTURE_URL =
  "https://unpkg.com/three-globe@2.27.4/example/img/earth-blue-marble.jpg";

function getPosition(latitude, longitude, radius) {
  const phi = (90 - latitude) * Math.PI / 180;
  const theta = (longitude + 180) * Math.PI / 180;

  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

function clearMarkers(group) {
  while (group.children.length) {
    const child = group.children[0];
    group.remove(child);

    child.geometry?.dispose();

    if (child.material) {
      const materials = Array.isArray(child.material)
        ? child.material
        : [child.material];

      materials.forEach(material => material.dispose());
    }
  }
}

function updateMarkers(group, countries) {
  clearMarkers(group);

  countries.forEach(country => {
    const code = country.countryCode;
    const coordinates = countryCoordinates[code];
    const count = Number(country.voterCount) || 0;

    if (!coordinates || count <= 0) return;

    const position = getPosition(
      coordinates[0],
      coordinates[1],
      2.015
    );

    // Small gold point on the actual globe surface.
    const marker = new THREE.Mesh(
      new THREE.SphereGeometry(0.025, 16, 16),
      new THREE.MeshBasicMaterial({
        color: "#ffe3a0"
      })
    );

    marker.position.copy(position);
    group.add(marker);

    // Fine gold ring around the participant location.
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.047, 0.003, 8, 32),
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
}

export default function GlobalGlobe({ countries = [] }) {
  const mountRef = useRef(null);
  const markerGroupRef = useRef(null);
  const countriesRef = useRef(countries);

  // Keep the latest country data available to the 3D scene.
  countriesRef.current = countries;

  // Refresh country markers whenever participation data changes.
  useEffect(() => {
    if (!markerGroupRef.current) return;

    updateMarkers(markerGroupRef.current, countries);
  }, [countries]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let animationId;
    let earthTexture = null;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      38,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );

    camera.position.set(0, 0, 6.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true
    });

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, 1.5)
    );

    renderer.setSize(
      container.clientWidth,
      container.clientHeight
    );

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    container.appendChild(renderer.domElement);

    // Natural sunlight and soft fill lighting.
    scene.add(
      new THREE.AmbientLight("#ffffff", 1.15)
    );

    const sunlight = new THREE.DirectionalLight(
      "#ffffff",
      2.2
    );

    sunlight.position.set(4, 2, 5);
    scene.add(sunlight);

    const softBlueLight = new THREE.DirectionalLight(
      "#8ebdff",
      0.45
    );

    softBlueLight.position.set(-4, -1, -3);
    scene.add(softBlueLight);

    const world = new THREE.Group();
    scene.add(world);

    // Real satellite-based Blue Marble surface texture.
    const earthMaterial = new THREE.MeshPhongMaterial({
      color: "#ffffff",
      shininess: 9,
      specular: new THREE.Color("#26384b")
    });

    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(2, 128, 128),
      earthMaterial
    );

    world.add(globe);

    // Load the real Earth image.
    const textureLoader = new THREE.TextureLoader();

    textureLoader.load(
      EARTH_TEXTURE_URL,

      texture => {
        if (disposed) {
          texture.dispose();
          return;
        }

        earthTexture = texture;
        texture.colorSpace = THREE.SRGBColorSpace;

        earthMaterial.map = texture;
        earthMaterial.needsUpdate = true;
      },

      undefined,

      error => {
        console.error("Could not load Earth texture:", error);
      }
    );

    // Country markers stay attached to the rotating globe.
    const markerGroup = new THREE.Group();
    world.add(markerGroup);

    markerGroupRef.current = markerGroup;

    updateMarkers(markerGroup, countriesRef.current);

    // A subtle atmospheric edge.
    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(2.075, 96, 96),
      new THREE.MeshBasicMaterial({
        color: "#73aaff",
        transparent: true,
        opacity: 0.11,
        side: THREE.BackSide,
        depthWrite: false
      })
    );

    world.add(atmosphere);

    // Small, restrained background stars.
    const starPositions = new Float32Array(350 * 3);

    for (let i = 0; i < 350; i++) {
      starPositions[i * 3] =
        (Math.random() - 0.5) * 16;

      starPositions[i * 3 + 1] =
        (Math.random() - 0.5) * 11;

      starPositions[i * 3 + 2] =
        (Math.random() - 0.5) * 12;
    }

    const starGeometry = new THREE.BufferGeometry();

    starGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(starPositions, 3)
    );

    const stars = new THREE.Points(
      starGeometry,
      new THREE.PointsMaterial({
        color: "#d9e5fa",
        size: 0.018,
        transparent: true,
        opacity: 0.65,
        sizeAttenuation: true
      })
    );

    scene.add(stars);

    // A slight natural axial tilt.
    world.rotation.z = -0.12;

    const clock = new THREE.Clock();

    const animate = () => {
      animationId = requestAnimationFrame(animate);

      const time = clock.getElapsedTime();

      // Slow, continuous rotation.
      world.rotation.y = time * 0.055;
      stars.rotation.y = time * 0.004;

      renderer.render(scene, camera);
    };

    animate();

    // Responsive resizing for mobile and desktop.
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
      disposed = true;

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

      earthTexture?.dispose();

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
