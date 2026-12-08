// Point-cloud targets drawn from Mormac's real range. Each returns N xyz points.
type V3 = [number, number, number];
type Emitter = { w: number; f: () => V3 };

const r = Math.random;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function box(cx: number, cy: number, cz: number, w: number, h: number, d: number, k = 1, edge = 0.35): Emitter[] {
  const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2, z0 = cz - d / 2, z1 = cz + d / 2;
  // dot density carries shading: front dense, side medium, top sparse
  const e: Emitter[] = [
    { w: w * h * 1.0 * k, f: () => [lerp(x0, x1, r()), lerp(y0, y1, r()), z1] },
    { w: w * h * 0.5 * k, f: () => [lerp(x0, x1, r()), lerp(y0, y1, r()), z0] },
    { w: h * d * 0.62 * k, f: () => [x1, lerp(y0, y1, r()), lerp(z0, z1, r())] },
    { w: h * d * 0.45 * k, f: () => [x0, lerp(y0, y1, r()), lerp(z0, z1, r())] },
    { w: w * d * 0.28 * k, f: () => [lerp(x0, x1, r()), y1, lerp(z0, z1, r())] },
  ];
  // crisp edges
  const ew = edge * k;
  const edges: [V3, V3][] = [
    [[x0, y1, z1], [x1, y1, z1]], [[x0, y0, z1], [x1, y0, z1]], [[x0, y0, z1], [x0, y1, z1]], [[x1, y0, z1], [x1, y1, z1]],
    [[x1, y1, z0], [x1, y1, z1]], [[x1, y0, z0], [x1, y1, z0]], [[x0, y1, z0], [x1, y1, z0]], [[x0, y1, z0], [x0, y1, z1]],
    [[x1, y0, z0], [x1, y0, z1]], [[x0, y0, z0], [x0, y1, z0]],
  ];
  for (const [a, b] of edges) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    e.push({ w: len * ew, f: () => { const t = r(); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; } });
  }
  return e;
}

function line(a: V3, b: V3, k: number, thick = 0.04): Emitter {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  return {
    w: len * k,
    f: () => {
      const t = r();
      return [lerp(a[0], b[0], t) + (r() - 0.5) * thick, lerp(a[1], b[1], t) + (r() - 0.5) * thick, lerp(a[2], b[2], t) + (r() - 0.5) * thick];
    },
  };
}

// cylinder along an axis
function cyl(axis: 'x' | 'y' | 'z', c: V3, rad: number, len: number, k = 1, caps = true): Emitter[] {
  const place = (a: number, rr: number, t: number): V3 =>
    axis === 'y'
      ? [c[0] + Math.cos(a) * rr, c[1] + t, c[2] + Math.sin(a) * rr]
      : axis === 'z'
        ? [c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr, c[2] + t]
        : [c[0] + t, c[1] + Math.cos(a) * rr, c[2] + Math.sin(a) * rr];
  const e: Emitter[] = [
    {
      w: 2 * Math.PI * rad * len * k,
      f: () => {
        // bias towards camera-facing side for halftone shading
        let a = r() * Math.PI * 2;
        if (r() < 0.35) a = Math.PI / 2 + (r() - 0.5) * 1.6;
        return place(a, rad, (r() - 0.5) * len);
      },
    },
  ];
  if (caps) {
    for (const s of [-1, 1]) {
      e.push({ w: Math.PI * rad * rad * 0.5 * k, f: () => place(r() * Math.PI * 2, rad * Math.sqrt(r()), (s * len) / 2) });
    }
  }
  return e;
}

// crisp circular ring edge for turntables & reels
function ring(axis: 'x' | 'y' | 'z', c: V3, rad: number, k = 1.2): Emitter {
  return {
    w: 2 * Math.PI * rad * k,
    f: () => {
      const a = r() * Math.PI * 2;
      const ca = Math.cos(a) * rad, sa = Math.sin(a) * rad;
      if (axis === 'y') return [c[0] + ca, c[1], c[2] + sa];
      if (axis === 'z') return [c[0] + ca, c[1] + sa, c[2]];
      return [c[0], c[1] + ca, c[2] + sa];
    },
  };
}

function sample(em: Emitter[], n: number): Float32Array {
  const out = new Float32Array(n * 3);
  const total = em.reduce((s, e) => s + e.w, 0);
  const cum: number[] = [];
  let acc = 0;
  for (const e of em) { acc += e.w / total; cum.push(acc); }
  for (let i = 0; i < n; i++) {
    const x = r();
    let j = 0;
    while (j < cum.length - 1 && x > cum[j]) j++;
    const p = em[j].f();
    out[i * 3] = p[0]; out[i * 3 + 1] = p[1]; out[i * 3 + 2] = p[2];
  }
  // shuffle so morph pairs are random
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    for (let c = 0; c < 3; c++) { const t = out[i * 3 + c]; out[i * 3 + c] = out[j * 3 + c]; out[j * 3 + c] = t; }
  }
  return out;
}

export function carton(n: number) {
  const w = 2.6, h = 1.8, d = 1.9;
  return sample([
    ...box(0, 0, 0, w, h, d, 1, 0.5),
    // packing tape over the top seam and down the front
    { w: 0.55, f: () => [lerp(-w / 2, w / 2, r()) * 0.0 + (r() - 0.5) * 0.24, h / 2 + 0.005, lerp(-d / 2, d / 2, r())] },
    { w: 0.25, f: () => [(r() - 0.5) * 0.24, lerp(h / 2, h / 2 - 0.55, r()), d / 2 + 0.005] },
    line([0, h / 2, -d / 2], [0, h / 2, d / 2], 0.9, 0.02),
  ], n);
}

export function pallet(n: number) {
  const em: Emitter[] = [];
  // runners + deck boards
  for (const z of [-1.0, 0, 1.0]) em.push(...box(0, -1.42, z, 2.8, 0.2, 0.22, 0.6, 0.2));
  for (const x of [-1.2, -0.6, 0, 0.6, 1.2]) em.push(...box(x, -1.27, 0, 0.36, 0.06, 2.4, 0.6, 0.15));
  // two layers, 2x2 cartons each
  const bw = 1.3, bh = 1.0;
  for (let ly = 0; ly < 2; ly++)
    for (const x of [-0.66, 0.66])
      for (const z of [-0.6, 0.6]) em.push(...box(x, -1.24 + bh / 2 + ly * (bh + 0.02), z, bw, bh, 1.18, 0.55, 0.6));
  return sample(em, n);
}

export function filmRoll(n: number) {
  const em: Emitter[] = [
    ...cyl('x', [0, 0.25, 0], 0.9, 2.5, 1.2),
    ...cyl('x', [0, 0.25, 0], 0.26, 2.85, 0.5),
    // film tail drawing off the roll toward the viewer
    {
      w: 2.2,
      f: () => {
        const t = r();
        return [lerp(-1.25, 1.25, r()), 0.25 - 0.9 - t * 0.55 + Math.sin(t * 3) * 0.06, t * 1.9];
      },
    },
  ];
  return sample(em, n);
}

export function strapped(n: number) {
  const w = 2.7, h = 1.5, d = 1.8;
  const em: Emitter[] = [...box(0, -0.1, 0, w, h, d, 0.8, 0.5)];
  // stack lines on the front face (bundled cartons)
  for (const y of [-0.35, 0.15]) em.push(line([-w / 2, y, d / 2], [w / 2, y, d / 2], 0.35, 0.015));
  // two straps around each end
  for (const x of [-0.75, 0.75]) {
    const y0 = -0.1 - h / 2 - 0.03, y1 = -0.1 + h / 2 + 0.03, z0 = -d / 2 - 0.03, z1 = d / 2 + 0.03;
    const sw = 0.13;
    const seg = (a: V3, b: V3): Emitter => ({
      w: Math.hypot(b[1] - a[1], b[2] - a[2]) * 1.4,
      f: () => { const t = r(); return [x + (r() - 0.5) * sw, lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; },
    });
    em.push(seg([x, y1, z0], [x, y1, z1]), seg([x, y0, z1], [x, y1, z1]), seg([x, y0, z0], [x, y1, z0]));
  }
  return sample(em, n);
}

export function shrinkBottles(n: number) {
  const em: Emitter[] = [];
  for (const x of [-0.78, 0, 0.78])
    for (const z of [-0.38, 0.38]) {
      em.push(...cyl('y', [x, -0.35, z], 0.34, 1.3, 0.55, false));
      em.push(...cyl('y', [x, 0.45, z], 0.13, 0.4, 0.35, false));
      em.push({ w: 0.3, f: () => { const t = r(); const rr = lerp(0.34, 0.13, t); const a = r() * 6.283; return [x + Math.cos(a) * rr, 0.3 + t * 0.1 - 0.0, z + Math.sin(a) * rr]; } });
    }
  // the shrink sleeve: hugs the outside with soft corners
  const hw = 1.16, hd = 0.76, y0 = -1.02, y1 = 0.32;
  em.push({
    w: 2.6,
    f: () => {
      const side = r();
      const y = lerp(y0, y1, r());
      if (side < 0.5) return [lerp(-hw, hw, r()), y, (r() < 0.75 ? 1 : -1) * hd];
      return [(r() < 0.6 ? 1 : -1) * hw, y, lerp(-hd, hd, r())];
    },
  });
  em.push({ w: 0.9, f: () => [lerp(-hw, hw, r()), y1 + Math.sin(r() * Math.PI) * 0.08, lerp(-hd * 0.9, hd * 0.9, r())] });
  return sample(em, n);
}

export function cubeMark(n: number) {
  const s = 2.1, h = s / 2;
  const em: Emitter[] = [...box(0, 0, 0, s, s, s, 0.35, 1.6)];
  // the M across the front face
  const z = h + 0.005, k = 2.2;
  em.push(
    line([-h * 0.7, -h * 0.75, z], [-h * 0.7, h * 0.7, z], k, 0.09),
    line([-h * 0.7, h * 0.7, z], [0, -h * 0.05, z], k, 0.09),
    line([0, -h * 0.05, z], [h * 0.7, h * 0.7, z], k, 0.09),
    line([h * 0.7, h * 0.7, z], [h * 0.7, -h * 0.75, z], k, 0.09),
  );
  // denser top face (the yellow lid in the mark)
  em.push({ w: s * s * 0.9, f: () => [lerp(-h, h, r()), h, lerp(-h, h, r())] });
  return sample(em, n);
}

export function palletWrapper(n: number) {
  const em: Emitter[] = [];
  // circular turntable base disc + crisp rim rings
  em.push(...cyl('y', [0.38, -1.26, 0], 1.32, 0.14, 0.85, true));
  em.push(ring('y', [0.38, -1.19, 0], 1.32, 1.4), ring('y', [0.38, -1.33, 0], 1.32, 0.9));
  // low-profile steel base plate joining mast to turntable
  em.push(...box(-0.72, -1.28, 0, 1.35, 0.12, 0.62, 0.55, 0.5));
  // tall vertical mast column on the left + top motor cap
  em.push(...box(-1.38, 0.12, 0, 0.34, 2.75, 0.42, 0.9, 0.95));
  em.push(...box(-1.38, 1.54, 0, 0.42, 0.18, 0.48, 0.6, 0.7));
  // pre-stretch film carriage + vertical stretch-film roll
  em.push(...box(-1.05, 0.08, 0.14, 0.34, 0.76, 0.46, 0.85, 0.9));
  em.push(...cyl('y', [-0.94, 0.08, 0.34], 0.15, 0.68, 1.1, true));
  // pallet base + wrapped carton stack on the turntable
  em.push(...box(0.38, -1.1, 0, 1.52, 0.16, 1.44, 0.65, 0.6));
  em.push(...box(0.38, -0.05, 0, 1.46, 1.9, 1.4, 0.75, 0.8));
  // tensioned stretch-film web pulling from carriage to the pallet stack
  for (const dy of [-0.24, -0.08, 0.08, 0.24]) {
    em.push(line([-0.82, 0.08 + dy, 0.32], [-0.34, 0.08 + dy, 0.68], 0.9, 0.02));
  }
  return sample(em, n);
}

export function strappingArch(n: number) {
  const em: Emitter[] = [];
  // main floor cabinet + stainless worktable top
  em.push(...box(0, -0.78, 0, 2.25, 1.0, 1.3, 0.85, 0.8));
  em.push(...box(0, -0.23, 0, 2.38, 0.1, 1.38, 0.7, 0.75));
  // 4 caster legs
  for (const x of [-0.98, 0.98]) {
    for (const z of [-0.52, 0.52]) {
      em.push(...cyl('y', [x, -1.38, z], 0.09, 0.22, 0.6, true));
    }
  }
  // iconic overhead inverted-U strapping arch
  em.push(...box(-1.08, 0.54, 0, 0.18, 1.54, 0.22, 1.0, 1.15));
  em.push(...box(1.08, 0.54, 0, 0.18, 1.54, 0.22, 1.0, 1.15));
  em.push(...box(0, 1.36, 0, 2.34, 0.18, 0.22, 1.0, 1.15));
  // carton centered inside the arch + tight strap loop around it
  em.push(...box(0, 0.26, 0, 1.16, 0.86, 0.96, 0.65, 0.7));
  em.push(
    line([0, 0.71, -0.5], [0, 0.71, 0.5], 1.4, 0.03),
    line([0, -0.17, 0.5], [0, 0.71, 0.5], 1.4, 0.03),
    line([0, -0.17, -0.5], [0, 0.71, -0.5], 1.2, 0.03),
  );
  // side strapping coil dispenser reel on the right
  em.push(...cyl('x', [1.26, -0.78, 0], 0.42, 0.18, 0.8, true));
  em.push(ring('x', [1.35, -0.78, 0], 0.42, 1.2));
  return sample(em, n);
}

export function cartonSealer(n: number) {
  const em: Emitter[] = [];
  // main steel conveyor table bed
  em.push(...box(0, -0.56, 0, 2.7, 0.22, 1.32, 0.8, 0.85));
  // 4 steel support legs
  for (const x of [-1.18, 1.18]) {
    for (const z of [-0.55, 0.55]) {
      em.push(...box(x, -1.04, z, 0.12, 0.76, 0.12, 0.7, 0.8));
    }
  }
  // conveyor rollers along infeed/outfeed
  for (const x of [-1.1, -0.82, 0.82, 1.1]) {
    em.push(...cyl('z', [x, -0.43, 0], 0.055, 1.2, 0.55, false));
  }
  // twin side drive-belt housings clamping the carton
  em.push(...box(0, -0.14, 0.62, 1.56, 0.34, 0.22, 0.95, 0.95));
  em.push(...box(0, -0.14, -0.62, 1.56, 0.34, 0.22, 0.95, 0.95));
  // twin vertical gantry masts + overhead top taping bridge
  em.push(...box(0, 0.26, 0.74, 0.18, 1.48, 0.16, 0.95, 1.05));
  em.push(...box(0, 0.26, -0.74, 0.18, 1.48, 0.16, 0.95, 1.05));
  em.push(...box(0, 0.98, 0, 0.44, 0.24, 1.66, 0.9, 1.0));
  // circular top tape dispenser reel mounted above the bridge
  em.push(...cyl('z', [-0.14, 1.34, 0], 0.26, 0.12, 0.95, true));
  em.push(ring('z', [-0.14, 1.34, 0.06], 0.26, 1.2));
  // carton gliding through the sealer
  em.push(...box(0.08, 0.14, 0, 1.18, 0.92, 0.98, 0.65, 0.75));
  return sample(em, n);
}

export function shrinkTunnel(n: number) {
  const em: Emitter[] = [];
  // long steel conveyor chassis + mesh belt
  em.push(...box(0, -0.5, 0, 3.15, 0.22, 1.28, 0.8, 0.85));
  for (const x of [-1.4, 1.4]) {
    for (const z of [-0.54, 0.54]) {
      em.push(...box(x, -0.98, z, 0.13, 0.76, 0.13, 0.7, 0.8));
    }
  }
  // central insulated heated shrink tunnel chamber
  em.push(...box(0, 0.24, 0, 1.82, 1.26, 1.34, 0.95, 1.05));
  // tunnel entry & exit portal frames + vertical heat-curtain strips
  for (const sx of [-0.92, 0.92]) {
    em.push(
      line([sx, -0.36, -0.46], [sx, 0.48, -0.46], 1.1, 0.025),
      line([sx, -0.36, 0.46], [sx, 0.48, 0.46], 1.1, 0.025),
      line([sx, 0.48, -0.46], [sx, 0.48, 0.46], 1.2, 0.025),
    );
  }
  // top blower motor / exhaust vent housing
  em.push(...box(0, 1.0, 0, 0.72, 0.28, 0.68, 0.75, 0.85));
  // front-right angled control console
  em.push(...box(0.62, 0.34, 0.8, 0.46, 0.54, 0.26, 0.85, 0.95));
  // wrapped pack exiting on the right outfeed conveyor
  em.push(...box(1.26, -0.14, 0, 0.52, 0.46, 0.66, 0.7, 0.8));
  return sample(em, n);
}

export const SHAPES = [
  { key: 'cube', label: 'The Mormac cube', note: 'If you wrap it, pack it or strap it', make: cubeMark },
  { key: 'pallet-wrapper', label: 'Pallet wrapper', note: 'Italian turntable stretch wrapper', make: palletWrapper },
  { key: 'carton', label: 'Carton', note: 'Stock-standard B flute', make: carton },
  { key: 'strapping-arch', label: 'Strapping machine', note: 'Automatic overhead arch strapper', make: strappingArch },
  { key: 'film', label: 'Film roll', note: 'Shrink & stretch film', make: filmRoll },
  { key: 'carton-sealer', label: 'Carton sealer', note: 'Top & bottom automated taping', make: cartonSealer },
  { key: 'shrink-tunnel', label: 'Shrink tunnel', note: 'Conveyorised heat shrink system', make: shrinkTunnel },
  { key: 'pallet', label: 'Pallet of cartons', note: 'Wrapped for despatch', make: pallet },
  { key: 'strap', label: 'Strapped bundle', note: 'Polypropylene & polyester strapping', make: strapped },
  { key: 'bottles', label: 'Shrink-wrapped bottles', note: "Perth's shrink packing specialist", make: shrinkBottles },
] as const;
