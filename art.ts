import {
  Engine,
  Scene,
  FreeCamera,
  HemisphericLight,
  DirectionalLight,
  PointLight,
  Vector3 as V,
  Color3 as C,
  Color4,
  MeshBuilder as B,
  Mesh,
  StandardMaterial,
  TransformNode,
  DynamicTexture,
} from "@babylonjs/core";
export { V };
export const canvas = document.querySelector("canvas")!,
  engine = new Engine(canvas, true),
  scene = new Scene(engine),
  cam = new FreeCamera("vai", new V(0, 2, -5), scene);
cam.minZ = 0.06;
cam.fov = 0.96;
scene.clearColor = new Color4(0.61, 0.75, 0.78, 1);
scene.fogMode = 2;
scene.fogDensity = 0.023;
scene.fogColor = new C(0.54, 0.68, 0.72);
const sky = new HemisphericLight("mây", new V(0.3, 1, -0.3), scene);
sky.intensity = 1;
sky.groundColor = new C(0.34, 0.39, 0.48);
const sun = new DirectionalLight("trời", new V(-0.6, -1, -0.5), scene);
sun.intensity = 0.8;
export const light = new PointLight("đèn", new V(), scene);
light.diffuse = new C(1, 0.47, 0.12);
light.range = 5;
const mats = new Map<string, StandardMaterial>();
function paint(hex: string) {
  if (mats.has(hex)) return mats.get(hex)!;
  let m = new StandardMaterial(hex, scene);
  m.diffuseColor = C.FromHexString("#" + hex);
  m.specularColor = new C(0.045, 0.055, 0.062);
  if (["ffba54", "82fff2", "ff5436", "ffecaa"].includes(hex))
    m.emissiveColor = m.diffuseColor.scale(1.35);
  if (hex === "081423") m.alpha = 0.4;
  mats.set(hex, m);
  return m;
}
export function put<T extends TransformNode>(
  m: T,
  p: TransformNode | null,
  x: number,
  y: number,
  z: number,
) {
  m.parent = p;
  m.position.set(x, y, z);
  return m;
}
export const node = (p = null as TransformNode, x = 0, y = 0, z = 0) =>
  put(new TransformNode("pivot", scene), p, x, y, z);
export function shape(
  p: TransformNode,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  c: string,
  k = 0,
) {
  let m =
    k === 1
      ? B.CreateSphere("", { segments: w > 1 ? 2 : 6 }, scene)
      : k
        ? B.CreateCylinder(
            "",
            {
              tessellation: h > 1.9 ? 6 : 12,
              diameterTop: k / 10,
              diameterBottom: 1,
              height: 1,
            },
            scene,
          )
        : B.CreateBox("", {}, scene);
  m.scaling.set(w, h, d);
  m.material = paint(c);
  return put(m, p, x, y, z);
}
export const wood = "502e25",
  gold = "c18a43",
  ink = "142132",
  glow = "ffba54",
  aqua = "82fff2",
  red = "ff5436";
export function lantern(
  p: TransformNode,
  x: number,
  y: number,
  z: number,
  s = 1,
) {
  let n = node(p, x, y, z);
  n.scaling.setAll(s);
  shape(n, 0, 0, 0, 0.35, 0.49, 0.35, glow, 1);
  for (let a of [-1, 1]) shape(n, 0, a * 0.22, 0, 0.25, 0.06, 0.25, wood, 10);
  for (let i = 0; i < 6; i++)
    shape(
      n,
      0.17 * Math.sin(i * 1.047),
      0,
      0.17 * Math.cos(i * 1.047),
      0.018,
      0.4,
      0.018,
      gold,
    );
  shape(n, 0, -0.33, 0, 0.035, 0.2, 0.035, "ae3624");
  return n;
}
export function person(x: number, z: number, color = "285180", evil = false) {
  const root = node(null, x, 0, z),
    body = node(root, 0, 0.9, 0),
    hair = evil ? wood : "101626",
    skin = evil ? "754333" : "e6b995";
  shape(root, 0, 0.022, 0, 0.94, 0.022, 0.72, "081423", 1);
  shape(body, 0, 0.302, 0, 0.43, 0.55, 0.29, color, 13);
  shape(body, 0, -0.116, 0, 0.56, 0.45, 0.4, color, 7);
  shape(body, 0, -0.34, 0, 0.57, 0.032, 0.412, gold, 10);
  shape(body, 0, 0.082, 0, 0.454, 0.112, 0.33, wood, 10);
  shape(body, 0, 0.08, 0.17, 0.12, 0.09, 0.03, gold);
  shape(body, 0, 0.58, 0, 0.145, 0.16, 0.145, skin, 10);
  let head = node(body, 0, 0.78, 0);
  shape(head, 0, 0, 0, 0.31, 0.39, 0.298, skin, 1);
  shape(head, 0, 0.064, -0.046, 0.36, 0.39, 0.348, hair, 1);
  shape(head, 0, 0.256, -0.045, 0.177, 0.168, 0.183, hair, 1);
  shape(head, 0, 0.193, -0.04, 0.195, 0.042, 0.19, gold, 10);
  shape(head, 0, -0.039, 0.145, 0.039, 0.055, 0.043, skin, 1);
  shape(head, 0, -0.092, 0.127, 0.062, 0.012, 0.021, wood);
  let tail = shape(head, 0, -0.19, -0.17, 0.233, 0.71, 0.149, hair, 1);
  let arms = [],
    legs = [],
    hands = [],
    knees = [];
  for (let a of [-1, 1]) {
    shape(
      head,
      a * 0.065,
      0.004,
      0.138,
      0.056,
      0.023,
      0.018,
      evil ? red : ink,
      1,
    );
    shape(head, a * 0.135, -0.09, 0.056, 0.04, 0.34, 0.06, hair, 1);
    shape(
      body,
      a * 0.063,
      0.36,
      0.156,
      0.075,
      0.47,
      0.034,
      "d5cfad",
    ).rotation.z = -a * 0.46;
    shape(body, a * 0.105, 0.32, -0.143, 0.045, 0.5, 0.044, gold).rotation.z =
      -a * 0.45;
    let arm = node(body, a * 0.24, 0.49, 0),
      hand = node(arm, 0, -0.3, 0),
      leg = node(root, a * 0.121, 0.84, 0),
      knee = node(leg, 0, -0.391, 0);
    arms.push(arm);
    legs.push(leg);
    hands.push(hand);
    knees.push(knee);
    shape(arm, 0, -0.125, 0, 0.195, 0.39, 0.202, color, 9);
    shape(arm, 0, -0.025, 0, 0.211, 0.084, 0.23, gold, 1);
    shape(hand, 0, -0.11, 0, 0.142, 0.29, 0.15, ink, 12);
    shape(hand, 0, -0.22, 0, 0.16, 0.049, 0.17, gold, 10);
    shape(hand, 0, -0.307, 0, 0.116, 0.154, 0.136, skin, 1);
    shape(leg, 0, -0.2, 0, 0.182, 0.417, 0.21, ink, 12);
    shape(knee, 0, -0.169, 0, 0.144, 0.385, 0.157, hair, 12);
    shape(knee, 0, -0.377, 0.047, 0.168, 0.134, 0.31, hair, 1);
    shape(knee, 0, -0.045, 0, 0.185, 0.05, 0.191, wood, 10);
  }
  let sword = node(hands[1], 0, -0.31, 0);
  sword.rotation.x = 1.15;
  shape(
    sword,
    0,
    0.58,
    0,
    evil ? 0.25 : 0.071,
    1.12,
    evil ? 0.21 : 0.025,
    evil ? wood : "c3dfeb",
  );
  shape(sword, 0, 0.13, 0, 0.25, 0.05, 0.09, gold);
  shape(sword, 0, -0.045, 0, 0.052, 0.34, 0.05, wood, 10);
  shape(body, -0.205, -0.052, -0.385, 0.07, 0.08, 1, ink).rotation.x = -0.38;
  let lamp = lantern(hands[0], 0, -0.52, 0, 0.59);
  lamp.setEnabled(!evil);
  return {
    root,
    body,
    lamp,
    pose(
      t: number,
      run: number,
      swing: number,
      lit: boolean,
      roll: number,
      jump: number,
    ) {
      let wave = Math.sin(t),
        lift = Math.sin(swing * Math.PI);
      body.position.y =
        0.9 + 0.038 * Math.abs(wave) * run + 0.009 * Math.sin(t * 0.45);
      body.rotation.set(
        run * 0.135 + roll * 0.95,
        lift * 1.47 - 0.2 * wave * run,
        -roll * 0.23,
      );
      tail.rotation.x = 0.19 + run * 0.39 + 0.1 * wave;
      legs.forEach((l, i) => {
        let a = i ? 1 : -1;
        l.rotation.x = a * wave * run * 0.64 + jump * a * 0.4 + 0.47 * roll;
        knees[i].rotation.x =
          -Math.max(0, a * Math.cos(t)) * 0.85 * run - roll * 0.85;
        arms[i].rotation.z = a * 0.205;
        arms[i].rotation.x =
          -a * wave * run * 0.52 + (i ? lift * 1.86 : lit ? 1.09 : 0);
        hands[i].rotation.x = 0.25 + (i ? lift * 0.62 : lit ? 0.44 : 0);
      });
      lamp.rotation.x = -arms[0].rotation.x - hands[0].rotation.x;
      sword.rotation.x = 1.32 - lift * 2.12;
    },
  };
}
export function batch() {
  for (let m of mats.values()) {
    let list = scene.meshes.filter(
      (o) => o.material === m && o instanceof Mesh,
    ) as Mesh[];
    const groups = new Map<number, Mesh[]>();
    for (const mesh of list) {
      const pos = mesh.computeWorldMatrix(true).getTranslation();
      const k =
        list.length > 100 ? Math.floor(pos.z / 24) * 10 + Math.sign(pos.x) : 0;
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(mesh);
    }
    for (const group of groups.values()) {
      if (group.length < 2) continue;
      const merged = Mesh.MergeMeshes(group, true, true);
      merged?.freezeWorldMatrix();
      if (merged && list.length > 100) merged.addLODLevel(55, null);
    }
  }
}
export function paving() {
  let m = paint("455558"),
    tex = new DynamicTexture("đá", 1024, scene, true),
    g = tex.getContext();
  g.fillStyle = "#27343a";
  g.fillRect(0, 0, 1024, 1024);
  for (let j = 0; j < 16; j++)
    for (let i = -1; i < 8; i++) {
      let x = i * 128 + (j % 2) * 64,
        y = j * 64,
        n = 104 + Math.random() * 45;
      g.fillStyle = "rgb(" + n + "," + (n + 10) + "," + (n + 12) + ")";
      g.fillRect(x + 1, y + 1, 126, 62);
      g.fillStyle = "#ffffff33";
      g.fillRect(x + 3, y + 2, 121, 2);
    }
  for (let i = 0; i < 70000; i++) {
    g.fillStyle = i % 2 ? "#e8ffff18" : "#0c272e30";
    g.fillRect(
      Math.random() * 1024,
      Math.random() * 1024,
      Math.random() * 9,
      3,
    );
  }
  tex.wrapU = tex.wrapV = 1;
  tex.update();
  tex.uScale = 13;
  tex.vScale = 19;
  tex.anisotropicFilteringLevel = 4;
  m.diffuseColor = new C(0.43, 0.53, 0.56);
  m.diffuseTexture = tex;
  m.specularColor = new C(0.21, 0.25, 0.29);
  m.specularPower = 18;
}
export function rain() {
  let a = [];
  for (let i = 0; i < 520; i++) {
    let v = new V(
      Math.random() * 28 - 14,
      Math.random() * 12,
      Math.random() * 28 - 14,
    );
    a.push([v, v.add(new V(0.05, -0.29, 0))]);
  }
  let r = B.CreateLineSystem("mưa", { lines: a }, scene);
  r.color = new C(0.78, 0.89, 0.96);
  r.alpha = 0.35;
  return r;
}
