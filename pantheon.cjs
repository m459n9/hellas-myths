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
      viewport: { width: 1280, height: 720 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(12000);
    await page.goto(
      pathToFileURL(process.env.HELLAS_GAME || "Эллада.html").href,
    );
    const menu = () => page.waitForFunction('state==="menu"');
    await menu();
    await page.click("#readBook");
    await page.click("#allChapters");
    await page.getByRole("button", { name: /^Боги ·/ }).click();
    const warnings = await page.evaluate(async () => {
      const issues = [];
      const q = (s) => document.querySelector(s);
      const cards = pantheon.cards;
      if (
        cards.length !== 117 ||
        new Set(cards.map((a) => file(a.portrait + ".webp"))).size !== 117
      )
        issues.push("portraits");
      for (const a of cards) {
        const id = a.id;
        const selector = '[data-god-id="' + id + '"]';
        q(selector).click();
        const img = q(".godBust img");
        await img.decode();
        if (img.naturalWidth < 300 || img.src !== file(a.portrait + ".webp"))
          issues.push(id + " picture");
        if (
          !a.role ||
          !a.source ||
          !a.story ||
          !a.other.length ||
          !chapters[a.chapter] ||
          !!a.question !== !!a.answer
        )
          issues.push(id + " content");
        const pane = q(".godPage");
        if (
          !pane.textContent.includes(a.name) ||
          pane.scrollWidth > pane.clientWidth + 1 ||
          pane.textContent.includes("undefined")
        )
          issues.push(id + " text");
        if ($("godKin")) {
          $("godKin").click();
          if (q(".kinCard")?.dataset.selected !== id)
            issues.push(id + " relation " + q(".kinCard")?.dataset.selected);
          library(4, a.index);
        }
      }
      return issues;
    });
    assert.deepEqual(warnings, []);
    const current = () =>
      page.locator("#godList .active").getAttribute("data-god-id");
    for (const [name, id] of [
      ["Кора", "persephone"],
      ["Геката", "hectate"],
      ["Марс", "ares"],
      ["Арес", "ares"],
    ]) {
      await page.fill("#godSearch", name);
      assert.equal(await current(), id);
    }
    await page.click('[data-link-god="phobos"]');
    assert.equal(await current(), "phobos");
    await page.click("#godBack");
    assert.equal(await current(), "ares");
    await page.click("#godKin");
    await page.getByRole("button", { name: /К богам/ }).click();
    assert.equal(await current(), "ares");
    await page.fill("#godSearch", "Геракл");
    assert.deepEqual(
      await page
        .locator("[data-story-end]")
        .evaluateAll((nodes) => nodes.map((b) => +b.dataset.storyEnd)),
      [10, 5],
    );
    await page.click("#godAfter");
    assert.equal(
      await page
        .locator("#afterChapters [aria-current=true]")
        .getAttribute("data-end"),
      "10",
    );
    await page.keyboard.press("Escape");
    await page.fill("#godSearch", "Крон");
    await page.click("#godAfter");
    assert.equal(
      await page
        .locator("#afterChapters [aria-current=true]")
        .getAttribute("data-end"),
      "3",
    );
    await page.keyboard.press("Escape");
    assert.equal(await current(), "cronus");
    await page.click("#godChapter");
    await page.click("#readAfter");
    await page.keyboard.press("Escape");
    assert.equal(await page.evaluate("state"), "library");
    await page.click("#readAfter");
    const checks = await page.evaluate(async () => {
      const q = (s) => document.querySelector(s),
        fail = [];
      function verify(ok, msg) {
        if (!ok) fail.push(msg);
      }
      const before = JSON.stringify([save.stages, save.index, save.done]);
      for (let i = 0; i < 20; i++) {
        q('[data-end="' + i + '"]').click();
        const navTop = $("afterChapters").getBoundingClientRect().top;
        function fits(s) {
          const box = q(s).getBoundingClientRect();
          verify(
            box.bottom <= navTop &&
              box.left >= 0 &&
              box.right <= innerWidth + 1,
            s + " " + i,
          );
        }
        fits(".afterIntro");
        verify(
          !$("afterPane").textContent.includes("undefined"),
          "missing portrait label " + i,
        );
        verify(!$("afterSort"), "locked");
        q('[data-part="1"]').click();
        fits(".afterRead");
        await q(".afterHero img").decode();
        verify(!$("afterSort"), "one story");
        $("afterOther").click();
        fits(".afterRead");
        await q(".afterHero img").decode();
        $("afterSort").click();
        const beat = (n) => q('[data-beat="' + n + '"]');
        beat(2).click();
        verify(!beat(2).disabled && !$("afterDone"), "mistake");
        for (let n = 0; n < 3; n++) beat(n).click();
        fits(".afterSort");
        verify($("afterDone") && save.afterStories[i] === 7, "completion " + i);
      }
      $("afterDone").click();
      verify(
        state === "library" &&
          before === JSON.stringify([save.stages, save.index, save.done]),
        "changed campaign",
      );
      return fail;
    });
    assert.deepEqual(checks, []);
    await page.reload();
    await menu();
    assert.equal(
      await page.evaluate(
        "Object.values(save.afterStories).filter(v=>v===7).length",
      ),
      20,
    );
    assert.equal(
      await page.evaluate(
        'enter(3);stopFilm();tell("@recall");$("toAfter").click();state',
      ),
      "after",
    );
    await page.keyboard.press("Escape");
    assert.ok(
      await page.evaluate(
        'state==="film"&&!$("film").hidden&&$("toAfter").textContent.includes("✓")',
      ),
    );
    await page.evaluate('stopFilm();ending();$("endAfter").click()');
    await page.click("#afterExit");
    assert.equal(await page.evaluate("state"), "finish");
    await page.setViewportSize({ width: 390, height: 820 });
    await page.goto(
      pathToFileURL(process.env.HELLAS_BOOK || "Книга Эллады.html").href +
        "#god-ares",
    );
    await page.waitForSelector("#god-ares[open]");
    const results = await page.evaluate(async () => {
      const cards = [...document.querySelectorAll("details.divine")],
        ends = [...document.querySelectorAll("details.storyEnd")];
      const missing = [
        ...document.querySelectorAll('a[href^="#god-"],a[href^="#end-"]'),
      ].filter((a) => !document.getElementById(a.hash.slice(1)));
      for (const el of [...cards, ...ends]) {
        el.open = true;
        for (const img of el.querySelectorAll("img")) await img.decode();
      }
      return [
        cards.length,
        ends.length,
        missing.length,
        document.documentElement.scrollWidth <= innerWidth,
        document.body.textContent.split("undefined").length === 1,
      ];
    });
    assert.deepEqual(results, [117, 20, 0, true, true]);
    assert.deepEqual(errors, []);
    console.log(
      "117 biographies, 40 stories, 20 event chains, autosave, recap, standalone reader OK",
    );
  } finally {
    await browser.close();
  }
})();
