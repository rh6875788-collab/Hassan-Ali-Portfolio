/* True 3D metallic HA sculpture. Uses the locally bundled Three.js module. */
import * as THREE from "./assets/vendor/three.module.min.js";

export function createRHWebGL(canvas, context, onContextLoss) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.38;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
  camera.position.set(0, 0, 7.3);

  // Softbox reflections make the metal read as chrome, not flat gray plastic.
  const studio = document.createElement("canvas");
  // Half-size environment reflections are visually equivalent at this
  // sculpture's display size and avoid a costly GPU upload on page load.
  studio.width = 512;
  studio.height = 256;
  const painter = studio.getContext("2d");
  painter.scale(.5, .5);
  const gradient = painter.createLinearGradient(0, 0, 0, 512);
  [[0,"#1c241e"],[.19,"#d2dbcd"],[.35,"#141a16"],[.55,"#eef8f0"],[.72,"#253027"],[1,"#111811"]]
    .forEach(([stop,color])=>gradient.addColorStop(stop,color));
  painter.fillStyle = gradient;
  painter.fillRect(0, 0, 1024, 512);
  for (const [x, y, width, height, color] of [
    [75,40,120,300,"#ffffff"],[400,76,240,54,"#dff4db"],
    [728,130,85,250,"#ffffff"],[860,345,135,46,"#cbff72"],
  ]) {
    painter.fillStyle = color;
    painter.fillRect(x, y, width, height);
  }
  const envTexture = new THREE.CanvasTexture(studio);
  envTexture.mapping = THREE.EquirectangularReflectionMapping;
  envTexture.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envMap = pmrem.fromEquirectangular(envTexture);
  scene.environment = envMap.texture;
  pmrem.dispose();
  envTexture.dispose();

  scene.add(new THREE.HemisphereLight(0xe1f8e0, 0x081008, 1.25));
  const key = new THREE.DirectionalLight(0xffffff, 4);
  key.position.set(-2.8, 4.8, 5.1);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xb7ff5e, 3.2);
  rim.position.set(4.0, -1.8, -3.5);
  scene.add(rim);

  const root = new THREE.Group();
  scene.add(root);
  const chrome = new THREE.MeshPhysicalMaterial({
    color: 0xdce9df, metalness: .94, roughness: .16,
    clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: 2.25,
  });
  const smoked = new THREE.MeshPhysicalMaterial({
    color: 0x7f9584, metalness: .87, roughness: .21,
    clearcoat: .7, envMapIntensity: 1.8,
  });
  const lime = new THREE.MeshPhysicalMaterial({
    color: 0xc8ff51, emissive: 0x658b1d, emissiveIntensity: .48,
    metalness: .62, roughness: .21, clearcoat: 1, envMapIntensity: 1.5,
  });
  const coreMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x15251c, metalness: .64, roughness: .27,
    flatShading: true, clearcoat: .75, envMapIntensity: 1.3,
  });
  const materials = [chrome, smoked, lime, coreMaterial];
  const geometries = [];
  const pivots = [];

  function orbit(radius, tube, material, rotation, direction) {
    const pivot = new THREE.Group();
    const geometry = new THREE.TorusGeometry(radius, tube, 20, 176);
    const ring = new THREE.Mesh(geometry, material);
    ring.rotation.set(...rotation);
    pivot.add(ring);
    root.add(pivot);
    geometries.push(geometry);
    pivots.push({group:pivot,direction});
  }
  orbit(1.65, .095, chrome, [.48, -.27, .20], .14);
  orbit(1.78, .079, smoked, [1.20, .63, -.30], -.12);
  orbit(1.84, .060, lime, [.76, 1.05, .55], .11);

  const innerShape = new THREE.IcosahedronGeometry(.82, 1);
  geometries.push(innerShape);
  const crystal = new THREE.Mesh(innerShape, coreMaterial);
  root.add(crystal);
  const shellEdges = new THREE.EdgesGeometry(innerShape, 18);
  geometries.push(shellEdges);
  const edgeMaterial = new THREE.LineBasicMaterial({
    color: 0xc4ff83, transparent: true, opacity: .38,
  });
  const wire = new THREE.LineSegments(shellEdges, edgeMaterial);
  root.add(wire);
  materials.push(edgeMaterial);

  // Architecture points follow their own orbital plane.
  const nodeGeometry = new THREE.OctahedronGeometry(.058, 0);
  geometries.push(nodeGeometry);
  const satellites = [];
  for (let i = 0; i < 9; i++) {
    const dot = new THREE.Mesh(nodeGeometry, i % 3 === 0 ? lime : chrome);
    root.add(dot);
    satellites.push(dot);
  }

  // A translucent glow behind the object, not a full-screen background.
  const glowCanvas = document.createElement("canvas");
  glowCanvas.width = glowCanvas.height = 128;
  const g = glowCanvas.getContext("2d");
  const glow = g.createRadialGradient(64, 64, 2, 64, 64, 64);
  glow.addColorStop(0, "rgba(174,255,75,.33)");
  glow.addColorStop(.42, "rgba(128,227,58,.12)");
  glow.addColorStop(1, "rgba(128,227,58,0)");
  g.fillStyle = glow;
  g.fillRect(0, 0, 128, 128);
  const glowTexture = new THREE.CanvasTexture(glowCanvas);
  const glowMaterial = new THREE.SpriteMaterial({
    map: glowTexture, color: 0xd0ff8d, transparent: true,
    depthWrite: false, blending: THREE.AdditiveBlending, opacity: .43,
  });
  const aura = new THREE.Sprite(glowMaterial);
  aura.scale.set(5.4, 5.4, 1);
  aura.position.z = -1.6;
  scene.add(aura);

  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    onContextLoss();
  }, {once: true});

  return {
    resize(width, height, ratio) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(1, height);
      camera.position.z = camera.aspect < .84 ? 8.1 : 7.3;
      camera.updateProjectionMatrix();
    },
    draw(x, y, phase) {
      root.rotation.set(x, y, -.13, "ZXY");
      pivots.forEach(({group,direction}, i) => {
        group.rotation.y = phase * Math.sign(direction);
        group.rotation.x = Math.sin(phase) * (i === 1 ? .17 : -.14);
        group.rotation.z = Math.sin(phase * 2) * (i === 2 ? .11 : -.05);
      });
      crystal.rotation.set(
        Math.sin(phase) * .17,
        Math.sin(phase) * -.21,
        Math.sin(phase * 2) * .10,
      );
      wire.rotation.copy(crystal.rotation);
      satellites.forEach((dot, i) => {
        const t = phase * (i % 3 === 0 ? 1 : -1) + i * (Math.PI * 2 / 9);
        dot.position.set(1.97 * Math.cos(t), 1.37 * Math.sin(t),
          .93 * Math.sin(t * 2));
        dot.rotation.set(phase + i, phase, 0);
      });
      renderer.render(scene, camera);
    },
    dispose() {
      geometries.forEach(geometry => geometry.dispose());
      materials.forEach(material => material.dispose());
      glowTexture.dispose(); glowMaterial.dispose();
      envMap.dispose();
      renderer.dispose();
    },
  };
}
