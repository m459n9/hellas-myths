// Exercise the shipped HTML in a fresh profile, with no network available.
const { chromium } = require("playwright");
const { pathToFileURL } = require("node:url");
const assert = require("node:assert/strict");
const { join } = require("node:path");
const home = process.argv[2];
const target = (name) =>
  pathToFileURL(
    home
      ? join(home, name + ".html")
      : name === "game"
        ? "Эллада.html"
        : "Книга Эллады.html",
  ).href;
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await b.newPage({
      offline: true,
      serviceWorkers: "block",
      viewport: { width: 1440, height: 810 },
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message.slice(0, 400)));
    p.on("request", (r) => {
      if (/^https?:/i.test(r.url())) errors.push(r.url().slice(0, 130));
    });
    const snap = async (name) => {
      if (process.env.SHOTS)
        await p.screenshot({
          path: "/tmp/scroll" + name + ".jpg",
          quality: 94,
        });
    };
    const ui = async () => {
      await p.waitForFunction('state==="menu"');
      await p.click("#readBook");
      await p.click("#allMyths");
      await p.click("#aScrolls");
    };
    await p.goto(target("game"));
    await ui();
    await snap("Shelf");
    await p.click('[data-scroll="0"]');
    await p.keyboard.press("1");
    const first = await p.evaluate(() => JSON.stringify(save.scrolls.metis));
    await p.reload();
    await ui();
    await p.click('[data-scroll="0"]');
    assert.equal(
      await p.evaluate(() => JSON.stringify(save.scrolls.metis)),
      first,
    );
    await p.keyboard.press("ArrowUp");
    await p.keyboard.press("q");
    assert(
      await p.evaluate(() =>
        document.querySelector(".taleScene").innerText.includes("Подсказка"),
      ),
    );
    await p.keyboard.press("Escape");
    await p.click('[data-scroll="1"]');
    await snap("Play");
    await p.keyboard.press("Escape");
    const result = await p.evaluate(() => {
      const bad = [];
      if (navigator.onLine) throw Error("online");
      const click = (s) => document.querySelector(s).click();
      const bounds = (k) => {
        for (const el of document.querySelectorAll(
          ".taleScene,.strip,.strip button,.taleEnding article,.taleWork aside button,.taleFoot, .caseShelf button",
        )) {
          const rect = el.getBoundingClientRect();
          if (
            rect.bottom > 810.1 ||
            rect.right > 1440.1 ||
            el.scrollHeight > el.clientHeight + 2 ||
            el.scrollWidth > el.clientWidth + 2
          )
            bad.push([k, el.className, el.innerText.slice(0, 22), rect.bottom]);
        }
      };
      bounds("shelf");
      for (const [k, s] of scrolls.entries()) {
        click('[data-scroll="' + k + '"]');
        const choose = (i, n) => {
          click('[data-part="' + i + '"]');
          click('[data-word="' + n + '"]');
        };
        const slot = save.scrolls[s.id];
        for (let i = 0; i < 3; i++) choose(i, (i + 1) % 3);
        click("#caseCheck");
        if (slot.done) throw Error("wrong words accepted");
        click("#caseHint");
        bounds(k);
        for (let i = 0; i < 3; i++) choose(i, i);
        if (slot.order[0] === 0 && slot.order[1] === 1)
          click(".strip [data-shift='1']");
        click("#caseCheck");
        if (
          slot.done ||
          (!document
            .querySelector(".taleScene")
            .innerText.includes("порядок") &&
            !document
              .querySelector(".taleScene")
              .innerText.includes("последовательность"))
        )
          throw Error("wrong order " + k);
        bounds(k);
        for (let i = 0; i < 3; i++) {
          for (let n = 0; n < 3 && slot.order.indexOf(i) > i; n++)
            document
              .querySelector('[data-part="' + i + '"]')
              .closest(".strip")
              .querySelector('[data-shift="-1"]')
              .click();
        }
        click("#caseCheck");
        if (!slot.done || !$("caseNext")) throw Error("failed " + s.id);
        bounds(k);
        click("#caseBack");
      }
      return bad;
    });
    console.log("Layout", result.slice(0, 6));
    await p.reload();
    await ui();
    assert.equal(
      await p.evaluate(
        () => Object.values(save.scrolls).filter((s) => s.done).length,
      ),
      12,
    );
    await p.click('[data-scroll="11"]');
    await snap("End");
    await p.click("#caseRead");
    assert.equal(await p.locator("#aPage h3").textContent(), "Последняя опора");
    const decoded = await p.evaluate(async () => {
      let images = 0,
        clips = 0;
      for (const [name, src] of Object.entries(assets)) {
        if (!src.startsWith("data:")) throw Error(name);
        if (/\.(webp|jpg)$/.test(name)) {
          const im = new Image();
          im.src = src;
          await im.decode();
          if (!im.naturalWidth) throw Error(name);
          images++;
        } else if (/\.mp[34]$/.test(name)) {
          const el = document.createElement(
            name.endsWith("4") ? "video" : "audio",
          );
          el.muted = true;
          el.preload = "auto";
          el.src = src;
          await el.play();
          await new Promise((resolve, reject) => {
            const timer = setTimeout(
              () => reject(new Error("playback: " + name)),
              8500,
            );
            el.ontimeupdate = () => {
              if (el.currentTime > 0.05) {
                clearTimeout(timer);
                resolve();
              }
            };
          });
          el.pause();
          el.removeAttribute("src");
          el.load();
          clips++;
        }
      }
      return { images, clips };
    });
    console.log("Decoded offline", decoded);
    assert.equal(decoded.clips, 5);
    assert.ok(decoded.images >= 148);
    await p.goto(target("book"));
    assert.equal(await p.locator("details.atlas").count(), 179);
    assert.equal(await p.evaluate(() => navigator.onLine), false);
    assert.deepEqual(errors, []);
    assert.deepEqual(result, []);
    console.log(
      "Offline · 12 scrolls, saved order, mistakes and solution, 179 reader entries, no remote requests",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
