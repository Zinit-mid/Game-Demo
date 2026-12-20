import { player } from "./avatar";
import { engine, scene, cam, light, canvas, V } from "./art";
import { Color3, DirectionalLight } from "@babylonjs/core";
scene.clearColor.set(0, 0, 0, 0);
scene.fogMode = 0;
cam.fov = 0.54;
let rim = new DirectionalLight("Viền", new V(0.7, -0.25, 1), scene);
rim.diffuse = new Color3(0.56, 0.8, 1);
rim.intensity = 1.8;
let hero = player(),
  angle = 0.29,
  tilt = 0.03,
  distance = 4.85,
  y = 0.895,
  auto = false,
  walking = false,
  lamp = false,
  t = 0;
let msg = document.querySelector("#info")!;
const look = (a: number, h = 0.895, d = 4.85) => {
  angle = a;
  auto = false;
  y = h;
  distance = d;
  tilt = 0.03;
};
function button(name: string, fn: () => void, active?: () => boolean) {
  let b = document.createElement("button");
  b.innerText = name;
  b.onclick = () => {
    fn();
    refresh();
  };
  document.querySelector("div")!.append(b);
  if (active) updates.push(() => b.classList.toggle("on", active()));
}
let updates: (() => void)[] = [];
function refresh() {
  updates.forEach((f) => f());
}
button("Toàn thân", () => look(0.29));
button("Cận mặt", () => look(0.07, 1.686, 0.78));
button("Sau lưng", () => look(Math.PI));
button(
  "Xoay 360°",
  () => (auto = !auto),
  () => auto,
);
button(
  "Đi bộ",
  () => (walking = !walking),
  () => walking,
);
button(
  "Soi đèn",
  () => (lamp = !lamp),
  () => lamp,
);
let id = -1,
  x = 0,
  z = 0;
canvas.onpointerdown = (e) => {
  id = e.pointerId;
  canvas.setPointerCapture(id);
  x = e.clientX;
  z = e.clientY;
  auto = false;
  refresh();
};
canvas.onpointermove = (e) => {
  if (e.pointerId === id) {
    angle += (e.clientX - x) * 0.009;
    tilt = Math.max(-0.53, Math.min(0.63, tilt + (e.clientY - z) * 0.006));
    x = e.clientX;
    z = e.clientY;
  }
};
canvas.onpointerup = canvas.onpointercancel = () => (id = -1);
canvas.onwheel = (e) => {
  distance = Math.max(0.5, Math.min(6, distance * Math.exp(e.deltaY * 0.001)));
  y = Math.min(1.686, 0.895 + Math.max(0, 4.85 - distance) * 0.196);
};
window.onresize = () => engine.resize();
hero.ready
  .then(() => {
    msg.textContent = "Kéo để xoay  ·  Lăn chuột để thu phóng";
    engine.runRenderLoop(() => {
      let dt = Math.min(0.09, engine.getDeltaTime() / 1000);
      if (auto) angle += dt * 0.58;
      if (walking) t += dt * 5.7;
      hero.pose(t, +walking, 0, lamp, 0, 0);
      let d = distance * Math.max(1, (0.64 * canvas.height) / canvas.width);
      cam.position.set(Math.sin(angle) * d, y + d * tilt, Math.cos(angle) * d);
      cam.setTarget(new V(0, y, 0));
      light.position.copyFrom(hero.lamp.getAbsolutePosition());
      light.intensity = lamp ? 1.4 : 0.42;
      scene.render();
    });
  })
  .catch((e) => {
    msg.textContent = "Không nạp được mô hình. Hãy tải lại trang.";
    console.error(e);
  });
