const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await b.newPage({ viewport: { width: 1066, height: 600 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(pathToFileURL("Эллада.html").href);
    await page.waitForFunction('state==="menu"');
    const before = await page.evaluate(() => {
      enter(6);
      titleScreen();
      return JSON.stringify(save);
    });
    const snap = async (id) => {
      if (process.env.SHOTS) {
        await page.waitForTimeout(510);
        await page.screenshot({
          path: "/tmp/passage" + id + ".jpg",
          quality: 94,
        });
      }
    };
    await snap("menu");
    await page.click("#readBook");
    await page.click("#stories");
    await snap("selection");
    for (let i = 0; i < 3; i++) {
      await page.locator(".storyTile").nth(i).click();
      await page.waitForFunction("state==='film'");
      await page.keyboard.press("Escape");
      await page.waitForFunction("active()");
      await snap("level" + i);
      await page.keyboard.press("q");
      assert.equal(await page.evaluate(() => state), "info");
      await page.keyboard.press("Escape");
      if (i === 0) {
        await page.keyboard.press("ArrowUp");
        assert.ok(await page.evaluate(() => g.started));
      }
      await page.evaluate((i) => {
        const check = (n) => {
          if (!n)
            throw Error("Unexpected " + g.kind + " " + state + " " + g.count);
        };
        const interact = (k) => {
          converse(g.actors[k]);
          if (state === "film") nextLine(true);
        };
        if (i === 0) {
          g.pointerHeight = 165;
          g.age = 7;
          g.danger = 1.16;
          g.height = 165;
          g.checkpoint = 6;
          dt = 0.04;
          flightStep();
          check(g.age === 6 && g.danger === 0);
          for (let k = 0; k < 400 && active(); k++) {
            g.pointerHeight = airRoute(g.age + 0.16);
            flightStep();
          }
        } else if (i === 1) {
          interact(3);
          check(active());
          for (const n of [2, 2, 0, 1]) interact(n);
          interact(3);
          check(state === "choice");
          document.querySelector('.choice[data-i="2"]').click();
          check(
            state === "choice" && $("reply").textContent.includes("обвинение"),
          );
          document.querySelector('.choice[data-i="1"]').click();
        } else {
          interact(2);
          interact(4);
          check(g.count === 0);
          for (const n of [0, 1, 2, 3]) interact(n);
          check(g.count === 4);
          converse(g.actors[4]);
        }
        check(state === "film" && g.completed);
        nextLine(true);
        check(state === "selection");
      }, i);
      assert.equal(await page.evaluate(() => JSON.stringify(save)), before);
    }
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");
    await page.click("#start");
    assert.equal(await page.evaluate(() => index), 6);
    assert.deepEqual(errors, []);
    console.log(
      "All three standalone stories completed. Retry, hints, alternate order, wrong answers and campaign resume OK.",
    );
  } finally {
    await b.close();
  }
})();
