const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { resolve } = require("node:path");
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 810 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.stack.slice(0, 700)));
    page.on("console", (m) => {
      if (m.type() === "log") console.log(m.text().slice(0, 240));
    });
    await page.goto(pathToFileURL(resolve("Эллада.html")).href);
    await page.waitForFunction('state==="menu"');
    await page.addScriptTag({
      content: require("./puzzle-driver.cjs").toString(),
    });
    const report = await page.evaluate(async () => {
      // Hold the animation loop while simulating 25 physics steps per second.
      window.requestAnimationFrame = () => 0;
      const send = (code, up = false) =>
        window.dispatchEvent(
          new KeyboardEvent(up ? "keyup" : "keydown", {
            code,
            cancelable: true,
          }),
        );
      const tap = (k) => {
        send(k);
        send(k, true);
      };
      if (save.sound) $("sound").click();
      $("newGame").click();
      $("campaignMode").click();
      let stages = 0,
        lines = 0,
        errors = [],
        deaths = 0,
        actCount = 0,
        meters = 0;
      const speech = [];
      function paint() {
        if (scene?.full) cinema();
        else if (!scene?.movie) {
          trackShot();
          worldLife();
          renderWorld();
          drawUI();
          for (const [a, r] of avatars) {
            if (!r.body && !r.wild && !geo[r.id])
              throw Error("Flat prop " + r.id);
            r.obj.traverse((obj) => {
              if (!obj.matrixWorld.elements.every(Number.isFinite))
                throw Error("Pose " + a.id);
            });
            if (
              (studio.roles[castingFor(a)] && !r.body) ||
              (["dog", "bird", "beast", "snake"].includes(a.id) && !r.wild)
            )
              throw Error("Missing model " + a.id);
          }
        }
      }
      function tick() {
        if (!active()) return;
        dt = 0.04;
        t += dt;
        let { x, y } = p;
        let stage = g;
        updateGame();
        if (stage === g) meters += Math.hypot(x - p.x, y - p.y);
      }
      let midCount = 0;
      function read() {
        while (state === "film" || (state === "choice" && $("turnNext"))) {
          if (state === "choice") {
            const q = midTurns[index + ":" + beatNo],
              buttons = [...document.querySelectorAll(".choice")];
            const select = (n) =>
              tap(
                "Digit" +
                  (1 +
                    buttons.findIndex((b) => b.textContent.endsWith(q[2][n]))),
              );
            const bad = (q[3] + 1) % 3;
            select(bad);
            tap("Enter");
            assertAt(
              $("turnNext")?.hidden && $("turnWhy").textContent === q[4][bad],
              "Wrong turn",
            );
            select(q[3]);
            const card = document.querySelector(".turnCard");
            assertAt(
              !$("turnNext").hidden &&
                $("turnRef").textContent === q[5] &&
                card.scrollHeight <= card.clientHeight + 1,
              "Missing verdict or overflow",
            );
            midCount++;
            tap("Enter");
            continue;
          }
          paint();
          if (scene.movie) {
            movie.dispatchEvent(new Event("ended"));
            continue;
          }
          if (scene.act) actCount++;
          let who = $("who").textContent,
            msg = $("speech").textContent;
          if (
            !who ||
            !msg ||
            /undefined|\[object/.test(msg) ||
            $("speech").getBoundingClientRect().bottom >
              $("source").getBoundingClientRect().top + 1
          )
            errors.push([index, beatNo, who, msg]);
          speech.push([index + 1, beatNo + 1, who, msg]);
          lines++;
          tap("ArrowRight");
        }
      }
      let waypoints = [
        [-14, 6],
        [-14, -5],
        [-9, -5],
        [-9, 4],
        [-4, 4],
        [-4, -5],
        [1, -5],
        [1, 3],
        [5, 3],
        [5, -4],
        [10, -4],
        [10, 0],
      ];
      function moveTo(a) {
        let dx = a.x - p.x,
          dy = a.y - p.y;
        let bx = Math.abs(dx),
          by = Math.abs(dy);
        for (let [k, on] of [
          ["KeyD", dx > 0.14 && bx >= by * 0.36],
          ["KeyA", dx < -0.14 && bx >= by * 0.36],
          ["KeyS", dy > 0.14 && by >= bx * 0.36],
          ["KeyW", dy < -0.14 && by >= bx * 0.36],
        ]) {
          if (keys.has(k) !== on) send(k, !on);
        }
      }
      const stop = () => moveTo(p);
      function assertAt(cond, msg) {
        if (!cond)
          throw new Error(
            msg +
              " " +
              [
                index + 1,
                beatNo + 1,
                g.kind,
                state,
                p.x,
                p.y,
                g.count,
                g.actors.length,
                g.foes.length,
                p.hp,
              ],
          );
      }
      async function play() {
        const stage = g,
          kind = g.kind;
        let points = [],
          way = 0;
        if (kind === "maze") {
          points = waypoints;
          tap("KeyE");
        }
        if (kind === "return") points = waypoints.slice().reverse();
        if (["stealth", "torch"].includes(kind))
          points = [
            [p.x, -10.9],
            [g.actors[0].x, -10.9],
          ];
        if (kind === "stealth" && index === 15)
          points = [
            [10.7, -7],
            [10.7, 10.9],
            [-14, 10.9],
          ];
        if (kind === "stealth" && index === 16)
          points = [
            [p.x, 10.9],
            [1, 10.9],
          ];
        if (state === "music") {
          const seq =
            kind === "year"
              ? [1, 1, 0]
              : kind === "loom"
                ? [2, 0, 1, 2, 1]
                : g.music;
          for (
            let n = 0;
            document.querySelector(".keypad").disabled && n < 120;
            n++
          )
            await new Promise((r) => setTimeout(r, 50));
          for (let a of seq) tap("Digit" + (a + 1));
          return;
        }
        for (let frame = 0; frame < 2100 && stage === g; frame++) {
          if (state === "riddle") break;
          if (state === "lost") {
            deaths++;
            assertAt(deaths < 14, "Too many deaths");
            document.querySelector(".primary").click();
            return "retry";
          }
          if (state === "film") {
            if (g.completed || g.lock) break;
            read();
            continue;
          }
          if (state === "choice" && $("turnNext")) break;
          if (state === "choice") {
            tap(
              "Digit" +
                { vault: 2, judge: 1, nobody: 3, sphinx: 2, council: 2 }[kind],
            );
            continue;
          }
          assertAt(active(), "Unexpected state");
          if (g.lock) {
            tick();
            continue;
          }
          let a = g.actors.find((x) => !x.heard),
            b = g.foes.slice().sort((a, b) => dist(a, p) - dist(b, p))[0];
          if (g.vault) {
            const v = g.vault;
            if (!v.support) {
              if (dist(p, v.titan) > 2.3) moveTo(v.titan);
              else {
                stop();
                tap("KeyE");
              }
            } else {
              stop();
              if (Math.abs(v.target - v.tilt) > 0.045)
                send(v.target > v.tilt ? "KeyD" : "KeyA");
            }
            tick();
            continue;
          }
          if (g.lab) {
            const l = g.lab;
            const approach = (o, d, code) => {
              if (dist(p, o) > d) moveTo(o);
              else {
                stop();
                if (code) tap(code);
              }
            };
            switch (l.phase) {
              case "hunt":
                approach(l.lion, 2.6, "KeyJ");
                break;
              case "block":
                if (dist(p, l.stone) > 2.4 && !l.pushing) moveTo(l.stone);
                else {
                  stop();
                  if (!keys.has("KeyE")) send("KeyE");
                  send(standaloneScene ? "KeyA" : "KeyD");
                }
                break;
              case "enter":
                if (keys.has("KeyE")) send("KeyE", true);
                approach(l.exit, 2.2, "KeyE");
                break;
              case "den":
                if (l.lion.stun > 0) {
                  if (dist(p, l.lion) > 2.2) moveTo(l.lion);
                  else {
                    stop();
                    if (!keys.has("KeyE")) send("KeyE");
                  }
                } else if (l.lion.wind > 0 && l.lion.wind < 0.32 && !p.cd) {
                  stop();
                  send(p.x > 0 ? "KeyA" : "KeyD");
                  tap("Space");
                } else stop();
                break;
              case "heads": {
                if (l.wound && !l.called) tap("KeyE");
                const target =
                  l.crab && !l.crab.dead ? l.crab : l.roots.find((a) => !a.cut);
                if (target) approach(target, 2.01, "KeyJ");
                else stop();
                const strike = g.foes.find(
                  (a) => a.wind > 0 && a.wind < 0.26 && dist(a.aim, p) < 1.73,
                );
                if (strike && !p.cd) {
                  stop();
                  send(p.y > 1 ? "KeyW" : "KeyS");
                  tap("Space");
                }
                break;
              }
              case "heart":
                approach(l.crown, 2.94, "KeyJ");
                break;
              case "bury":
                approach(l.stone, 2, "KeyE");
                break;
              case "arrows":
                approach(l.quiver, 2, "KeyE");
                break;
              default:
                stop();
            }
            tick();
            if (frame % 48 === 0 && active()) paint();
            continue;
          }
          if (kind === "flight") {
            const nextY = airRoute(g.age + 0.145);
            stop();
            if (!g.started || Math.abs(nextY - g.height) > 6)
              send(nextY < g.height ? "KeyW" : "KeyS");
            tick();
            if (frame % 104 === 0 && active()) drawFlight();
            continue;
          }
          if (kind === "rock") a = g.actors.find((a) => a.id === "rock");
          if (
            kind === "maze" &&
            way === 1 &&
            standaloneScene &&
            !g.knot.lower
          ) {
            stop();
            tap("KeyE");
            send("KeyD");
            tap("Space");
            for (let j = 0; j < 8; j++) tick();
            stop();
            assertAt(g.knot.lower && !g.knot.upper, "South gate");
          }
          if (
            kind === "maze" &&
            way === 2 &&
            !standaloneScene &&
            !g.knot.upper
          ) {
            stop();
            tap("KeyE");
            for (const code of ["Digit1", "Digit2", "Digit2", "Enter"])
              tap(code);
            assertAt(g.knot.upper, "North lock");
          }
          if (kind === "return" && g.arrived) {
            stop();
            tap("KeyE");
            continue;
          }
          if (kind === "bull") {
            if (b.stun > 0) {
              if (dist(p, b) > 1.95) moveTo(b);
              else stop();
              if (dist(p, b) < 2.8 && !p.cool) tap("KeyJ");
            } else if (b.slam > 0) moveTo({ x: 14.1, y: -0.5 });
            else if (b.wind > 0) {
              const v = dir(b, b.aim);
              const side = v.x * (-0.5 - p.y) - v.y * (14 - p.x) > 0 ? 1 : -1;
              moveTo({ x: p.x - v.y * side * 3, y: p.y + v.x * side * 3 });
              if (b.wind < 0.2 && !p.cd) tap("Space");
            } else if (b.charge > 0) stop();
            else moveTo({ x: 14.1, y: -0.5 });
            tick();
            if (frame % 44 === 0 && active()) paint();
            continue;
          }
          if (way < points.length) {
            const [x, y] = points[way];
            if (dist(p, { x, y }) < 0.39) way++;
            moveTo({ x, y });
            tick();
            continue;
          }
          if (["rhythm", "time", "lid"].includes(kind)) {
            if (g.age - g.delay > 0.25 && Math.abs(meter()) < 0.18)
              tap(kind === "rhythm" ? "KeyJ" : "KeyE");
          } else if (
            kind === "silence" ||
            (kind === "teeth" && g.count === 1)
          ) {
            stop();
          } else if (kind === "tracks" && g.count === 2) {
            const d = dist(a, p);
            if (d > 7 || (g.hind.drink && !g.hind.flee && d > 1.88)) moveTo(a);
            else {
              stop();
              if (d < 2.12 && g.hind.drink && !p.running) tap("KeyE");
            }
          } else if (kind === "herd") {
            if (p.x > a.x - 1 && Math.abs(a.y - p.y) > 2.5)
              moveTo({ x: a.x - 4, y: p.y });
            else if (Math.abs(a.y - p.y) > 0.75 && p.x < a.x - 2.9)
              moveTo({ x: a.x - 4, y: a.y });
            else moveTo({ x: a.x - 0.65, y: a.y });
          } else if (b) {
            const ranged = ["birds", "lightning", "typhon"].includes(kind);
            if (!ranged && dist(p, b) > 2.5) moveTo(b);
            else stop();
            if (!p.cool && (ranged || dist(p, b) < 3.4)) tap("KeyJ");
            if (b.wind > 0 && b.wind < 0.13 && !p.cd) tap("Space");
          } else if (a) {
            if (kind === "shield" && !keys.has("KeyE")) send("KeyE");
            if (
              kind === "stones" &&
              g.count < 4 &&
              !p.cool &&
              dist(g.lastDrop, p) > 2.65
            )
              tap("KeyJ");
            if (dist(a, p) > 1.27) moveTo(a);
            else {
              stop();
              if (kind === "bow") {
                if (!g.arrow && Math.abs(meter()) < 0.065) tap("KeyJ");
              } else if (["sky", "tree"].includes(kind)) {
                if (!keys.has("KeyE")) send("KeyE");
              } else if (kind === "shield" || kind === "break") tap("KeyJ");
              else if (
                kind !== "stones" &&
                kind !== "follow" &&
                kind !== "maze" &&
                kind !== "return"
              )
                tap("KeyE");
            }
          }
          if (active() && stage === g) tick();
        }
        assertAt(stage !== g || !active(), "Stuck");
      }
      try {
        while (state !== "finish" && stages < 90) {
          read();
          if (state === "finish") break;
          const stage = g;
          let label =
            index + 1 + "/" + (beatNo + 1) + " " + g.kind + " " + titleOf();
          paint();
          if ((await play()) === "retry") continue;
          if (state === "riddle") solvePanel();
          stages++;
          console.log(label + "  hp=" + p.hp);
          if (g === stage && state === "film" && g.completed) read();
        }
      } catch (e) {
        errors.push(e.stack.slice(0, 700));
      }
      let scriptLines = 0;
      for (let i = 0; i < chapters.length; i++) {
        const chapterSpeech = speech.filter((row) => row[0] === i + 1);
        let position = 0;
        for (const line of dialogueOf(i)) {
          const expected = line.quote
            ? "«" + line.text.replace(/,$/, "…") + "»"
            : line.text;
          const at = chapterSpeech.findIndex(
            (row, n) =>
              n >= position && row[2] === lineName(line) && row[3] === expected,
          );
          if (at === -1) errors.push(["Missing line", i + 1, expected]);
          else {
            position = at + 1;
            scriptLines++;
          }
        }
      }
      assertAt(Object.keys(save.solutions).length === 20, "Missing riddles");
      assertAt(
        album.count() === "85 из 119",
        "Every campaign episode earned its plate",
      );
      const finalState = state;
      const mainSave = JSON.stringify(save);
      titleScreen();
      $("readBook").click();
      $("stories").click();
      $("knossosPlay").click();
      waypoints = [[-15.25, 6], [-9.5, 6], ...waypoints.slice(4)];
      let scenes = 0;
      for (; scenes < 8;) {
        read();
        if (state === "selection") break;
        paint();
        if ((await play()) !== "retry") scenes++;
      }
      assertAt(
        state === "selection" &&
          scenes === 5 &&
          JSON.stringify(save) === mainSave,
        "Standalone Knossos and save isolation",
      );
      $("laboursPlay").click();
      for (let i = 0; i < 2; i++) {
        read();
        paint();
        await play();
      }
      read();
      assertAt(
        state === "selection" && JSON.stringify(save) === mainSave,
        "Standalone Heracles and save isolation",
      );
      $("hindPlay").click();
      read();
      paint();
      await play();
      read();
      assertAt(
        state === "selection" && JSON.stringify(save) === mainSave,
        "Standalone hind and save isolation",
      );
      return {
        standalone: scenes + 3,
        scriptLines,
        midCount,
        stages,
        lines,
        actCount,
        deaths,
        meters: Math.round(meters),
        state: finalState,
        completed: save.done.length,
        errors,
        speech,
      };
    });
    if (process.env.TRANSCRIPT)
      require("fs").writeFileSync(
        process.env.TRANSCRIPT,
        report.speech.map((row) => row.join(" · ")).join("\n"),
      );
    delete report.speech;
    console.log(report, errors);
    assert.deepEqual(errors, []);
    assert.deepEqual(report.errors, []);
    assert.equal(report.stages, 85);
    assert.equal(report.midCount, 16);
    assert.equal(report.completed, 20);
    assert.equal(report.actCount, 5);
    assert.equal(report.state, "finish");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
