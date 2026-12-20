import {
  node,
  shape as s,
  wood,
  gold,
  ink,
  lantern,
  batch,
  paving,
  glow,
  aqua,
  red,
} from "./art";
export const walls: number[][] = [];
function wall(x: number, z: number, w: number, d: number) {
  walls.push([x, z, w / 2, d / 2]);
}
export function blocked(x: number, z: number, r = 0.34) {
  return (
    Math.abs(x) > 38 - r ||
    z < -6 + r ||
    z > 120 - r ||
    walls.some(
      ([a, b, w, d]) => Math.abs(x - a) < w + r && Math.abs(z - b) < d + r,
    )
  );
}
export function clear(x: number, z: number, X: number, Z: number) {
  let n = Math.ceil(Math.hypot(X - x, Z - z) * 5);
  for (let i = 1; i < n; i++)
    if (blocked(x + ((X - x) * i) / n, z + ((Z - z) * i) / n, 0.03))
      return false;
  return true;
}
let stone = "687475",
  tile = "243c49",
  rust = "872f20";
function roof(x: number, y: number, z: number, w: number, d: number) {
  for (let j = -1; j <= 1; j++) {
    let a = (j * w) / 3,
      h = y + j * j * 0.17;
    for (let k of [-1, 1]) {
      let r = node(null, x + a, h, z + (k * d) / 4);
      r.rotation.z = j * 0.14;
      r.rotation.x = k * 0.38;
      s(r, 0, 0, 0, w / 3 + 0.12, 0.22, d * 0.56, tile);
      s(r, 0, -0.15, k * d * 0.245, w / 3 + 0.1, 0.21, 0.18, wood);
      s(r, 0, -0.13, k * d * 0.27, w / 3 + 0.12, 0.041, 0.065, gold);
      for (let i = 0; i < w * 1.8; i++)
        s(
          r,
          -w / 6 + i * 0.19,
          0.12,
          0,
          0.086,
          d * 0.565,
          0.086,
          "435961",
          10,
        ).rotation.x = 1.57;
    }
    s(null, x + a, h + d * 0.102, z, w / 3 + 0.2, 0.31, 0.32, ink).rotation.z =
      j * 0.14;
  }
}
function gate(x: number, z: number) {
  for (let k of [-1, 1]) {
    let a = x + k * 3.6;
    wall(a, z, 0.55, 0.55);
    s(null, a, 2, z, 0.47, 4, 0.47, rust, 10);
    for (let y of [0.43, 3.3, 3.72]) s(null, a, y, z, 0.6, 0.16, 0.6, gold, 10);
    s(null, a, 0.22, z, 0.84, 0.45, 0.84, stone);
    s(null, a - k * 0.58, 3.36, z, 0.19, 1.68, 0.23, wood).rotation.z =
      -k * 0.85;
    lantern(null, a - k * 0.62, 2.64, z - 0.28, 1.65);
  }
  s(null, x, 3.88, z, 9.8, 0.4, 0.5, wood);
  s(null, x, 3.52, z, 2.3, 0.82, 0.19, gold);
  s(null, x, 3.52, z - 0.06, 2.19, 0.73, 0.19, ink);
  for (let i = -1; i <= 1; i++)
    s(null, x + i * 0.5, 3.52, z - 0.17, 0.24, 0.24, 0.03, gold).rotation.z =
      0.785;
  roof(x, 4.49, z, 11, 3.3);
}
function house(x: number, z: number) {
  wall(x, z, 9, 7);
  s(null, x, 1.69, z, 9, 3.38, 7, "af9980");
  s(null, x, 0.38, z, 9.2, 0.76, 7.2, stone);
  for (let a of [-1, 1]) {
    for (let j = -2; j <= 2; j++) {
      s(null, x + j * 2, 1.8, z + a * 3.55, 0.23, 3.6, 0.24, wood);
      s(
        null,
        x + j * 2.25,
        1.8,
        z + a * 3.59,
        1.43,
        j ? 1.35 : 3,
        0.12,
        "382621",
      );
      if (j) {
        s(null, x + j * 2.25, 1.8, z + a * 3.63, 1.25, 1.18, 0.08, "c17b42");
        for (let k = -2; k <= 2; k++)
          s(
            null,
            x + j * 2.25 + k * 0.23,
            1.8,
            z + a * 3.69,
            0.054,
            1.24,
            0.06,
            wood,
          );
      }
    }
    for (let y of [0.9, 2.61, 3.15])
      s(null, x, y, z + a * 3.62, 9.26, 0.15, 0.19, wood);
    lantern(null, x + a * 1.4, 2.36, z - 4, 1.35);
  }
  roof(x, 4.5, z, 11, 9.2);
}
export function world() {
  s(null, 0, -0.18, 57, 104, 0.34, 157, "455558");
  paving();
  for (let i = 0; i < 42; i++) {
    let a = i * 2.4;
    s(
      null,
      Math.sin(a) * 83,
      -8,
      56 + Math.cos(a) * 107,
      30 + Math.random() * 24,
      45 + Math.random() * 65,
      38,
      "425968",
      2,
    ).rotation.z = 0.28 * Math.sin(i);
  }
  gate(0, 3);
  gate(0, 89);
  gate(0, 119);
  for (let k of [-1, 1]) {
    for (let z of [11, 25, 41, 56, 74, 88, 109])
      house(k * (z === 11 ? 11 : z === 25 ? 16 : 29), z);
    for (let i = 0; i < 120; i++) {
      let x = k * (34 + Math.random() * 6),
        z = Math.random() * 125;
      if (i < 42) {
        x = k * (7 + Math.random() * 4);
        z = 50 + Math.random() * 30;
      }
      let n = node(null, x, 0, z),
        h = 6 + Math.random() * 8;
      n.rotation.z = Math.random() * 0.35 - 0.175;
      s(n, 0, h / 2, 0, 0.14, h, 0.14, "36594a", 7);
      for (let j = 0; j < 6; j++) {
        let y = h * (0.43 + j * 0.1);
        s(n, 0, y, 0, 0.156, 0.06, 0.156, "79805b", 10);
        s(
          n,
          j % 2 ? 0.68 : -0.65,
          y + 0.4,
          0,
          2.17,
          0.26,
          1.22,
          j % 2 ? "2c544c" : "49715a",
          1,
        ).rotation.z = j % 2 ? 0.49 : -0.49;
      }
    }
  }
  house(-17, 39);
  house(18, 46);
  for (let k of [-1, 1]) {
    s(null, 4 + k, 1.4, 24, 0.18, 2.8, 0.18, wood);
    s(null, 4 + k * 0.5, 1.97, 24, 1.1, 0.18, 0.18, wood);
  }
  roof(4, 3.12, 24, 4, 2.85);
  wall(4, 24, 2.8, 2.8);
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 16; i++) {
      let a = ((i + j * 0.5) * Math.PI) / 8;
      s(
        null,
        4 + Math.sin(a) * 1.16,
        0.13 + j * 0.25,
        24 + 1.16 * Math.cos(a),
        0.5,
        0.24,
        0.37,
        j % 2 ? stone : "546162",
      ).rotation.y = a;
    }
  s(null, 4, 0.78, 24, 2, 0.05, 2, "163e4f", 10);
  s(null, 4, 1.5, 24, 0.05, 1.3, 0.05, gold);
  for (let i = 0; i < 6; i++)
    s(null, 17, 0.12 + i * 0.21, 41, 4, 0.2, 0.82, wood);
  function cart(x: number, z: number) {
    wall(x, z, 2.6, 1.6);
    s(null, x, 0.86, z, 2.6, 0.97, 1.5, wood);
    for (let a of [-1, 1]) {
      s(null, x + a * 0.82, 0.5, z - 0.8, 1, 0.14, 1, ink, 10).rotation.x =
        1.57;
      s(null, x + a * 0.6, 1.48, z, 0.76, 0.72, 0.84, "b59365", 1);
      s(null, x + a * 0.6, 1.55, z - 0.42, 0.24, 0.43, 0.04, "f1d7a8");
    }
  }
  cart(-4, 9);
  cart(1, 73);
  for (let k of [-1, 1]) {
    let x = k * 21;
    for (let [a, w] of k === 1
      ? [[21, 34]]
      : [
          [-7, 6],
          [-26, 24],
        ]) {
      wall(a, 51, w, 1);
      s(null, a, 1.36, 51, w, 2.72, 1, "80776c");
      s(null, a, 2.8, 51, w + 0.35, 0.31, 1.52, tile);
    }
    for (let i = 0; i < 18; i++) {
      let a = k * (i * 2.36 + 4.5);
      s(null, a, 0.93, 120, 2.34, 1.86, 0.42, "49555a");
      s(null, a, 1.94, 120, 2.47, 0.24, 0.65, tile);
      s(null, a, 1.22, 120, 0.26, 2.44, 0.66, wood);
      s(null, a, 1.2, 124 + (i % 4), 5, 6 + Math.sin(i) * 3, 6, "465755", 1);
    }
    wall(k * 21, 83, 34, 1);
    s(null, k * 21, 0.68, 83, 34, 1.36, 0.45, wood);
    s(null, k * 23, 0.012, 102, 30, 0.04, 8, "30747d");
    for (let i = -8; i <= 8; i++) {
      s(null, k * 7, 0.73, 102 + i * 0.58, 0.19, 1.46, 0.19, rust);
      s(null, 0, 0.04, 102 + i * 0.58, 14, 0.1, 0.56, wood);
    }
    s(null, k * 7, 1.42, 102, 0.22, 0.18, 10, wood);
    s(null, k * 5, 1, 110, 0.46, 2, 0.46, wood, 10);
    s(null, k * 5, 1.65, 110, 0.54, 0.33, 0.54, red, 10);
  }
  lantern(null, 2, 1.6, 87, 2);
  s(null, 2, 0.8, 87, 0.14, 1.6, 0.14, wood);
  // Bờ tre, tán phong và những dải đá sẫm quanh đường làng.
  for (let [x, z] of [
    [-9, 17],
    [12, 34],
    [-12, 28],
    [-20, 50],
    [16, 90],
    [-13, 114],
    [15, 116],
    [-16, 68],
  ]) {
    wall(x, z, 1, 1);
    let trunk = node(null, x, 0, z);
    s(trunk, 0.45, 2.4, 0, 0.76, 5.4, 0.7, "382e29", 5).rotation.z = -0.21;
    for (let j = 0; j < 7; j++) {
      let a = j * 2.4,
        n = node(trunk, 0.94, 3.25 + j * 0.26, 0);
      n.rotation.y = a;
      s(n, 1, 1, 0, 0.24, 3.25, 0.27, "382e29", 4).rotation.z = -0.89;
      for (let i = 0; i < 5; i++)
        s(
          n,
          1.5 + i * 0.38,
          1.7 + Math.sin(i * 4) * 0.38,
          Math.cos(i * 3.6) * 0.9,
          3.1,
          0.95,
          2.35,
          (j + i) % 3 === 0 ? "9e4332" : i % 2 ? "753127" : "b85a34",
          1,
        );
    }
    for (let j = 0; j < 26; j++)
      s(
        trunk,
        Math.sin(j * 7) * 4,
        0.014,
        Math.cos(j * 3.78) * 4,
        0.18,
        0.018,
        0.082,
        "b85a34",
        1,
      ).rotation.y = j;
  }
  for (let z of [8, 22, 36, 58, 73, 91, 108])
    for (let a of [-1, 1]) {
      for (let j = 0; j < 12; j++)
        s(
          null,
          a * (32 + Math.cos(j) * 3),
          0.4,
          z + j,
          4,
          2 + Math.sin(j),
          3,
          "566365",
          1,
        );
    }
  for (let a of [-1, 1]) {
    for (let j = 0; j < 17; j++) {
      let z = 7 + j * 2.5;
      s(null, a * 3.5, 0.002, z, 0.19, 0.023, 2.46, stone);
      s(null, a * 3.83, 0.004, z, 0.32, 0.022, 2.48, "253740");
    }
    for (let z of [16, 32, 47, 64, 79, 94]) {
      let x = a * 5.65;
      s(null, x, 0.84, z, 0.19, 1.77, 0.19, wood, 10);
      s(null, x, 0.19, z, 0.55, 0.39, 0.55, stone);
      lantern(null, x, 1.78, z, 1.22);
      s(null, x, 2.14, z, 0.78, 0.18, 0.78, tile, 4);
    }
  }
  batch();
  let pin = node(null, -2.14, 2.68, 2.6);
  for (let j = 0; j < 4; j++) {
    let n = node(pin);
    n.rotation.z = j * 1.57;
    s(n, 0.08, 0.16, 0, 0.18, 0.29, 0.045, j % 2 ? red : glow).rotation.z =
      0.42;
  }
  let plank = s(null, 0, 1.27, 51, 8, 2.54, 0.48, wood),
    seal = s(null, 0, 1.03, 83, 8, 2.06, 0.4, rust);
  let shortcut = s(null, -12, 1.35, 51, 4, 2.7, 0.5, wood);
  walls.push([-12, 51, 2, 0.3], [0, 51, 4, 0.26], [0, 83, 4, 0.23]);
  return { pin, plank, seal, shortcut };
}
