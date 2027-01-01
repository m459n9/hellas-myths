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
    page.on("pageerror", (e) => errors.push(e.stack.slice(0, 340)));
    await page.goto(pathToFileURL("Эллада.html").href);
    await page.waitForFunction('state==="menu"');
    await page.click("#readBook");
    const shot = async (n) => {
      if (process.env.SHOTS)
        (await page.waitForTimeout(300),
          await page.screenshot({ path: "/tmp/ks" + n + ".jpg", quality: 88 }));
    };
    await shot("menu");
    const before = await page.evaluate(() => JSON.stringify(save));
    await page.click("#kinScenesButton");
    await shot(1);
    await page.locator('[data-kschapter="2"]').click({ timeout: 2000 });
    await shot(3);
    const check = await page.evaluate(() => {
      const seen = new Set(),
        shots = new Set(),
        mismatches = [];
      let questions = 0,
        cards = 0;
      for (let i = 0; i < 20; i++) {
        document.querySelectorAll("[data-kschapter]")[i].click();
        const all = [...document.querySelectorAll(".ksHero")];
        if (i === 2 && all.length !== 9) throw Error("Missing children");
        for (const node of all) {
          node.click();
          cards++;
          const id = node.dataset.kshero;
          seen.add(id);
          if (node.querySelector("img")) shots.add(id);
          const text = document.getElementById("ksDetail");
          if (
            !text.innerText.includes(node.querySelector("em").innerText) ||
            text.scrollHeight > text.clientHeight + 1 ||
            text.innerText.includes("undefined")
          )
            mismatches.push(id);
        }
        document.getElementById("ksQuiz").click();
        for (const node of all) {
          node.click();
          if (
            document
              .getElementById("ksDetail")
              .innerText.toLowerCase()
              .includes("верно!")
          ) {
            questions++;
            break;
          }
        }
      }
      return {
        cards,
        people: seen.size,
        portraits: shots.size,
        mismatches,
        questions,
      };
    });
    console.log(check);
    assert.equal(check.cards, 114);
    assert.equal(check.people, 79);
    assert.equal(check.questions, 20);
    assert.deepEqual(check.mismatches, []);
    await page.keyboard.press("Escape");
    assert.equal(await page.evaluate(() => state), "contents");
    await page.evaluate(() => kinScenes.open(19, () => contents()));
    assert.equal(await page.locator("#ksScore").innerText(), "20 / 20");
    await page.click("#ksNext");
    assert.equal(await page.evaluate(() => state), "contents");
    assert.equal(await page.evaluate(() => JSON.stringify(save)), before);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
