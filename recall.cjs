const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const tab = await b.newPage({ viewport: { width: 1440, height: 810 } }),
      errors = [];
    tab.on("pageerror", (x) => errors.push(x.message));
    const go = async (f) =>
      tab.goto("file://" + process.cwd() + "/" + f + ".html");
    await go("Эллада");
    await tab.waitForFunction("state==='menu'");
    const answer = await tab.evaluate(() => {
      const warnings = [];
      const el = (s) => document.querySelector(s),
        rect = (s) => el(s).getBoundingClientRect();
      for (let i = 0; i < 20; i++) {
        enter(i);
        stopFilm();
        tell("@recall");
        for (let r = 0; r < 2; r++) {
          recallQuiz($("remember"), i, r, true);
          const opt = [...$("remember").querySelectorAll("button")];
          opt.find((x) => x.textContent.includes(recallItem(i, r)[1])).click();
          if (!el("#remember .correct") || el("#remember .miss"))
            warnings.push([i, r, "bad answer"]);
          if (rect("#remember").bottom > rect("#script").top - 5)
            warnings.push([i, r, "recall", rect("#remember").bottom]);
          if (
            rect("#who").right > rect("#caption").left &&
            $("who").offsetLeft + ctx.measureText($("who").textContent).width >
              $("caption").offsetLeft
          )
            warnings.push([i, "caption"]);
          if (rect("#speech").bottom > rect("#source").top)
            warnings.push([i, r, "speech"]);
          if (rect("#source").right > rect("#next").left)
            warnings.push([i, r, "ref"]);
        }
      }
      titleScreen();
      library(6, 11, 1);
      if (rect(".tabs button:last-child").right > rect(".close").left)
        warnings.push(["tabs"]);
      const first = [
        ...document.querySelectorAll(".page .recallChoices button"),
      ];
      first.find((x) => x.textContent.includes(threads[11][5])).click();
      if (correctCount() !== 39) warnings.push(["counter"]);
      $("hardOnes").click();
      document
        .querySelectorAll(".page .recallChoices button")
        .forEach((btn) => {
          if (btn.textContent.includes(threads[11][4])) btn.click();
        });
      return [
        warnings,
        correctCount(),
        document.querySelector(".page .why").textContent.length,
      ];
    });
    console.log(answer);
    if (process.env.SHOW_RECALL) {
      await tab.screenshot({ path: "/tmp/recallMenu.jpg" });
      await tab.evaluate(() => {
        enter(7);
        stopFilm();
        tell("@recall");
        $("remember").querySelector("button").click();
      });
      await tab.waitForTimeout(400);
      await tab.screenshot({ path: "/tmp/recallScreen.jpg" });
    }
    await tab.reload();
    await tab.waitForFunction("state==='menu'");
    assert.equal(await tab.evaluate(() => correctCount()), 40);
    await tab.setViewportSize({ width: 390, height: 844 });
    await go("Книга Эллады");
    assert.deepEqual(
      await tab.evaluate(() => [
        document.querySelectorAll("article").length,
        document.documentElement.scrollWidth,
        [...document.querySelectorAll("h3")].filter(
          (x) => x.textContent === "Проверка памяти",
        ).length,
      ]),
      [20, 390, 20],
    );
    assert.deepEqual(errors, []);
    assert.deepEqual(answer[0], []);
    assert.equal(answer[1], 40);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
