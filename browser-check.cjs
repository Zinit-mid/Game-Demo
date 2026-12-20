const { chromium } = require("playwright");
(async () => {
  let b = await chromium.launch({
    args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
  });
  try {
    let p = await b.newPage({ viewport: { width: 960, height: 540 } });
    p.on("pageerror", (e) => console.error(e));
    p.on("console", (m) => {
      if (m.type() === "error") console.log(m.text());
    });
    await p.goto("http://localhost:5173/", { timeout: 90000 });
    await p.waitForFunction(() => window.testGame);
    await p.getByText("Bắt đầu", { exact: true }).click();
    await p.keyboard.down("w");
    await p.waitForTimeout(1000);
    await p.keyboard.up("w");
    console.log("walk", await p.evaluate(() => testGame.p.z));
    for (let n = 1; n <= 2; n++) {
      console.log(
        await p.evaluate((n) => {
          const g = testGame,
            { p, start, fresh, action, tick, look, foes } = g;
          start(fresh());
          const advance = (t) => {
            for (let i = 0; i < t; i++) tick(1 / 60);
          };
          for (let x of n === 1 ? [4, 17] : [17, 4]) {
            p.set(x, 0, x === 4 ? 20 : 38);
            action("KeyQ");
            if (!g.state.shop && !g.state.well) throw Error("clue");
            if (x === 4) for (let i = 0; i < 4; i++) action("KeyQ");
            if (n === 1 && x === 4) action("KeyQ");
          }
          if (!g.state.shop || !g.state.well) {
            action("KeyQ");
          }
          p.set(0, 0, 49);
          action("KeyE");
          for (let e of foes.slice(0, 3)) {
            p.set(e.x, 0, e.z - 1.4);
            look(0);
            advance(1);
            for (let i = 0; i < 5 && e.hp; i++) {
              action("hit");
              advance(44);
            }
          }
          p.set(0, 0, 81);
          action("KeyE");
          p.set(-5, 0, 97);
          action("KeyE");
          action("KeyQ");
          action("KeyE");
          if (!g.state.rescue) throw Error(JSON.stringify(g.state));
          start(JSON.parse(localStorage.thaoMieu1));
          let e = foes[3];
          p.set(0, 0, 111);
          advance(1);
          for (let i = 0; i < 18 && e.hp > 396; i++) {
            action("hit");
            advance(43);
          }
          if (e.hp !== 396) throw Error("boss " + e.hp + " " + g.hp);
          return g.state;
        }, n),
      );
      if (n === 1) {
        await p.waitForTimeout(500);
        await p.screenshot({ path: "boss.jpg" });
      }
      console.log(
        await p.evaluate(() => {
          let g = testGame,
            { p, tick, action, look, foes } = g;
          const step = (t) => {
            for (let i = 0; i < t; i++) tick(1 / 60);
          };
          for (let x of [-5, 5]) {
            p.set(x, 0, 108);
            look(0);
            if (x < 0) action("KeyQ");
            step(55);
          }
          p.set(0, 0, 111);
          step(1);
          for (let i = 0; i < 23 && !g.state.win; i++) {
            if (g.hp < 70) action("Digit1");
            action("hit");
            step(43);
          }
          if (!g.state.win) throw Error("win " + foes[3].hp + " " + g.hp);
          p.set(0, 0, 108);
          action("KeyE");
          return g.hp;
        }),
      );
      await p
        .locator("article button")
        .nth(n - 1)
        .click();
      await p.locator("article button").first().click();
      let final = await p.evaluate(() => {
        let g = testGame;
        g.p.set(-4, 0, 7);
        g.action("KeyE");
        g.start(JSON.parse(localStorage.thaoMieu1));
        return g.state;
      });
      if (!final.end || final.choice !== n) throw Error("Kết hồi sai");
      console.log(final);
    }
  } finally {
    await b.close();
  }
})();
