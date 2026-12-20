import { test } from "node:test";
import assert from "node:assert/strict";
import { fresh, valid, hurtBoss, ready, read, write, key } from "./story.ts";
for (let first of ["well", "shop"])
  test("Dấu đầu tiên " + first, () => {
    let a = fresh();
    for (let i = 0; i < 5; i++) a[first] = true;
    assert.equal(ready(a), false);
    a.shop = a.well = true;
    assert.ok(ready(a));
  });
test("Khóa sát thương và phá neo", () => {
  assert.equal(hurtBoss(400, 44, 2), 396);
  assert.equal(hurtBoss(396, 44, 1), 396);
  assert.equal(hurtBoss(396, 44, 0), 352);
  assert.equal(hurtBoss(12, 30, 0), 0);
});
test("Dữ liệu sai và khôi phục", () => {
  for (let x of [
    null,
    {},
    { ...fresh(), v: 4 },
    { ...fresh(), name: "<img>" },
    { ...fresh(), choice: 2 },
    { ...fresh(), dead: [true] },
  ])
    assert.ok(!valid(x));
  const data = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    value: { getItem: (k) => data.get(k), setItem: (k, v) => data.set(k, v) },
  });
  write(fresh("An"));
  write(fresh("Trúc"));
  data.set(key, "{");
  assert.equal(read().name, "An");
});
