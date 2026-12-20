import { walls } from "./world";
import { V } from "./art";
let map = document.createElement("canvas");
map.width = map.height = 360;
map.id = "radar";
map.title = "Bản đồ • M để phóng to hoặc thu nhỏ";
document.getElementById("ui")!.append(map);
let big = false;
export function sizeMap() {
  big = !big;
  map.classList.toggle("large", big);
}
map.onclick = sizeMap;
const c = map.getContext("2d")!;
export function radar(
  p: V,
  yaw: number,
  places: [number, number, string][],
  goal: number,
  targets: V[],
) {
  const k = big ? 2.43 : 5.4,
    X = (x: number) => 180 + (x - (big ? 0 : p.x)) * k,
    Y = (z: number) => 180 - (z - (big ? 57 : p.z)) * k;
  c.fillStyle = "#10292e";
  c.fillRect(0, 0, 360, 360);
  function rect(x: number, z: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(X(x - w / 2), Y(z + h / 2), w * k, h * k);
  }
  rect(0, 57, 76, 126, "#425b50");
  rect(0, 102, 76, 8, "#357587");
  rect(0, 57, 7, 126, "#96876c");
  rect(0, 103, 14, 11, "#b09770");
  rect(0, 37, 38, 4, "#96876c");
  for (let [x, z, w, h] of walls)
    if (w > 0) {
      rect(x, z, w * 2, h * 2, "#263539");
      if (w > 2 && h > 1) rect(x, z, w * 1.7, h * 1.55, "#795243");
    }
  function dot(x: number, y: number, r: number, col: string) {
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fillStyle = col;
    c.fill();
    c.strokeStyle = "#142835";
    c.lineWidth = 3;
    c.stroke();
  }
  c.textAlign = "center";
  c.font = big ? "bold 15px system-ui" : "bold 29px system-ui";
  places.forEach(([x, z, name], i) => {
    if (![1, 2, 3, 6, 8, 9].includes(i)) return;
    dot(X(x), Y(z), 6, "#d5f5dd");
    if (
      (!big && Y(z) > 74 && Math.abs(Y(z) - Y(p.z)) > 36) ||
      (big && [1, 2, 3, 6, 8, 9].includes(i))
    ) {
      c.strokeStyle = "#12292a";
      c.lineWidth = 4;
      c.fillStyle = "#f8ebd3";
      c.strokeText(i === 8 ? "Cầu" : name, X(x), Y(z) - 11);
      c.fillText(i === 8 ? "Cầu" : name, X(x), Y(z) - 11);
    }
  });
  for (let e of targets) dot(X(e.x), Y(e.z), 9, "#ff7760");
  if (goal >= 0) {
    const [x, z] = places[goal],
      dx = X(x) - 180,
      dy = Y(z) - 180,
      f = Math.min(1, 154 / Math.hypot(dx, dy));
    c.save();
    c.translate(180 + dx * f, 180 + dy * f);
    c.rotate(Math.PI / 4);
    c.fillStyle = "#ffce60";
    c.fillRect(-10, -10, 20, 20);
    c.strokeStyle = "#432614";
    c.lineWidth = 3;
    c.strokeRect(-10, -10, 20, 20);
    c.restore();
  }
  c.save();
  c.translate(X(p.x), Y(p.z));
  c.rotate(yaw);
  c.beginPath();
  c.moveTo(0, -21);
  c.lineTo(14, 14);
  c.lineTo(0, 8);
  c.lineTo(-14, 14);
  c.closePath();
  c.fillStyle = "#80fff0";
  c.fill();
  c.strokeStyle = "#001a27";
  c.lineWidth = 3;
  c.stroke();
  c.restore();
  c.fillStyle = "#ffe3a6";
  c.fillText("B", 180, 24);
}
