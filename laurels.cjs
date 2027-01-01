const { chromium } = require("playwright");
const { pathToFileURL } = require("node:url");
const assert = require("node:assert/strict");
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
    page.on("pageerror", (e) => {
      errors.push(e.stack.slice(0, 300));
      console.error(e.stack.slice(0, 300));
    });
    page.setDefaultTimeout(11000);
    await page.goto(pathToFileURL("Эллада.html").href);
    await page.waitForFunction('state==="menu"');
    await page.click("#readBook");
    await page.click("#laurelTrial");
    const use = (cmd) => page.locator('[data-la="' + cmd + '"]').click();
    const run = (cmd) =>
      page.evaluate(
        (c) => document.querySelector('[data-la="' + c + '"]').click(),
        cmd,
      );
    const shot = async (i) => {
      if (process.env.SHOTS)
        await page.screenshot({
          path: "/tmp/laurel" + i + ".jpg",
          quality: 90,
        });
    };
    const check = async (i, mode) => {
      await run("act" + i);
      await run("mode" + mode);
      await shot(i + "-" + mode);
      const overflow = await page.evaluate(() => {
        const r = (n) => n.getBoundingClientRect();
        const panel = document.querySelector(".laPanel");
        const parent = r(panel);
        return [...panel.children]
          .filter((node) => r(node).bottom > parent.bottom + 1)
          .map((node) => node.textContent.slice(0, 30));
      });
      assert.deepEqual(overflow, []);
    };
    for (let i = 0; i < 5; i++) await check(i, 1);
    await run("act0");
    await run("mode0");
    assert.equal(await page.evaluate(() => laurels.count()), 0);
    // Keep a partially solved board across a full application reload.
    await run("act1");
    await run("mode0");
    await page.evaluate(() => {
      document.querySelector('[data-la="hint"]').click();
      const cmd = document.getElementById("laNote").innerText.includes("левый")
        ? 0
        : 1;
      document.querySelectorAll(".laStep:not(:disabled)")[cmd].click();
    });
    const saved = await page.evaluate(() => JSON.stringify(save.laurels[1][0]));
    await page.reload();
    await page.waitForFunction('state==="menu"');
    await page.click("#readBook");
    await page.click("#laurelTrial");
    await run("act1");
    assert.equal(
      await page.evaluate(() => JSON.stringify(save.laurels[1][0])),
      saved,
    );
    await run("undo");
    for (let mode = 0; mode < 2; mode++) {
      for (const act of [1, 2, 3, 4, 0]) {
        await check(act, mode);
        await run("fresh");
        await run("again");
        if (act === 0) {
          await page.evaluate(async () => {
            const t = performance.now();
            while (!document.querySelector(".laVictory")) {
              if (performance.now() - t > 21000) throw Error("Forge timeout");
              const pin = parseFloat(
                document.getElementById("laPin").style.left,
              );
              if (
                Math.abs(pin - save.laurels[0][save.laurels[0].mode].mark) < 3
              )
                document.querySelector('[data-la="strike"]').click();
              await new Promise(requestAnimationFrame);
            }
          });
        }
        if (act === 1) {
          await page.evaluate(() => {
            for (
              let i = 0;
              i < 9 && !document.querySelector(".laVictory");
              i++
            ) {
              document.querySelector('[data-la="hint"]').click();
              const msg = document.getElementById("laNote").innerText;
              if (!msg.includes("уступ")) throw Error(msg);
              document
                .querySelectorAll(".laStep:not(:disabled)")
                [msg.includes("левый") ? 0 : 1].click();
            }
          });
        }
        if (act === 2) {
          await page.evaluate(async () => {
            for (
              let i = 0;
              i < 13 && !document.querySelector(".laVictory");
              i++
            ) {
              document.querySelector('[data-la="hint"]').click();
              const ids = [...document.querySelectorAll(".laAdvice")].map(
                (n) => n.dataset.la,
              );
              if (ids.length !== 2) throw Error("No legal pair");
              for (const id of ids)
                document.querySelector('[data-la="' + id + '"]').click();
              await new Promise((res) => setTimeout(res, 255));
            }
          });
        }
        if (act === 3) {
          await page.evaluate(() => {
            for (
              let i = 0;
              i < 20 && !document.querySelector(".laVictory");
              i++
            ) {
              document.querySelector('[data-la="hint"]').click();
              document.querySelector(".laAdvice").click();
            }
          });
        }
        if (act === 4) {
          await run("shoot");
          await page.waitForFunction(
            '!document.querySelector("[name=left]").disabled',
          );
          await run("hint");
          await page.evaluate(() => {
            const nums = document
              .getElementById("laNote")
              .innerText.match(/\d+/g);
            if (nums.length !== 2) throw Error("Archery hints");
            document.querySelectorAll(".laAimTools input").forEach((el, i) => {
              el.value = nums[i];
              el.dispatchEvent(new Event("input"));
            });
          });
          await use("shoot");
        }
        await page.locator(".laVictory").waitFor();
        const result = await page.evaluate(
          (i) => [laurels.won(i), laurels.count(), save.laurels[i].best],
          act,
        );
        console.log({ act, mode, result });
        assert.equal(result[0], true);
        assert.equal(result[2], mode + 1);
        const lives = await page.evaluate(() => {
          const original = save.hard;
          save.hard = false;
          const normal = maxHearts();
          save.hard = true;
          const hard = maxHearts();
          save.hard = original;
          return [normal, hard];
        });
        assert.deepEqual(lives, [result[1] >= 3 ? 6 : 5, 3]);
        if (act === 0) assert.equal(result[1], 5);
      }
    }
    await shot("win");
    await page.keyboard.press("Escape");
    assert.equal(await page.evaluate(() => state), "contents");
    await page.evaluate(() => laurels.open(4, contents));
    await run("fresh");
    await run("shoot");
    await use("exit");
    await page.waitForTimeout(950);
    assert.equal(await page.evaluate(() => state), "contents");
    assert.equal(await page.evaluate(() => laurels.count()), 5);
    await page.reload();
    await page.waitForFunction('state==="menu"');
    assert.deepEqual(
      await page.evaluate(() => [laurels.count(), maxHearts()]),
      [5, 6],
    );
    await page.evaluate(() => {
      enter(0);
      nextLine(true);
      pause();
    });
    await shot("Pause");
    await page.click("#giftButton");
    await shot("Gifts");
    await page.click('[data-gift="3"]');
    await page.click("#giftReturn");
    const results = await page.evaluate(() => {
      const stats = [];
      const stepTime = (n) => {
        for (let i = 0; i < n; i++) {
          t += 0.04;
          dt = 0.04;
          updateGame();
        }
        drawUI();
      };
      if (!active() || save.footwork !== 3 || p.hp !== 6) throw Error("return");
      dash();
      const at = p.wingTime;
      stepTime(5);
      if (!laurels.extraStep() || at === undefined)
        throw Error("missing second step");
      dash();
      stepTime(6);
      dash();
      if (p.cd < 1.35 || laurels.extraStep()) throw Error("third step");
      for (let style of [0, 1, 2]) {
        stepTime(50);
        save.footwork = style;
        dash();
        stats.push([p.cd, p.roll, p.guard]);
        stepTime(3);
      }
      return stats;
    });
    assert.deepEqual(results, [
      [1.1, 0.19, 0.42],
      [0.8, 0.225, 0.225],
      [1.45, 0.155, 0.655],
    ]);
    await page.keyboard.press("Escape");
    await page.click("#giftButton");
    await page.click("#giftTrials");
    await page.keyboard.press("Escape");
    assert.equal(await page.evaluate(() => state), "gifts");
    await page.keyboard.press("Escape");
    assert.equal(await page.evaluate(() => state), "field");
    console.log(
      "All five challenges and ten boards, reload, six hearts, four dash styles and golden wings OK",
    );
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
