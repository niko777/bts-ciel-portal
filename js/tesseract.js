(function () {
  "use strict";

  const canvas = document.getElementById("tesseract");
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let width = 0;
  let height = 0;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", resize);
  resize();

  // 16 vertices of a tesseract: every combination of -1/1 across 4 axes (x, y, z, w)
  const vertices = [];
  for (let x = -1; x <= 1; x += 2)
    for (let y = -1; y <= 1; y += 2)
      for (let z = -1; z <= 1; z += 2)
        for (let w = -1; w <= 1; w += 2)
          vertices.push([x, y, z, w]);

  // an edge joins two vertices that differ along exactly one axis
  const edges = [];
  for (let i = 0; i < vertices.length; i++) {
    for (let j = i + 1; j < vertices.length; j++) {
      let diff = 0;
      for (let k = 0; k < 4; k++) if (vertices[i][k] !== vertices[j][k]) diff++;
      if (diff === 1) edges.push([i, j]);
    }
  }

  function rotate(v, axisA, axisB, angle) {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const out = v.slice();
    out[axisA] = v[axisA] * c - v[axisB] * s;
    out[axisB] = v[axisA] * s + v[axisB] * c;
    return out;
  }

  let angleXW = 0.55;
  let angleYZ = 0.85;
  let angleXY = 0.2;

  let tilt = { x: 0, y: 0 };
  let targetTilt = { x: 0, y: 0 };

  if (!reduceMotion) {
    window.addEventListener("pointermove", (event) => {
      const nx = (event.clientX / window.innerWidth) * 2 - 1;
      const ny = (event.clientY / window.innerHeight) * 2 - 1;
      targetTilt = { x: ny * 0.2, y: nx * 0.2 };
    });
  }

  function project() {
    return vertices.map((vertex) => {
      let p = rotate(vertex, 0, 3, angleXW); // x/w plane
      p = rotate(p, 1, 2, angleYZ); // y/z plane
      p = rotate(p, 0, 1, angleXY + tilt.y); // x/y plane + pointer tilt
      p = rotate(p, 1, 3, tilt.x); // y/w plane + pointer tilt

      // 4D -> 3D perspective divide on w
      const distance4 = 2.4;
      const f1 = distance4 / (distance4 - p[3]);
      const x3 = p[0] * f1;
      const y3 = p[1] * f1;
      const z3 = p[2] * f1;

      // 3D -> 2D perspective divide on z
      const distance3 = 3.2;
      const f2 = distance3 / (distance3 - z3);

      return { x2: x3 * f2, y2: y3 * f2, z: z3, w: p[3] };
    });
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    if (width === 0 || height === 0) return;

    const projected = project();
    const scale = Math.min(width, height) * 0.3;
    const cx = width / 2;
    const cy = height / 2;

    const order = edges
      .map((edge, index) => index)
      .sort((a, b) => {
        const da = (projected[edges[a][0]].z + projected[edges[a][1]].z) / 2;
        const db = (projected[edges[b][0]].z + projected[edges[b][1]].z) / 2;
        return da - db;
      });

    for (const index of order) {
      const [i, j] = edges[index];
      const p1 = projected[i];
      const p2 = projected[j];
      const depth = (p1.w + p2.w) / 2; // -1 (far) .. 1 (near)
      const bright = 0.25 + ((depth + 1) / 2) * 0.6;
      ctx.strokeStyle = `rgba(79, 216, 232, ${bright.toFixed(3)})`;
      ctx.lineWidth = 0.6 + ((depth + 1) / 2) * 1.3;
      ctx.beginPath();
      ctx.moveTo(cx + p1.x2 * scale, cy + p1.y2 * scale);
      ctx.lineTo(cx + p2.x2 * scale, cy + p2.y2 * scale);
      ctx.stroke();
    }

    for (const p of projected) {
      const depth = (p.w + 1) / 2;
      ctx.beginPath();
      ctx.arc(cx + p.x2 * scale, cy + p.y2 * scale, 1.1 + depth * 1.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(219, 228, 234, ${(0.3 + depth * 0.5).toFixed(3)})`;
      ctx.fill();
    }
  }

  function frame() {
    tilt.x += (targetTilt.x - tilt.x) * 0.06;
    tilt.y += (targetTilt.y - tilt.y) * 0.06;
    angleXW += 0.0032;
    angleYZ += 0.0021;
    angleXY += 0.0014;
    draw();
    requestAnimationFrame(frame);
  }

  if (reduceMotion) {
    draw();
  } else {
    frame();
  }
})();
