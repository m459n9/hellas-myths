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
      offline: true,
      serviceWorkers: "block",
    });
    const errors = [];
    const network = new Set();
    page.on("request", req => {
      if (/^https?:/i.test(req.url())) network.add(req.url().split("?")[0]);
    });
    page.on("websocket", ws => network.add(ws.url().split("?")[0]));
    page.on("pageerror", (e) => errors.push(e.stack.slice(0, 700)));
    page.on("console", (m) => {
      if (m.type() === "log") console.log(m.text().slice(0, 240));
    });
    await page.goto(pathToFileURL(resolve(process.env.HELLAS_GAME || "Эллада.html")).href);
    await page.waitForFunction('state==="menu"');
    assert.equal(await page.evaluate(() => navigator.onLine), false);
    if (process.env.HARD)
      await page.evaluate(() => {
        save.hard = true;
        save.easy = false;
        write();
      });
    await page.addScriptTag({
      content: require("./puzzle-driver.cjs").toString(),
    });
    await page.addScriptTag({ content: require("./hands-driver.cjs").toString() });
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
        moviesSeen = 0,
        fieldSeconds = 0,
        meters = 0;
      const timings = chapters.map((chapter,i)=>({
        act:chapter.era+1, chapter:i+1, name:chapter.title, parts:journeys[i].length,
        field:0, film:0, words:0
      }));
      const speech = [],
        pointsSaved = {};
      const capture = () => {
        const m = g.milestone;
        if (m && !pointsSaved[m.label])
          pointsSaved[m.label] = localStorage.getItem("hellas-journey-2");
      };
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
        if (!standaloneScene) {
          fieldSeconds += dt;
          timings[index].field += dt;
        }
        t += dt;
        let { x, y } = p;
        let stage = g;
        capture();
        updateGame();
        capture();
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
          if (scene.act) {
            const film = prologue.status.film;
            assertAt(prologue.status.id === filmOrder[moviesSeen] && film.chapter === index, "Film out of sequence");
            moviesSeen++;
            if (!standaloneScene) timings[index].film += film.duration;
            if(!film.bridge){
              assertAt(film.act === actCount, "Act out of sequence");
              actCount++;
            }
            for (let j = 1; j < film.shots.length; j++) {
              tap("ArrowRight");
              assertAt(scene.line.text === film.shots[j].text, "Lost prologue cue");
            }
            tap("ArrowRight");
            continue;
          }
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
          if (!standaloneScene) timings[index].words += msg.match(/[a-zа-яё0-9]+/gi)?.length || 0;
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
        if (kind === "whirl" && !g.barrage)
          points = [
            [-9, -8],
            [6, -8],
            [14, 0],
          ];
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
          if (state === "hands") { solveHands(); continue; }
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
          if (g.echo?.mode === "listen") {
            stop();
            if ($("footsteps").textContent === "◆　◆") tap("KeyE");
            tick();
            continue;
          }
          if (g.battle && b) {
            const r=g.battle, ranged=["typhon","lightning"].includes(kind);
            const avoidY=()=>moveTo(pos(p.x,p.y+(p.y>0?-9:9)));
            if (r.mode==="warn"){
              if (r.mark.length) {
                const danger=r.mark.some(m=>(m.band?Math.abs(m.y-p.y):dist(p,m))<m.radius+.55);
                if(danger){
                  const choices=[0,1,2,3,4,5,6,7].map(i=>pos(p.x+4.7*Math.cos(i*pi/4),p.y+4.7*Math.sin(i*pi/4)))
                   .filter(o=>Math.abs(o.x)<19&&Math.abs(o.y)<11)
                   .sort((a,b)=>Math.abs(a.y)-Math.abs(b.y));
                  moveTo(choices.find(o=>r.mark.every(m=>(m.band?Math.abs(m.y-o.y):dist(o,m))>=m.radius+.45))||pos(0,0));
                }else stop();
              } else if(kind==="duel"){
                if(!p.cool && dist(p,b)<3.6 && r.left<.18)tap("KeyJ");
                else if(r.left<.22&&!p.cd){avoidY();tap("Space")}
                else stop();
              }else stop();
              if(r.mark.length&&r.left<.18&&!p.cd&&r.mark.some(m=>(m.band?Math.abs(m.y-p.y):dist(p,m))<m.radius+.2)){
                avoidY();tap("Space");
              }
            }else if (r.mode==="charge")avoidY();
            else if(!ranged&&dist(p,b)>2.38)moveTo(b);
            else stop();
            if(kind==="typhon"&&!p.cd&&g.shots.some(a=>!a.friendly&&dist(a,p)<2.55)){
               moveTo(pos(p.x>0?-10:10,p.y));tap("Space");
            }
            if (r.mode==="open"&&!p.cool&&(ranged||dist(p,b)<3.4))tap("KeyJ");
            if(active()&&g===stage)tick();
            continue;
          }
          if (g.crossing) {
            const r = g.crossing;
            if (r.type === "torch" && r.next < 3) {
              const gap = crossing.opening(r);
              moveTo({x: Math.abs(p.y-gap.y)>gap.radius*.72 ? gap.x-1 : gap.x+1,y:gap.y});
            } else if (r.type === "deer" && r.led && dist(r.deer,p)>3.8) {
              stop();
            } else if (dist(a,p)>1.65) moveTo(a);
            else {
              stop();
              tap(a===r.stone?"KeyJ":"KeyE");
            }
            if (active() && g === stage) tick();
            continue;
          }
          if (g.team && g.team.phase !== "together") {
            if (dist(p, a) > 2.66) moveTo(a);
            else stop();
            if (a.wind > 0 && a.wind < 0.24) tap("KeyE");
            tick();
            continue;
          }
          if (kind === "birds" && !g.scared) {
            if (dist(p, g.clappers) > 2.2) moveTo(g.clappers);
            else {
              stop();
              tap("KeyE");
            }
            tick();
            continue;
          }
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
              case "lure":
                if (l.boar.wind > 0) {
                  moveTo(l.drift);
                  if (dist(p, l.drift) < 1.8 && l.boar.wind < 0.25 && !p.cd) {
                    send("KeyD");
                    tap("Space");
                  }
                } else {
                  if (dist(p, l.drift) > 1.4) moveTo(l.drift);
                  else stop();
                }
                break;
              case "bind":
                if (dist(p, l.boar) > 2.1) moveTo(l.boar);
                else {
                  stop();
                  if (!keys.has("KeyE")) send("KeyE");
                }
                break;
              case "taunt":
                if (l.bull.stun > 0) {
                  if (dist(p, l.bull) > 2.2) moveTo(l.bull);
                  else {
                    stop();
                    if (!keys.has("KeyE")) send("KeyE");
                  }
                } else {
                  if (keys.has("KeyE")) send("KeyE", true);
                  if (l.bull.wind > 0 && l.bull.wind < 0.25 && !p.cd) {
                    stop();
                    send(p.y > 0 ? "KeyW" : "KeyS");
                    tap("Space");
                  } else stop();
                }
                break;
              case "king":
                approach(
                  l.king,
                  2.5,
                  l.king.recover || (l.king.wind > 0 && l.king.wind < 0.22)
                    ? "KeyJ"
                    : null,
                );
                if (l.king.wind > 0 && l.king.wind < 0.13 && !p.cd)
                  tap("Space");
                break;
              case "dike":
                if (keys.has("KeyE")) send("KeyE", true);
                approach(l.dike, 2.3, "KeyE");
                break;
              case "calm": {
                const m = l.mares.find((x) => !x.tamed);
                if (m) approach(m, 2.2, "KeyE");
                else stop();
                break;
              }
              case "ship":
              case "escape":
                approach(l.ship, 2.9, "KeyE");
                break;
              case "parley":
                approach(l.queen, 2.3, "KeyE");
                break;
              case "ambush": {
                const f = g.foes[0];
                if (f)
                  approach(
                    f,
                    2.6,
                    f.recover || (f.wind > 0 && f.wind < 0.22) ? "KeyJ" : null,
                  );
                else stop();
                break;
              }
              case "belt":
                approach(l.belt, 2.2, "KeyE");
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
          if (g.barrage?.stones.length && g.barrage.stones[0].left < 0.16) {
            const z = g.barrage.stones[0];
            if (!p.cd && dist(p, z) < 5.5) {
              moveTo({ x: p.x, y: p.y + 9 * g.barrage.side });
              tap("Space");
              tick();
              continue;
            }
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
          } else if (kind === "typhon" && b) {
            stop();
            if (!p.cool) tap("KeyJ");
            if (!p.cd && g.shots.some((a) => !a.friendly && dist(a, p) < 2.5)) {
              moveTo({ x: p.x > 0 ? -10 : 10, y: p.y });
              tap("Space");
            }
          } else if (g.geryon) {
            stop();
            const r = g.geryon;
            if (r.phase === "warn" && r.left < 0.16 && !p.cd) tap("Space");
            if (r.phase === "open" && !p.cool) tap("KeyJ");
          } else if (kind === "dog" && b) {
            if (b.stun) {
              if (dist(p, b) > 2.45) moveTo(b);
              else {
                stop();
                if (!keys.has("KeyE")) send("KeyE");
              }
            } else {
              if (keys.has("KeyE")) send("KeyE", true);
              stop();
              if (b.wind > 0 && b.wind < 0.19 && !p.cd) {
                send(p.y > 0 ? "KeyW" : "KeyS");
                tap("Space");
              }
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
            if (g.props.length ? closest() !== a : dist(a, p) > 1.27) moveTo(a);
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
        while (state !== "finish" && stages < 95) {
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
        console.log(e.message);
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
        album.count() === "109 из 143",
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
      const replays = [];
      for (let i = 0; i < 12; i++) {
        kleos.open(i);
        $("wPlay").click();
        for (;;) {
          read();
          paint();
          const run = g;
          if ((await play()) === "retry") continue;
          if (state === "riddle") solvePanel();
          read();
          assertAt(
            state === "wreath" && JSON.stringify(save) === mainSave,
            "Labour replay " + (i + 1),
          );
          replays.push([i + 1, Number(run.age.toFixed(1)), run.wounds || 0]);
          break;
        }
      }
      return {
        pointsSaved,
        hard: !!save.hard,
        replays,
        standalone: scenes + 3 + replays.length,
        scriptLines,
        midCount,
        stages,
        lines,
        actCount,
        moviesSeen,
        deaths,
        timings,
        fieldSeconds: Math.round(fieldSeconds),
        meters: Math.round(meters),
        state: finalState,
        completed: save.done.length,
        errors,
        speech,
      };
    });
    if(process.env.TIMINGS)
      require("node:fs").writeFileSync(process.env.TIMINGS, JSON.stringify(report.timings, null, 2));
    delete report.timings;
    if (process.env.TRANSCRIPT)
      require("fs").writeFileSync(
        process.env.TRANSCRIPT,
        report.speech.map((row) => row.join(" · ")).join("\n"),
      );
    delete report.speech;
    const snapshots = Object.entries(report.pointsSaved);
    delete report.pointsSaved;
    assert.equal(snapshots.length, 12, snapshots.map((s) => s[0]).join(", "));
    assert.equal(report.hard, !!process.env.HARD);
    if (process.env.CHECKPOINTS) {
      for (const [label, record] of snapshots) {
        await page.evaluate((r) => {
          Object.assign(save, JSON.parse(r));
          journal.flush();
          write();
        }, record);
        await page.reload();
        await page.waitForFunction('state==="menu"');
        const result = await page.evaluate(() => {
          window.requestAnimationFrame = () => 0;
          $("start").click();
          function good() {
            if (!active() || !g.milestone) return false;
            switch (g.kind) {
              case "plow":
                return (
                  g.team.phase === "together" &&
                  g.team.bulls.every((a) => a.tamed) &&
                  g.actors.length === 3
                );
              case "beast":
                return g.biome === "den" && g.lab.phase === "den";
              case "hydra":
                return (
                  g.lab.count === g.milestone.sealed.filter(Boolean).length &&
                  g.lab.roots.filter((a) => a.sealed).length === g.lab.count
                );
              case "cretanBull":
                return g.lab.rounds === 1;
              case "mares":
                return (
                  g.lab.phase === "king" &&
                  g.foes[0] === g.lab.king &&
                  g.lab.mares.every((a) => a.tamed)
                );
              case "dog":
                return g.count === 2 && g.foes[0].hp === 3;
              case "herd":
                return (
                  !g.geryon &&
                  !!g.geryonBody &&
                  g.foes.length === 0 &&
                  g.actors.length === 2
                );
              default:
                return g.foes[0].hp === g.milestone.hp;
            }
          }
          const loaded = good();
          while (active() && p.hp > 0) {
            p.guard = 0;
            hurt();
          }
          if (state !== "lost")
            return ["No game over", state, g?.kind, save.index];
          document.querySelector("#overlay .primary").click();
          trackShot();
          worldLife();
          renderWorld();
          drawUI();
          return [loaded, good(), g.milestone?.label, p.hp === maxHearts()];
        });
        assert.deepEqual(result, [true, true, label, true]);
        console.log("Reload and retry · " + label);
      }
    }
    assert.deepEqual([...network], [], "campaign requested remote data");
    console.log(report, errors, "offline · no remote requests");
    assert.deepEqual(errors, []);
    assert.deepEqual(report.errors, []);
    assert.equal(report.stages, 89);
    assert.equal(report.midCount, 20);
    assert.equal(report.completed, 20);
    assert.equal(report.actCount, 5);
    assert.equal(report.moviesSeen, 25);
    assert.equal(report.state, "finish");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
