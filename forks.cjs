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
      viewport: { width: 1200, height: 675 },
      offline: true,
    });
    const errors = [];
    page.on("pageerror", (e) => {
      if (errors.length < 3) console.log(e.stack.slice(0, 380));
      errors.push(e.message);
    });
    page.setDefaultTimeout(6500);
    await page.goto(pathToFileURL("Эллада.html").href);
    await page.waitForFunction('state==="menu"');
    async function shot(id) {
      if (process.env.SHOTS)
        await page.screenshot({ path: "/tmp/fork" + id + ".jpg", quality: 95 });
    }
    await page.waitForTimeout(650);
    await shot("menu");
    await page.click("#readBook");
    await page.click("#forksButton");
    await shot("list");
    const solution = [
      "012",
      "000",
      "0011",
      "14",
      "010101",
      "201",
      "21221",
      "012",
      "2221",
      "24",
    ];
    await page.evaluate(() => (window.requestAnimationFrame = () => 0));
    await page.waitForTimeout(90);
    for (let i = 0; i < 5; i++) {
      await page.click('[data-fork="' + i + '"]');
      await page.click("#sideGo");
      for (let j = 0; j < 2; j++) {
        await page.click('[data-way="' + j + '"]');
        const data = await page.evaluate((j) => {
          const render = renderer.render.bind(renderer);
          renderer.render = () => {};
          const x = side.status.hero.x;
          for (let k = 0; k < 6; k++) {
            dt = 0.05;
            t += dt;
            roads.frame();
          }
          if (side.status.hero.x !== x) throw Error("Unrequested movement");
          keys.add(j ? "KeyD" : "KeyA");
          for (let k = 0; k < 140 && side.status.near !== j; k++) {
            dt = 0.05;
            t += dt;
            roads.frame();
            score.mix();
          }
          keys.clear();
          renderer.render = render;
          roads.frame();
          return [side.status.near, side.status.phase, score.current];
        }, j);
        assert.deepEqual(data.slice(0, 2), [j, "walk"]);
        await page.keyboard.press("e");
        await page.click("#sideGo");
        await page.evaluate(() => {
          for (let k = 0; k < 8; k++) {
            dt = 0.05;
            t += dt;
            roads.frame();
            score.mix();
          }
        });
        if (process.env.SHOTS) await page.waitForTimeout(580);
        await shot(i + "" + j);
        for (const digit of solution[i * 2 + j]) {
          await page.keyboard.press(String(+digit + 1));
          if (i === 0 && j === 1)
            await page.evaluate(() => {
              t += 0.96;
              roads.frame();
            });
        }
        assert.equal(
          await page.evaluate(() => side.status.phase),
          "answer",
          i + " " + j,
        );
        assert.equal(await page.locator(".sidePlate img").count(), 1);
        await page.click("#sideGo");
        await page.click("#sideGo");
        console.log(i, j, data);
      }
    }
    await page.keyboard.press("v");
    assert.equal(await page.evaluate(() => save.sound), false);
    await page.reload();
    await page.waitForFunction('state==="menu"');
    assert.equal(await page.evaluate(() => Object.keys(save.forks).length), 10);
    assert.equal(await page.evaluate(() => album.count()), "10 из 119");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
