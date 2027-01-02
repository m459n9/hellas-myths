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
    page.on("pageerror", (e) => errors.push(e.stack.slice(0, 300)));
    await page.goto(pathToFileURL("Эллада.html").href);
    await page.waitForFunction('state==="menu"');
    await page.click("#readBook");
    await page.click("#allChapters");
    await page.click(".tabs button:nth-child(2)");
    const input = page.locator("#kinSearch");
    const shot = async (id) => {
      if (process.env.SHOTS)
        await page.screenshot({
          path: "/tmp/genealogy-" + id + ".jpg",
          quality: 90,
        });
    };
    await input.waitFor({ timeout: 3000 });
    await shot("start");
    const check = await page.evaluate(() => {
      const { people, links, trees } = genealogy;
      const seen = new Set();
      const page = document.querySelector(".page");
      function inspect() {
        if (
          page.scrollWidth > page.clientWidth + 1 ||
          page.innerText.includes("undefined")
        )
          throw Error("Overflow " + page.innerText.slice(0, 100));
      }
      trees.forEach((tree, i) => {
        document.querySelector('[data-tree="' + i + '"]').click();
        inspect();
        const list = [...page.querySelectorAll("[data-open]")].map(
          (el) => el.dataset.open,
        );
        for (const id of list) {
          if (seen.has(id)) continue;
          seen.add(id);
          page.querySelector('[data-open="' + id + '"]').click();
          inspect();
          if (page.querySelector("h3").innerText !== people[id][0])
            throw Error("Wrong heading " + id);
          if (!links[id]?.length) throw Error("No links " + id);
          for (const [label, target] of links[id]) {
            if (
              !people[target] ||
              !links[target].some(([, other]) => other === id)
            )
              throw Error("Missing reverse " + target);
            if (!page.querySelector('[data-open="' + target + '"]'))
              throw Error("Missing link " + label + target);
          }
          $("kinBackTree").click();
        }
      });
      return [
        trees.length,
        seen.size,
        genealogy.count(),
        new Set(Object.values(people).map((row) => row[2])).size,
      ];
    });
    assert.equal(check[0], 14);
    assert.equal(check[1], check[2]);
    assert.equal(check[2],220);
    assert.equal(check[3], 20);
    const card = () =>
      page.locator("[data-selected]").getAttribute("data-selected");
    for (const [term, id] of Object.entries({
      гЕрАкЛ: "heracles",
      Елена: "helen",
      "Пояс амазонок": "hippolyta",
      Гера: "hera",
      Цербер: "cerberus",
      Персей: "perseus",
    })) {
      await input.fill(term);
      assert.equal(await card(), id);
    }
    for (const id of ["electryon", "alcmene", "heracles"]) {
      await page.click('[data-open="' + id + '"]');
      assert.equal(await card(), id);
    }
    await shot("heracles");
    await page.click("#kinPrev");
    assert.equal(await card(), "alcmene");
    await input.fill("Афродита");
    await shot("aphrodite");
    await page.click('[data-open="dione"]');
    assert.equal(await card(), "dione");
    await input.fill("никого-нет");
    assert.ok(await page.locator("#kinClear").isVisible());
    await input.press("Escape");
    assert.equal(await input.inputValue(), "");
    await input.pressSequentially("hero");
    await input.fill("Ипполита");
    await page.click("#kinRead");
    assert.equal(await page.evaluate(() => bookIndex), 10);
    await page.click(".tabs button:nth-child(2)");
    await input.fill("Ахилл");
    await page.click("[data-gallery]");
    assert.equal(await page.locator("#heroTitle").textContent(), "Ахилл");
    assert.deepEqual(errors, []);
    console.log(
      "Genealogy",
      check,
      "reciprocal links, gallery, chapters, search OK",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
