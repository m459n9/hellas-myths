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
      if (errors.length < 3) console.log(e.stack.slice(0, 400));
      errors.push(e.message);
    });
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 200));
    });
    page.setDefaultTimeout(12000);
    await page.goto(pathToFileURL("Эллада.html").href);
    await page.waitForFunction('state==="menu"');
    await page.click("#newGame");
    await page.click("#freeWalk");
    await page.waitForFunction('wander.status.mode==="walk"');
    await page.mouse.move(625, 326);
    await page.mouse.down();
    await page.mouse.move(724, 345, { steps: 4 });
    await page.mouse.up();
    assert.ok(await page.evaluate(() => Math.abs(wander.status.turn) > 0.2));
    await page.mouse.wheel(0, -270);
    await page.waitForFunction("wander.status.zoom<9.5");
    await page.keyboard.press("KeyF");
    await page.keyboard.down("KeyD");
    await page.waitForFunction("wander.status.h.x>.5");
    await page.keyboard.up("KeyD");
    await page.keyboard.press("m");
    await page.click('[data-area="0"]');
    await page.click("#warp");
    await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      save.sound = false;
    });
    await page.waitForTimeout(210);
    const results = await page.evaluate(() => {
      const draw = renderer.render.bind(renderer);
      renderer.render = () => {};
      const checked = [],
        chaptersSeen = new Set();
      const tick = () => {
        t += 0.05;
        dt = 0.05;
        roads.frame();
      };
      const go = () => {
        let n = 0;
        do {
          tick();
        } while (wander.status.walking && n++ < 800);
      };
      const E = () =>
        dispatchEvent(new KeyboardEvent("keydown", { code: "KeyE" }));
      const check = (i) => {
        const { nearest, h } = wander.status;
        if (nearest?.id !== i)
          throw new Error(
            "Missing " +
              i +
              " near " +
              nearest?.label +
              " at " +
              [h.x, h.z] +
              " " +
              $("walkNote")?.textContent,
          );
      };
      for (let i = 0; i < regions.length; i++) {
        wander.map(i);
        for (const n of regions[i].chapters) {
          document.querySelector('[data-link="' + (n - 1) + '"]').click();
          if (
            document.querySelector(".mapRead").textContent.includes("undefined")
          )
            throw Error("chapter " + n);
          chaptersSeen.add(n);
          $("mapBack").click();
        }
        $("goNow").click();
        for (let j of [0, 1, 2, 3, 0]) {
          go();
          check(i * 4 + j);
          E();
          tick();
          if (wander.status.mode !== "dialog") throw new Error("No dialog");
          if (document.querySelector(".mythDialog").offsetHeight > 420)
            throw Error("Overflow " + i + " " + j);
          if ($("enact")) {
            $("enact").click();
            for (let n = 0; n < 82; n++) tick();
            if (!wander.status.nearest?.obj.visible)
              throw Error("Hidden scene " + i);
          }
          $("goStory").click();
        }
        checked.push(save.explore.done[i]);
      }
      renderer.render = draw;
      tick();
      return [
        Object.keys(save.explore.scenes).length,
        checked.length,
        checked.every(Boolean),
        Object.keys(save.explore.found).length,
        chaptersSeen.size,
        save.index,
        save.done.length,
      ];
    });
    console.log("Free walk", results);
    assert.deepEqual(results, [9, 9, true, 27, 20, 0, 0]);
    await page.keyboard.press("m");
    await page.click(".wideMap header button:first-child");
    await page.reload();
    await page.waitForFunction('state==="menu"');
    await page.click("#start");
    assert.ok(
      await page.evaluate(
        () =>
          Object.keys(save.explore.done).length === 9 &&
          wander.status.area === 8,
      ),
    );
    await page.keyboard.press("m");
    await page.click('[data-area="6"]');
    await page.click("#warp");
    assert.ok(await page.evaluate(() => wander.status.area === 6));
    await page.click("#walkLeave");
    await page.click("#newGame");
    await page.click("#campaignMode");
    assert.ok(await page.evaluate(() => state === "film" && index === 0));
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
