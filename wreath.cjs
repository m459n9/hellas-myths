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
      viewport: { width: 1440, height: 810 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.stack.slice(0, 180)));
    await page.goto(pathToFileURL("Эллада.html").href);
    const ready = () => page.waitForFunction('state==="menu"');
    await ready();
    const shot = async (id) => {
      if (process.env.SHOTS) {
        await page.waitForTimeout(530);
        await page.screenshot({
          path: "/tmp/story-" + id + ".jpg",
          quality: 93,
        });
      }
    };
    await page.evaluate(() => {
      save.sound = false;
      save.done = Array.from({ length: 10 }, (_, i) => i);
      save.stages[10] = { step: 6, x: -7, y: 3, hp: 5 };
      save.index = 10;
      delete save.laboursVersion;
      localStorage.setItem(
        "hellas-slot-1-2",
        JSON.stringify({ data: save, at: Date.now() }),
      );
      write();
    });
    await page.reload();
    await ready();
    assert.ok(
      await page.evaluate(
        () =>
          save.stages[10].step === 10 &&
          album.count() === "41 из 123" &&
          migrateLabours(save).stages[10].step === 10,
      ),
    );
    await page.click("#start");
    assert.equal(await page.evaluate(() => g.kind), "vault");
    await page.evaluate(() => {
      stopFilm();
      titleScreen();
    });
    await page.click("#readBook");
    await page.click("#stories");
    await shot("episodes39");
    await page.click("#wreathPlay");
    await shot("wreath39");
    await page.evaluate(() => {
      window.orig = JSON.stringify(save);
    });
    for (let i = 0; i < 12; i++) {
      await page.evaluate((i) => kleos.open(i), i);
      assert.ok(
        await page.evaluate(() => {
          const b = $("wreath").getBoundingClientRect();
          return (
            b.y >= 0 &&
            b.bottom <= innerHeight &&
            $("wPlay").getBoundingClientRect().right < innerWidth &&
            !$("wreath").textContent.includes("undefined")
          );
        }),
      );
      await page.click("#wPlay");
      await page.evaluate(() => {
        if (state === "film") nextLine(true);
      });
      assert.deepEqual(
        await page.evaluate(() => [index, beatNo, standaloneScene, !!active()]),
        [10, i, "wreath", true],
      );
      if ([3, 6, 7, 8].includes(i)) {
        await shot("deed" + i);
        await page.keyboard.press("q");
        assert.ok(
          await page.evaluate(
            () =>
              state === "info" &&
              !$("overlay").textContent.includes("Девять голов"),
          ),
        );
        await page.keyboard.press("Escape");
      }
      if (i === 3) {
        await page.evaluate(() => {
          Object.assign(p, pos(g.lab.drift.x, g.lab.drift.y));
        });
        await page.waitForFunction('g.lab.phase==="bind"');
        await page.evaluate(() => {
          Object.assign(p, pos(g.lab.boar.x - 0.5, g.lab.boar.y + 0.3));
        });
        await page.keyboard.down("e");
        await page.waitForFunction('state==="film"&&scene.plate');
        await page.keyboard.up("e");
        await shot("win39");
        await page.click("#skip");
        await page.waitForFunction('state==="wreath"');
        await shot("result39");
        assert.ok(
          await page.evaluate(
            () =>
              JSON.parse(localStorage.getItem("hellas-wreath-1"))[3].rank >=
                2 && JSON.stringify(save) === orig,
          ),
        );
      }
    }
    await page.keyboard.press("Escape");
    await page.click('button:has-text("К подвигам")');
    await page.reload();
    await ready();
    assert.deepEqual(
      await page.evaluate(() => [
        save.index,
        save.stages[10].step,
        JSON.parse(localStorage.getItem("hellas-wreath-1"))[3].runs,
        album.count(),
      ]),
      [10, 10, 1, "42 из 123"],
    );
    await page.click("#settings");
    await page.click("#slots");
    await page.click("#load2");
    await page.click("#slotConfirm");
    assert.ok(
      await page.evaluate(
        () => g.kind === "vault" && save.stages[10].step === 10,
      ),
    );
    assert.deepEqual(errors, []);
    console.log(
      "12 standalone labours, hints, clean win, saved medals, legacy campaign and slot OK",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
