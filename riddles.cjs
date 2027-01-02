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
      viewport: { width: 1280, height: 720 },
      offline: true,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.stack.slice(0, 290)));
    await page.goto(pathToFileURL("Эллада.html").href);
    const ready = async () => {
      await page.waitForFunction('state==="menu"');
      await page.addScriptTag({
        content: require("./puzzle-driver.cjs").toString(),
      });
    };
    await ready();
    const shot = async (id) => {
      if (process.env.SHOTS)
        await page.screenshot({
          path: "/tmp/story-" + id + ".jpg",
          quality: 92,
        });
    };
    const click = (id) => page.click("#" + id);
    await click("readBook");
    await click("plan");
    assert.equal(
      await page.evaluate(() => {
        let total = 0;
        for (let n = 0; n < 12; n++) {
          itinerary.open(n);
          const card = document.querySelector(".itinerary");
          if (card.offsetHeight > 810 || card.innerText.includes("undefined"))
            throw Error("evening " + n);
          total += card.querySelectorAll("[data-night-task]").length;
        }
        itinerary.open(1);
        return total;
      }),
      103,
    );
    await shot("plan");
    await page.click('[data-night-task="1"]');
    await page.evaluate(() => roads.close());
    assert.ok(
      await page.evaluate(() => state === "itinerary" && !!$("nightAlbum")),
    );
    await click("nightAlbum");
    await page.keyboard.press("Escape");
    await page.evaluate(() => {
      itinerary.open(0);
      document.querySelector('[data-night-task="4"]').click();
    });
    await click("walkSave");
    await click("store3");
    await click("slotsBack");
    await page.evaluate(() => {
      roads.close();
      titleScreen();
    });
    await click("settings");
    await click("slots");
    await click("load3");
    await click("slotConfirm");
    assert.ok(
      await page.evaluate(
        () => state === "roads" && wander.status.mode === "walk",
      ),
    );
    await page.evaluate(() => {
      roads.close();
      titleScreen();
    });
    const keys = await page.evaluate(() => Object.keys(riddles.catalog));
    assert.equal(keys.length, 20);
    for (const key of keys) {
      const i = +key.split(":")[0];
      await page.evaluate((key) => {
        save.sound = false;
        const [idx, n] = key.split(":").map(Number);
        save.index = idx;
        save.stages[idx] = { step: n, x: 0, y: 0, hp: 4 };
        enter(idx, true);
        stopFilm();
        setState("field");
        succeed();
        if (state !== "riddle" || g.lock) throw Error("missing board " + key);
        $("puzzleHint").click();
        $("puzzleHint").click();
      }, key);
      if ([0, 5, 11, 13, 17, 19].includes(i)) await shot("panel" + i);
      assert.ok(
        await page.evaluate(() => {
          const tip = $("puzzleTip").getBoundingClientRect();
          return (
            tip.bottom <
              document
                .querySelector("#puzzleCard footer")
                .getBoundingClientRect().top &&
            $("puzzleCard").scrollHeight <= $("puzzleCard").clientHeight + 1
          );
        }),
        "Panel overflow " + key,
      );
      if (i === 0) {
        await page.click('[data-piece="3"]');
        const data = await page.evaluate(() =>
          JSON.stringify(save.stages[0].riddle),
        );
        await page.keyboard.press("Escape");
        await click("store1");
        await page.reload();
        await ready();
        await click("start");
        assert.equal(
          await page.evaluate(() => JSON.stringify(save.stages[0].riddle)),
          data,
        );
        await page.keyboard.press("Backspace");
        assert.equal(
          await page.evaluate(() => save.stages[0].riddle.past.length),
          0,
        );
        await click("slots");
        await click("load1");
        await click("slotConfirm");
        assert.equal(
          await page.evaluate(() => JSON.stringify(save.stages[0].riddle)),
          data,
        );
      }
      await page.evaluate((key) => {
        const piece = (i) =>
          document.querySelector('[data-piece="' + i + '"]').click();
        const { type, data } = riddles.catalog[key];
        $("puzzleReset").click();
        if (type === "seals") [0, 1, 4].forEach(piece);
        if (type === "flow") [data[3], data[5]].forEach(piece);
        if (type === "order") [1, 3].forEach(piece);
        if (type === "pour") [0, 2].forEach(piece);
        if (type === "trail")
          (key === "1:1" ? [1, 6, 7, 2, 3, 8] : data.slice(1, 4)).forEach(
            piece,
          );
        let backtracked = false;
        for (
          let n = 0;
          n < 155 && !$("puzzleCard").classList.contains("solved");
          n++
        ) {
          if (!document.querySelector(".guideMove")) $("puzzleHint").click();
          const button = document.querySelector(".guideMove");
          if (!button || button.disabled)
            throw Error(
              "No guidance " + key + " " + $("puzzleTip").textContent,
            );
          if (button.id === "puzzleUndo") backtracked = true;
          button.click();
        }
        if (key === "1:1" && !backtracked) throw Error("Dead end ignored");
        if (!$("puzzleCard").classList.contains("solved"))
          throw Error("Unsolved " + key);
        $("puzzleReset").click();
      }, key);
      await page.evaluate(() => solvePanel());
    }
    assert.deepEqual(errors, []);
    assert.equal(
      await page.evaluate(() => Object.keys(save.solutions).length),
      20,
    );
    console.log("20 puzzles solved, saved, loaded, checked for overflow");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
