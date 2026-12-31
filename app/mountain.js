import * as T from "three";

export function mount(canvas, finish) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera();
  const { sin, cos, PI } = Math;
  let seed = 2027;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const sphere = new T.SphereGeometry(1, 16, 12);
  const cone = new T.ConeGeometry(1, 1, 10);
  const mats = new Map();
  function add(parent, obj, x, y, z) {
    obj.position.set(x, y, z);
    parent.add(obj);
    return obj;
  }
  function shape(parent, color, x, y, z, w, h = w, d = w, geo = sphere) {
    if (!mats.has(color))
      mats.set(color, new T.MeshStandardMaterial({ color, roughness: 1 }));
    const m = add(parent, new T.Mesh(geo, mats.get(color)), x, y, z);
    m.scale.set(w, h, d);
    return m;
  }
  scene.add(new T.HemisphereLight(0xffeeff, 0x8277cc, 1.7));
  add(scene, new T.DirectionalLight(0xffdab4, 2.25), -6, 8, 2);
  add(scene, new T.DirectionalLight(0x99ceff, 1.6), 3, 5, -5);
  const ground = (x, z) => -0.135 * (x * x + z * z);
  const trail = (z) => 1.35 * sin(z * 1.05);
  function surface(rows, cols, point, color) {
    const vertices = [],
      indices = [];
    for (let i = 0; i <= rows; i++)
      for (let j = 0; j <= cols; j++) {
        vertices.push(...point(i / rows, j / cols));
        const k = i * (cols + 1) + j;
        if (i * j)
          indices.push(k - cols - 2, k - 1, k, k - cols - 2, k, k - cols - 1);
      }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    scene.add(
      new T.Mesh(g, new T.MeshStandardMaterial({ color, side: T.DoubleSide })),
    );
  }
  surface(
    90,
    100,
    (u, v) => {
      const x = 20 * v - 10,
        z = 20 * u - 10;
      return [x, ground(x, z), z];
    },
    0xd4defe,
  );
  surface(
    136,
    12,
    (u, v) => {
      const z = 8.5 * u,
        x = trail(z) + (v - 0.5) * 1.54;
      return [x, ground(x, z) + 0.028, z];
    },
    0xffdfbd,
  );
  const landscape = new T.Group();
  for (let i = 0; i < 64; i++) {
    const z = 0.25 + i * 0.126,
      x = trail(z) + 0.12 * (i % 2 ? 1 : -1);
    shape(
      landscape,
      0xc6948a,
      x,
      ground(x, z) + 0.039,
      z,
      0.046,
      0.013,
      0.073,
    ).rotation.x = Math.atan(0.27 * z);
  }
  for (let i = 0; i < 125; i++) {
    const x = rand() * 12 - 6,
      z = rand() * 10 - 2;
    if (Math.abs(x - trail(z)) < 1.38 || Math.hypot(x, z) < 1.6) continue;
    const tree = add(landscape, new T.Group(), x, ground(x, z), z);
    tree.scale.setScalar(0.46 + rand() * 0.85);
    shape(tree, 0xb4bce1, 0, 0, 0, 0.47, 0.12, 0.4);
    shape(tree, 0x704457, 0, 0.19, 0, 0.095, 0.35, 0.095);
    for (let j = 0; j < 3; j++) {
      const r = 0.43 - j * 0.085;
      shape(
        tree,
        j ? 0x337373 : 0x225569,
        0,
        0.58 + j * 0.29,
        0,
        r,
        0.77,
        r,
        cone,
      );
      shape(
        tree,
        0xfffaff,
        0,
        0.7 + j * 0.29,
        0,
        r * 0.91,
        0.69,
        r * 0.91,
        cone,
      );
    }
  }
  // Bake the tree transforms once. Small spatial groups let Three.js cull
  // the far side of the mountain without issuing a draw per tree part.
  const details = new T.SphereGeometry(1, 8, 6);
  const batches = new Map();
  landscape.updateMatrixWorld();
  landscape.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const [x, , z] = mesh.matrixWorld.elements.slice(12);
    const geometry = mesh.geometry === sphere ? details : cone;
    const key = [geometry.id, Math.floor(x / 3), Math.floor(z / 3)].join(":");
    if (!batches.has(key)) batches.set(key, { geometry, parts: [] });
    batches.get(key).parts.push(mesh);
  });
  const landscapeMaterial = new T.MeshStandardMaterial({ roughness: 1 });
  for (const { geometry, parts } of batches.values()) {
    const group = new T.InstancedMesh(
      geometry,
      landscapeMaterial,
      parts.length,
    );
    parts.forEach((part, i) => {
      group.setMatrixAt(i, part.matrixWorld);
      group.setColorAt(i, part.material.color);
    });
    scene.add(group);
  }
  batches.clear();
  landscape.clear();
  const horizon = new T.Group();
  scene.add(horizon);
  for (let i = -9; i <= 9; i++) {
    const h = 4 + rand() * 3;
    shape(
      horizon,
      0x7774a4,
      i * 2,
      -h / 2 + rand() * 1.6,
      -9 - rand() * 2,
      3,
      h,
      3,
      cone,
    );
  }
  const body = add(scene, new T.Group(), 0, 0, 0);
  const skin = 0xffbc91,
    hair = 0x37202a,
    ink = 0x251928,
    jacket = 0x777888;
  const oval = (...args) => shape(body, ...args);
  const legs = [],
    arms = [];
  oval(0x393642, 0, 0.68, 0, 0.265, 0.33, 0.19);
  oval(0xfaf5e6, 0, 0.452, 0, 0.24, 0.04, 0.166);
  for (const s of [-1, 1]) {
    const leg = add(body, new T.Group(), s * 0.132, 0.48, 0);
    legs.push(leg);
    shape(leg, 0x41404e, 0, -0.205, 0, 0.139, 0.276, 0.142);
    shape(leg, 0x292837, 0, -0.36, 0, 0.132, 0.067, 0.14);
    shape(leg, 0xfffaf3, 0, -0.407, 0.058, 0.13, 0.093, 0.195);
    shape(leg, 0xd8d4db, 0, -0.46, 0.058, 0.131, 0.037, 0.196);
    for (let j = 0; j < 3; j++)
      shape(
        leg,
        0x4b4752,
        0,
        -0.331 - j * 0.009,
        0.054 + j * 0.03,
        0.071,
        0.011,
        0.01,
      );
    oval(jacket, s * 0.185, 0.706, 0.01, 0.135, 0.31, 0.207).rotation.z =
      -s * 0.1;
    const shoulder = add(body, new T.Group(), s * 0.255, 0.895, 0);
    const elbow = add(shoulder, new T.Group(), 0, -0.29, 0);
    arms.push({ shoulder, elbow, s });
    shape(shoulder, jacket, 0, -0.127, 0, 0.122, 0.218, 0.126);
    shape(elbow, 0x696979, 0, -0.112, 0, 0.114, 0.19, 0.117);
    shape(elbow, 0x454453, 0, -0.235, 0, 0.108, 0.055, 0.109);
    shape(elbow, skin, 0, -0.335, 0, 0.094, 0.114, 0.071);
    shape(
      elbow,
      skin,
      -s * 0.081,
      -0.311,
      0.022,
      0.043,
      0.064,
      0.044,
    ).rotation.z = -s * 0.48;
    oval(0x44434f, s * 0.076, 0.715, 0.206, 0.013, 0.238, 0.014);
  }
  oval(jacket, 0, 0.73, -0.095, 0.29, 0.31, 0.125);
  oval(0x292735, 0, 0.739, 0.235, 0.033, 0.36, 0.024).rotation.z = -0.49;
  oval(0x282533, -0.129, 0.568, 0.231, 0.145, 0.114, 0.052).rotation.z = 0.35;
  oval(0xcac2ac, 0.064, 0.854, 0.255, 0.045, 0.046, 0.016);
  oval(ink, 0.064, 0.854, 0.268, 0.028, 0.029, 0.009);
  oval(skin, 0, 1, 0, 0.113, 0.103, 0.118);
  const head = add(body, new T.Group(), 0, 1.35, 0);
  const face = (...args) => shape(head, ...args);
  // Paint both expressions on the head so the lips follow its silhouette.
  // On SphereGeometry, the front (+Z) lies at a quarter of the texture width.
  function expression(open) {
    const image = document.createElement("canvas");
    image.width = 512;
    image.height = 256;
    const paint = image.getContext("2d");
    paint.fillStyle = "#" + skin.toString(16);
    paint.fillRect(0, 0, image.width, image.height);
    paint.translate(image.width / 4, image.height * 0.66);
    paint.beginPath();
    if (open) {
      paint.ellipse(0, 0, 19, 14, 0, 0, 2 * PI);
      paint.fillStyle = "#631f32";
      paint.fill();
      paint.clip();
      paint.beginPath();
      paint.ellipse(0, 11, 12, 7, 0, 0, 2 * PI);
      paint.fillStyle = "#ff8294";
      paint.fill();
    } else {
      paint.moveTo(-14, -3);
      paint.quadraticCurveTo(0, 10, 14, -3);
      paint.lineCap = "round";
      paint.lineWidth = 4;
      paint.strokeStyle = "#843f43";
      paint.stroke();
    }
    const map = new T.CanvasTexture(image);
    map.colorSpace = T.SRGBColorSpace;
    return map;
  }
  const smile = expression(false);
  const grin = expression(true);
  const complexion = new T.MeshStandardMaterial({ map: smile });
  const cheeks = add(head, new T.Mesh(sphere, complexion), 0, 0, 0);
  cheeks.scale.set(0.449, 0.408, 0.39);
  face(hair, 0, 0.086, -0.115, 0.474, 0.432, 0.393);
  for (const s of [-1, 1]) {
    face(skin, s * 0.442, -0.035, 0, 0.087, 0.113, 0.072);
    face(0xe68977, s * 0.466, -0.034, 0.051, 0.042, 0.061, 0.023);
    face(hair, s * 0.41, 0.131, 0.098, 0.058, 0.176, 0.099);
    face(0xf48f81, s * 0.253, -0.132, 0.298, 0.068, 0.028, 0.021);
    face(0xfff8f2, s * 0.171, -0.021, 0.357, 0.079, 0.089, 0.03);
    face(0x573427, s * 0.166, -0.023, 0.384, 0.057, 0.073, 0.021);
    face(ink, s * 0.166, -0.013, 0.4, 0.043, 0.057, 0.011);
    face(0xffffff, s * 0.166 - 0.017, 0.013, 0.412, 0.017);
    face(hair, s * 0.174, 0.114, 0.36, 0.086, 0.019, 0.021).rotation.z =
      -s * 0.13;
    face(0x654349, s * 0.36, 0.019, 0.223, 0.012, 0.013, 0.193).rotation.y =
      -s * 0.35;
    face(
      0x573941,
      s * 0.177,
      -0.02,
      0.409,
      1,
      1,
      1,
      new T.TorusGeometry(0.147, 0.01, 8, 44),
    ).rotation.y = s * 0.24;
  }
  face(0x654349, 0, -0.005, 0.437, 0.039, 0.011, 0.011);
  face(0xf6aa81, 0, -0.093, 0.385, 0.028, 0.026, 0.022);
  face(0x482d30, 0, 0.336, -0.005, 0.469, 0.236, 0.425);
  for (let i = 0; i < 4; i++) {
    face(
      i % 2 ? 0x563637 : 0x482c30,
      -0.119,
      0.242 + i * 0.072,
      0.29 - i * 0.044,
      0.341 - i * 0.023,
      0.091,
      0.105,
    ).rotation.z = 0.36 - i * 0.052;
    face(
      0x76504a,
      -0.14,
      0.262 + i * 0.072,
      0.381 - i * 0.044,
      0.215 - i * 0.021,
      0.014,
      0.012,
    ).rotation.z = 0.36 - i * 0.052;
  }
  for (let i = 0; i < 3; i++)
    face(
      i === 1 ? 0x64413d : 0x473035,
      0.281,
      0.269 + i * 0.066,
      0.26 - i * 0.057,
      0.183,
      0.079,
      0.089,
    ).rotation.z = -0.53;
  // All bursts share the same radial pattern. Animate a transform instead
  // of rebuilding and uploading each particle buffer on every frame.
  const sparks = new T.BufferGeometry();
  const directions = new T.BufferAttribute(new Float32Array(360), 3);
  for (let j = 0; j < 120; j++) {
    const a = j * 2.4,
      r = 0.48 + (0.52 * (j % 13)) / 12;
    directions.setXYZ(j, r * cos(a), r * sin(a), r * sin(17 * j));
  }
  sparks.setAttribute("position", directions);
  const bursts = Array.from({ length: 6 }, (_, i) => {
    const m = new T.PointsMaterial({
      color: [0xffdf82, 0xff99ae, 0x81ffef][i % 3],
      size: 3,
      sizeAttenuation: false,
      transparent: true,
      depthWrite: false,
    });
    const obj = new T.Points(sparks, m);
    obj.frustumCulled = false;
    scene.add(obj);
    return { obj, m };
  });
  let width, height, start, frame, revealed;
  function resize() {
    const aspect = innerWidth / innerHeight;
    height = Math.max(7, 4.9 / aspect);
    width = height * aspect;
    Object.assign(camera, {
      left: -width / 2,
      right: width / 2,
      top: height / 2,
      bottom: -height / 2,
      near: 0.1,
      far: 80,
    });
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
    renderer.setSize(innerWidth, innerHeight, false);
    schedule();
  }
  // Only run continuously while walking or celebrating.
  function schedule() {
    if (!frame && !closed) frame = requestAnimationFrame(draw);
  }
  const main = canvas.parentElement;
  const hud = document.createElement("div");
  hud.className = "controls";
  hud.innerHTML =
    '<div class="stick" aria-hidden="true"><i>↑</i><b></b></div><div class="hint"><strong>Climb to the summit</strong><span>Push the stick up to walk</span><small>Drag up or use WASD</small><progress aria-label="Trail progress" max="9" value="0"></progress></div>';
  main.append(hud);
  const stick = hud.querySelector(".stick"),
    knob = hud.querySelector("b"),
    meter = hud.querySelector("progress");
  const keys = new Set(),
    listeners = new AbortController();
  const on = (type, fn) =>
    window.addEventListener(type, fn, { signal: listeners.signal });
  const sound = document.createElement("button");
  sound.className = "sound";
  sound.type = "button";
  main.append(sound);
  let ctx,
    master,
    muted = false,
    closed = false,
    nextBurst = 9;
  const clips = {};
  let ready = false;
  const loader = main.querySelector(".loader");
  const abort = new AbortController();
  // Sound is optional. A slow connection must never lock the controls.
  async function preload() {
    sound.hidden = true;
    const { signal } = abort;
    let decoder;
    try {
      decoder = new (
        window.OfflineAudioContext || window.webkitOfflineAudioContext
      )(2, 1, 44100);
    } catch {
      return;
    }
    await Promise.all(
      ["step", "burst", "snowfall"].map(async (key) => {
        try {
          const response = await fetch("/audio/" + key + ".mp3", { signal });
          if (!response.ok) return;
          const buffer = await decoder.decodeAudioData(
            await response.arrayBuffer(),
          );
          if (closed) return;
          clips[key] = buffer;
          sound.hidden = false;
          if (key === "snowfall" && ctx) emit(key, 0.24, 1, true);
        } catch {
          /* Keep the other clips and the hike available. */
        }
      }),
    );
  }
  function label() {
    sound.textContent = muted ? "♪ Off" : "♫ On";
    sound.setAttribute("aria-label", muted ? "Enable sound" : "Mute sound");
    sound.setAttribute("aria-pressed", String(!muted));
  }
  label();
  function emit(name, volume, rate = 1, loop = false) {
    if (!clips[name] || closed || (!loop && (muted || document.hidden))) return;
    const player = ctx.createBufferSource(),
      gain = ctx.createGain();
    player.buffer = clips[name];
    player.loop = loop;
    player.playbackRate.value = rate;
    gain.gain.value = volume;
    player.connect(gain).connect(master);
    player.start();
  }
  function unlock() {
    if (!ready || muted || closed) return;
    try {
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        master = ctx.createGain();
        master.connect(ctx.destination);
        emit("snowfall", 0.24, 1, true);
      }
      if (ctx.state !== "running") ctx.resume().catch(() => {});
    } catch {
      sound.hidden = true;
    }
  }
  sound.onclick = () => {
    muted = !muted;
    label();
    if (!muted) unlock();
    if (master)
      master.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.018);
  };
  on("pointerdown", (e) => {
    if (e.target !== sound) unlock();
  });
  on("pointerup", (e) => {
    if (e.target !== sound) unlock();
  });
  on("keydown", (e) => {
    if (!e.repeat && e.target !== sound) unlock();
  });
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) ctx?.suspend().catch(() => {});
      else if (ctx && !muted) unlock();
    },
    { signal: listeners.signal },
  );
  let pointer = null,
    originX,
    originY,
    dx = 0,
    dy = 0,
    elapsed = 0,
    lane = 0,
    last = 0,
    stride = 0,
    gait = 0,
    heading = 0;
  function release() {
    pointer = null;
    dx = dy = 0;
    knob.style.transform = "";
  }
  function resetInput() {
    release();
    keys.clear();
    last = 0;
  }
  function drag(e) {
    if (pointer !== e.pointerId) return;
    const radius = stick.offsetWidth * 0.31;
    const x = e.clientX - originX,
      y = originY - e.clientY;
    const len = Math.hypot(x, y),
      scale = Math.max(radius, len);
    schedule();
    dx = x / scale;
    dy = y / scale;
    knob.style.transform =
      "translate(" + dx * radius + "px," + -dy * radius + "px)";
  }
  on("pointerdown", (e) => {
    if (
      !ready ||
      elapsed >= 9 ||
      pointer !== null ||
      e.button !== 0 ||
      !main.contains(e.target) ||
      e.target.closest("button")
    )
      return;
    pointer = e.pointerId;
    const rect = stick.getBoundingClientRect(),
      fixed = stick.contains(e.target);
    originX = fixed ? rect.left + rect.width / 2 : e.clientX;
    originY = fixed ? rect.top + rect.height / 2 : e.clientY;
    e.target.setPointerCapture(pointer);
    drag(e);
  });
  on("pointermove", drag);
  for (const name of ["pointerup", "pointercancel", "lostpointercapture"])
    on(name, (e) => {
      if (pointer === e.pointerId) release();
    });
  on("blur", resetInput);
  on("pagehide", resetInput);
  document.addEventListener("visibilitychange", resetInput, {
    signal: listeners.signal,
  });
  on("keydown", (e) => {
    if (
      !ready ||
      elapsed >= 9 ||
      e.metaKey ||
      e.ctrlKey ||
      e.altKey ||
      ![
        "KeyW",
        "KeyA",
        "KeyS",
        "KeyD",
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
      ].includes(e.code)
    )
      return;
    e.preventDefault();
    keys.add(e.code);
    schedule();
  });
  on("keyup", (e) => keys.delete(e.code));
  const pressed = (a, b) => Number(keys.has(a) || keys.has(b));
  const clamp = (v) => Math.max(-1, Math.min(1, v));
  function draw(now) {
    frame = null;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60;
    last = now;
    const before = elapsed,
      side = lane;
    if (elapsed < 9) {
      const up = clamp(
        pressed("KeyW", "ArrowUp") -
          pressed("KeyS", "ArrowDown") +
          (Math.abs(dy) > 0.14 ? dy : 0),
      );
      const across = clamp(
        pressed("KeyD", "ArrowRight") -
          pressed("KeyA", "ArrowLeft") +
          (Math.abs(dx) > 0.14 ? dx : 0),
      );
      elapsed = Math.max(0, Math.min(9, elapsed + up * dt * 1.25));
      lane = 0.49 * clamp((lane + across * dt * 1.08) / 0.49);
      if (elapsed !== before) meter.value = elapsed;
      if (elapsed === 9) {
        start = now;
        hud.hidden = true;
        resetInput();
      }
    }
    const time = elapsed < 9 ? elapsed : 9 + (now - start) / 1000,
      t = Math.min(time / 9, 1);
    const z = 6.7 * (1 - t),
      x = trail(z) + lane * Math.min(1, z),
      y = ground(x, z);
    const turn = Math.min(1, Math.max(0, (time - 9) / 1.18));
    const forward = elapsed - before,
      strafe = lane - side;
    const distance = Math.hypot(forward, strafe);
    // A foot lands at the forward limit of its swing.
    const beat = Math.floor(stride / PI + 0.5);
    stride += distance * 7;
    if (distance && Math.floor(stride / PI + 0.5) !== beat)
      emit("step", 0.31, beat % 2 ? 1.06 : 0.95);
    if (time >= nextBurst && time < 15.5) {
      const index = Math.floor((time - 9) / 0.42);
      emit("burst", 0.39, [1, 0.88, 1.13, 0.96][index % 4]);
      nextBurst = 9 + (index + 1) * 0.42;
    }
    if (distance) heading = Math.atan2(-strafe, forward);
    gait =
      distance && t < 1
        ? Math.min(1, gait + dt * 9)
        : Math.max(0, gait - dt * 7);
    const step = sin(stride) * gait;
    const passing = cos(stride) * gait;
    body.position.set(x, y + 0.055 + 0.024 * passing ** 2, z);
    body.rotation.y =
      (PI + Math.atan(1.42 * cos(z * 1.05)) + heading) * (1 - turn) +
      0.27 * turn;
    head.rotation.x = -0.09 - 0.27 * turn;
    // Each takeoff has a short crouch and a softer landing.
    const smooth = (v) => {
      const q = Math.max(0, Math.min(1, v));
      return q * q * (3 - 2 * q);
    };
    const rise = smooth((time - 9.87) / 0.46);
    const wave =
      smooth((time - 11.98) / 0.32) * (1 - smooth((time - 14.1) / 0.5));
    const cheer = rise * (1 - smooth((time - 14.32) / 0.67));
    let lift = 0,
      bend = 0;
    for (const launch of [10.32, 11.46]) {
      const phase = (time - launch) / 0.68;
      if (phase >= 0 && phase <= 1) lift = 4 * phase * (1 - phase);
      for (const dip of [launch - 0.12, launch + 0.8]) {
        const d = Math.abs(time - dip) / 0.12;
        if (d < 1) bend += sin(((1 - d) * PI) / 2) ** 2;
      }
    }
    body.position.y += 0.56 * lift - 0.077 * bend;
    body.rotation.z = 0.032 * passing + 0.045 * lift + 0.054 * wave;
    head.rotation.z = -0.09 * wave;
    head.rotation.x -= 0.08 * lift;
    complexion.map = cheer > 0.4 ? grin : smile;
    legs.forEach((leg, j) => {
      const side = j ? 1 : -1;
      leg.position.y = 0.48 + 0.065 * Math.max(0, -side * passing);
      leg.rotation.x =
        side * step * 0.44 + 0.48 * bend + lift * (j ? 0.79 : -0.32);
      leg.rotation.z = (j ? 1 : -1) * lift * 0.34;
    });
    for (const { shoulder, elbow, s } of arms) {
      const waving = s === 1 ? wave : 0;
      shoulder.rotation.z =
        s * (0.32 + cheer * 1.78 + 0.24 * lift - (s < 0 ? wave * 1.98 : 0));
      // Counter-swing the arm opposite the leg on the same side.
      shoulder.rotation.x = -0.06 + 0.24 * gait - s * 0.38 * step;
      elbow.rotation.z =
        s *
        (-0.36 + 0.67 * cheer + waving * (0.46 + 0.52 * sin((time - 12) * 12)));
      elbow.rotation.x = -0.48 + 0.46 * cheer - s * 0.1 * step;
    }
    const pullBack = Math.min(1, Math.max(0, (time - 12.62) / 0.83));
    camera.zoom = 1 + turn * 0.42 - pullBack * 0.52;
    camera.updateProjectionMatrix();
    const focus = y + height * (0.19 + 0.005 * turn + 0.19 * pullBack);
    camera.position.set(x + 4, focus + 7, z + 14);
    camera.lookAt(x, focus, z);
    horizon.position.set(x - 2.8, focus - height * 0.68, z);
    bursts.forEach(({ obj, m }, i) => {
      const age = (time - 9 - i * 0.42) % 2.52;
      obj.visible = age >= 0 && age < 1.65;
      if (!obj.visible) return;
      obj.position.set(
        ((i % 2 ? 1 : -1) * (0.38 + 0.17 * (i % 3)) * width) / 2,
        height * (0.16 + 0.085 * (i % 3)),
        -18,
      );
      obj.position.applyQuaternion(camera.quaternion).add(camera.position);
      obj.position.y -= age * age * 0.56;
      obj.scale.setScalar(
        (1 - Math.exp(-age * 3)) * Math.min(width, height) * 0.19,
      );
      m.opacity = Math.min(1, 1.65 - age);
    });
    if (
      time >= 9.75 &&
      time < 13.45 &&
      !canvas.parentElement.hasAttribute("data-year")
    ) {
      canvas.parentElement.setAttribute("data-year", "");
    }
    if (time >= 13.45 && !revealed) {
      revealed = true;
      canvas.parentElement.removeAttribute("data-year");
      finish(true);
    }
    if (time > 16) {
      bursts.forEach((b) => (b.obj.visible = false));
      renderer.render(scene, camera);
      return;
    }
    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      loader.hidden = true;
    }
    if (distance || gait || elapsed === 9) schedule();
    else last = 0;
  }
  function play() {
    nextBurst = 9;
    elapsed = lane = stride = heading = gait = 0;
    resetInput();
    hud.hidden = false;
    meter.value = 0;
    canvas.parentElement.removeAttribute("data-year");
    revealed = false;
    finish(false);
    start = performance.now();
    schedule();
  }
  resize();
  preload();
  play();
  window.addEventListener("resize", resize);
  return {
    play,
    dispose() {
      closed = true;

      abort.abort();
      listeners.abort();
      hud.remove();
      sound.remove();
      ctx?.close().catch(() => {});
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      const resources = new Set([smile, grin]);
      scene.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
        if (o.geometry) resources.add(o.geometry);
        if (o.material) resources.add(o.material);
      });
      resources.forEach((resource) => resource.dispose());
      renderer.dispose();
    },
  };
}
