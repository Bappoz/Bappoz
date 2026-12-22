// y is height above the board. Each vertex also carries an assembly layer.
const alloy = 0,
  graphite = 1,
  crystal = 2,
  ceramic = 3,
  copper = 4,
  ink = 5,
  lens = 6,
  light = 7,
  silicon = 8,
  rubber = 9;
export function geometry(lab: boolean) {
  const data: number[] = [];
  const tau = Math.PI * 2;
  function plate(
    layer: number,
    material: number,
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
    h: number,
    r: number,
    b: number,
    steps = 8,
    angle = 0,
  ) {
    const ca = Math.cos(angle),
      sa = Math.sin(angle);
    const ring = (lift: number, shrink: number, ny: number, slope: number) => {
      const row: number[][] = [];
      for (let i = 0; i < 4; i++) {
        const cx = (i === 0 || i === 3 ? 1 : -1) * (w / 2 - r);
        const cz = (i < 2 ? 1 : -1) * (d / 2 - r);
        for (let j = 0; j <= steps; j++) {
          const a = (tau / 4) * (i + j / steps),
            c = Math.cos(a),
            s = Math.sin(a);
          const dx = cx + (r - shrink) * c,
            dz = cz + (r - shrink) * s;
          row.push([
            x + ca * dx - sa * dz,
            y + lift,
            z + sa * dx + ca * dz,
            (ca * c - sa * s) * slope,
            ny,
            (sa * c + ca * s) * slope,
            layer,
            material,
            dx / w,
            dz / d,
          ]);
        }
      }
      return row;
    };
    let prev: number[][] = [];
    const strip = (row: number[][]) => {
      if (prev.length)
        row.forEach((v, i) => {
          const j = (i + 1) % row.length;
          data.push(...prev[i], ...v, ...prev[j], ...v, ...row[j], ...prev[j]);
        });
      prev = row;
    };
    const segments = b > 0 ? Math.min(steps, 5) : 1;
    for (const side of [-1, 1]) {
      for (let j = 0; j <= segments; j++) {
        const a = ((side === -1 ? 1 - j / segments : j / segments) * tau) / 4;
        strip(
          ring(
            side * (h / 2 - b + b * Math.sin(a)),
            b * (1 - Math.cos(a)),
            side * Math.sin(a),
            Math.cos(a),
          ),
        );
        if ((side < 0 && j === 0) || (side > 0 && j === segments)) {
          const center = [
            x,
            y + (side * h) / 2,
            z,
            0,
            side,
            0,
            layer,
            material,
            0,
            0,
          ];
          prev.forEach((v, i) =>
            data.push(...v, ...center, ...prev[(i + 1) % prev.length]),
          );
        }
      }
    }
  }
  function disc(
    l: number,
    m: number,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    b = 0.004,
    steps = 14,
  ) {
    plate(
      l,
      m,
      x,
      y,
      z,
      2 * r,
      2 * r,
      h,
      r,
      Math.min(r * 0.5, h * 0.45, b),
      steps,
    );
  }
  function screw(l: number, x: number, y: number, z: number) {
    disc(l, ink, x, y, z, 0.059, 0.012, 0.002, 5);
    disc(l, alloy, x, y + 0.009, z, 0.046, 0.016, 0.005, 6);
    disc(l, graphite, x, y + 0.018, z, 0.023, 0.003, 0, 1);
  }
  // Milled titanium tray and a recessed logic board
  plate(-1, alloy, 0, -0.235, 0, 2.45, 2.45, 0.21, 0.46, 0.079, 16);
  plate(-1, graphite, 0, -0.123, 0, 2.25, 2.25, 0.04, 0.38, 0.016);
  for (const i of [-1, 1])
    for (const j of [-1, 1]) screw(-1, 0.86 * i, -0.102, 0.86 * j);
  plate(-1, rubber, 0, -0.097, 0, 1.54, 1.54, 0.02, 0.28, 0.009);
  for (let i = -4; i <= 4; i++)
    plate(
      -1,
      graphite,
      i * 0.14,
      -0.082,
      0,
      0.072,
      1.22,
      0.016,
      0.034,
      0.006,
      4,
    );
  plate(0, silicon, 0, -0.036, 0, 2.28, 2.28, 0.117, 0.38, 0.036);
  plate(0, graphite, 0, 0.038, 0, 2.14, 2.14, 0.035, 0.31, 0.012);
  for (const i of [-1, 1])
    for (const j of [-1, 1]) screw(0, 0.878 * i, 0.059, 0.878 * j);
  for (let i = 0; i < 23; i++) {
    const p = (i - 11) * 0.061;
    for (const side of [-1, 1]) {
      plate(0, copper, p, 0.059, side * 0.83, 0.024, 0.39, 0.006, 0.004, 0, 1);
      plate(0, copper, side * 0.83, 0.059, p, 0.39, 0.024, 0.006, 0.004, 0, 1);
      plate(0, alloy, p, -0.034, side * 1.14, 0.028, 0.008, 0.058, 0.003, 0, 1);
      plate(0, alloy, side * 1.14, -0.034, p, 0.008, 0.028, 0.058, 0.003, 0, 1);
    }
  }
  plate(0, alloy, 0, 0.088, 0, 1.39, 1.39, 0.068, 0.1, 0.018);
  plate(0, lens, 0, 0.134, 0, 1.12, 1.12, 0.028, 0.06, 0.012);
  if (!lab) {
    // Laminated optical core, polished rim, ceramic lid
    plate(1, crystal, 0, 0.224, 0, 2.38, 2.38, 0.136, 0.445, 0.046, 16);
    plate(1, light, 0, 0.299, 0, 2.32, 2.32, 0.016, 0.41, 0.006, 12);
    plate(2, alloy, 0, 0.422, 0, 2.46, 2.46, 0.216, 0.46, 0.075, 18);
    plate(2, ceramic, 0, 0.536, 0, 2.34, 2.34, 0.028, 0.406, 0.013, 18);
    // A geometric LZ ligature, inlaid in the lid
    function mark(x: number, z: number, w: number, d: number, a = 0) {
      plate(2, ink, x, 0.556, z, w, d, 0.012, 0.008, 0.002, 2, a);
    }
    mark(-0.56, 0, 0.165, 0.86);
    mark(-0.408, 0.35, 0.46, 0.16);
    mark(0.278, -0.35, 0.725, 0.16);
    mark(0.278, 0.35, 0.725, 0.16);
    mark(0.278, 0, 0.855, 0.164, -0.929);
    for (let i = 0; i < 3; i++)
      disc(
        2,
        i === 0 ? light : alloy,
        -0.12 + i * 0.12,
        0.552,
        0.884,
        0.022,
        0.005,
      );
  } else {
    // A camera module. Each annulus has a separate optical or mechanical role.
    plate(1, graphite, 0, 0.212, 0, 1.94, 1.94, 0.12, 0.36, 0.05, 12);
    disc(1, alloy, 0, 0.298, 0, 0.935, 0.132, 0.039, 26);
    disc(1, rubber, 0, 0.434, 0, 0.87, 0.22, 0.034, 24);
    for (let i = 0; i < 112; i++) {
      const a = (i * tau) / 112;
      plate(
        1,
        graphite,
        0.87 * Math.cos(a),
        0.436,
        0.87 * Math.sin(a),
        0.022,
        0.031,
        0.162,
        0.007,
        0.004,
        2,
        a,
      );
    }
    disc(1, copper, 0, 0.548, 0, 0.871, 0.029);
    disc(1, ink, 0, 0.562, 0, 0.845, 0.011);
    disc(1, alloy, 0, 0.568, 0, 0.618, 0.012);
    disc(1, lens, 0, 0.576, 0, 0.588, 0.01);
    disc(2, graphite, 0, 0.645, 0, 0.91, 0.158, 0.045, 26);
    disc(2, alloy, 0, 0.718, 0, 0.827, 0.052, 0.022, 24);
    disc(2, ink, 0, 0.733, 0, 0.79, 0.055, 0.018, 24);
    for (let i = 0; i < 8; i++)
      disc(
        2,
        i % 2 ? ink : graphite,
        0,
        0.765 + i * 0.007,
        0,
        0.72 - 0.026 * i,
        0.022,
        0.008,
        24,
      );
    disc(2, lens, 0, 0.784, 0, 0.53, 0.155, 0.068, 30);
  }
  return new Float32Array(data);
}
