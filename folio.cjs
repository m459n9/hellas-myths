const { chromium } = require("playwright"),
  { pathToFileURL } = require("node:url"),
  assert = require("node:assert/strict"),
  fs = require("node:fs");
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
    const shot = async (id) => {
      if (process.env.SHOTS)
        await page.screenshot({
          path: "/tmp/story-" + id + ".jpg",
          quality: 93,
        });
    };
    const click = (id) => page.click("#" + id);
    const ready = () => page.waitForFunction('state==="menu"');
    await page.goto(pathToFileURL("Эллада.html").href);
    await ready();
    const saveFile = async (count) => {
      const [d] = await Promise.all([
        page.waitForEvent("download", { timeout: 60000 }),
        click("leafSave"),
      ]);
      const path =
        count === 123 && process.env.EDITION
          ? "Эллада — книга событий.html"
          : (await d.path()) + ".html";
      await d.saveAs(path);
      const file = await browser.newPage({
        viewport: { width: 832, height: 990 },
        offline: true,
      });
      await file.goto(pathToFileURL(path).href);
      const stat = await file.evaluate(() => {
        const pages = [...document.querySelectorAll("article[id^=leaf]")];
        return [
          pages.length,
          document.querySelectorAll("script").length,
          [...document.images].filter((img) => !img.naturalWidth).length,
          new Set(pages.map((p) => p.querySelector("h2").innerText)).size,
        ];
      });
      assert.deepEqual(stat, [count, 0, 0, count]);
      if (count === 1)
        assert.ok(!fs.readFileSync(path, "utf8").includes("Звёздный свод"));
      if (count === 123) {
        await file.emulateMedia({ media: "print" });
        const spill = await file.evaluate(() =>
          [...document.querySelectorAll("article")]
            .filter(
              (e) =>
                e.lastElementChild.getBoundingClientRect().top <
                e.lastElementChild.previousElementSibling.getBoundingClientRect()
                  .bottom +
                  6,
            )
            .map((e) => e.id),
        );
        console.log("Print overflow", spill);
        assert.deepEqual(spill, []);
        if (process.env.EDITION) {
          const pdf = await file.pdf({
            path: "Эллада — книга событий.pdf",
            preferCSSPageSize: true,
            printBackground: true,
            outline: true,
          });
          console.log(
            "PDF pages",
            pdf.toString("latin1").match(/\/Type\s*\/Page\b/g).length,
          );
        }
      }
      await file.close();
    };
    await page.evaluate(() => {
      save.sound = false;
      save.stages[0] = { step: 1, x: 0, y: 0, hp: 5 };
      write();
    });
    await page.reload();
    await ready();
    await click("readBook");
    await click("openAlbum");
    await click("makeBook");
    await saveFile(1);
    await page.keyboard.press("Escape");
    assert.ok(
      await page.evaluate(
        () => state === "album" && album.count() === "1 из 123",
      ),
    );
    await page.evaluate(() => {
      localStorage.setItem(
        "hellas-plates-1",
        JSON.stringify(["boar", "cretanbull", "mares", "hippolyta", "vault"]),
      );
      save.done = chapters.map((_, i) => i);
      save.index = 19;
      save.trails = paths.map(() => ({ passed: [0, 1, 2] }));
      save.explore = { done: regions.map(() => true) };
      save.forks = Array(10).fill(true);
      save.stages = {};
      write();
    });
    await page.reload();
    await ready();
    await click("start");
    await click("finishBook");
    const spill = await page.evaluate(() => {
      const out = [];
      const items = album.collected();
      if (items.length !== 123) throw Error("count");
      for (const a of items) {
        if (!echoes[a.id]?.reason || !echoes[a.id].speech || !echoes[a.id].name)
          throw Error("missing " + a.id);
        const f = document.querySelector("#leaf article");
        if (
          !f.textContent.includes(a.title) ||
          f.innerText.includes("undefined") ||
          f.scrollHeight > f.clientHeight + 1
        )
          out.push([a.title, f.scrollHeight]);
        $("leafNext").click();
      }
      return out;
    });
    console.log("Book overflow", spill);
    await page.selectOption("#leafIndex", "35");
    for (let i = 0; i < 10; i++) await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(350);
    await shot("folio");
    assert.ok(
      await page.evaluate(() =>
        $("leaf").innerText.includes("На плечах Геракла"),
      ),
    );
    await page.keyboard.press("Escape");
    await click("finishBook");
    assert.ok(
      await page.evaluate(() =>
        $("leaf").innerText.includes("На плечах Геракла"),
      ),
    );
    await saveFile(123);
    assert.deepEqual(errors, []);
    assert.deepEqual(spill, []);
    console.log(
      "Illustrated book · 1 and 123 events, bookmark, chapter index, ending, export OK",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
