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
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(pathToFileURL("Эллада.html").href);
    await page.waitForFunction('state==="menu"');
    await page.click("#readBook");
    await page.click("#galleryButton");
    const count = await page.evaluate(() => {
      for (const [idx, [role, , , , , route]] of repertoire.entries()) {
        if (!studio.roles[role]) throw Error(role);
        const select = $("roster");
        select.value = idx;
        select.dispatchEvent(new Event("change"));
        if (route !== undefined) {
          for (let n = 0; n < 4; n++) {
            portraits.choose(n);
            portraits.render();
          }
          $("heroJump").click();
          if (roads.status.route !== route || roads.status.mode !== "pick")
            throw Error(role + " route");
          roads.close();
          if (state !== "gallery") throw Error(role + " gallery");
        }
      }
      return repertoire.length;
    });
    assert.equal(count, 67);
    console.log("Gallery", count);
    await page.keyboard.press("Escape");
    await page.click("#pathsButton");
    await page.click('[onclick="roads.atlas()"]');
    if (process.env.SHOTS)
      await page.screenshot({ path: "/tmp/atlas.jpg", quality: 95 });
    const stats = await page.evaluate(() => {
      const check = (ok, i) => {
        if (!ok) throw Error("Atlas " + i);
      };
      const all = atlasEntries();
      check(
        records.length === 40 &&
          all.length === 203 &&
          records.every((r, i) => all[i] === r),
        "legacy keys",
      );
      check(
        new Set(all.map((r) => r[4])).size === all.length,
        "unique prompts",
      );
      check(
        all
          .slice(123, 143)
          .every((r) => r[9].includes("https://beta.perseus.tufts.edu/")),
        "source links",
      );
      document.querySelector('[data-set="quiz"]').click();
      check($("aList").children.length === 203, "unanswered");
      document.querySelector('[data-set="all"]').click();
      for (const [i, record] of all.entries()) {
        check(
          record.length === 10 &&
            chapters[record[0] - 1] &&
            chapters[record[1] - 1] &&
            new Set(record.slice(5, 8)).size === 3,
          i,
        );
        document.querySelector('[data-idx="' + i + '"]').click();
        check(
          $("aPage").innerText.includes(record[2]) &&
            $("aChoices").children.length === 3,
          i,
        );
        document.querySelector('[data-answer="1"]').click();
        check(
          save.atlas[i] === -1 && $("aResult").textContent.includes(record[8]),
          i,
        );
      }
      document.querySelector('[data-set="miss"]').click();
      check($("aList").children.length === all.length, "misses");
      for (let i = 0; i < all.length; i++) {
        const ans = document.querySelector('[data-answer="0"]');
        check(ans && $("aList").children.length === all.length - i, i);
        const id = +$("aList").querySelector(".picked").dataset.idx;
        ans.click();
        check(save.atlas[id] === 1, id);
        $("aNext").click();
      }
      check(!$("aList").children.length, "reset");
      document.querySelector('[data-set="all"]').click();
      for (const b of $("aList").children) {
        b.click();
        check(
          !$("aPage").innerText.includes("undefined") &&
            $("aPage").scrollWidth <= $("aPage").clientWidth,
          b.dataset.idx,
        );
      }
      return {
        stories: $("aList").children.length,
        correct: Object.keys(save.atlas).length,
      };
    });
    assert.equal(stats.stories, 203);
    await page.click("#aRound");
    if (process.env.SHOTS)
      await page.screenshot({ path: "/tmp/atlas-round39.jpg", quality: 93 });
    await page.evaluate(() => {
      const ok = (x, s) => {
        if (!x) throw Error("Round " + s);
      };
      ok($("aSearch").hidden && $("aTabs").offsetWidth === 0, "tabs");
      const qs = new Set();
      for (let n = 0; n < 5; n++) {
        ok($("aNext").disabled && $("aHintText").hidden, "prompt");
        qs.add($("aPrompt").querySelector("strong").textContent);
        if (!n) {
          $("aHint").click();
          ok(
            !$("aHintText").hidden && $("aHintText").textContent.length > 20,
            "hint",
          );
          $("aHint").click();
          $("aHint").click();
        }
        document
          .querySelector('[data-answer="' + (n === 1 ? "2" : "0") + '"]')
          .click();
        ok(
          !$("aNext").disabled && $("aResult").textContent.length > 10,
          "explanation",
        );
        $("aNext").click();
      }
      ok(
        qs.size === 5 &&
          $("aPage").textContent.includes("Верно 4 из 5") &&
          $("aPage").textContent.includes("Подсказок использовано　1"),
        "summary",
      );
      const missed = Object.keys(save.atlas).find((k) => save.atlas[k] === -1);
      $("aMore").click();
      ok(
        $("aPrompt").textContent.includes(atlasEntries()[missed][4]),
        "repeat",
      );
      document.querySelector('[data-answer="0"]').click();
      $("aRound").click();
      ok(!$("aSearch").hidden && $("aList").children.length === 203, "back");
      document.querySelector('[data-set="quiz"]').click();
      ok(!$("aList").children.length, "all answered");
      document.querySelector('[data-set="all"]').click();
    });
    await page.fill("#aSearch", "Горсть земли");
    assert.ok(
      await page
        .locator("#aList")
        .innerText()
        .then((t) => t.includes("Фивы")),
    );
    await page.fill("#aSearch", "Одиссей");
    assert.ok((await page.locator("#aList button").count()) > 0);
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");
    await page.evaluate(() => library(0, 19));
    await page.click('[onclick*="atlas(bookIndex"]');
    assert.ok((await page.innerText(".aBanner")).includes("XX"));
    await page.click("#aRelated");
    await page.click(".atlasPanel header button:last-child");
    assert.equal(await page.evaluate(() => state), "library");
    await page.reload();
    await page.waitForFunction('state==="menu"');
    assert.equal(
      await page.evaluate(
        () => Object.values(save.atlas).filter((x) => x === 1).length,
      ),
      203,
    );
    await page.goto(pathToFileURL("Книга Эллады.html").href);
    assert.equal(await page.locator("details.atlas").count(), 203);
    assert.equal(
      await page
        .locator('details.atlas a[href*="beta.perseus.tufts.edu"]')
        .count(),
      22,
    );
    assert.deepEqual(errors, []);
    console.log("Atlas and reader", stats);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
