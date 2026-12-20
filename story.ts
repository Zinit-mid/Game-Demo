export const fresh = (name = "An") => ({
  v: 1,
  name,
  date: 0,
  well: false,
  shop: false,
  note: false,
  open: false,
  dead: [false, false, false],
  rest: false,
  reply: false,
  nail: false,
  rescue: false,
  win: false,
  choice: 0,
  end: false,
  met: false,
});
export type Save = ReturnType<typeof fresh>;
export const ready = (s: Save) => s.well && s.shop;
export function valid(s: Save) {
  return (
    !!s &&
    Object.entries(fresh()).every(([k, v]) => typeof s[k] === typeof v) &&
    s.v === 1 &&
    /^[\p{L}\p{M} 0-9]{1,16}$/u.test(s.name) &&
    Array.isArray(s.dead) &&
    s.dead.length === 3 &&
    s.dead.every((x) => typeof x === "boolean") &&
    (!s.open || ready(s)) &&
    (!s.reply || (s.open && s.dead.every(Boolean))) &&
    (!s.rescue || (s.nail && s.reply)) &&
    (!s.win || s.rescue) &&
    [0, 1, 2].includes(s.choice) &&
    (!s.choice || s.win) &&
    (!s.end || !!s.choice)
  );
}
export const key = "thaoMieu1";
export function read() {
  for (let k of [key, key + "bak"])
    try {
      let a = JSON.parse(localStorage.getItem(k));
      if (valid(a)) return a as Save;
    } catch {}
  return null;
}
export function write(s: Save) {
  let old = read();
  if (old) localStorage.setItem(key + "bak", JSON.stringify(old));
  s.date = Date.now();
  localStorage.setItem(key, JSON.stringify(s));
}
export const clue = [
  "Dây neo còn dính mạt gỗ. Ba nhịp gõ và một giọt nước lặp y hệt. Đây là tiếng vọng.",
  "Vệt bùn từ xưởng kéo về phía cầu. Có người vừa mang một thanh chống đi.",
  "Giấy thợ mộc • Khi dây chùng, gõ vào cọc trái để làm Khôi choáng.",
];
export const result = [
  "",
  "Biên nhận • Dấu tay đã niêm phong. Tạ Nghi tin lời bạn. Lục Tầm rời cầu để chịu xét hỏi. Lối kho hồ sơ sẽ mở.",
  "Bản ghi bị ngắt. Tạ Nghi im lặng. Lục Tầm tin bạn, ở lại sửa cầu và treo chong chóng. Lối xưởng sẽ mở.",
];
export const combo = [16, 20, 30],
  duration = [0.42, 0.48, 0.68];
export function hurtBoss(hp: number, d: number, ropes: number) {
  return hp > 396 ? Math.max(396, hp - d) : ropes ? hp : Math.max(0, hp - d);
}
