/* A continuously lit 3D snake. Both renderers use the same mesh and camera. */
(() => {
  "use strict";
  const host = document.getElementById("scene");
  if (!host) return;
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  host.append(canvas);

  function snakeMesh() {
    const segments = 220,
      sides = 24;
    const positions = [],
      normals = [],
      indices = [],
      materialIds = [],
      progress = [],
      crawlVectors = [];
    const path = [
      [-1.85, -1.25, -0.35],
      [-2.05, -0.35, -0.18],
      [-1.55, 0.48, 0.12],
      [-0.62, 0.22, 0.34],
      [-0.08, -0.72, 0.42],
      [0.92, -1.16, 0.24],
      [1.78, -0.55, -0.12],
      [1.64, 0.48, -0.3],
      [0.72, 0.98, -0.08],
      [-0.42, 0.82, 0.24],
      [-1.05, 0.28, 0.08],
      [-0.78, -0.28, -0.12],
      [0.08, -0.32, 0.12],
      [0.84, 0.16, 0.48],
      [0.9, 0.92, 0.72],
      [0.38, 1.42, 0.62],
      [0.02, 1.18, 0.42],
    ];
    const unit = ([x, y, z]) => {
      const length = Math.hypot(x, y, z) || 1;
      return [x / length, y / length, z / length];
    };
    const cross = (a, b) => [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ];
    const center = (t) => {
      const position = t * (path.length - 1);
      const index = Math.floor(position);
      const amount = position - index;
      const p0 = path[Math.max(0, index - 1)];
      const p1 = path[index];
      const p2 = path[Math.min(path.length - 1, index + 1)];
      const p3 = path[Math.min(path.length - 1, index + 2)];
      return p1.map((value, axis) => {
        const v0 = p0[axis],
          v1 = value,
          v2 = p2[axis],
          v3 = p3[axis];
        return (
          0.5 *
          (2 * v1 +
            (-v0 + v2) * amount +
            (2 * v0 - 5 * v1 + 4 * v2 - v3) * amount ** 2 +
            (-v0 + 3 * v1 - 3 * v2 + v3) * amount ** 3)
        );
      });
    };
    const smooth = (value) => {
      const t = Math.max(0, Math.min(1, value));
      return t * t * (3 - 2 * t);
    };
    const radius = (t) => {
      if (t < 0.12) return 0.012 + 0.205 * smooth(t / 0.12);
      if (t > 0.86) return 0.22 + 0.105 * smooth((t - 0.86) / 0.11);
      return 0.217 + 0.012 * Math.sin(t * Math.PI * 4);
    };
    for (let i = 0; i <= segments; i++) {
      const t = i / segments,
        c = center(t);
      const a = center(Math.max(0, t - 0.001)),
        b = center(Math.min(1, t + 0.001));
      const tangent = unit(b.map((v, j) => v - a[j]));
      const reference = Math.abs(tangent[2]) > 0.92 ? [0, 1, 0] : [0, 0, 1];
      const normal = unit(cross(tangent, reference));
      const binormal = unit(cross(tangent, normal));
      const bodyRadius = radius(t);
      for (let j = 0; j <= sides; j++) {
        const angle = (2 * Math.PI * j) / sides,
          co = Math.cos(angle),
          si = Math.sin(angle);
        const headWidth = t > 0.86 ? 1 + 0.16 * smooth((t - 0.86) / 0.08) : 1;
        const width = bodyRadius * headWidth;
        const depth = bodyRadius * (t > 0.86 ? 0.82 : 0.88);
        const n = unit(normal.map((v, k) => (v * co) / width + (binormal[k] * si) / depth));
        positions.push(
          ...c.map(
            (v, k) => v + width * co * normal[k] + depth * si * binormal[k],
          ),
        );
        normals.push(...n);
        progress.push(t);
        crawlVectors.push(...normal);
      }
    }
    for (let i = 0; i < segments; i++) {
      const t = (i + 0.5) / segments;
      for (let j = 0; j < sides; j++) {
        const a = i * (sides + 1) + j,
          b = a + sides + 1;
        indices.push(a, a + 1, b, a + 1, b + 1, b);
        const angle = (2 * Math.PI * (j + 0.5)) / sides;
        const eye =
          t > 0.955 &&
          t < 0.99 &&
          (Math.abs(angle - 0.75) < 0.28 || Math.abs(angle - 2.39) < 0.28);
        const marking =
          t > 0.12 &&
          t < 0.87 &&
          i % 3 === 0 &&
          j % 2 === 0 &&
          angle > 0.35 &&
          angle < 3.7;
        const belly = angle > 4.45 && angle < 5.55;
        const mat = eye ? 3 : marking ? 2 : belly ? 0 : 1;
        materialIds.push(mat);
      }
    }
    const cap = (ring, material) => {
      const capIndex = positions.length / 3;
      const point = ring * (sides + 1);
      const tangent = unit(
        center(ring === 0 ? 0.001 : 1).map(
          (value, axis) => value - center(ring === 0 ? 0 : 0.999)[axis],
        ),
      );
      positions.push(...center(ring === 0 ? 0 : 1));
      normals.push(...tangent.map((value) => (ring === 0 ? -value : value)));
      progress.push(ring === 0 ? 0 : 1);
      const reference =
        Math.abs(tangent[2]) > 0.92 ? [0, 1, 0] : [0, 0, 1];
      crawlVectors.push(...unit(cross(tangent, reference)));
      for (let j = 0; j < sides; j++) {
        indices.push(capIndex, point + j, point + j + 1, capIndex, point + j + 1, point + j);
        materialIds.push(material);
      }
    };
    cap(0, 1);
    cap(segments, 1);
    const headTangent = unit(
      center(1).map((value, axis) => value - center(0.999)[axis]),
    );
    const headReference =
      Math.abs(headTangent[2]) > 0.92 ? [0, 1, 0] : [0, 0, 1];
    const headNormal = unit(cross(headTangent, headReference));
    const headBinormal = unit(cross(headTangent, headNormal));
    const headCenter = center(1).map(
      (value, axis) => value + headTangent[axis] * 0.1,
    );
    const addEllipsoid = (origin, length, width, depth, material) => {
      const rings = 14,
        around = 18,
        first = positions.length / 3;
      for (let i = 0; i <= rings; i++) {
        const phi = (Math.PI * i) / rings,
          along = Math.cos(phi),
          radial = Math.sin(phi);
        for (let j = 0; j <= around; j++) {
          const theta = (2 * Math.PI * j) / around,
            side = Math.cos(theta),
            front = Math.sin(theta);
          positions.push(
            ...origin.map(
              (value, axis) =>
                value +
                headTangent[axis] * length * along +
                headNormal[axis] * width * radial * side +
                headBinormal[axis] * depth * radial * front,
            ),
          );
          progress.push(1);
          crawlVectors.push(...headNormal);
          normals.push(
            ...unit(
              headTangent.map(
                (value, axis) =>
                  (value * along) / length +
                  (headNormal[axis] * radial * side) / width +
                  (headBinormal[axis] * radial * front) / depth,
              ),
            ),
          );
        }
      }
      for (let i = 0; i < rings; i++) {
        for (let j = 0; j < around; j++) {
          const a = first + i * (around + 1) + j,
            b = a + around + 1;
          indices.push(a, b, a + 1, a + 1, b, b + 1);
          materialIds.push(material);
        }
      }
    };
    const addTongue = (start, end, width) => {
      const rings = 5,
        sides = 6,
        first = positions.length / 3;
      const tangent = unit(end.map((value, axis) => value - start[axis]));
      const reference = Math.abs(tangent[2]) > 0.92 ? [0, 1, 0] : [0, 0, 1];
      const sideNormal = unit(cross(tangent, reference));
      const binormal = unit(cross(tangent, sideNormal));
      for (let i = 0; i <= rings; i++) {
        const t = i / rings;
        const radius = width * (1 - 0.72 * t);
        const centerPoint = start.map(
          (value, axis) => value + (end[axis] - value) * t,
        );
        for (let j = 0; j <= sides; j++) {
          const angle = (2 * Math.PI * j) / sides,
            co = Math.cos(angle),
            si = Math.sin(angle);
          positions.push(
            ...centerPoint.map(
              (value, axis) =>
                value +
                radius * (co * sideNormal[axis] + si * binormal[axis]),
            ),
          );
          normals.push(
            ...unit(
              sideNormal.map(
                (value, axis) => value * co + binormal[axis] * si,
              ),
            ),
          );
          progress.push(1);
          crawlVectors.push(...headNormal);
        }
      }
      for (let i = 0; i < rings; i++) {
        for (let j = 0; j < sides; j++) {
          const a = first + i * (sides + 1) + j,
            b = a + sides + 1;
          indices.push(a, a + 1, b, a + 1, b + 1, b);
          materialIds.push(4);
        }
      }
    };
    addEllipsoid(headCenter, 0.34, 0.34, 0.22, 1);
    const snoutCenter = headCenter.map(
      (value, axis) => value + headTangent[axis] * 0.23,
    );
    addEllipsoid(snoutCenter, 0.19, 0.19, 0.15, 1);
    for (const side of [-1, 1]) {
      const eyeCenter = headCenter.map(
        (value, axis) =>
          value +
          headTangent[axis] * 0.025 +
          headNormal[axis] * side * 0.22 +
          headBinormal[axis] * -0.15,
      );
      addEllipsoid(eyeCenter, 0.064, 0.058, 0.056, 3);
    }
    const tongueStart = snoutCenter.map(
      (value, axis) => value + headTangent[axis] * 0.16,
    );
    const tongueSplit = tongueStart.map(
      (value, axis) => value + headTangent[axis] * 0.14,
    );
    addTongue(tongueStart, tongueSplit, 0.025);
    for (const side of [-1, 1]) {
      const tongueTip = tongueSplit.map(
        (value, axis) =>
          value +
          headTangent[axis] * 0.14 +
          headNormal[axis] * side * 0.085,
      );
      addTongue(tongueSplit, tongueTip, 0.014);
    }
    const materialBuckets = Array.from({ length: 5 }, () => []);
    materialIds.forEach((material, quad) => {
      materialBuckets[material].push(...indices.slice(quad * 6, quad * 6 + 6));
    });
    const groupedIndices = [],
      groupedMaterials = [];
    materialBuckets.forEach((bucket, material) => {
      for (const index of bucket) groupedIndices.push(index);
      for (let i = 0; i < bucket.length; i += 6)
        groupedMaterials.push(material);
    });
    return {
      positions,
      normals,
      indices: groupedIndices,
      materialIds: groupedMaterials,
      progress,
      crawlVectors,
      segments,
      sides,
    };
  }

  // Normal-interpolated triangle renderer for browsers without a graphics context.
  // Precomputing the lighting table keeps reflections smooth without a per-pixel shader.
  function canvasRenderer(surface, mesh) {
    const context = surface.getContext("2d", { alpha: true });
    if (!context) throw new Error("Canvas unavailable");
    const count = mesh.positions.length / 3;
    const projected = new Float32Array(count * 3);
    const rotatedNormals = new Float32Array(count * 3);
    const lookupSize = 128;
    const palettes = Array.from(
      { length: 5 },
      () => new Uint32Array(lookupSize * lookupSize),
    );
    const pack = (r, g, b) =>
      (255 << 24) |
      (Math.min(255, b) << 16) |
      (Math.min(255, g) << 8) |
      Math.min(255, r);
    const band = (n, center, spread) =>
      Math.exp(-Math.pow((n - center) / spread, 2));
    for (let j = 0; j < lookupSize; j++) {
      for (let i = 0; i < lookupSize; i++) {
        const nx = (2 * i) / (lookupSize - 1) - 1,
          ny = (2 * j) / (lookupSize - 1) - 1;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const rx = 2 * nz * nx,
          ry = 2 * nz * ny;
        const sky = 0.15 + 0.31 / (1 + Math.exp(-7 * (ry - 0.08)));
        const softbox =
          band(rx, -0.4, 0.26) * (0.35 + 0.65 * Math.max(0, ry)) +
          0.85 * band(rx, 0.66, 0.16);
        const strip =
          0.52 * band(ry, 0.32 + 0.16 * rx, 0.12) +
          0.19 * band(ry, -0.67, 0.16);
        const rim = Math.pow(1 - nz, 3);
        const diffuse = Math.max(0, -0.5 * nx + 0.67 * ny + 0.48 * nz);
        const luminance = 18 + 94 * (sky + softbox * 0.42 + strip) + 18 * rim;
        const greenBounce = 8 * Math.max(0, -ny);
        const l = 0.36 + 0.64 * diffuse + 0.22 * softbox;
        const shine = 17 * softbox + 12 * strip;
        const index = j * lookupSize + i;
        palettes[0][index] = pack(
          luminance * 0.86,
          luminance * 0.91 + greenBounce,
          luminance * 0.72,
        );
        palettes[1][index] = pack(
          53 + 52 * l + shine * 0.75,
          67 + 72 * l + shine * 0.78,
          35 + 33 * l + shine * 0.55,
        );
        palettes[2][index] = pack(
          76 + 58 * l + shine * 0.6,
          94 + 68 * l + shine * 0.65,
          48 + 38 * l + shine * 0.4,
        );
        palettes[3][index] = pack(
          9 + 12 * softbox,
          12 + 15 * softbox,
          7 + 8 * softbox,
        );
        palettes[4][index] = pack(
          128 + 34 * softbox,
          35 + 14 * softbox,
          54 + 18 * softbox,
        );
      }
    }
    let width, height, frameImage, colorBuffer, depth;
    return {
      resize(w, h, ratio) {
        // Cap the raster size on high-density displays. CSS handles the final scaling.
        const scale = Math.min(ratio, 640 / Math.max(w, h));
        width = Math.max(1, Math.round(w * scale));
        height = Math.max(1, Math.round(h * scale));
        surface.width = width;
        surface.height = height;
        frameImage = context.createImageData(width, height);
        colorBuffer = new Uint32Array(frameImage.data.buffer);
        depth = new Float32Array(width * height);
      },
      draw(rx, ry, rz, lift, phase) {
        const cx = Math.cos(rx),
          sx = Math.sin(rx),
          cy = Math.cos(ry),
          sy = Math.sin(ry),
          cz = Math.cos(rz),
          sz = Math.sin(rz);
        const scale = Math.min(width, height) * 0.25,
          offsetY = height * 0.5 - lift * scale;
        for (let i = 0; i < count * 3; i += 3) {
          const progress = mesh.progress[i / 3];
          const crawl =
            Math.sin(progress * Math.PI * 6 - phase) *
            0.11 *
            Math.sin(Math.PI * progress);
          const x =
              mesh.positions[i] + mesh.crawlVectors[i] * crawl,
            y =
              mesh.positions[i + 1] +
              mesh.crawlVectors[i + 1] * crawl,
            z =
              mesh.positions[i + 2] +
              mesh.crawlVectors[i + 2] * crawl;
          const a = x * cy + z * sy,
            b = -x * sy + z * cy,
            c = y * cx - b * sx,
            d = y * sx + b * cx;
          const perspective = 7 / (7 - d);
          projected[i] = width * 0.5 + (a * cz - c * sz) * scale * perspective;
          projected[i + 1] = offsetY - (a * sz + c * cz) * scale * perspective;
          projected[i + 2] = d;
          const nx = mesh.normals[i],
            ny = mesh.normals[i + 1],
            nz = mesh.normals[i + 2];
          const na = nx * cy + nz * sy,
            nb = -nx * sy + nz * cy,
            nc = ny * cx - nb * sx;
          rotatedNormals[i] = na * cz - nc * sz;
          rotatedNormals[i + 1] = na * sz + nc * cz;
          rotatedNormals[i + 2] = ny * sx + nb * cx;
        }
        colorBuffer.fill(0);
        depth.fill(-Infinity);
        const indices = mesh.indices,
          half = (lookupSize - 1) * 0.5;
        for (let k = 0; k < indices.length; k += 3) {
          const a = indices[k] * 3,
            b = indices[k + 1] * 3,
            c = indices[k + 2] * 3;
          if (
            rotatedNormals[a + 2] < -0.24 &&
            rotatedNormals[b + 2] < -0.24 &&
            rotatedNormals[c + 2] < -0.24
          )
            continue;
          const x0 = projected[a],
            y0 = projected[a + 1],
            x1 = projected[b],
            y1 = projected[b + 1],
            x2 = projected[c],
            y2 = projected[c + 1];
          const denominator = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2);
          if (Math.abs(denominator) < 0.0001) continue;
          const minX = Math.max(0, Math.floor(Math.min(x0, x1, x2))),
            maxX = Math.min(width - 1, Math.ceil(Math.max(x0, x1, x2)));
          const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2))),
            maxY = Math.min(height - 1, Math.ceil(Math.max(y0, y1, y2)));
          const ax = (y1 - y2) / denominator,
            ay = (x2 - x1) / denominator;
          const bx = (y2 - y0) / denominator,
            by = (x0 - x2) / denominator;
          const z0 = projected[a + 2],
            z1 = projected[b + 2],
            z2 = projected[c + 2];
          const palette = palettes[mesh.materialIds[Math.floor(k / 6)]];
          for (let row = minY; row <= maxY; row++) {
            let w0 = ax * (minX + 0.5 - x2) + ay * (row + 0.5 - y2);
            let w1 = bx * (minX + 0.5 - x2) + by * (row + 0.5 - y2);
            for (
              let column = minX;
              column <= maxX;
              column++, w0 += ax, w1 += bx
            ) {
              const w2 = 1 - w0 - w1;
              if (w0 < -0.0001 || w1 < -0.0001 || w2 < -0.0001) continue;
              const p = row * width + column,
                z = w0 * z0 + w1 * z1 + w2 * z2;
              if (z <= depth[p]) continue;
              depth[p] = z;
              const nx =
                w0 * rotatedNormals[a] +
                w1 * rotatedNormals[b] +
                w2 * rotatedNormals[c];
              const ny =
                w0 * rotatedNormals[a + 1] +
                w1 * rotatedNormals[b + 1] +
                w2 * rotatedNormals[c + 1];
              const li = Math.min(
                lookupSize - 1,
                Math.max(0, Math.round((nx + 1) * half)),
              );
              const lj = Math.min(
                lookupSize - 1,
                Math.max(0, Math.round((ny + 1) * half)),
              );
              colorBuffer[p] = palette[lj * lookupSize + li];
            }
          }
        }
        context.putImageData(frameImage, 0, 0);
      },
      dispose() {},
    };
  }

  const mesh = snakeMesh();
  let stage,
    currentCanvas = canvas,
    frame = 0,
    lastTime = 0,
    elapsed = 0;
  let x = 0.18,
    y = -0.32,
    paused = document.documentElement.classList.contains("motion-paused");
  let visible = true,
    dragging = false,
    px = 0,
    py = 0,
    destroyed = false;
  function draw() {
    stage?.draw(x, y, -0.36, 0, elapsed * 3.8);
  }
  function resize() {
    if (!stage) return;
    stage.resize(
      Math.max(1, host.clientWidth),
      Math.max(1, host.clientHeight),
      Math.min(devicePixelRatio, innerWidth < 650 ? 1.4 : 1.75),
    );
    draw();
  }
  function tick(now) {
    frame = 0;
    if (!stage || paused || !visible || document.hidden || destroyed) return;
    if (now - lastTime >= 32) {
      const delta = Math.min((now - lastTime) / 1000, 0.055);
      elapsed += delta;
      lastTime = now;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function schedule() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (!stage || destroyed) return;
    draw();
    if (!paused && visible && !document.hidden) {
      lastTime = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function activate(next, element) {
    if (destroyed) {
      next.dispose();
      return;
    }
    stage?.dispose();
    stage = next;
    if (element !== currentCanvas) {
      currentCanvas.replaceWith(element);
      currentCanvas = element;
    }
    resize();
    host.classList.add("ready");
    schedule();
  }
  function software() {
    try {
      const fallback = document.createElement("canvas");
      fallback.setAttribute("aria-hidden", "true");
      activate(canvasRenderer(fallback, mesh), fallback);
      host.dataset.renderer = "projected-3d";
    } catch (_) {
      host.classList.remove("ready");
      currentCanvas.remove();
      host.removeAttribute("tabindex");
      host.setAttribute("aria-label", "Snake illustration. Interactive rendering is unavailable.");
      document.getElementById("scene-hint").textContent = "SNAKE / STATIC FALLBACK";
      document.getElementById("reset-scene").hidden = true;
    }
  }
  // A local file always has a working 3D renderer, even before Live Server is started.
  let graphicsContext = null;
  if (location.protocol !== "file:" && window.WebGL2RenderingContext) {
    try {
      graphicsContext = canvas.getContext("webgl2", {
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
    } catch (_) {
      /* The software renderer uses the same geometry. */
    }
  }
  if (!graphicsContext) software();
  else
    import("./webgl.js")
      .then(({ createWebGLStage }) => {
        if (destroyed) return;
        activate(
          createWebGLStage(canvas, mesh, software, graphicsContext),
          canvas,
        );
        host.dataset.renderer = "webgl";
      })
      .catch(software);

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  const visibility = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    schedule();
  });
  visibility.observe(host);
  document.addEventListener("visibilitychange", schedule);
  document.addEventListener("portfolio-motion", (e) => {
    paused = e.detail.paused;
    schedule();
  });
  host.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    dragging = true;
    px = e.clientX;
    py = e.clientY;
    host.setPointerCapture(e.pointerId);
  });
  host.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    y += (e.clientX - px) * 0.009;
    x = Math.max(-1.4, Math.min(1.4, x + (e.clientY - py) * 0.005));
    px = e.clientX;
    py = e.clientY;
    draw();
  });
  function release(e) {
    dragging = false;
    if (host.hasPointerCapture(e.pointerId))
      host.releasePointerCapture(e.pointerId);
  }
  host.addEventListener("pointerup", release);
  host.addEventListener("pointercancel", release);
  function reset() {
    x = 0.27;
    y = -0.47;
    elapsed = 0;
    draw();
  }
  document.getElementById("reset-scene").addEventListener("click", reset);
  host.addEventListener("keydown", (e) => {
    if (["r", "R"].includes(e.key)) {
      e.preventDefault();
      reset();
      return;
    }
    const rotation = {
      ArrowLeft: [0, -0.16],
      ArrowRight: [0, 0.16],
      ArrowUp: [-0.12, 0],
      ArrowDown: [0.12, 0],
    }[e.key];
    if (!rotation) return;
    e.preventDefault();
    x = Math.max(-1.4, Math.min(1.4, x + rotation[0]));
    y += rotation[1];
    draw();
  });
  addEventListener("pagehide", (e) => {
    cancelAnimationFrame(frame);
    if (e.persisted) return;
    destroyed = true;
    resizeObserver.disconnect();
    visibility.disconnect();
    stage?.dispose();
  });
  addEventListener("pageshow", (e) => {
    if (e.persisted) schedule();
  });
})();
