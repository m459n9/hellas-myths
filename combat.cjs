const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  { pathToFileURL } = require("node:url");
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage({
      offline: true,
      viewport: { width: 1280, height: 720 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.stack.slice(0, 180)));
    await page.goto(pathToFileURL("Эллада.html").href);
    await page.waitForFunction('state==="menu"');
    await page.click("#settings");
    await page.click("#pref-fine");
    assert.deepEqual(
      await page.evaluate(() => [$("world").width, $("world").height]),
      [2160, 1215],
    );
    await page.click("#pref-easy");
    await page.click("#pref-hard");
    assert.deepEqual(
      await page.evaluate(() => [
        save.easy,
        save.hard,
        $("pref-easy").getAttribute("aria-checked"),
        $("pref-hard").getAttribute("aria-checked"),
      ]),
      [false, true, "true", "true"],
    );
    if (process.env.SHOTS)
      await page.screenshot({ path: "/tmp/story-hard.jpg", quality: 92 });
    await page.reload();
    await page.waitForFunction('state==="menu"');
    await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      if ($("world").width !== 2160 || !save.fine)
        throw Error("High resolution setting lost");
      save.sound = false;
      window.stage = (i, j = 10) => {
        const [x, y] = journeys[j][i].start || [0, 0];
        save.stages[j] = { step: i, x, y, hp: 5 };
        enter(j, true);
        stopFilm();
        setState("field");
      };
      window.ticks = (n) => {
        for (let i = 0; i < n && active(); i++) {
          dt = 0.04;
          t += dt;
          updateGame();
        }
      };
      stage(3);
    });
    const check = async (expr, want) =>
      assert.deepEqual(await page.evaluate(expr), want);
    await check(
      () => [g.kind, p.hp, $("hearts").children.length],
      ["boar", 3, 3],
    );
    await check(() => {
      ticks(400);
      return [state, p.hp, g.wounds];
    }, ["lost", 0, 3]);
    await check(() => {
      document.querySelector(".primary").click();
      stopFilm();
      setState("field");
      return [beatNo, g.kind, p.hp, g.wounds || 0];
    }, [3, "boar", 3, 0]);
    await check(() => {
      stage(8);
      Object.assign(p, pos(g.lab.queen.x, g.lab.queen.y));
      action();
      if (state === "film") nextLine(true);
      const f = g.foes[0];
      Object.assign(p, pos(f.x - 1, f.y));
      attack(true);
      return [f.hp, g.foes.length, active()];
    }, [2, 3, true]);
    await check(() => {
      const f = g.foes[0];
      for (let i = 0; i < 80 && !(f.wind > 0 && f.wind < 0.22); i++) ticks(1);
      attack(true);
      return [g.parries, g.foes.length, p.hp];
    }, [1, 2, 3]);
    await check(() => {
      stage(11);
      const f = g.foes[0];
      Object.assign(p, pos(f.x - 1, f.y));
      keys.add("KeyJ");
      ticks(400);
      keys.clear();
      return [state, g.count, f.hp === f.max];
    }, ["lost", 0, true]);
    await check(() => {
      document.querySelector("#overlay button:not(.primary)").click();
      return [save.easy, save.hard, p.hp];
    }, [true, false, 5]);
    await check(() => {
      save.easy = false;
      stage(2, 15);
      const f = g.foes[0];
      Object.assign(p, pos(f.x - 1, f.y));
      attack(true);
      return [g.kind, f.hp === f.max, p.hp];
    }, ["duel", true, 5]);
    await check(() => {
      stage(0, 18);
      ticks(19);
      trackShot();
      worldLife();
      renderWorld();
      drawUI();
      return [g.barrage.stones.length, p.hp];
    }, [1, 5]);
    if (process.env.SHOTS) {
      await page.waitForTimeout(750);
      await page.screenshot({ path: "/tmp/story-harbor.jpg", quality: 92 });
    }
    await check(() => {
      ticks(22);
      return [p.hp, g.barrage.stones.length];
    }, [4, 0]);
    assert.deepEqual(errors, []);
    console.log(
      "Death and retry, 3/5 hearts, parry, held attack, Hector, Cerberus and harbour OK",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
