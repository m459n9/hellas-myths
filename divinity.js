"use strict";
// Equipment and episodes come from the texts. Ranges, recovery times and
// the competitive use of each attribute are rules of this game.
const divinity = (() => {
  const list = [
    [
      "zeus",
      "Гром Зевса",
      "Молния бьёт сверху. Пока на земле горит метка, противник может уйти.",
      "Киклопы подарили Зевсу гром и молнию.",
      "Гесиод · Теогония, 501–506",
      "#ffd977",
      "M28 2 8 24h12L14 40l21-24H23z",
      5,
    ],
    [
      "seaGod",
      "Вал Посейдона",
      "Волна сметает тех, кто стоит на нижней площадке. Спастись можно прыжком.",
      "Посейдон собирает тучи и вздымает море трезубцем.",
      "Гомер · Одиссея V, 291–296",
      "#6de9ee",
      "M21 39V4m-4 5 4-6 4 6M8 11v11q13 12 26 0V11M4 15l4-6 4 6m18 0 4-6 4 6",
      5,
    ],
    [
      "dead",
      "Шлем Аида",
      "Скройтесь и выйдите за спиной соперника. Следующий удар нанесите сами.",
      "Шлем Аида делал носителя невидимым. Им воспользовался и Персей.",
      "Псевдо-Аполлодор · Библиотека II, 4, 2",
      "#bf9bff",
      "M5 23C6 0 34 0 37 23l-13 1v13l-3 2-3-2V24zM8 23v11l5 2-1-9m22-4v11l-5 2 1-9",
      4,
    ],
    [
      "athena",
      "Эгида",
      "Вовремя поднимите эгиду. Она отразит атаку и отбросит нападающего.",
      "Афина надевает эгиду с головой Горгоны, наводящую ужас на врагов.",
      "Гомер · Илиада V, 733–742",
      "#a9eeff",
      "M21 3 36 9q0 23-15 30Q6 32 6 9zM10 19Q21 7 32 19 21 31 10 19M17 19a4 4 0 1 0 8 0 4 4 0 1 0-8 0",
      4,
    ],
    [
      "hunt",
      "Стрелы Артемиды",
      "Выпустите три стрелы веером. На расстоянии они перекрывают разные высоты.",
      "В гимне Артемида идёт по горам с золотым луком.",
      "Гомеровский гимн XXVII · К Артемиде",
      "#b9f9ba",
      "M5 36 36 5 28 6m8-1-1 8M7 10q23-7 25 22zm-2 20v6h6",
      4.5,
    ],
    [
      "messenger",
      "Крылатые сандалии",
      "Пронеситесь сквозь противника. В прыжке этот бросок помогает вернуться на уступ.",
      "Золотые сандалии несут Гермеса над водой и землёй наравне с ветром.",
      "Гомер · Одиссея V, 43–48",
      "#81fff4",
      "M5 35Q14 13 21 12l17-6q-2 9-13 13l9-1q-2 6-14 8l7 1q-7 8-16 5M8 33l14-13",
      4,
    ],
    [
      "grain",
      "Колосья Деметры",
      "На месте соперника всходят колосья и сковывают ноги. Успейте подойти для удара.",
      "Деметра прячет семена в земле. Встреча с дочерью возвращает полям плодородие.",
      "Гомеровский гимн II · К Деметре",
      "#ebf48a",
      "M21 39V12Q12 8 21 2q9 6 0 10M20 21Q9 21 9 10q11 1 11 11m2 8q10 0 11-11-9 0-11 11M20 33Q7 32 7 22q10 1 13 11m2-14q10 0 11-12-10 1-11 12",
      5.5,
    ],
    [
      "kore",
      "Зерно граната",
      "Оставьте зерно там, где стоите. Второе нажатие вернёт вас к нему даже над пропастью.",
      "Персефона съела зерно граната. Каждый год ей приходится возвращаться в подземный мир.",
      "Гомеровский гимн II · К Деметре",
      "#ff98ac",
      "M16 11 12 3l9 4 8-4-3 8C45 16 38 39 21 39S-3 16 16 11M12 20l2 3m6-6 2 3m6 2 2 3m-11 3 2 3",
      6,
    ],
    [
      "gaia",
      "Горный кряж",
      "Вздыбьте камни перед собой. Гребень подбросит противника в воздух.",
      "Гея породила Уран, горы и море Понт.",
      "Гесиод · Теогония, 126–132",
      "#a7e989",
      "M2 34 13 15l4 7L26 6l14 28zM20 17l6 4 5-4M9 34l8-12",
      4,
    ],
    [
      "kron",
      "Серп Крона",
      "Бросьте серп. На обратном пути он тянет соперника к вам.",
      "Гея дала Крону серп для засады на Урана.",
      "Гесиод · Теогония, 161–182",
      "#ffc889",
      "M9 32Q38 30 21 4 47 20 23 34L9 36zM17 28 5 40",
      4.8,
    ],
    [
      "mother",
      "Щиты куретов",
      "Сбейте летящие снаряды звоном щитов. Звуковое кольцо оттолкнёт тех, кто слишком близко.",
      "Куреты ударяли мечами о щиты, чтобы Крон не услышал плач Зевса.",
      "Псевдо-Аполлодор · Библиотека I, 1, 7",
      "#ffc3a4",
      "M10 21a11 11 0 1 0 22 0 11 11 0 1 0-22 0M6 11Q0 21 6 31m30 0q6-10 0-20M16 21l5-5 5 5-5 5z",
      4,
    ],
    [
      "fire",
      "Огонь в стебле",
      "Оставьте полосу огня. Она перекроет путь и подбросит того, кто заденет пламя.",
      "Прометей тайно принёс людям огонь в полом стебле нартека.",
      "Гесиод · Теогония, 565–569",
      "#ff9364",
      "M21 39Q0 35 10 14l5 9Q24 13 22 2 48 27 21 39M20 38Q13 31 22 24q7 7 0 14",
      5,
    ],
    [
      "love",
      "Пояс Афродиты",
      "Притяните соперника издалека и прервите его замах. Вблизи пояс бессилен.",
      "Афродита одолжила Гере вышитый пояс, в котором заключалась сила обольщения.",
      "Гомер · Илиада XIV, 214–221",
      "#ffb4ce",
      "M21 37 6 21C-4 9 13 1 21 13 29 1 46 9 36 21zM5 27l32-13M9 31l28-12",
      4.5,
    ],
    [
      "queen",
      "Сон Гипноса",
      "Усыпите стоящего рядом противника. Первый удар сразу его разбудит.",
      "По просьбе Геры Гипнос усыпил на Иде Зевса.",
      "Гомер · Илиада XIV, 352–360",
      "#d9b6ff",
      "M32 30Q10 28 15 5C-9 16 15 53 32 30M29 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z",
      6,
    ],
  ].map(([id, name, rule, myth, source, color, path, cd]) => ({
    id,
    name,
    rule,
    myth,
    source,
    color,
    path,
    cd,
  }));
  const by = Object.fromEntries(list.map((d) => [d.id, d]));
  function icon(id) {
    return `<svg viewBox="0 0 42 42" aria-hidden="true"><path d="${by[id].path}"/></svg>`;
  }
  // A campaign power belongs to the current episode. Zeus has no bolt
  // before the Cyclopes give it to him, and Kronos is no god of time.
  function ability() {
    const id = p.id,
      k = g.kind;
    const a = {
      gaia: [
        "Сила земли",
        "Дотянитесь до цели с шести шагов. Земля поможет поднять небо.",
        3.6,
        6,
      ],
      mother:
        k === "rhythm"
          ? [
              "Эхо щитов",
              "Куреты расширяют окно ритма. Бейте в золотой полосе.",
              4,
              7,
            ]
          : k === "rock"
            ? [
                "Вес свёртка",
                "Почувствуйте, какой предмет подойдёт для пелёнок.",
                5,
                7,
              ]
            : null,
      zeus: [
        "Громовой разряд",
        "Рассеять вражеские снаряды и ударить открытого противника.",
        0.7,
        6,
      ],
      love: ["Морская пена", "Пена ускоряет путь к Кипру.", 3.5, 6],
      kron:
        k === "time"
          ? [
              "Взмах серпа",
              "Подготовьте удар. Золотая полоса станет шире.",
              3.2,
              6,
            ]
          : k === "stealth"
            ? [
                "Засада Крона",
                "Переждите взгляд Урана в тени скалы или пройдите под его стражей.",
                2.2,
                6,
              ]
            : null,
      messenger: [
        "Крылатые сандалии",
        "Бегите быстрее. Сандалии не меняют направление за вас.",
        3.5,
        6,
      ],
      fire:
        k === "torch"
          ? [
              "Полый стебель",
              "Закройте уголёк от ветра. Запас времени не убывает.",
              2.6,
              6,
            ]
          : k === "share"
            ? [
                "Уловка в Меконе",
                "Загляните под жир и найдите мясо для людей.",
                4,
                7,
              ]
            : null,
      grain:
        k === "visit"
          ? [
              "Колосья Деметры",
              "Защитите огонь колосьями и сделайте просвет шире.",
              3,
              7,
            ]
          : null,
      kore: [
        "Венок Коры",
        "Цветы на лугу укажут дорогу к нарциссу. Соберите венок из трёх цветов.",
        7,
        8,
      ],
      hunt: [
        "Зов Артемиды",
        "Подзовите лань с расстояния до двенадцати шагов. Она дольше не отстанет.",
        4,
        7,
      ],
      athena:
        k === "tree"
          ? [
              "Дар оливы",
              "Копьё открывает источник силы. Удерживайте E у скалы для быстрого роста.",
              5,
              7,
            ]
          : [
              "Мудрость Афины",
              "Выделите тех, кто ещё не высказался в суде.",
              5,
              7,
            ],
    }[id];
    if (!a || (id === "zeus" && !["lightning", "typhon"].includes(k))) return;
    const [title, rule, duration, cooldown] = a;
    return {
      id,
      title,
      rule,
      duration,
      cooldown,
      remaining: 0,
      active: 0,
      ribbons: [],
    };
  }
  function setup() {
    $("invoke")?.remove();
    const a = (g.power = ability());
    if (!a) return;
    const b = document.createElement("button");
    b.id = "invoke";
    b.style.setProperty("--bless", by[a.id].color);
    b.innerHTML = `<span>${icon(a.id)}</span><div>${a.title}<small></small></div><kbd>K</kbd>`;
    b.title = a.rule;
    b.setAttribute("aria-label", a.title + " · K. " + a.rule);
    b.onclick = () => {
      b.blur();
      use();
    };
    $("hud").append(b);
    paintButton(a);
  }
  const on = (id) => g?.power?.id === id && g.power.active > 0;
  function paintButton(a) {
    const b = $("invoke");
    if (!b) return;
    const label =
      a.active > 0
        ? "Действует · " + a.active.toFixed(1)
        : a.remaining > 0
          ? "Ещё " + Math.ceil(a.remaining) + " с"
          : "Сила готова";
    if (a.label !== label) {
      a.label = label;
      b.querySelector("small").textContent = label;
      b.classList.toggle("spent", !!a.remaining && !a.active);
    }
    b.style.setProperty("--charged", 1 - a.remaining / a.cooldown);
  }
  function use() {
    let a = g?.power;
    if (!active() || !a || g.lock || a.remaining > 0) return;
    const id = a.id;
    if (id === "hunt" && !g.crossing.led && dist(p, g.crossing.deer) > 12)
      return tip("Подойдите к лани на двенадцать шагов");
    a.active = a.duration;
    a.remaining = a.cooldown;
    a.from = pos(p.x, p.y);
    a.ribbons = [];
    castGesture(p, g.foes[0] || g.actors[0] || p);
    fx(id === "zeus" ? "break" : "bell");
    explode(p, by[id].color, 14);
    tip(a.rule);
    if (id === "kron" || (id === "fire" && g.kind === "torch"))
      p.guard = Math.max(p.guard, a.active);
    if (id === "hunt" && !g.crossing.led) crossing.action(g.crossing.deer);
    if (id === "zeus") {
      const foe = g.foes[0];
      for (const s of g.shots) if (!s.friendly) explode(s, "#c2f7ff", 5);
      g.shots = g.shots.filter((s) => s.friendly);
      if (foe) {
        a.bolt = pos(foe.x, foe.y);
        if (!foe.wind || foe.wind < 0) strike(foe, 2);
        else tip("Гром рассеял снаряды. Враг прикрыт до конца замаха.");
      }
    }
    if (id === "kore") {
      const goal = g.actors[0];
      a.flowers = [0.2, 0.47, 0.73].map((u, i) =>
        pos(
          p.x + (goal.x - p.x) * u,
          p.y + (goal.y - p.y) * u + Math.sin(i * 3.9) * 1.7,
        ),
      );
      a.rewarded = false;
    }
    paintButton(a);
  }
  function tick() {
    const a = g.power;
    if (!a || !a.remaining) return;
    a.remaining = Math.max(0, a.remaining - dt);
    a.active = Math.max(0, a.active - dt);
    if (a.active) {
      if (on("kore")) {
        for (const f of a.flowers)
          if (!f.picked && dist(f, p) < 1.55) {
            f.picked = true;
            fx("bell");
            explode(f, "#ffc4dd", 10);
          }
        if (!a.rewarded && a.flowers.every((f) => f.picked)) {
          a.rewarded = true;
          if (p.hp < maxHearts()) {
            p.hp++;
            hpbar();
            tip("Венок Коры · возвращено одно сердце");
          } else {
            p.cd = 0;
            tip("Венок Коры сплетён · рывок снова готов");
          }
        }
      }
      if (!a.ribbons.length || dist(p, a.ribbons.at(-1)) > 0.34)
        a.ribbons.push(pos(p.x, p.y));
      if (a.ribbons.length > 14) a.ribbons.shift();
    }
    paintButton(a);
  }
  function draw() {
    const a = g.power;
    if (!a?.active || !active()) return;
    const id = a.id,
      tint = by[id].color,
      u = a.duration - a.active;
    c.save();
    c.globalAlpha = Math.min(1, a.active * 4);
    circleAt(p, 1.03 + 0.06 * Math.sin(t * 6), tint + "1e", tint);
    if (u < 0.55) {
      c.globalAlpha *= 1 - u / 0.55;
      circleAt(a.from, 0.9 + u * 6, "transparent", tint);
      c.globalAlpha = 1;
    }
    if (id === "zeus" && a.bolt) {
      const q = screen(a.bolt.x, a.bolt.y, 0.65);
      const line = Array.from({ length: 15 }, (_, i) =>
        pos(
          q.x + (i === 0 ? 0 : 18 * Math.sin(i * 582 + t * 69)),
          q.y - i * 49,
        ),
      );
      c.globalCompositeOperation = "lighter";
      path(line, "#74cbff8f", 14);
      path(line, white, 4);
      halo(q.x, q.y, 99, "#ffed9588");
    }
    if (["mother", "fire", "athena"].includes(id)) {
      for (let x of g.actors)
        if (
          id === "athena"
            ? !x.heard && x.id !== "ballot"
            : x.id === (id === "mother" ? "rock" : "pot")
        )
          circleAt(x, 1.65, tint + "44", tint);
    }
    if (id === "gaia") circleAt(p, 5.8, "transparent", tint + "c8");
    if (id === "kore")
      for (let f of a.flowers) {
        if (f.picked) continue;
        const q = screen(f.x, f.y, 0.28);
        for (let j = 0; j < 6; j++)
          dot(
            q.x + 12 * Math.sin((j * pi) / 3 + t),
            q.y + 9 * Math.cos((j * pi) / 3 + t),
            8,
            "#fff0ec",
            "#f294a2",
          );
        dot(q.x, q.y, 6, gold);
      }
    if (id === "love" || id === "messenger" || id === "fire")
      a.ribbons.forEach((f, i) => {
        const q = screen(f.x, f.y, 0.18);
        c.globalAlpha = (i / a.ribbons.length) * 0.65;
        dot(
          q.x,
          q.y + Math.sin(i * 4 + t * 7) * 6,
          2 + i * 0.5,
          id === "love" ? "#fceef5" : tint,
        );
      });
    c.restore();
  }
  return { list, by, icon, setup, on, use, tick, draw };
})();
