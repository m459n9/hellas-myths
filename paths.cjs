const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 675 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(pathToFileURL("Эллада.html").href);
    await page.waitForFunction('state==="menu"');
    await page.click("#readBook");
    await page.click("#pathsButton");
    await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      save.sound = false;
    });
    await page.waitForTimeout(160);
    for (let route = 0; route < 5; route++) {
      await page.evaluate((i) => {
        roads.pick(i);
        if (
          document.querySelectorAll(".routeIntro button:disabled").length !== 2
        )
          throw Error("Road order");
        roads.begin(0);
      }, route);
      for (let leg = 0; leg < 3; leg++) {
        const result = await page.evaluate((leg) => {
          const send = (code, up = false) =>
            dispatchEvent(
              new KeyboardEvent(up ? "keyup" : "keydown", { code }),
            );
          const tap = (k) => {
            send(k);
            send(k, true);
          };
          const advance = () => {
            dt = 0.05;
            t += dt;
            roads.frame();
          };
          const check = (q) => {
            if (!q)
              throw Error(
                "Failed " +
                  roads.status.data.id +
                  " " +
                  roads.status.mode +
                  " " +
                  roads.status.hero.x,
              );
          };
          const draw = renderer.render.bind(renderer);
          let count = 0;
          renderer.render = (...args) => {
            if (++count % 90 === 1) draw(...args);
          };
          check(roads.status.leg === leg && roads.status.mode === "intro");
          tap("Enter");
          const startX = roads.status.hero.x;
          for (let n = 0; n < 5; n++) advance();
          if (["race", "chase"].includes(roads.status.data.id))
            check(roads.status.hero.x === startX);
          send("ArrowRight");
          for (let i = 0; i < 520 && roads.status.mode === "play"; i++) {
            const { hero: h, data: d, clock, friend } = roads.status;
            if (d.id === "race" && h.x - friend.x < 2.9 && !d.slow) tap("KeyE");
            if (
              d.id === "ford" &&
              [16, 36, 56].some((n) => h.x >= n - 2.35 && h.x <= n - 1.83) &&
              !d.jump
            )
              tap("Space");
            if (d.id === "chase" || d.id === "veil") send("ArrowDown");
            if (d.id === "bind" && Math.abs(friend.x - d.len + 4) < 1.05)
              tap("KeyE");
            if (
              h.x >= d.len - 2.89 &&
              !["chase", "bind", "race", "ford", "stone"].includes(d.id)
            )
              tap("KeyE");
            advance();
          }
          send("ArrowRight", true);
          send("ArrowDown", true);
          check(roads.status.mode === "ending");
          for (let i = 0; i < 100 && roads.status.mode === "ending"; i++)
            advance();
          check(roads.status.mode === "outro");
          check(!!document.querySelector(".sidePlate img"));
          renderer.render = draw;
          advance();
          return roads.status.data.id;
        }, leg);
        console.log(route, leg, result);
        if (process.env.SHOTS) {
          await page.waitForTimeout(370);
          await page.screenshot({
            path: "/tmp/end" + result + ".jpg",
            quality: 96,
          });
        }
        await page.keyboard.press("Enter");
      }
      await page.click('[data-n="1"]');
      await page.locator("#rWhy button").click();
      await page.click('[data-n="0"]');
    }
    assert.deepEqual(
      await page.evaluate(() =>
        Object.values(save.trails).map((x) => [
          x.passed.length,
          x.done,
          x.score,
        ]),
      ),
      Array(5).fill([3, true, 1]),
    );
    assert.equal(await page.evaluate(() => album.count()), "15 из 119");
    await page.evaluate(() => {
      roads.close();
      enter(4);
      stopFilm();
      tell("@recall");
      $("roadExtra").click();
      roads.close();
    });
    assert.ok(
      await page.evaluate(
        () => state === "film" && scene.recap && !$("remember").hidden,
      ),
    );
    assert.deepEqual(errors, []);
    console.log("15 routes, 5 questions, retry and chapter return OK");
  } finally {
    await browser.close();
  }
})();
