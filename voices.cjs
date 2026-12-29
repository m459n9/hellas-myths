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
      if (errors.length < 3) console.log(e.stack.slice(0, 330));
      errors.push(e.message);
    });
    page.setDefaultTimeout(10000);
    await page.goto(pathToFileURL("Эллада.html").href);
    await page.waitForFunction('state==="menu"');
    async function shot(id) {
      if (process.env.SHOTS) {
        await page.waitForTimeout(660);
        await page.screenshot({
          path: "/tmp/voices" + id + ".jpg",
          quality: 93,
        });
      }
    }
    await shot("title");
    await page.click("#readBook");
    await page.click("#duets");
    await shot("list");
    await page.click('[data-night="15"]');
    await shot("pair");
    await page.keyboard.press("ArrowRight");
    assert.equal(await page.evaluate(() => hearth.page), 1);
    await page.keyboard.press("Escape");
    await page.click("#resumeReading");
    assert.equal(await page.evaluate(() => hearth.page), 1);
    await page.click(".voiceExit");
    await page.evaluate(() => {
      enter(19);
      stopFilm();
      tell("@recall");
    });
    await page.click("#quizToggle");
    assert.ok(await page.isHidden("#remember"));
    await page.click("#quizToggle");
    await shot("recap");
    await page.click("#toVoices");
    await page.click(".voiceExit");
    assert.ok(await page.evaluate(() => state === "film" && scene.recap));
    const report = await page.evaluate(() => {
      const pages = [],
        tall = [],
        flags = [],
        check = (x) => {
          if (!x) throw Error("check failed");
        };
      check(
        new Set(evenings.flat()).size === 20 && evenings.flat().length === 20,
      );
      roads.open();
      for (let i = 0; i < 20; i++) {
        roads.voices(i);
        pages.push(hearth.count);
        for (let j = 0; j < hearth.count; j++) {
          check(hearth.page === j);
          const box = document.querySelector(".voiceBody");
          if (box.scrollHeight > box.clientHeight + 2) tall.push([i, j]);
          if (
            box.innerText.includes("undefined") ||
            box.scrollWidth > box.clientWidth
          )
            flags.push([i, j]);
          if (j < 2) {
            t += 2;
            dt = 0.045;
            roads.frame();
          }
          $("nextVoice").click();
        }
      }
      check(Object.values(save.voices).filter((v) => v === 3).length === 20);
      return {
        pages: pages.reduce((x, y) => x + y, 0),
        scroll: tall.length,
        flags,
      };
    });
    console.log(report);
    assert.deepEqual(report.flags, []);
    await page.goto(pathToFileURL("Книга Эллады.html").href);
    assert.equal(await page.locator("details.pair").count(), 20);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
