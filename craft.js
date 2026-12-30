"use strict";
// Each station owns its moving parts. Geometry and materials belong to the world.
const crafts = (() => {
  const values = [1, 3, 5, 7, 9];
  function attach(parent, id, x, y, z) {
    const part = new T.Mesh(geo[id], materials.mesh);
    part.position.set(x, y, z);
    part.castShadow = part.receiveShadow = true;
    parent.add(part);
    return part;
  }
  function install(props, memo, disposeOf) {
    const flameMaterial = disposeOf(
      new T.MeshLambertMaterial({
        vertexColors: true,
        emissive: 0xff600b,
        emissiveIntensity: 0.68,
      }),
    );
    const animate = [];
    for (const p of props) {
      p.id = p.i + ":" + p.k + ":" + Math.round(p.x) + ":" + Math.round(p.z);
      const done = () => memo.crafts[p.id];
      if (p.k.endsWith("Stall")) {
        p.action = "Весы";
        const table = attach(p.obj, "marketCounter", 0, 0, 1.64);
        const beam = attach(table, "scaleBeam", 0, 2.03, 0);
        const pans = [-1, 1].map(() => attach(table, "scalePan", 0, 2.03, 0));
        attach(pans[0], "figBundle", 0, -0.69, 0);
        const weights = values.map((v, j) => {
          const a = (j * 2 * Math.PI) / 5;
          const w = attach(
            pans[1],
            "bronzeWeight",
            0.17 * Math.sin(a),
            -0.69,
            0.17 * Math.cos(a),
          );
          w.scale.y = 0.66 + v * 0.12;
          return w;
        });
        p.target = 10 + ((p.i * 2 + (p.k === "figStall" ? 3 : 0)) % 8);
        p.mass = () =>
          values.reduce((n, v, j) => n + ((p.mask >> j) & 1) * v, 0);
        p.mask = done() || 0;
        animate.push(() => {
          const diff = p.target - p.mass();
          const tilt =
            Math.sign(diff) * (0.06 + 0.016 * Math.min(10, Math.abs(diff)));
          beam.rotation.z += (tilt - beam.rotation.z) * (1 - Math.exp(-dt * 8));
          const r = beam.rotation.z;
          pans.forEach((pan, j) => {
            const d = j ? 0.826 : -0.826;
            pan.position.set(d * Math.cos(r), 2.03 + d * Math.sin(r), 0);
          });
          weights.forEach((w, j) => (w.visible = !!((p.mask >> j) & 1)));
        });
      } else if (p.k === "tripod" || p.k === "altar") {
        p.action = "Огонь";
        const bowl = attach(
          p.obj,
          "coalBowl",
          0,
          p.k === "altar" ? 1.11 : 2.3,
          0,
        );
        const fire = attach(bowl, "flame", 0, 0.12, 0);
        fire.material = flameMaterial;
        p.heat = done() ? 62 : 0;
        animate.push(() => {
          fire.visible = p.heat > 0;
          const q = Math.sqrt(p.heat * 0.01);
          fire.scale.set(
            q,
            q * (1 + 0.12 * Math.sin(12 * t) + 0.07 * Math.cos(24 * t)),
            q,
          );
          fire.rotation.y = t * 1.9;
        });
      } else if (p.k === "watchShield") {
        p.action = "Сигнал";
        animate.push(() => {
          const age = t - (p.struck ?? -10);
          const swing =
            age < 0.5 ? 0.15 * Math.sin(38 * age) * Math.exp(-8 * age) : 0;
          p.obj.rotation.y = p.baseRot + swing * (p.side || 0);
          p.obj.rotation.x = swing;
        });
      }
    }
    return () => animate.forEach((run) => run());
  }
  function open(host, p, description, memo, store, leave, clue) {
    const saved = () => memo.crafts[p.id];
    let solved = !!saved(),
      playback = [],
      step = 0,
      clock = 0,
      steady = 0;
    const market = p.action === "Весы",
      fire = p.action === "Огонь",
      signal = p.action === "Сигнал";
    const labels = market
      ? values
      : signal
        ? ["Край", "Узор", "Центр"]
        : fire
          ? ["Раздуть　E"]
          : [];
    const intro = market
      ? "Подберите гири для правой чаши. Нажмите ещё раз, чтобы снять гирю."
      : fire
        ? "Раздувайте угли короткими нажатиями. Удержите жар в золотой полосе 3 секунды подряд."
        : signal
          ? "Запомните порядок ударов и повторите сигнал дозорного. Можно играть без звука."
          : "";
    host.innerHTML = `<div class="workbench">
   <div><small>${regions[p.i].name}　◆　${p.action ? "Мастерская" : "Находка"}</small><h2>${p.label}</h2><p>${description}</p></div>
   ${
     p.action
       ? `<div><p>${intro}</p>
   ${fire ? '<div class="heatTrack"><i></i></div>' : ""}
   <div class="workKeys">${labels.map((v, j) => `<button data-tool="${j}">${fire ? "" : "<kbd>" + (j + 1) + "</kbd> "}${v}</button>`).join("")}</div>
   <strong id="workStatus" role="status"></strong></div>`
       : ""
   }
   <div class="localClue" hidden><p></p><button id="pinStory"></button></div>
   <div class="workExit"><button id="again" ${p.action ? "" : "hidden"}></button><button id="backWalk">К прогулке　Esc</button></div></div>`;
    const buttons = [...host.querySelectorAll("[data-tool]")],
      again = $("again"),
      status = $("workStatus");
    const say = (text) => {
      if (status && status.textContent !== text) status.textContent = text;
    };
    const hint = host.querySelector(".localClue");
    if (clue) {
      hint.querySelector("p").textContent = clue.text;
      $("pinStory").textContent = "Отметить · " + clue.label + "　F";
      $("pinStory").onclick = clue.pin;
    }
    const ready = () => {
      hint.hidden = !clue || (!!p.action && !solved);
      if (p.action) {
        buttons[0].parentElement.hidden = solved;
        buttons[0].parentElement.parentElement.firstElementChild.hidden =
          solved;
        if (fire) host.querySelector(".heatTrack").hidden = solved;
      }
      buttons.forEach((b) => (b.disabled = solved || clock > 0));
      again.hidden = !p.action || (!solved && !signal);
      again.textContent = solved ? "Сыграть ещё　R" : "Повторить сигнал　R";
      if (p.action) status.parentElement.classList.toggle("wonCraft", solved);
      if (solved)
        say(
          "✓ " +
            (market
              ? "Весы в равновесии · " + p.target
              : fire
                ? "Огонь разгорелся"
                : "Дозорный узнал сигнал"),
        );
    };
    function win() {
      solved = true;
      memo.crafts[p.id] = market ? p.mask : true;
      if (fire) p.heat = 62;
      fx("win");
      ready();
      store();
    }
    function weigh() {
      buttons.forEach((b, j) =>
        b.setAttribute("aria-pressed", String(!!((p.mask >> j) & 1))),
      );
      const n = p.mass();
      if (n === p.target && !solved) return win();
      say(
        "Гири · " +
          n +
          "　◆　" +
          (n < p.target ? "Правая чаша легче" : "Правая чаша тяжелее"),
      );
    }
    function strike(n) {
      p.struck = t;
      p.side = n - 1;
      fx([220, 330, 495][n]);
      buttons.forEach((b, j) => b.classList.toggle("lit", n === j));
    }
    function start() {
      if (!p.action) return ready();
      if (market) {
        p.mask = solved ? saved() : 0;
        weigh();
      }
      if (fire) {
        p.heat = solved ? 62 : 0;
        steady = 0;
        say("Угли остыли · раздуйте огонь");
      }
      if (signal && !solved) {
        if (!playback.length)
          playback = Array.from({ length: p.x > regions[p.i].x ? 5 : 4 }, () =>
            Math.floor(Math.random() * 3),
          );
        step = 0;
        clock = 1.45;
        say("Слушайте и смотрите…");
      }
      ready();
    }
    function play(j) {
      if (solved || clock > 0 || !buttons[j]) return;
      p.touched = t;
      if (market) {
        p.mask ^= 1 << j;
        fx("bell");
        weigh();
      }
      if (fire) {
        p.heat += 20;
        if (p.heat > 84) {
          p.heat = 0;
          steady = 0;
          fx("low");
          say("Угли рассыпались · попробуйте медленнее");
        } else fx(165 + p.heat * 3);
      }
      if (signal) {
        strike(j);
        if (j !== playback[step]) {
          step = 0;
          say("Сбит сигнал · начните с первого удара");
          return;
        }
        if (++step === playback.length) win();
        else say("Верно　" + step + " / " + playback.length);
      }
    }
    function frame() {
      if (signal) {
        if (t - p.struck > 0.28)
          buttons.forEach((b) => b.classList.remove("lit"));
        if (clock > 0 && (clock -= dt) <= 0) {
          if (step < playback.length) {
            strike(playback[step++]);
            clock = 0.68;
            say("Смотрите　" + step + " / " + playback.length);
          } else {
            clock = 0;
            step = 0;
            say("Ваш ход · клавиши 1–3");
            ready();
          }
        }
      }
      if (fire) {
        if (!solved && p.heat > 0) {
          p.heat = Math.max(0, p.heat - 22 * dt);
          steady = p.heat >= 42 && p.heat <= 78 ? steady + dt : 0;
          say(
            p.heat < 42
              ? "Добавьте воздуха"
              : p.heat > 78
                ? "Слишком жарко · подождите"
                : "Жар ровный　" +
                  steady.toFixed(1).replace(".", ",") +
                  " / 3 с",
          );
          if (steady >= 3) win();
        }
        host.querySelector(".heatTrack i").style.left = p.heat + "%";
      }
    }
    buttons.forEach((b, j) => (b.onclick = () => play(j)));
    again.onclick = () => {
      if (solved) playback = [];
      solved = false;
      start();
    };
    $("backWalk").onclick = leave;
    start();
    return {
      frame,
      key(k) {
        if (k === "Escape" || (!p.action && ["KeyE", "Enter"].includes(k)))
          return leave();
        if (k === "KeyF" && !hint.hidden) return clue.pin();
        if (k === "KeyR" && !again.hidden) return again.click();
        if (k === "KeyE" && fire) play(0);
        if (/^Digit[1-5]$/.test(k)) play(+k.slice(-1) - 1);
      },
      close() {
        if (market) p.mask = saved() || 0;
        if (fire) p.heat = saved() ? 62 : 0;
      },
    };
  }
  return { install, open };
})();
