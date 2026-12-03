const palettes = {
  carrot: [[247, 155, 53], [237, 126, 37]],
  daikon: [[239, 241, 220], [216, 222, 189]],
  scallion: [[202, 222, 155], [84, 134, 65]],
  mushroom: [[145, 89, 60], [109, 62, 44]],
};

const face = (vertices, color) => ({ vertices, color });
const angle = (i, count) => i * 2 * Math.PI / count;

function arc(radius, start, span, segments) {
  return Array.from({ length: segments + 1 }, (_, i) => {
    const t = start + i * span / segments;
    return [radius * Math.cos(t), radius * Math.sin(t)];
  });
}

function polygon(count, pointAt) {
  return Array.from({ length: count }, (_, i) => pointAt(angle(i, count), i));
}

function prism(outline, thickness, palette, sideColor = () => palette[1]) {
  const low = outline.map(([x, y]) => [x, y, -thickness / 2]);
  const high = outline.map(([x, y]) => [x, y, thickness / 2]);
  const sides = outline.map((_, i) => {
    const j = (i + 1) % outline.length;
    return face([low[i], low[j], high[j], high[i]], sideColor(i));
  });
  return [face([...low].reverse(), palette[0]), ...sides, face(high, palette[0])];
}

function box(length, width, depth, palette) {
  const x = length / 2;
  const y = width / 2;
  return prism([[-x, -y], [x, -y], [x, y], [-x, y]], depth, palette);
}

function solidWithSurface(outer, heightAt, colorAt, base, palette) {
  const count = outer.length;
  const rings = [0.12, 0.24, 0.43, 0.63, 0.82, 0.91, 1];
  const top = rings.map(radius => outer.map(([x, y], i) => [
    x * radius, y * radius, heightAt(x * radius, y * radius, radius, angle(i, count)),
  ]));
  const bottom = outer.map(([x, y]) => [x, y, base]);
  const center = [0, 0, heightAt(0, 0, 0, 0)];
  const mesh = [face([...bottom].reverse(), palette[0])];
  for (let i = 0; i < count; i += 1) {
    const j = (i + 1) % count;
    addTop([center, top[0][i], top[0][j]]);
    for (let r = 1; r < top.length; r += 1) {
      const inner = top[r - 1];
      const outer = top[r];
      addTop([inner[i], outer[i], outer[j]]);
      addTop([inner[i], outer[j], inner[j]]);
    }
    mesh.push(face([bottom[i], bottom[j], top.at(-1)[j], top.at(-1)[i]], palette[1]));
  }
  return mesh;

  function addTop(vertices) {
    const [x, y] = vertices.reduce(([x, y], p) => [x + p[0] / 3, y + p[1] / 3], [0, 0]);
    mesh.push(face(vertices, colorAt(x, y)));
  }
}

function scoredDisk(isMushroom) {
  const radius = isMushroom ? 0.95 : 0.85;
  const palette = isMushroom ? palettes.mushroom : palettes.daikon;
  const outline = polygon(64, t => [Math.cos(t) * radius, Math.sin(t) * radius]);
  const groove = (x, y) => {
    const blendAtEnds = Math.max(0, Math.min(1, (radius * 0.94 - Math.hypot(x, y)) / 0.14));
    const distanceToCross = Math.min(Math.abs(x), Math.abs(y));
    return Math.max(0, 1 - distanceToCross / 0.085) * blendAtEnds;
  };
  const capHeight = r => isMushroom ? 0.30 - 0.26 * r * r : 0.23;
  const heightAt = (x, y, r) => capHeight(r) - groove(x, y) * 0.15;
  const colorAt = (x, y) => {
    if (groove(x, y) > 0.30) return isMushroom ? [244, 222, 177] : [186, 190, 157];
    return palette[0];
  };
  const mesh = solidWithSurface(outline, heightAt, colorAt, -0.23, palette);
  if (isMushroom) return mesh;
  return mesh.map(({ vertices, color }) => face(vertices.map(([x, y, z]) => [x, -y, -z]), color));
}

function blossom() {
  const outline = polygon(60, t => {
    const r = 0.79 + 0.16 * Math.cos(5 * t);
    return [r * Math.cos(t), r * Math.sin(t)];
  });
  return solidWithSurface(
    outline,
    (_, __, r, t) => 0.13 - 0.11 * r * ((5 * t / (2 * Math.PI) + 0.5) % 1),
    () => palettes.carrot[0],
    -0.11,
    palettes.carrot,
  );
}

function ribbon() {
  const outline = [];
  const segments = 36;
  for (const offset of [-0.018, 0.018]) {
    const edge = Array.from({ length: segments + 1 }, (_, i) => {
      const t = 0.25 + i / segments * 1.45 * Math.PI;
      const radius = 0.30 + i / segments * 0.67 + offset;
      return [radius * Math.cos(t), radius * Math.sin(t)];
    });
    outline.push(...(offset < 0 ? edge.reverse() : edge));
  }
  // The surface doubles back in the top view, but the parallel edges never cross.
  return prism(outline, 0.66, palettes.daikon);
}

function modelFor(cut) {
  const { carrot, daikon, scallion } = palettes;
  const examples = {
    "rounds": () => prism(arc(0.83, 0, 2 * Math.PI, 32).slice(0, -1), 0.26, carrot),
    "half-moons": () => prism(arc(0.98, 0, Math.PI, 20), 0.24, daikon),
    "icho": () => prism([[0, 0], ...arc(1.03, 0, Math.PI / 2, 12)], 0.20, carrot),
    "diagonal": () => {
      const outline = polygon(28, t => [0.75 * Math.cos(t), 0.48 * Math.sin(t)]);
      const mesh = prism(outline, 0.27, scallion);
      return mesh.map(({ vertices, color }) => face(vertices.map(([x, y, z]) => [x + 0.95 * z, y, z]), color));
    },
    "roll-cut": () => {
      const cylinder = prism(arc(0.56, 0, 2 * Math.PI, 24).slice(0, -1), 0.88, carrot);
      return cylinder.map(({ vertices, color }) => face(
        vertices.map(([x, y, z]) => [x, y, z + 0.62 * (z < 0 ? x : y)]), color,
      ));
    },
    "matchsticks": () => box(1.92, 0.078, 0.078, carrot),
    "batons": () => box(1.84, 0.25, 0.25, daikon),
    "dice": () => box(1.02, 1.02, 1.02, carrot),
    "katsura": ribbon,
    "shiitake-cross": () => scoredDisk(true),
    "carrot-plum-blossom": blossom,
    "hidden-score": () => scoredDisk(false),
  };
  const mesh = examples[cut]();
  const points = mesh.flatMap(({ vertices }) => vertices);
  const center = [0, 1, 2].map(axis => {
    const coordinates = points.map(point => point[axis]);
    return (Math.min(...coordinates) + Math.max(...coordinates)) / 2;
  });
  return mesh.map(({ vertices, color }) => face(
    vertices.map(point => point.map((coordinate, axis) => coordinate - center[axis])), color,
  ));
}

function rotate([x, y, z], yaw, pitch) {
  const a = Math.cos(yaw);
  const b = Math.sin(yaw);
  const c = Math.cos(pitch);
  const d = Math.sin(pitch);
  const x2 = x * a + z * b;
  const z2 = z * a - x * b;
  return [x2, y * c - z2 * d, y * d + z2 * c];
}

function normal(points) {
  const n = [0, 0, 0];
  for (let i = 0; i < points.length; i += 1) {
    const [ax, ay, az] = points[i];
    const [bx, by, bz] = points[(i + 1) % points.length];
    n[0] += (ay - by) * (az + bz);
    n[1] += (az - bz) * (ax + bx);
    n[2] += (ax - bx) * (ay + by);
  }
  const length = Math.hypot(...n);
  return length ? n.map(value => value / length) : [0, 0, 0];
}

function setupViewer(viewer) {
  const canvas = viewer.querySelector("canvas");
  const context = canvas.getContext("2d");
  if (!context) return;

  const cut = viewer.dataset.cutModel;
  const mesh = modelFor(cut);
  const radius = Math.max(...mesh.flatMap(({ vertices }) => vertices.map(v => Math.hypot(...v))));
  const initial = ["matchsticks", "batons"].includes(cut) ? [-0.36, 0.48] : [-0.30, 0.58];
  let [yaw, pitch] = initial;
  let zoom = 1;
  let pointer;
  viewer.hidden = false;

  function render() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const density = Math.min(window.devicePixelRatio || 1, 2);
    const pixelsWide = Math.round(width * density);
    const pixelsHigh = Math.round(height * density);
    if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
      canvas.width = pixelsWide;
      canvas.height = pixelsHigh;
    }
    context.setTransform(density, 0, 0, density, 0, 0);
    context.clearRect(0, 0, width, height);
    const scale = Math.min(width, height) * 0.34 * zoom / radius;
    const visible = [];
    for (const { vertices, color } of mesh) {
      const points = vertices.map(point => rotate(point, yaw, pitch));
      const [nx, ny, nz] = normal(points);
      if (nz <= 0) continue;
      const light = 0.73 + 0.27 * Math.max(0, -0.30 * nx + 0.49 * ny + 0.82 * nz);
      const fill = color.map(channel => Math.round(channel * light));
      const depth = points.reduce((sum, p) => sum + p[2], 0) / points.length;
      visible.push({ points, fill, depth });
    }
    visible.sort((a, b) => a.depth - b.depth);
    for (const { points, fill } of visible) {
      context.beginPath();
      for (const [x, y] of points) {
        context.lineTo(width / 2 + x * scale, height / 2 - y * scale);
      }
      context.closePath();
      context.fillStyle = `rgb(${fill.join(",")})`;
      context.fill();
      context.strokeStyle = context.fillStyle;
      context.lineWidth = 0.7;
      context.stroke();
    }
  }

  canvas.addEventListener("pointerdown", event => {
    if (pointer || event.button !== 0) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(event.pointerId);
    canvas.classList.add("is-dragging");
  });
  canvas.addEventListener("pointermove", event => {
    if (pointer?.id !== event.pointerId) return;
    yaw += (event.clientX - pointer.x) * 0.012;
    pitch += (event.clientY - pointer.y) * 0.012;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    render();
  });
  canvas.addEventListener("lostpointercapture", () => {
    pointer = undefined;
    canvas.classList.remove("is-dragging");
  });
  canvas.addEventListener("keydown", event => {
    const turns = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (!Object.hasOwn(turns, event.key)) return;
    event.preventDefault();
    const [horizontal, vertical] = turns[event.key];
    yaw += horizontal * 0.16;
    pitch += vertical * 0.16;
    render();
  });

  viewer.querySelector("[data-model-reset]").addEventListener("click", () => {
    [yaw, pitch] = initial;
    zoom = 1;
    render();
  });
  viewer.querySelectorAll("[data-model-zoom]").forEach(button => {
    button.addEventListener("click", () => {
      zoom = Math.min(1.45, Math.max(0.6, zoom * Number(button.dataset.modelZoom)));
      render();
    });
  });
  new ResizeObserver(render).observe(canvas);
  render();
}

document.querySelectorAll("[data-cut-model]").forEach(setupViewer);
