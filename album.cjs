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
      viewport: { width: 1280, height: 720 },
      offline: true,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 110));
    });
    await page.goto(pathToFileURL("Эллада.html").href);
    await page.waitForFunction('state==="menu"');
    const shot = async (id) => {
      if (!process.env.SHOTS) return;
      await page.waitForTimeout(760);
      await page.screenshot({ path: "/tmp/story-" + id + ".jpg", quality: 91 });
    };
    const click = async (id) => page.click("#" + id);
    const press = (k) => page.keyboard.press(k);
    const check = async (expr) => assert.ok(await page.evaluate(expr), expr);
    await click("readBook");
    await shot("contents");
    await click("openAlbum");
    await check(
      '!document.querySelector(".albumGrid img")&&album.count()==="0 из 143"',
    );
    await shot("empty");
    await press("Escape");
    await click("stories");
    await click("laboursPlay");
    await page.evaluate(() => {
      save.sound = false;
      stopFilm();
      setState("field");
      window.before = JSON.stringify(save);
      succeed();
    });
    await check(
      'scene.plate&&album.count()==="1 из 143"&&$("plateLayer").querySelector("img").alt==="В логове льва"',
    );
    await shot("lion");
    await press("h");
    await check('$("film").classList.contains("artOnly")');
    await press("Escape");
    await check('scene.plate&&!$("film").classList.contains("artOnly")');
    await check('$("speech").textContent.includes("Геракл задушил льва")');
    await click("skip");
    await check("beatNo===1&&JSON.stringify(save)===window.before");
    await page.reload();
    await page.waitForFunction('state==="menu"');
    await check('album.count()==="1 из 143"');
    await page.evaluate(() => {
      save.done = Array.from({ length: 10 }, (_, i) => i);
      save.index = 10;
      save.stages[10] = { step: 10, x: -12, y: -7, hp: 5 };
      write();
      localStorage.removeItem("hellas-plates-1");
    });
    await page.reload();
    await page.waitForFunction('state==="menu"');
    await check('album.count()==="52 из 143"');
    await click("start");
    await click("skip");
    const balance = async (n) =>
      page.evaluate((n) => {
        const v = g.vault;
        for (let i = 0; i < 1600 && active() && v.fruit < n; i++) {
          dt = 0.04;
          t += dt;
          keys.clear();
          if (Math.abs(v.target - v.tilt) > 0.05)
            keys.add(v.target > v.tilt ? "KeyD" : "KeyA");
          updateGame();
        }
        keys.clear();
        trackShot();
        worldLife();
        renderWorld();
        drawUI();
      }, n);
    await page.evaluate(() => {
      p.x = -3;
      p.y = 2;
      action();
    });
    await check("g.vault.support&&active()");
    await shot("sky");
    await balance(2);
    await press("Escape");
    await click("slots");
    await click("store1");
    await check('$("saveNote").textContent.includes("Сохранено")');
    await shot("journal");
    await press("Escape");
    await press("Escape");
    await balance(3);
    await press("Escape");
    await click("slots");
    await click("store2");
    await page.reload();
    await page.waitForFunction('state==="menu"');
    await click("settings");
    await click("slots");
    await click("load1");
    await click("slotConfirm");
    await check("active()&&g.vault.support&&g.vault.fruit===2");
    await shot("balance");
    await balance(4);
    await check(
      'scene.plate&&$("who").textContent==="На плечах Геракла"&&album.count()==="53 из 143"',
    );
    await shot("vault");
    await click("plateInfo");
    await check('$("plateNote").innerText.includes("яблок")&&scene.plate');
    await press("Escape");
    await check('!$("plateNote")&&scene.plate');
    await click("plateToggle");
    await shot("clear");
    await page.mouse.click(630, 310);
    await press("ArrowRight");
    await check('scene.line.text.includes("Атлант вернулся")');
    await press("ArrowLeft");
    await check('scene.plate&&album.count()==="53 из 143"');
    await click("skip");
    await check('state==="choice"');
    await press("1");
    await check('document.querySelector(".choice").disabled');
    await press("2");
    await click("skip");
    await page.waitForFunction("state==='film'&&g.completed");
    await click("skip");
    await page.evaluate(() => {
      stopFilm();
      setState("field");
      pause();
    });
    await shot("pause");
    await page.click('button[onclick="album.open()"]');
    await press("Escape");
    await check('state==="pause"');
    await page.evaluate(() => {
      titleScreen();
      contents();
      album.open();
    });
    await page.selectOption("#albumFilter", "10");
    await shot("progress");
    await click("albumOnly");
    await check('document.querySelectorAll(".albumGrid button").length===8');
    await page.click('[data-entry="vault"]');
    await click("albumRead");
    await check('$("albumLines").innerText.includes("подложу подушку")');
    await shot("speech");
    await press("Escape");
    await press("ArrowLeft");
    await check(
      'document.querySelector(".albumLegend h2").textContent==="Стадо Гериона"',
    );
    await press("Escape");
    await press("Escape");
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
    await page.waitForFunction('state==="menu"');
    await click("readBook");
    await click("openAlbum");
    await check('album.count()==="143 из 143"');
    await shot("album");
    await page.selectOption("#albumFilter", "10");
    await shot("heracles");
    await page.selectOption("#albumFilter", "-1");
    await page.click(".albumGrid button");
    const report = await page.evaluate(async () => {
      const all = [],
        fail = [],
        images = new Set(),
        start = JSON.stringify(save);
      for (let n = 0; n < 143; n++) {
        const img = document.querySelector("#albumViewer img");
        await img.decode();
        const title = img.alt;
        all.push(title);
        images.add(img.src.slice(-120) + img.style.cssText);
        if (!img.naturalWidth || !img.src.startsWith("data:image/webp"))
          fail.push([title, "wrong asset"]);
        $("albumRead").click();
        if (
          /undefined|\[object/.test($("albumLines").textContent) ||
          !$("albumLines").querySelector("b")
        )
          fail.push([title, "Missing lines"]);
        $("albumRead").click();
        const p = document.querySelector(".albumLegend p");
        if (
          p.getBoundingClientRect().bottom >
          document.querySelector("#albumViewer").getBoundingClientRect().bottom
        )
          fail.push([title, "viewer overflow"]);
        if (n < 142) $("artNext").click();
      }
      if (start !== JSON.stringify(save)) fail.push("album changed campaign");
      return [all.length, new Set(all).size, images.size, fail];
    });
    console.log("Album", report);
    assert.deepEqual(report, [143, 143, 143, []]);
    assert.deepEqual(errors, []);
    await shot("last");
    if (process.env.SHOTS) {
      await page.evaluate(() => {
        document.querySelector("#game").style.transform =
          "translate(-50%,-50%)";
        document
          .querySelectorAll("style")[0]
          .sheet.insertRule(".plateArt {animation:none!important}", 0);
      });
      await page.addStyleTag({
        content:
          ".plateArt{animation:none!important} #game{transform:scale(.8888889) translate(-50%,-50%)!important}",
      });
      for (let i = 0; i < 15; i++) {
        await page.evaluate((n) => {
          if (n === 0) {
            contents();
            album.open();
          } else $("albumNext").click();
        }, i);
        await page.waitForTimeout(170);
        await page.screenshot({
          path: "/tmp/artgrid" + i + ".jpg",
          quality: 80,
        });
      }
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
