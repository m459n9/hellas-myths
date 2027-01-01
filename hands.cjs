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
      viewport: { width: 1440, height: 810 },
      hasTouch: true,
      offline: true,
      serviceWorkers: "block",
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.stack.slice(0, 500)));
    page.on("request", (req) => {
      if (/^https?:/i.test(req.url())) errors.push(req.url());
    });
    await page.goto(
      pathToFileURL(process.env.HELLAS_GAME || "Эллада.html").href,
    );
    await page.waitForFunction('state==="menu"');
    await page.addScriptTag({
      content: require("./hands-driver.cjs").toString(),
    });
    const control = (cmd) => page.locator('[data-hand="' + cmd + '"]');
    const key = (code) => page.keyboard.press(code);
    const check = async (id, stage) => {
      const result = await page.evaluate(() => {
        const root = $("handBoard");
        const rect = (e) => e.getBoundingClientRect();
        const art = rect(root.querySelector(".handArt"));
        const controls = [...root.querySelectorAll("button")].filter(
          (b) => !b.closest("[hidden]"),
        );
        return {
          state,
          id: root.dataset.table,
          won: root.classList.contains("handWon"),
          fits:
            rect(root).bottom <= innerHeight + 1 &&
            rect(root).right <= innerWidth + 1 &&
            rect($("handNote")).bottom <
              rect(root.querySelector("footer")).top &&
            rect($("handPrize")).bottom <
              rect(root.querySelector("footer")).top &&
            rect(root.querySelector(".handSource")).top >= art.bottom - 1 &&
            controls.every(
              (b) =>
                rect(b).bottom <= rect(root).bottom &&
                rect(b).right <= rect(root).right,
            ),
        };
      });
      assert.deepEqual(result, {
        state: "hands",
        id,
        won: stage === "won",
        fits: true,
      });
      if (process.env.SHOTS) {
        await page.waitForTimeout(330);
        await page.screenshot({
          path: "/tmp/hands-" + id + "-" + stage + ".jpg",
          quality: 90,
        });
      }
    };
    for (const id of ["5.1", "15.1", "16.0"]) {
      // Start in reach of the real object. All interactions use the ordinary UI.
      await page.evaluate((id) => {
        save.sound = false;
        const [chapter, n] = id.split(".").map(Number);
        save.stages[chapter] = { step: n, x: 0, y: 0, hp: 4 };
        enter(chapter, true);
        stopFilm();
        setState("field");
        const target = g.actors[0];
        p.x = target.x + 1;
        p.y = target.y;
      }, id);
      const stage = () =>
        page.evaluate(() => JSON.stringify(save.stages[index]));
      const snapshot = await stage();
      await key("e");
      await check(id, "start");
      await key("h");
      assert.equal(await page.locator(".handGuide").count(), 1);
      await key("Escape");
      assert.ok(
        await page.evaluate(
          () => state === "field" && !g.crafted && !g.lock && !$("handBoard"),
        ),
      );
      assert.equal(await stage(), snapshot);
      await key("e");
      await key("e");
      await check(id, "restart");
      if (id === "5.1") {
        const art = await page.locator(".handArt").boundingBox();
        await page.mouse.move(art.x + 80, art.y + 190);
        await page.mouse.down();
        await page.mouse.move(art.x + 80, art.y + 90);
        await page.mouse.up();
        assert.ok(await control("undo").isEnabled());
        await key("Backspace");
        await key("ArrowRight");
        await control("go2").tap();
        assert.match(await page.locator("#handNote").innerText(), /Вихрь/);
      } else if (id === "15.1") {
        await key("ArrowDown");
        await key("ArrowLeft");
        assert.equal(
          await page.locator(".handActive").getAttribute("id"),
          "handTurn1",
        );
        await control("2+").tap();
      } else {
        await key("2");
        await key("ArrowRight");
        await key("ArrowDown");
        await key("Enter");
        assert.match(await page.locator("#handNote").innerText(), /обшивку/);
        await key("q");
        await control("seat7").tap();
        assert.equal(await page.locator(".handSlot svg").count(), 4);
        await control("seat8").click();
        assert.equal(await page.locator(".handSlot svg").count(), 0);
      }
      await key("Backspace");
      await key("r");
      assert.ok(await control("undo").isDisabled());
      if (id === "16.0") await control("seat8").click();
      if (id === "15.1") await control("0-").click();
      if (id === "5.1") await control("go1").click();
      await control("tip").click();
      await check(id, "hint");
      if (id === "16.0")
        assert.ok(
          await control("undo").evaluate((b) =>
            b.classList.contains("handGuide"),
          ),
        );
      await page.evaluate(() => {
        const root = $("handBoard");
        for (let n = 0; n < 55 && !root.classList.contains("handWon"); n++) {
          root.querySelector('[data-hand="tip"]').click();
          const target = root.querySelector(".handGuide");
          if (!target || target.disabled || target.closest("[hidden]"))
            throw Error("No accessible hint");
          target.click();
        }
      });
      await check(id, "won");
      // Closing the board must preserve its state even after loading the chapter again.
      const checkpoint=await stage();
      assert.ok(JSON.parse(checkpoint).handwork.history.length>0);
      await key("Escape");
      await page.evaluate(()=>enter(index,true));
      await key("e");
      await check(id, "won");
      assert.deepEqual(JSON.parse(await stage()), JSON.parse(checkpoint));
      await control("reset").tap();
      await check(id, "reset");
      await page.evaluate(() => solveHands());
      assert.ok(
        await page.evaluate(
          () =>
            g.crafted &&
            ["film", "riddle", "choice"].includes(state) &&
            !$("handBoard"),
        ),
      );
    }
    assert.deepEqual(errors, []);
    console.log(
      "3 tabletop scenes solved offline through field controls, hints and independent solutions",
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
