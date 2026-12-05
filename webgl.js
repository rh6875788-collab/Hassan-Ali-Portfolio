import * as THREE from "./assets/vendor/three.module.min.js";

export function createWebGLStage(canvas, mesh, useFallback, context) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.setClearColor(0, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
  const studio = document.createElement("canvas");
  studio.width = 1024;
  studio.height = 512;
  const ctx = studio.getContext("2d");
  const gradient = ctx.createLinearGradient(0, 0, 0, 512);
  [
    [0, "#6e786b"],
    [0.25, "#dde3d9"],
    [0.43, "#41473e"],
    [0.52, "#0b100d"],
    [1, "#394230"],
  ].forEach(([offset, color]) => gradient.addColorStop(offset, color));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1024, 512);
  function lightbox(x, y, w, h, color) {
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 18;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }
  lightbox(80, 65, 125, 170, "#fff");
  lightbox(565, 90, 90, 260, "#fff");
  lightbox(780, 250, 230, 52, "#c9ee91");
  lightbox(368, 45, 230, 46, "#eef7ff");
  const texture = new THREE.CanvasTexture(studio);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromEquirectangular(texture);
  scene.environment = environment.texture;
  pmrem.dispose();
  texture.dispose();

  const geometry = new THREE.BufferGeometry();
  const positionAttribute = new THREE.Float32BufferAttribute(
    mesh.positions,
    3,
  );
  positionAttribute.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("position", positionAttribute);
  geometry.setAttribute(
    "normal",
    new THREE.Float32BufferAttribute(mesh.normals, 3),
  );
  geometry.setIndex(mesh.indices);
  let material = mesh.materialIds[0],
    start = 0;
  for (let i = 1; i <= mesh.materialIds.length; i++) {
    if (mesh.materialIds[i] !== material) {
      geometry.addGroup(start * 6, (i - start) * 6, material);
      start = i;
      material = mesh.materialIds[i];
    }
  }
  const materials = [
    new THREE.MeshPhysicalMaterial({
      color: 0xb9b794,
      metalness: 0.04,
      roughness: 0.58,
      clearcoat: 0.12,
      envMapIntensity: 0.42,
      side: THREE.DoubleSide,
    }),
    new THREE.MeshPhysicalMaterial({
      color: 0x68883a,
      metalness: 0.03,
      roughness: 0.43,
      clearcoat: 0.28,
      envMapIntensity: 0.5,
      side: THREE.DoubleSide,
    }),
    new THREE.MeshPhysicalMaterial({
      color: 0x91aa58,
      metalness: 0.02,
      roughness: 0.48,
      clearcoat: 0.18,
      envMapIntensity: 0.4,
      side: THREE.DoubleSide,
    }),
    new THREE.MeshStandardMaterial({
      color: 0x12180d,
      roughness: 0.72,
      side: THREE.DoubleSide,
    }),
    new THREE.MeshStandardMaterial({
      color: 0xa82f48,
      roughness: 0.55,
      side: THREE.DoubleSide,
    }),
  ];
  const object = new THREE.Mesh(geometry, materials);
  scene.add(object);
  const white = new THREE.DirectionalLight(0xffffff, 3);
  white.position.set(-3, 4, 5);
  scene.add(white);
  const green = new THREE.DirectionalLight(0xa7e956, 2.5);
  green.position.set(4, -2, -2);
  scene.add(green);
  scene.add(new THREE.AmbientLight(0xdfedce, 0.6));
  canvas.addEventListener(
    "webglcontextlost",
    (e) => {
      e.preventDefault();
      useFallback();
    },
    { once: true },
  );
  return {
    resize(width, height, ratio) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z = 6.9 / Math.min(1, camera.aspect);
      camera.updateProjectionMatrix();
    },
    draw(x, y, z, lift, phase) {
      const positions = positionAttribute.array;
      for (let i = 0; i < positions.length; i += 3) {
        const vertex = i / 3;
        const progress = mesh.progress[vertex];
        const crawl =
          Math.sin(progress * Math.PI * 6 - phase) *
          0.11 *
          Math.sin(Math.PI * progress);
        positions[i] = mesh.positions[i] + mesh.crawlVectors[i] * crawl;
        positions[i + 1] =
          mesh.positions[i + 1] + mesh.crawlVectors[i + 1] * crawl;
        positions[i + 2] =
          mesh.positions[i + 2] + mesh.crawlVectors[i + 2] * crawl;
      }
      positionAttribute.needsUpdate = true;
      object.rotation.set(x, y, z, "ZXY");
      object.position.y = lift;
      renderer.render(scene, camera);
    },
    dispose() {
      geometry.dispose();
      materials.forEach((m) => m.dispose());
      environment.dispose();
      renderer.dispose();
    },
  };
}
