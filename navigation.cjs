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
      if (!errors.length) console.log(e.stack.slice(0, 350));
      errors.push(e.message);
    });
    page.setDefaultTimeout(7000);
    await page.goto(pathToFileURL("Эллада.html").href);
    await page.waitForFunction('state==="menu"');
    assert.deepEqual(await page.locator("#mainMenu button").allTextContents(), [
      "Новая игра",
      "Продолжить",
      "Настройки",
      "Книга",
      "Тесты",
      "Выйти",
    ]);
    assert.equal(await page.isDisabled("#start"), true);
    assert.ok(
      (await page.innerText(".buildNumber")).includes(
        require("./package.json").version,
      ),
    );
    await page.click("#newGame");
    await page.hover("#freeWalk");
    await page.waitForFunction(
      'Array.from(document.querySelectorAll(".levelPreview")).every(image=>image.naturalWidth>0)',
    );
    await page.keyboard.press("Escape");
    const press = (k) => page.keyboard.press(k),
      click = (k) => page.click("#" + k);
    await click("settings");
    await click("pref-noTests");
    await click("pref-flat");
    await page.locator("#pref-musicLevel").fill("38");
    await press("Escape");
    await click("tests");
    await page.waitForSelector(".recallChoices");
    await press("Escape");
    await click("exitGame");
    await press("Escape");
    await click("newGame");
    await click("campaignMode");
    await press("Escape");
    await page.waitForFunction("active()&&view.isOrthographicCamera");
    await press("Escape");
    await page.click('[onclick="titleScreen()"]');
    await page.reload();
    await page.waitForFunction('state==="menu"');
    assert.ok(
      await page.evaluate(
        () => save.flat && save.noTests && save.musicLevel === 0.38,
      ),
    );
    await click("settings");
    await click("pref-flat");
    await press("Escape");
    await click("newGame");
    await click("campaignMode");
    await click("resumeMode");
    if (await page.evaluate(() => state === "film")) await press("Escape");
    await page.waitForFunction("active()&&view.isPerspectiveCamera");
    await page.keyboard.down("KeyZ");
    await page.waitForFunction("orbit>.64");
    await page.keyboard.up("KeyZ");
    assert.ok(
      await page.evaluate(() => {
        const m = screen(p.x, p.y),
          q = groundPoint(m);
        return dist(p, q) < 0.32 && Number.isFinite(q.x);
      }),
    );
    await press("KeyC");
    await page.waitForFunction("orbit===0");
    await press("Escape");
    await page.click('[onclick="titleScreen()"]');
    await click("readBook");
    await click("allChapters");
    // Chapter XX still offers its standalone orchard without awarding campaign progress.
    assert.deepEqual(
      await page.evaluate(() => {
        library(0, 19);
        return [
          ...document.querySelectorAll('#overlay [onclick^="enter(19"]'),
        ].map((b) => b.getAttribute("onclick"));
      }),
      ["enter(19,false,true)"],
    );
    await press("Escape");
    await click("visit");
    await page.waitForFunction('wander.status.mode==="walk"');
    await click("walkLeave");
    await click("newGame");
    await click("freeWalk");
    await click("restartMode");
    await page.waitForFunction('wander.status.mode==="walk"');
    assert.ok(
      await page.evaluate(
        () => save.stages[0] && save.explore && save.musicLevel === 0.38,
      ),
    );
    await click("walkLeave");
    await page.goto(pathToFileURL("Книга Эллады.html").href);
    assert.equal(await page.locator("details.region").count(), 9);
    await page.click('a[href="#region0"]');
    await page.waitForSelector("#region0[open]");
    assert.deepEqual(errors, []);
    console.log(
      "Menu, preferences, tests, save isolation, 3D camera and regional reader OK",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
