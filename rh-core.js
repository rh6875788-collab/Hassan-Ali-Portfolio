/* HA Developer Core: smooth interaction and a canvas fallback for local previews. */
(() => {
  "use strict";
  const host = document.getElementById("scene");
  if (!host) return;
  const softwareCanvas = document.createElement("canvas");
  softwareCanvas.setAttribute("aria-hidden", "true");
  const ctx = softwareCanvas.getContext("2d", {alpha: true});
  if (!ctx) return; // Leave the CSS sculpture visible on unsupported browsers.
  host.append(softwareCanvas);
  host.classList.add("ready");

  const TAU = Math.PI * 2;
  // All three rings complete a matching cycle, restoring the HA composition
  // every 5.2 seconds instead of drifting out of phase for a long time.
  const ORBIT_LOOP_SECONDS = 5.2;
  const HOME_YAW = -.37;
  const HOME_PITCH = .13;
  const phi = (1 + Math.sqrt(5)) / 2;
  const points = [
    [-1,phi,0],[1,phi,0],[-1,-phi,0],[1,-phi,0],
    [0,-1,phi],[0,1,phi],[0,-1,-phi],[0,1,-phi],
    [phi,0,-1],[phi,0,1],[-phi,0,-1],[-phi,0,1],
  ].map(v => v.map(n => n / Math.hypot(...v) * 79));
  const faces = [
    [0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],
    [1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],
    [3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],
    [4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1],
  ];
  const stars = Array.from({length: 47}, (_, i) => ({
    a: i * 2.399963, radius: .28 + .72 * Math.sqrt((i + .5) / 47),
    size: i % 9 === 0 ? 1.4 : .75,
  }));
  let width = 1, height = 1, pixelRatio = 1;
  let stage = null, webglCanvas = null, last = 0, elapsed = 0, frame = 0;
  let resizedStage = null;
  let yaw = HOME_YAW, pitch = HOME_PITCH, targetYaw = yaw, targetPitch = pitch;
  let paused = document.documentElement.classList.contains("motion-paused");
  let visible = true, dragging = false, pointerX = 0, pointerY = 0, destroyed = false;

  function rotX(v, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c];
  }
  function rotY(v, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
  }
  function rotZ(v, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]];
  }
  function transform(v) { return rotX(rotY(v, yaw), pitch); }
  function project(v) {
    const scale = Math.min(width, height) / 495;
    const z = v[2] * scale;
    const perspective = 690 / (690 - z);
    return {x: width / 2 + v[0] * scale * perspective,
      y: height / 2 + v[1] * scale * perspective,
      z: v[2], scale: scale * perspective};
  }
  function ringPoint(i, count, kind, phase) {
    const a = i / count * TAU;
    const radius = kind === 2 ? 171 : kind === 1 ? 161 : 152;
    let v = [radius * Math.cos(a), radius * Math.sin(a), 0];
    if (kind === 0) v = rotX(v, .55);
    else if (kind === 1) v = rotY(rotX(v, 1.22), -.45);
    else v = rotZ(rotY(v, .92), -.39);
    v = rotY(v, phase * (kind === 1 ? -1 : 1));
    return transform(rotX(v, Math.sin(phase) * (kind === 1 ? .17 : -.14)));
  }
  function softwareDraw() {
    ctx.clearRect(0, 0, width, height);
    const phase = elapsed * TAU / ORBIT_LOOP_SECONDS;
    const commands = [];
    const S = Math.min(width, height) / 495;
    const glow = ctx.createRadialGradient(width / 2, height / 2, 0,
      width / 2, height / 2, Math.min(width, height) * .48);
    glow.addColorStop(0, "rgba(125,220,61,.12)");
    glow.addColorStop(1, "rgba(4,8,6,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    const icosa = points.map(p => transform(
      rotY(rotX(p, .17 * Math.sin(phase)), -.21 * Math.sin(phase))
    ));
    faces.forEach((f, i) => {
      const vertices = f.map(index => icosa[index]);
      const midZ = vertices.reduce((n, v) => n + v[2], 0) / 3;
      commands.push({z: midZ, draw() {
        const pp = vertices.map(project);
        ctx.beginPath();
        ctx.moveTo(pp[0].x, pp[0].y);
        ctx.lineTo(pp[1].x, pp[1].y);
        ctx.lineTo(pp[2].x, pp[2].y);
        ctx.closePath();
        ctx.fillStyle = i % 3 === 0 ? "rgba(36,64,37,.91)" : "rgba(13,32,22,.94)";
        ctx.fill();
        ctx.lineWidth = .7;
        ctx.strokeStyle = "rgba(186,255,127,.32)";
        ctx.stroke();
      }});
    });
    for (let kind = 0; kind < 3; kind++) {
      // Fewer canvas segments retain the rounded rings while keeping the CPU
      // renderer responsive on devices without reliable WebGL acceleration.
      const count = 80;
      for (let i = 0; i < count; i++) {
        const a = ringPoint(i, count, kind, phase);
        const b = ringPoint(i + 1, count, kind, phase);
        const pa = project(a), pb = project(b);
        const highlight = .5 + .5 * Math.sin(i * TAU * 2 / count + kind);
        const z = (a[2] + b[2]) / 2;
        const gray = Math.round(101 + 100 * highlight + Math.max(0,z/5));
        const color = kind === 2
          ? `rgba(${Math.round(155 + 58 * highlight)},255,${Math.round(50 + 60 * highlight)},.96)`
          : `rgba(${gray},${Math.min(255,gray+5)},${Math.min(255,gray+12)},.98)`;
        commands.push({z, draw() {
          ctx.lineCap = "round";
          ctx.lineWidth = (kind === 2 ? 7 : 9) * (pa.scale + pb.scale) / 2;
          ctx.strokeStyle = color;
          ctx.shadowColor = kind === 2 ? "rgba(166,255,56,.45)" : "transparent";
          ctx.shadowBlur = kind === 2 ? 3 * S : 0;
          ctx.beginPath(); ctx.moveTo(pa.x,pa.y); ctx.lineTo(pb.x,pb.y); ctx.stroke();
          ctx.shadowBlur = 0;
        }});
      }
    }
    commands.sort((a,b) => a.z - b.z);
    commands.forEach(item => item.draw());
    stars.forEach((star, i) => {
      const r = Math.min(width, height) * .47 * star.radius;
      ctx.fillStyle = `rgba(189,255,116,${.1 + .18 * (.5 + .5 * Math.sin(elapsed + i))})`;
      ctx.beginPath();
      ctx.arc(width / 2 + r * Math.cos(star.a),
        height / 2 + r * Math.sin(star.a),star.size * S,0,TAU);
      ctx.fill();
    });
  }
  function draw() {
    if (stage) stage.draw(pitch, yaw, elapsed * TAU / ORBIT_LOOP_SECONDS);
    else softwareDraw();
  }
  function resize() {
    const nextWidth = Math.max(1, Math.round(host.clientWidth));
    const nextHeight = Math.max(1, Math.round(host.clientHeight));
    // HiDPI canvases grow quadratically in pixel cost; cap the resolution
    // without changing the visible CSS dimensions of the sculpture.
    const nextRatio = Math.min(devicePixelRatio || 1, innerWidth < 650 ? 1.2 : 1.4);
    if (nextWidth === width && nextHeight === height && nextRatio === pixelRatio && resizedStage === stage) return;
    width = nextWidth;
    height = nextHeight;
    pixelRatio = nextRatio;
    const backingWidth = Math.round(width * pixelRatio);
    const backingHeight = Math.round(height * pixelRatio);
    if (softwareCanvas.width !== backingWidth || softwareCanvas.height !== backingHeight) {
      softwareCanvas.width = backingWidth;
      softwareCanvas.height = backingHeight;
    }
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    stage?.resize(width, height, pixelRatio);
    resizedStage = stage;
    draw();
  }
  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (paused || !visible || document.hidden || destroyed) {last = now; return;}
    // Pace expensive draws; light WebGL can render more frequently than the
    // software fallback. This leaves the main thread free for scrolling.
    const minFrameTime = stage
      ? (innerWidth < 650 ? 32 : 21)
      : (innerWidth < 650 ? 48 : 33);
    if (now - last < minFrameTime) return;
    // Keep animation time moving during occasional slow frames; the old 50ms
    // cap made the sculpture appear to slow down on busy devices.
    const dt = Math.min((now - last) / 1000, .12);
    last = now;
    elapsed += dt;
    if (!dragging) {
      const phase = elapsed * TAU / ORBIT_LOOP_SECONDS;
      targetYaw = HOME_YAW + Math.sin(phase) * .24;
      targetPitch = HOME_PITCH + Math.sin(phase * 2) * .075;
    }
    // Fast, cushioned return after dragging: no long wait for the initial pose.
    const response = 1 - Math.exp(-dt * 11);
    yaw += (targetYaw - yaw) * response;
    pitch += (targetPitch - pitch) * response;
    draw();
  }
  function schedule() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (destroyed) return;
    draw();
    if (!paused && visible && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function useSoftware() {
    if (destroyed) return;
    stage?.dispose(); stage = null;
    webglCanvas?.remove(); webglCanvas = null;
    softwareCanvas.style.display = "";
    host.dataset.renderer = "canvas-3d";
    resize(); schedule();
  }
  resize(); schedule();
  host.dataset.renderer = "canvas-3d";

  // Full WebGL rendering is available on Live Server/Netlify; file:// uses the canvas renderer.
  if (location.protocol !== "file:" && window.WebGL2RenderingContext) {
    try {
      webglCanvas = document.createElement("canvas");
      webglCanvas.setAttribute("aria-hidden", "true");
      const gl = webglCanvas.getContext("webgl2", {
        alpha: true, antialias: true, powerPreference: "high-performance",
      });
      if (gl) {
        import("./rh-webgl.js").then(({createRHWebGL}) => {
          if (destroyed) return;
          stage = createRHWebGL(webglCanvas,gl,useSoftware);
          softwareCanvas.style.display = "none";
          host.append(webglCanvas);
          host.dataset.renderer = "webgl";
          resize(); schedule();
        }).catch(useSoftware);
      } else webglCanvas = null;
    } catch (_) { useSoftware(); }
  }

  const observer = new ResizeObserver(resize);
  observer.observe(host);
  const visibility = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    schedule();
  });
  visibility.observe(host);
  document.addEventListener("visibilitychange", schedule);
  document.addEventListener("portfolio-motion", event => {
    paused = event.detail.paused;
    schedule();
  });
  host.addEventListener("pointerdown", event => {
    if (event.button !== 0) return;
    dragging = true;
    pointerX = event.clientX; pointerY = event.clientY;
    host.setPointerCapture(event.pointerId);
  });
  host.addEventListener("pointermove", event => {
    if (!dragging) return;
    targetYaw += (event.clientX - pointerX) * .008;
    targetPitch = Math.max(-1.2,Math.min(1.2,
      targetPitch + (event.clientY - pointerY) * .006));
    pointerX = event.clientX; pointerY = event.clientY;
    if (paused) {yaw=targetYaw; pitch=targetPitch; draw();}
  });
  function endDrag(event) {
    dragging = false;
    if (host.hasPointerCapture(event.pointerId)) host.releasePointerCapture(event.pointerId);
  }
  host.addEventListener("pointerup", endDrag);
  host.addEventListener("pointercancel", endDrag);
  function reset() {
    targetYaw = yaw = HOME_YAW; targetPitch = pitch = HOME_PITCH;
    elapsed = 0; draw();
  }
  // No playback or reset controls: the sculpture rotates as ambient artwork.
  host.addEventListener("keydown", event => {
    if (event.key.toLowerCase() === "r") {
      event.preventDefault(); reset(); return;
    }
    const rotation = {ArrowLeft:[0,-.17],ArrowRight:[0,.17],
      ArrowUp:[-.13,0],ArrowDown:[.13,0]}[event.key];
    if (!rotation) return;
    event.preventDefault();
    targetPitch = pitch = Math.max(-1.2,Math.min(1.2,pitch + rotation[0]));
    targetYaw = yaw += rotation[1];
    draw();
  });
  addEventListener("pagehide", event => {
    cancelAnimationFrame(frame);
    if (event.persisted) return;
    destroyed = true; observer.disconnect(); visibility.disconnect();
    stage?.dispose();
  });
})();
