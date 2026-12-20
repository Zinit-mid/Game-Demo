import { player } from "./avatar";
import { radar, sizeMap } from "./map";
import {
  engine,
  cam,
  scene,
  V,
  person,
  light,
  rain,
  shape,
  node,
  lantern,
  glow,
  aqua,
  red,
  wood,
  canvas,
} from "./art";
import { world, blocked, clear, walls } from "./world";
import {
  read,
  write,
  fresh,
  ready,
  combo,
  duration,
  clue,
  result,
  hurtBoss,
  key,
} from "./story";
import { sound, mute, tone, knocks } from "./audio";
const $ = (id: string) => document.getElementById(id)!,
  menu = $("menu"),
  ui = $("ui"),
  keys = new Set<string>();
const map = world(),
  hero = player(),
  p = hero.root.position,
  ta = person(-2, 8, "883748"),
  lu = person(-5, 99, "427364"),
  drops = rain();
ta.root.rotation.y = lu.root.rotation.y = Math.PI;
const trace = [
  shape(null, 4, 1.02, 22.78, 1.06, 0.081, 0.08, aqua),
  shape(null, 17, 0.04, 40, 1.46, 0.03, 0.28, aqua),
];
const nail = shape(null, -5, 1, 98, 0.17, 0.64, 0.17, red, 10);
const spots: [[number, number, string], ...[number, number, string][]] = [
  [-2, 8, "Tạ Nghi"],
  [4, 22.4, "Giếng"],
  [17, 40, "Xưởng"],
  [-17, 34, "Bếp"],
  [0, 50, "Ván chắn"],
  [0, 82, "Chốt"],
  [2, 87, "Điểm nghỉ"],
  [-5, 98, "Gõ đáp"],
  [0, 108, "Dấu tay"],
  [-4, 8, "Xe cứu hộ"],
];
let marks = spots.map(([x, z], i) =>
  shape(null, x, i === 0 ? 2.3 : 1.45, z, 0.22, 0.22, 0.22, glow),
);
let s = fresh(),
  playing = false,
  started = false,
  yaw = 0,
  pitch = 0.21,
  time = 0,
  walk = 0,
  jump = 0,
  lit = false,
  lock = false,
  notice = "",
  until = 0,
  stickX = 0,
  stickY = 0,
  nearWell = false,
  nearBridge = false;
let settings = { vol: 0.55, scale: 1, quality: 1, sens: 0.005 };
try {
  Object.assign(settings, JSON.parse(localStorage.getItem("mieuOpts") || "{}"));
} catch {}
function apply() {
  document.body.style.fontSize = 16 * settings.scale + "px";
  engine.setHardwareScalingLevel(settings.quality);
  engine.resize();
}
apply();
window.onresize = () => engine.resize();
const dist = (x: number, z: number) => Math.hypot(x - p.x, z - p.z),
  at = (i: number) => dist(spots[i][0], spots[i][1]),
  angle = (x: number, z: number) => Math.atan2(x - p.x, z - p.z);
function msg(t: string, d = 3) {
  notice = t;
  until = time + d;
}
function save() {
  try {
    write(s);
  } catch {
    $("warn").innerText =
      "Không thể lưu. Hãy kiểm tra quyền lưu trữ hoặc dung lượng.";
  }
}
function resetInput() {
  keys.clear();
  stickX = stickY = 0;
  drag = -1;
}
type Option = [string, () => void];
function panel(html: string, opts: Option[], title = false) {
  playing = false;
  resetInput();
  mute();
  ui.hidden = true;
  menu.hidden = false;
  menu.innerHTML = title
    ? "<section>" + html + "</section>"
    : "<article>" + html + "</article>";
  for (let [label, fn] of opts) {
    let b = document.createElement("button");
    b.textContent = label;
    b.onclick = fn;
    menu.firstElementChild.append(b);
  }
}
function resume() {
  menu.hidden = true;
  ui.hidden = false;
  playing = started = true;
  sound(settings.vol);
  resetInput();
}
function home() {
  started = false;
  p.set(0, 0, 0);
  yaw = 0;
  pitch = 0.14;
  s = fresh();
  sync();
  lit = false;
  attack = flash = travel = 0;
  foes.forEach((e) => e.warn.setEnabled(false));
  let a = read(),
    opts: Option[] = [];
  try {
    if (localStorage.getItem(key) && !a)
      $("warn").innerText =
        "Dữ liệu lưu hỏng hoặc khác phiên bản. Chơi mới sẽ thay bản cũ.";
  } catch {
    $("warn").innerText = "Trình duyệt chặn lưu tiến độ.";
  }
  if (a) opts.push(["Tiếp tục • " + a.name, () => start(a)]);
  opts.push(
    [
      "Bắt đầu",
      () => {
        let v = ($("name") as HTMLInputElement).value.trim() || "An";
        if (!/^[\p{L}\p{M} 0-9]{1,16}$/u.test(v)) {
          alert("Dùng tối đa 16 chữ hoặc số.");
          return;
        }
        let launch = () => {
          start(fresh(v));
          save();
        };
        let exists = !!a;
        try {
          exists ||= !!localStorage.getItem(key);
        } catch {}
        if (exists)
          panel("<h2>Thay tiến độ hiện tại?</h2>", [
            ["Chơi mới", launch],
            ["Quay lại", home],
          ]);
        else launch();
      },
    ],
    ["Thiết lập", options],
  );
  panel(
    '<small>THANH VÂN  ／  HỒI I</small><h1>Dư Âm<br>Thảo Miếu</h1><p>Tiếng gõ dưới cầu</p><label>Tên đệ tử <input id="name" size="10" maxlength="16" value="An"></label><p></p>',
    opts,
    true,
  );
}
function options() {
  panel(
    "<h2>Thiết lập</h2>" +
      [
        ["vol", "Âm lượng", 0, 1, 0.05],
        ["scale", "Cỡ chữ", 1, 1.5, 0.25],
        ["quality", "Đồ họa • Cao → Thấp", 1, 2, 0.5],
        ["sens", "Độ nhạy", 0.002, 0.012, 0.001],
      ]
        .map(
          ([k, l, min, max, step]) =>
            "<p>" +
            l +
            ' <input type="range" id="' +
            k +
            '" min="' +
            min +
            '" max="' +
            max +
            '" step="' +
            step +
            '" value="' +
            settings[k] +
            '"></p>',
        )
        .join(""),
    [["Quay lại", started ? pause : home]],
  );
  for (let k in settings)
    $(k).oninput = () => {
      settings[k] = Number(($(k) as HTMLInputElement).value);
      apply();
      try {
        localStorage.setItem("mieuOpts", JSON.stringify(settings));
      } catch {}
    };
}
function pause() {
  panel(
    "<h2>Tạm dừng</h2>WASD di chuyển · Shift chạy · Space nhảy · Kéo chuột phải để nhìn · Tab khóa địch · Chuột trái chém · C né · R kiếm khí · Q đèn · E tương tác · 1 thuốc · J nhật ký",
    [
      ["Tiếp tục", resume],
      ["Thiết lập", options],
      ["Về tiêu đề", home],
    ],
  );
}
function journal() {
  panel(
    "<h2>Nhật ký của " +
      s.name +
      "</h2><b>Việc cần làm</b><p>" +
      goal() +
      "</p><b>Manh mối</b><p>" +
      clue.filter((_, i) => [s.well, s.shop, s.note][i]).join("<br>") +
      "</p><b>Chuyện đã qua</b><p>Sổ cứu hộ • Trương Tiểu Phàm và Lâm Kinh Vũ đã được đưa lên Thanh Vân. Hai túi di vật còn trên xe.</p><p>Đội thắp đèn • " +
      (s.rescue ? "Đã cứu Lục Tầm. " : "Sáu người, chỉ năm dấu tay. ") +
      (s.win ? "Khôi đã tan. Thảm án vẫn là điều bí ẩn. " : "") +
      result[s.choice] +
      "</p>",
    [["Tiếp tục", resume]],
  );
}
function talk(t: string) {
  panel(t, [["Tiếp tục", resume]]);
}
function goal() {
  if (s.choice)
    return s.end ? "Tự do thăm lại làng" : "Trở về xe cứu hộ ở cổng";
  if (s.win) return "Gặp Tạ Nghi ở sân cầu";
  if (s.rescue)
    return shield() ? "Q • Soi từng nút đỏ ở hai cọc" : "Hạ Khôi Gác Cầu";
  if (s.reply)
    return s.nail ? "E • Cắt dây cứu Lục Tầm" : "Q • Soi đinh buộc chỉ đỏ";
  if (s.rest) return "Theo ba tiếng gõ đến mé trái cầu";
  if (s.dead.every(Boolean)) return "Mở chốt rồi nghỉ cạnh đèn";
  if (s.open) return "Dẹp ngõ tre • " + s.dead.filter(Boolean).length + "/3";
  if (ready(s)) return "Dùng dây kéo ván chắn ở ngõ tre";
  return (
    "Lần dấu Lục Tầm • " +
    (+s.well + +s.shop) +
    "/2 · " +
    (s.well ? "Xưởng bên phải" : s.shop ? "Giếng" : "Giếng hoặc xưởng")
  );
}
function sync() {
  trace[0].setEnabled(s.well);
  trace[1].setEnabled(s.shop);
  nail.setEnabled(!s.rescue);
  map.shortcut.setEnabled(!s.rest);
  walls.at(-3)[2] = s.rest ? -2 : 2;
  map.plank.setEnabled(!s.open);
  map.seal.setEnabled(!s.rest);
  walls.at(-2)[2] = s.open ? -2 : 4;
  walls.at(-1)[2] = s.rest ? -2 : 4;
  ta.root.position.set(s.win ? 2 : -2, 0, s.win ? 108 : 8);
  lu.root.setEnabled(s.choice !== 1);
  lu.root.position.set(
    s.rescue ? -6 : -5,
    s.rescue ? 0 : -0.48,
    s.rescue ? 108 : 99,
  );
  map.pin.position.set(
    ...((s.choice === 2 ? [-3, 2.7, 88.6] : [-2.14, 2.68, 2.6]) as [
      number,
      number,
      number,
    ]),
  );
  marks.forEach((m, i) =>
    m.setEnabled(
      [
        !s.met,
        !s.well,
        !s.shop,
        !s.note,
        ready(s) && !s.open,
        s.dead.every(Boolean) && !s.rest,
        s.rest,
        !s.rescue,
        s.win && !s.choice,
        !!s.choice,
      ][i],
    ),
  );
  foes.forEach((e, i) =>
    e.root.setEnabled(i === 3 ? s.rescue && !s.win : !s.dead[i]),
  );
}
function interact(q = false) {
  if (q)
    lit =
      !lit ||
      (at(1) < 6 && !s.well) ||
      (at(2) < 5 && !s.shop) ||
      (at(7) < 5 && s.reply && !s.nail);
  if (q && !lit) return;
  if (q && (at(1) < 6 || at(2) < 5)) {
    let w = at(1) < 6;
    if (w) {
      s.well = true;
      knocks(3);
      tone(720, 0.26, 1.43);
    } else s.shop = true;
    msg(clue[w ? 0 : 1], 5);
    tone(820);
    save();
    sync();
    return;
  }
  if (q && at(7) < 5 && s.reply && !s.rescue) {
    s.nail = true;
    msg("Chỉ đỏ quấn quanh đinh. E để cắt dây.");
    save();
    return;
  }
  if (q) {
    if (at(9) < 4) {
      tone(540);
      tone(691, 0.19, 0.38);
      msg("Hai thẻ di vật • Trương Tiểu Phàm và Lâm Kinh Vũ");
    } else if (s.win && at(8) < 5)
      msg("Dấu tay Lục Tầm in trên gỗ. Thuật cấm đã giữ cây cầu.");
    return;
  }
  if (at(9) < 4 && s.choice) {
    s.end = true;
    save();
    panel("<h2>Hết Hồi I · Tiếng gõ dưới cầu</h2>" + result[s.choice], [
      ["Nhật ký", journal],
      ["Về tiêu đề", home],
      ["Dạo làng", resume],
    ]);
    return;
  }
  if (s.win && at(8) < 5 && s.choice) {
    talk(result[s.choice]);
    return;
  }
  if (at(0) < 4 && !s.win) {
    s.met = true;
    talk(
      "<h2>Tạ Nghi</h2>Hai đứa trẻ đã lên núi. Đội đi sáu người, sổ chỉ có năm dấu tay. Lúc qua cầu Lục Tầm còn ngay sau ta. Đệ hãy tìm từ giếng và xưởng mộc.",
    );
  } else if (at(3) < 4) {
    s.note = true;
    talk(clue[2]);
  } else if (at(4) < 4) {
    if (ready(s)) {
      s.open = true;
      msg("Dây neo kéo bật tấm ván. Tab để khóa mục tiêu.");
    } else msg("Cần dây neo và dấu bùn.");
  } else if (at(5) < 4 && !s.rest) {
    if (s.dead.every(Boolean)) {
      s.rest = true;
      msg("Đã mở lối tắt phía tây về sân giếng. Đến đèn để hồi sức.");
    } else msg("Còn địch trong ngõ.");
  } else if (at(6) < 4 && !s.rescue) {
    heal();
    msg("Đã nghỉ • Đầy sinh lực và thuốc");
  } else if (at(7) < 4 && !s.rescue) {
    if (!s.reply) {
      lit = false;
      s.reply = true;
      knocks(4);
      msg("Cộc… cộc… cộ… CỘC! Có người gõ đáp!", 4);
    } else if (s.nail) {
      s.rescue = true;
      talk(
        "<h2>Lục Tầm</h2>Đừng rút chiếc đinh cuối!<p>Dây vừa đứt. Từng thanh gỗ bật ngược lên khỏi mặt nước…</p>",
      );
      p.set(0, 0, 104);
      yaw = 0;
      lit = false;
      lock = true;
    } else msg("Dùng Q soi đinh đỏ trước.");
  } else if (s.win && at(8) < 5 && !s.choice) {
    let choose = (n: number) => {
      s.choice = n;
      save();
      sync();
      yaw = Math.PI;
      talk(result[n]);
    };
    panel(
      "<h2>Lời khai</h2><b>Tạ Nghi</b> · Đèn đã giữ lại được gì?<p><b>Lục Tầm</b> · Cầu gãy thì người cuối cùng trên cầu khi ấy là tỷ.</p><p>Nộp dấu tay, Lục Tầm sẽ bị áp giải. Che dấu tay, huynh ấy ở lại sửa cầu nhưng sư tỷ sẽ nhận ra bản ghi bị ngắt.</p>",
      [
        ["Nộp nguyên vẹn dấu tay", () => choose(1)],
        ["Chỉ trình lại đoạn cầu sập", () => choose(2)],
        ["Xem xét thêm", resume],
      ],
    );
  } else if (
    s.note &&
    s.rescue &&
    !s.win &&
    !used &&
    dist(-5, 110) < 3 &&
    !ropes.some(Boolean)
  ) {
    boss.timer = -2;
    used = true;
    msg("Gõ cọc • Choáng 2 giây");
  } else {
    msg(goal());
    return;
  }
  save();
  sync();
}
const foes = [56, 56, 42, 720].map((max, i) => {
  let x = [0, -2, 4, 0][i],
    z = [60, 75, 78, 113][i],
    actor = person(x, z, wood, true),
    root = actor.root;
  if (i === 2) {
    root.getChildren().forEach((n) => n.setEnabled(false));
    lantern(root, 0, 1.52, 0, 2);
    shape(root, 0, 1.5, 0, 0.82, 0.8, 0.82, red, 1);
  }
  if (i === 3) {
    root.scaling.set(2.9, 1.82, 2.4);
    for (let a of [-1, 1]) {
      shape(
        actor.body,
        a * 0.15,
        0.31,
        0.17,
        0.055,
        0.76,
        0.06,
        "c79767",
      ).rotation.z = a * 0.6;
      shape(
        actor.body,
        a * 0.28,
        0.9,
        0,
        0.15,
        0.74,
        0.16,
        wood,
        7,
      ).rotation.z = -a * 0.43;
    }
    shape(actor.body, 0, 0.35, 0.23, 0.14, 0.16, 0.14, glow, 1);
  }
  let warn = shape(null, x, 0.14, z, 1, 0.032, 1, red, 10);
  warn.setEnabled(false);
  return {
    x,
    z,
    root,
    actor,
    max,
    hp: max,
    pos: root.position,
    timer: 0,
    mode: 0,
    aim: 0,
    warn,
    wind: 0,
  };
});
const boss = foes[3],
  ropes = [true, true],
  lines = [-5, 5].map((x) => shape(null, x, 1.6, 110, 0.074, 0.074, 1, red)),
  charge = [0, 0];
let used = false,
  hp = 120,
  qi = 60,
  st = 100,
  pots = 2,
  attack = 0,
  chain = 0,
  last = -5,
  hit = false,
  cool = 0,
  dodge = 0,
  inv = 0,
  rest = 0,
  drink = 0,
  buffer = 0,
  dx = 0,
  dz = 0;
const bolt = shape(null, 0, 0, 0, 0.42, 0.42, 0.42, red, 1),
  beam = shape(null, 0, 0, 0, 0.18, 0.17, 1, aqua),
  slash = shape(hero.root, 0, 1, 1.24, 1.66, 0.046, 0.15, aqua);
let travel = 0,
  bx = 0,
  bz = 0,
  flash = 0;
function shield() {
  return boss.hp === 396 && ropes.some(Boolean);
}
function heal() {
  hp = 120;
  qi = 60;
  st = 100;
  pots = 2;
}
function start(a: typeof s) {
  s = a;
  heal();
  lit = false;
  lock = s.rescue && !s.win;
  used = false;
  ropes.fill(true);
  charge.fill(0);
  jump =
    attack =
    dodge =
    inv =
    cool =
    drink =
    buffer =
    travel =
    flash =
    rest =
      0;
  last = -5;
  p.set(
    0,
    0,
    s.rescue
      ? 104
      : s.rest
        ? 86
        : s.open
          ? 53
          : ready(s)
            ? 46
            : s.well || s.shop
              ? 19
              : 0,
  );
  yaw = s.choice ? Math.PI : 0;
  pitch = 0.21;
  foes.forEach((e) => {
    e.hp = e.max;
    e.pos.set(e.x, 0, e.z);
    e.timer = e.mode = 0;
    e.warn.setEnabled(false);
  });
  sync();
  resume();
  msg(
    s.rescue ? goal() : "WASD di chuyển · Kéo chuột phải để nhìn · Q soi đèn",
    5,
  );
}
function visible(e: typeof boss) {
  return e.root.isEnabled() && clear(p.x, p.z, e.pos.x, e.pos.z);
}
const range = (e: typeof boss) => dist(e.pos.x, e.pos.z);
function sorted() {
  return foes.filter(visible).sort((a, b) => range(a) - range(b));
}
function damage(n: number) {
  if (inv > 0) return;
  if (dodge >= 0.13 && dodge <= 0.31) {
    qi = Math.min(60, qi + 10);
    return;
  }
  hp = Math.max(0, hp - n);
  inv = 0.68;
  drink = 0;
  tone(98);
  msg("−" + n + " sinh lực", 0.6);
  if (!hp)
    panel("<h2>Đèn tắt trong mưa</h2>", [
      ["Thử lại", () => start(s)],
      ["Về tiêu đề", home],
    ]);
}
function strike(ranged = false) {
  let len = 11;
  for (let e of sorted()) {
    let d = range(e),
      a = angle(e.pos.x, e.pos.z) - hero.root.rotation.y;
    if (
      d > (ranged ? 11 : e === boss ? 3 : 2.28) ||
      Math.cos(a) < (ranged ? 0.974 : 0.31)
    )
      continue;
    if (e === boss && shield()) {
      msg("Dây đang bảo vệ Khôi. Soi cả hai nút!");
      return;
    }
    let n = ranged ? 44 : combo[chain];
    e.hp =
      e === boss
        ? hurtBoss(e.hp, n, ropes.filter(Boolean).length)
        : Math.max(0, e.hp - n);
    if (!ranged) qi = Math.min(60, qi + 6);
    if (e === foes[2]) e.timer = -0.52;
    tone(154);
    msg("Trúng kiếm • " + e.hp + "/" + e.max, 0.55);
    if (!e.hp) {
      if (e === boss) {
        s.win = true;
        lock = false;
        msg("Khôi tan. Hãy soi dấu tay và gặp Tạ Nghi.");
        travel = 0;
      } else s.dead[foes.indexOf(e)] = true;
      e.warn.setEnabled(false);
      save();
      sync();
    }
    if (ranged) {
      len = d;
      break;
    }
  }
  if (ranged) {
    let a = hero.root.rotation.y;
    while (
      len > 0.2 &&
      !clear(p.x, p.z, p.x + Math.sin(a) * len, p.z + Math.cos(a) * len)
    )
      len -= 0.2;
    beam.scaling.z = len;
    beam.position.set(
      p.x + (Math.sin(a) * len) / 2,
      1,
      p.z + (Math.cos(a) * len) / 2,
    );
    beam.rotation.y = a;
    flash = 0.19;
  }
}
function action(k: string) {
  if (!playing) return;
  if (k === "Escape") pause();
  if (k === "KeyM") sizeMap();
  if (k === "KeyJ") journal();
  if (k === "Tab") lock = !lock;
  if (k === "KeyE" || k === "KeyQ") interact(k === "KeyQ");
  if (k === "Space" && !jump) jump = 0.62;
  if (k === "Digit1" && hp < 120 && pots && !drink) drink = 0.65;
  if (k === "KeyC" && st >= 28 && !dodge && !(chain === 2 && attack > 0.18)) {
    st -= 28;
    rest = 0.6;
    lit = false;
    dodge = 0.38;
    attack = 0;
    let [x, z] = direction();
    dx = x || z ? x : -Math.sin(yaw);
    dz = x || z ? z : -Math.cos(yaw);
  }
  if (k === "KeyR" && qi >= 20 && !cool) {
    cool = 5;
    qi -= 20;
    strike(true);
  }
  if (k === "hit" && !dodge && !drink) {
    if (attack) {
      if (attack <= 0.16) buffer = 0.16;
      return;
    }
    chain = time - last < duration[chain] + 0.38 ? (chain + 1) % 3 : 0;
    attack = duration[chain];
    last = time;
    hit = false;
    lit = false;
    tone(380, 0.09);
  }
}
function move(v: V, x: number, z: number) {
  if (!blocked(v.x + x, v.z)) v.x += x;
  if (!blocked(v.x, v.z + z)) v.z += z;
}
function fight(dt: number) {
  for (let e of foes) {
    e.warn.setEnabled(false);
    if (!e.root.isEnabled()) continue;
    let big = e === boss,
      ranged = e === foes[2],
      d = range(e),
      v = e.pos,
      reach = big ? 3.68 : ranged ? 8 : 1.78;
    if (big)
      lines.forEach((l, i) => {
        l.setEnabled(shield() && ropes[i]);
        if (!l.isEnabled()) return;
        let x = i ? 5 : -5;
        l.position.set((v.x + x) / 2, 1.62, (v.z + 110) / 2);
        l.scaling.z = Math.hypot(v.x - x, v.z - 110);
        l.rotation.y = Math.atan2(v.x - x, v.z - 110);
        if (
          lit &&
          dist(x, 110) < 8 &&
          Math.cos(angle(x, 110) - hero.root.rotation.y) > 0.56
        ) {
          charge[i] += dt;
          if (charge[i] >= 0.8) {
            ropes[i] = false;
            tone(760);
            if (!shield()) {
              e.timer = -3;
              msg("Khôi quỵ xuống!");
            }
          }
        } else charge[i] = 0;
      });
    if (big && shield()) {
      e.timer = 0;
      continue;
    }
    if (e.timer < 0) {
      e.timer = Math.min(0, e.timer + dt);
      e.actor.pose(time, 0, 0, false, e.timer < -1.7 ? 0.6 : 0, 0);
      continue;
    }
    if (e.timer === 0) {
      if (d > (big ? 24 : 11)) continue;
      e.aim = angle(v.x, v.z) + Math.PI;
      e.root.rotation.y = e.aim;
      if (d > reach || !visible(e)) {
        let a = e.aim,
          step = dt * (big ? 2.35 : 2.07);
        if (blocked(v.x + Math.sin(a) * 0.5, v.z + Math.cos(a) * 0.5))
          a += 1.32;
        move(v, Math.sin(a) * step, Math.cos(a) * step);
        e.actor.pose(time * 8, 1, 0, false, 0, 0);
        continue;
      }
      e.mode = big ? (e.mode + 1) % (ropes.some(Boolean) ? 2 : 3) : 0;
      e.timer = e.wind = big ? [0.9, 1.2, 1][e.mode] : ranged ? 1 : 0.8;
    }
    let x = Math.sin(e.aim),
      z = Math.cos(e.aim),
      linear = (big && e.mode > 0) || ranged;
    e.timer = Math.max(0, e.timer - dt);
    e.actor.pose(time, 0, 0.5 * (1 - e.timer / e.wind), false, 0, 0);
    e.warn.setEnabled(true);
    e.warn.position.set(
      v.x + (linear ? x * 4 : 0),
      0.16,
      v.z + (linear ? z * 4 : 0),
    );
    e.warn.rotation.y = e.aim;
    e.warn.scaling.set(linear ? 1.8 : reach * 2, 0.03, linear ? 9 : reach * 2);
    if (!e.timer) {
      if (ranged) {
        travel = 1.55;
        bolt.position.copyFrom(v);
        bolt.position.y = 1.1;
        bx = x;
        bz = z;
      } else if (
        visible(e) &&
        (linear
          ? d < 8 &&
            Math.abs((p.x - v.x) * z - (p.z - v.z) * x) < 1 &&
            x * (p.x - v.x) + z * (p.z - v.z) > 0
          : d < reach + 0.28)
      ) {
        damage(big ? [20, 26, 14][e.mode] : 14);
        if (e.mode === 2) move(p, -x * 0.3, -z * 0.3);
      }
      e.timer = big ? (e.mode === 1 ? -1.6 : -1.2) : -1;
    }
  }
  if (travel > 0) {
    let v = bolt.position;
    v.x += bx * dt * 9;
    v.z += bz * dt * 9;
    travel -= dt;
    if (blocked(v.x, v.z, 0.14)) travel = 0;
    else if (dist(v.x, v.z) < 0.65) {
      damage(12);
      travel = 0;
    }
  }
}
function direction() {
  let x = +keys.has("KeyD") - +keys.has("KeyA") + stickX,
    z = +keys.has("KeyW") - +keys.has("KeyS") + stickY,
    n = Math.max(1, Math.hypot(x, z));
  return [
    (x * Math.cos(yaw) + z * Math.sin(yaw)) / n,
    (z * Math.cos(yaw) - x * Math.sin(yaw)) / n,
  ];
}
function tick(dt: number) {
  time += dt;
  const dec = (x: number) => Math.max(0, x - dt);
  jump = dec(jump);
  cool = dec(cool);
  inv = dec(inv);
  rest = dec(rest);
  dodge = dec(dodge);
  flash = dec(flash);
  if (drink) {
    drink = dec(drink);
    if (!drink) {
      pots--;
      hp = Math.min(120, hp + 45);
    }
  }
  if (attack) {
    attack = dec(attack);
    if (!hit && attack < duration[chain] * 0.55) {
      hit = true;
      strike();
    }
    if (!attack && buffer) action("hit");
  }
  buffer = dec(buffer);
  let [x, z] = direction(),
    speed = Math.hypot(x, z),
    target = sorted()[0],
    battle = target && range(target) < 12,
    run =
      (keys.has("ShiftLeft") || Math.hypot(stickX, stickY) > 0.88) && st > 1;
  if (run && battle && speed) {
    st -= 8 * dt;
    rest = 0.6;
  } else if (!rest) st = Math.min(100, st + 24 * dt);
  if (lock && battle && !shield()) {
    let aim = angle(target.pos.x, target.pos.z);
    yaw += Math.atan2(Math.sin(aim - yaw), Math.cos(aim - yaw)) * 0.18;
  }
  if (lock && battle && !shield())
    hero.root.rotation.y = angle(target.pos.x, target.pos.z);
  else if (lit || (!speed && !attack)) hero.root.rotation.y = yaw;
  else if (speed && !attack) hero.root.rotation.y = Math.atan2(x, z);
  let step = dt * (lit ? 2 : run ? 6 : 3.6);
  if (dodge) move(p, dx * dt * 7.89, dz * dt * 7.89);
  else move(p, x * step, z * step);
  let phase = walk;
  walk += speed ? step * 2.68 * speed : dt * 2;
  if (speed && Math.floor(phase / Math.PI) !== Math.floor(walk / Math.PI))
    tone(p.z > 97 ? 130 : 85, 0.06);
  p.y = Math.sin((jump / 0.62) * Math.PI) * 0.93;
  hero.pose(
    walk,
    speed,
    attack ? 1 - attack / duration[chain] : 0,
    lit,
    Math.sin((dodge / 0.38) * Math.PI),
    p.y,
  );
  if (at(1) < 6 && !nearWell) {
    knocks(3);
    msg("Cộc… cộc… cộc… • Q soi thành giếng");
  }
  nearWell = at(1) < 6;
  if (at(7) < 4 && !nearBridge && !s.reply) {
    knocks(3);
    msg("Cộc… cộc… cộ… • E gõ đáp");
  }
  nearBridge = at(7) < 4;
  fight(dt);
}
let drag = -1,
  sid = -1,
  mx = 0,
  my = 0;
window.onkeydown = (e) => {
  if (!playing) {
    if (
      e.code === "Escape" &&
      started &&
      hp > 0 &&
      !menu.innerText.includes("Nộp nguyên vẹn")
    )
      resume();
    return;
  }
  if (["Tab", "Space"].includes(e.code)) e.preventDefault();
  keys.add(e.code);
  if (!e.repeat) action(e.code);
};
window.onkeyup = (e) => keys.delete(e.code);
window.onblur = () => {
  if (playing) pause();
};
document.onvisibilitychange = () => {
  if (document.hidden && playing) pause();
};
canvas.oncontextmenu = (e) => e.preventDefault();
canvas.onpointerdown = (e) => {
  if (!playing) return;
  if (e.button === 0 && e.pointerType === "mouse") action("hit");
  else {
    canvas.setPointerCapture(e.pointerId);
    drag = e.pointerId;
    mx = e.clientX;
    my = e.clientY;
  }
};
canvas.onpointermove = (e) => {
  if (e.pointerId !== drag) return;
  yaw += (e.clientX - mx) * settings.sens;
  pitch = Math.min(
    0.89,
    Math.max(-0.14, pitch + (e.clientY - my) * settings.sens),
  );
  mx = e.clientX;
  my = e.clientY;
};
const pad = $("stick");
function joy(e: PointerEvent) {
  if (sid !== e.pointerId) return;
  let r = pad.getBoundingClientRect();
  stickX = (e.clientX - r.left - 55) / 52;
  stickY = (r.top + 55 - e.clientY) / 52;
}
pad.onpointerdown = (e) => {
  sid = e.pointerId;
  pad.setPointerCapture(sid);
  joy(e);
};
pad.onpointermove = joy;
window.onpointerup = window.onpointercancel = (e) => {
  if (e.pointerId === sid) {
    sid = -1;
    stickX = stickY = 0;
  }
  if (e.pointerId === drag) drag = -1;
};
for (let [k, t] of [
  ["KeyQ", "Q Đèn"],
  ["KeyE", "E Dùng"],
  ["KeyR", "R Khí"],
  ["Digit1", "1 Thuốc"],
  ["KeyJ", "J Sổ"],
  ["Escape", "Esc"],
  ["Tab", "◎"],
  ["Space", "Nhảy"],
  ["KeyC", "Né"],
  ["hit", "Kiếm"],
]) {
  let b = document.createElement("button");
  b.textContent = t;
  b.id = k;
  if (["Tab", "Space", "KeyC", "hit"].includes(k)) b.className = "touch";
  b.onclick = () => action(k);
  $("actions").append(b);
}
function bar(v: number, color: string) {
  return '<i><em style="background:' + color + ";width:" + v + '%"></em></i>';
}
function hud() {
  $("stats").innerHTML =
    s.name +
    " · " +
    hp +
    "/120" +
    bar(hp / 1.2, "#f28570") +
    bar(qi / 0.6, "#71ddef") +
    bar(st, "#a2d69d");
  let idx = s.choice
    ? 9
    : s.win
      ? 8
      : s.rescue
        ? -1
        : s.rest
          ? 7
          : s.open
            ? s.dead.every(Boolean)
              ? 5
              : -1
            : ready(s)
              ? 4
              : s.well
                ? 2
                : 1;
  radar(
    p,
    yaw,
    spots,
    s.end ? -1 : idx,
    foes.filter((e) => e.root.isEnabled()).map((e) => e.pos),
  );
  let arrow =
    idx < 0
      ? ""
      : " · " +
        [
          "↑",
          "chếch phải",
          "→",
          "sau phải",
          "↓",
          "sau trái",
          "←",
          "chếch trái",
        ][
          ((Math.round(
            ((angle(spots[idx][0], spots[idx][1]) - yaw) * 4) / Math.PI,
          ) %
            8) +
            8) %
            8
        ] +
        " " +
        Math.round(at(idx)) +
        " m";
  $("goal").innerHTML = "<b>Tiếng gõ dưới cầu</b><br>" + goal() + arrow;
  let t =
    at(1) < 6
      ? "Q · Soi giếng"
      : at(2) < 5
        ? "Q · Soi vệt bùn"
        : at(3) < 4
          ? "E · Đọc giấy"
          : at(4) < 4 && !s.open
            ? "E · Kéo ván"
            : s.choice && at(9) < 4
              ? "E · Kết hồi"
              : at(0) < 4
                ? "E · Tạ Nghi"
                : at(5) < 4
                  ? "E · Mở chốt"
                  : at(6) < 4
                    ? "E · Nghỉ"
                    : at(7) < 4 && !s.rescue
                      ? s.reply
                        ? s.nail
                          ? "E · Cắt dây"
                          : "Q · Soi đinh"
                        : "E · Gõ đáp"
                      : at(8) < 5 && s.win
                        ? "E · Lời khai"
                        : s.note &&
                            !used &&
                            dist(-5, 110) < 3 &&
                            !ropes.some(Boolean)
                          ? "E · Gõ cọc"
                          : "";
  $("KeyE").textContent = t.startsWith("E ·") ? t : "E Dùng";
  $("hint").textContent = until > time ? notice : t;
  $("hint").hidden = !$("hint").textContent;
  $("boss").hidden = !boss.root.isEnabled();
  $("boss").innerHTML =
    "Khôi Gác Cầu · " +
    boss.hp +
    bar(boss.hp / 7.2, "#ef765b") +
    (shield()
      ? ropes
          .map((v, i) => (v ? " ◈ " + Math.floor(charge[i] * 125) + "%" : " ✓"))
          .join("")
      : "");
  $("Digit1").textContent = "1 Thuốc ×" + pots;
  $("KeyR").textContent = cool ? "R " + Math.ceil(cool) + "s" : "R Kiếm khí";
  $("KeyQ").textContent = lit ? "Q Hạ đèn" : "Q Đèn";
}
hero.ready.then(home).catch((e) => {
  console.error(e);
  menu.innerHTML =
    "Lỗi nạp hero.glb <button onclick=location.reload()>Thử lại</button>";
});
sync();
let elapsed = 0,
  acc = 0,
  lastHud = 0;
engine.runRenderLoop(() => {
  let dt = Math.min(0.12, engine.getDeltaTime() / 1000);
  if (playing || !started) elapsed += dt;
  if (playing) {
    acc += dt;
    while (acc >= 1 / 60 && playing) {
      tick(1 / 60);
      acc -= 1 / 60;
    }
    if (time - lastHud > 0.1) {
      hud();
      lastHud = time;
    }
  }
  if (!started) hero.root.rotation.y = 2.92;
  if (!started) hero.pose(elapsed * 2, 0, 0, false, 0, 0);
  let sn = Math.sin(yaw),
    cs = Math.cos(yaw),
    d = started ? (boss.root.isEnabled() ? 8.6 : 4.3) : 1.75;
  for (let i = 0.4; i < d; i += 0.14)
    if (blocked(p.x - sn * i, p.z - cs * i, 0.19)) {
      d = i;
      break;
    }
  let viewPitch = pitch + (boss.root.isEnabled() ? 0.16 : 0);
  cam.position.set(
    p.x - sn * d * Math.cos(viewPitch) + (started ? 0 : 0.45),
    1.43 + p.y + d * Math.sin(viewPitch),
    p.z - cs * d * Math.cos(viewPitch),
  );
  cam.setTarget(
    new V(
      p.x + sn * 0.45 - (started ? 0 : 0.74),
      (started ? 1.34 : 1.33) + p.y,
      p.z + cs * 0.45,
    ),
  );
  light.position.copyFrom(hero.lamp.getAbsolutePosition());
  light.intensity = lit ? 3.4 : 1.1;
  marks.forEach((m) => {
    m.rotation.y = elapsed;
    m.rotation.z = 0.785;
  });
  drops.position.set(p.x - ((elapsed * 2) % 3), 6 - ((elapsed * 11) % 12), p.z);
  drops.alpha = s.win ? 0.08 : 0.34;
  map.pin.rotation.z = Math.sin(elapsed * 2) * 0.24;
  bolt.setEnabled(travel > 0);
  beam.setEnabled(flash > 0);
  slash.setEnabled(
    attack > 0 && Math.abs(attack / duration[chain] - 0.5) < 0.115,
  );
  if (!shield() || !boss.root.isEnabled())
    lines.forEach((l) => l.setEnabled(false));
  scene.render();
});
if (import.meta.env.DEV)
  Object.assign(window, {
    testGame: {
      start,
      fresh,
      action,
      tick,
      p,
      foes,
      get state() {
        return s;
      },
      get hp() {
        return hp;
      },
      look: (a: number) => (yaw = a),
    },
  });
