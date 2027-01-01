"use strict";
// The closing scene of a chapter is not always the chronological beginning
// of the next one. The narrator marks each change of time or poetic tradition.
// All movement is sampled from the shot position, including on reverse seeks.
window.laterReels = (() => {
  const { sin, cos, PI } = Math;
  const arc = (q) => sin(PI * q);
  const vec = (...a) => new T.Vector3(...a);

  // Each cut specifies its own set and a dolly, crane or orbit in that set.
  const cuts =
    ({ play, cam }, plans) =>
    (i, u, t, shot) => {
      const [stage, from, to, bank = 0] = plans[i];
      play(stage, u, i, t, shot);
      cam(from, to, u, null, bank * arc(u));
    };
  function stride(rig, phase, weight = 1) {
    const j = rig.joints;
    j.hip.position.y = 1.446 + 0.047 * weight * Math.abs(sin(phase));
    j.torso.rotation.y += 0.137 * weight * cos(phase);
    for (const s of [-1, 1]) {
      const side = s < 0 ? "L" : "R";
      j["hip" + side].rotation.x = s * 0.43 * weight * cos(phase);
      j["knee" + side].rotation.x = 0.64 * weight * Math.max(0, s * sin(phase));
      j["arm" + side].rotation.x -= s * 0.41 * weight * cos(phase);
    }
  }
  function grip(rig, angle, side = "R") {
    const j = rig.joints,
      tool = j["tool" + side];
    tool.visible = true;
    tool.rotation.set(angle, 0, 0);
    rigInverse(rig, j["arm" + side], j["elbow" + side], tool);
  }
  function holdChild(person, bundle, tilt) {
    bundle.rotation.set(0.2, -0.17, -1.07 + tilt);
    filmReach(person, "R", bundle, [0, 0.69, 0.22]);
    filmReach(person, "L", bundle, [0, -0.73, 0.22]);
  }
  function connect(line, a, b) {
    line.position.copy(a).lerp(b, 0.5);
    line.scale.z = Math.max(0.001, a.distanceTo(b));
    line.lookAt(b);
  }
  function waves(boat, t, swell = 1) {
    boat.position.y = swell * (0.16 * sin(1.32 * t) + 0.047 * sin(3 * t));
    boat.rotation.z = 0.052 * swell * sin(1.52 * t);
    boat.rotation.x = 0.056 * swell * cos(1.19 * t);
  }
  function flank({ prop, block }, x, z, scale = 1) {
    for (let sign of [-1, 1]) {
      prop("thebanBanner", sign * x, 0, z + 0.41, scale, sign < 0 ? 0 : PI);
      for (let row = 0; row < 4; row++)
        for (let i = 0; i < 4; i++)
          block(
            sign * (x + 1.06 + 2.28 * i + (row % 2) * 0.35),
            0.56 + row * 1.13,
            z - 1.1,
            2.24,
            1.11,
            1.68,
            (i + row) % 3 ? 0x99796b : 0x725b5a,
          );
      for (let n = 0; n < 5; n++)
        block(
          sign * (x + 0.64 + 2 * n),
          4.88,
          z - 1.08,
          0.9,
          0.76,
          1.67,
          0xab876a,
        );
    }
  }
  return [
    {
      chapter: 10,
      name: "Клятва на Олимпе",
      place: "Олимп · Арголида",
      hint: "Эврисфей прикажет Гераклу добыть шкуру немейского льва. Испытай её на прочность.",
      source: "Гомер · Илиада, XIX.95–133. Аполлодор · Библиотека, II.4.5–12",
      note: "Персей и Андромеда — родители Электриона. Его дочь Алкмена родила Геракла. Гера задержала её роды и ускорила рождение Эврисфея, другого потомка Персея. Мальчик родился семимесячным. Клятва Зевса дала ему власть над родичами. Повествование о службе Геракла следует Аполлодору.",
      shots: [
        [3.8, "", "", ""],
        [
          6,
          "Сказитель",
          "Алкмена, внучка Персея и Андромеды, ждёт ребёнка. Его отец — Зевс.",
          "",
        ],
        [
          6.1,
          "Зевс",
          "Сегодня в роду Персея родится мальчик. Он будет править всей роднёй!",
          "father",
        ],
        [
          5.4,
          "Гера",
          "Тот, кто родится сегодня? Поклянись, Зевс, что так и будет.",
          "queen",
        ],
        [
          7,
          "Сказитель",
          "Зевс поклялся. Гера задержала роды Алкмены. Первым родился будущий царь Эврисфей.",
          "",
        ],
      ],
      direct(lib) {
        const {
          set,
          floor,
          columns,
          prop,
          actor,
          fire,
          run,
          hand,
          smooth,
          skyGlow,
        } = lib;
        const peak = set(0.96, 0.06, 0.16, 0.23);
        floor(28, 0, 0xd3ac85);
        columns(0, 0, -4.7, 8, 1.93, 3.96);
        for (let s of [-1, 1]) {
          prop("tripod", s * 4.24, 0, -1.57, 1.04);
          prop("pillar", s * 6.12, 0, 1, 2.01);
          fire(s * 3.57, 0, -0.5, 0.88, s === -1);
        }
        const zeus = actor("father", "zeus", -1.58, 0, 0.13, 0.67, 1.17);
        const hera = actor("queen", "queen", 1.58, 0, 0.03, -0.78, 1.12);
        run((t, u, i) => {
          const phase = i + u,
            declare = smooth(1.84, 2.45, phase),
            swear = smooth(3.52, 3.95, phase);
          const gest = declare * (1 - smooth(2.59, 3.03, phase));
          const insist = smooth(2.9, 3.45, phase);
          hand(
            zeus,
            "R",
            -0.31 - 0.61 * gest - 1.61 * swear,
            -0.73,
            0.25 + 0.51 * gest,
          );
          hand(zeus, "L", -0.18 - 1.25 * gest, -0.42, -0.31 - 0.47 * gest);
          zeus.joints.head.rotation.x -= 0.16 * gest + 0.18 * swear;
          zeus.base.rotation.y = 0.17 + 0.81 * insist;
          hera.base.position.x = 1.89 - 0.91 * insist;
          stride(hera, phase * 14, 0.54 * arc(insist));
          hand(hera, "L", -0.27 - 0.89 * insist, -0.77 + 0.46 * insist, -0.23);
          hera.joints.head.rotation.x += 0.19 * insist;
          skyGlow.value = 0.44 * Math.pow(swear, 3);
        });
        const argos = set(0.39, -0.35, 0.05);
        floor(25, 0, 0x86574c);
        columns(0, 0, -4.13, 6, 1.3, 3.08);
        prop("stoneSeat", 1, 0, -1.23, 1.33);
        prop("bedstead", -3.3, 0, -2.1, 1.34, 0.33);
        fire(-1.94, 0.04, 0.31, 0.72);
        const mother = actor("mother", "hypermnestra", 0, 0, 0, -0.05);
        const baby = prop("swaddled3", 0, 1.9, 0.51, 0.345);
        run((t, u) => {
          const lift = smooth(0.12, 0.76, u);
          baby.position.set(
            0.1 + 0.045 * sin(t * 3),
            1.66 + 0.35 * lift + 0.036 * cos(3 * t),
            0.51,
          );
          mother.joints.head.rotation.x = 0.34 + 0.06 * sin(t * 1.5);
          holdChild(mother, baby, 0.08 * sin(3 * t));
        });
        return cuts(lib, [
          [
            peak,
            [7, 5.8, 14.9, 0, 2, -0.2, 37],
            [3.1, 3.5, 10.7, 0, 1.77, 0.1, 34],
          ],
          [
            peak,
            [-2, 1.46, 8.3, -0.27, 1.82, 0, 31],
            [0.7, 1.37, 7.25, -0.4, 2.06, 0, 29],
          ],
          [
            peak,
            [1.54, 2.27, 4.75, -1.6, 2.57, 0.03, 28],
            [0.03, 2.91, 4.37, -1.4, 2.79, 0, 26],
          ],
          [
            peak,
            [-1.28, 2.87, 4.41, 1.39, 2.43, 0, 26],
            [-0.62, 2.13, 4.02, 0.87, 2.51, 0, 27],
          ],
          [
            argos,
            [1.42, 3.32, 4.86, 0, 2.14, 0.36, 34],
            [-0.43, 2.69, 3.87, 0, 2.28, 0.42, 35],
          ],
        ]);
      },
    },
    {
      chapter: 11,
      name: "У источника в Мисии",
      place: "Мисия · Пропонтида",
      hint: "Теперь ты ведёшь «Арго». Следи за голубкой между скалами.",
      source:
        "Аполлоний Родосский · Аргонавтика, I.1–23, 1172–1357, II.549–610",
      note: "Возвращаемся во времена земных подвигов Геракла. Во время остановки аргонавтов в Мисии нимфа увлекла Гиласа под воду. Геракл и Полифем остались его искать. Этот Полифем — аргонавт, тёзка киклопа из «Одиссеи». Корабль ушёл на рассвете.",
      shots: [
        [3.8, "", "", ""],
        [
          6.6,
          "Сказитель",
          "Вернёмся в юность Ясона. За золотым руном с ним отплыл и Геракл. На ночь «Арго» пристал к берегу.",
          "",
        ],
        [
          5.8,
          "Сказитель",
          "Юный Гилас пошёл за водой. У родника его заметила нимфа.",
          "",
        ],
        [
          5.7,
          "Геракл",
          "Гилас! Ты слышишь меня? Здесь твой кувшин. Где же ты?",
          "hero",
        ],
        [
          6.6,
          "Сказитель",
          "Нимфа увлекла юношу под воду. Геракл остался искать его. «Арго» уже шёл к проливу.",
          "",
        ],
      ],
      direct(lib) {
        const { set, sea, hill, prop, run, actor, hand, smooth, day } = lib;
        const bay = set(0.19, 0.34, 0.43, 0.2);
        sea();
        const ship = prop("ship", 0, 0, -3, 1.82);
        for (let i = 0; i < 16; i++)
          prop(
            "crag",
            i * 1.52 - 11,
            -0.71,
            -11 - 0.9 * cos(i),
            [2.1, 2 + sin(i), 2],
            i,
          );
        prop("pine", -5, 0.07, -8, 1.38);
        prop("pine", -6, 0.1, -8.41, 1.26);
        run((t, u, i) => {
          day.value = i === 4 ? 0.58 + 0.34 * u : 0.15;
          waves(ship, t);
          ship.position.x = i === 4 ? -4 + 8 * u : -0.6 + 0.37 * (i + u);
        });
        const spring = set(0.082, 0.21, 0.89, 0.27);
        hill();
        prop("votivePool", -0.01, -0.23, -1.27, [1.08, 0.84, 1.08]);
        for (let s of [-1, 1]) {
          prop("groveWildOlive", s * 4.51, 0, -1.37, 1.25, s);
          prop("reedPool", s * 2.97, 0, -0.32, 0.94);
        }
        const boy = actor("boy", "runner", -1, 0.23, -0.18, 0.91, 0.89);
        const nymph = actor("nymph", "andromeda", 0.75, -0.9, -0.51, -1, 0.86);
        const jar = prop("hydria", -0.87, 1.41, 0.03, 0.43);
        const heracles = actor("hero", "lion", -2.72, 0, 1.13, 0.36, 1.11);
        run((t, u, i) => {
          const phase = i + u;
          const lower = smooth(2.03, 2.59, phase),
            pull = smooth(2.64, 2.98, phase);
          const rise = smooth(2.17, 2.63, phase);
          nymph.base.position.y = -3.21 + 1.89 * rise - 2.18 * pull;
          nymph.base.position.x = 0.95 - 0.65 * rise;
          nymph.base.visible = boy.base.visible = i === 2;
          boy.base.position.set(
            -1.19 + 0.35 * lower + 0.59 * pull,
            0.08 - 0.09 * lower - 3.43 * pull,
            0.15 - 0.38 * pull,
          );
          boy.joints.torso.rotation.x = 0.68 * lower;
          hand(nymph, "L", -1.35 * rise, -0.17, -0.25);
          hand(nymph, "R", -0.26 - 0.89 * rise, -0.42, 0.37);
          jar.position.set(
            -0.65 - 0.85 * pull,
            1.42 - 0.98 * lower + 0.31 * arc(pull) - 0.03 * pull,
            0.54 + 0.61 * pull,
          );
          jar.rotation.z = -0.38 * lower + 1.81 * pull;
          if (i === 2 && pull < 0.34) filmReach(boy, "R", jar, [0.43, 0.94, 0]);
          heracles.base.visible = i === 3;
          const step = smooth(0, 0.42, u);
          heracles.base.position.x = -3.33 + 1.54 * step;
          stride(heracles, u * 14, 0.76 * arc(step));
          heracles.joints.head.rotation.y = -0.91 + 1.47 * smooth(0.3, 0.91, u);
          hand(heracles, "L", -0.38 - 0.89 * step, -0.37, -0.64);
          hand(heracles, "R", -0.57, -0.76, 0.64);
        });
        return cuts(lib, [
          [
            bay,
            [6.2, 3.45, 15, 0, 2.8, -3, 39],
            [2.31, 1.22, 12.44, 0, 2.82, -3, 36],
          ],
          [
            bay,
            [-5.86, 0.68, 8.61, 0, 2.4, -3, 36],
            [-2.38, 0.72, 6.84, 0.56, 2.5, -3, 34],
          ],
          [
            spring,
            [-0.3, 3.83, 5.82, -0.51, 1.2, 0, 33],
            [1.22, 2.23, 4.35, -0.3, 0.76, 0.13, 34],
          ],
          [
            spring,
            [1, 1.56, 7.61, -2, 1.48, 1, 35],
            [-1, 1.94, 6.55, -1.62, 1.93, 1, 34],
          ],
          [
            bay,
            [8.25, 4.77, 12.55, -2.3, 2.21, -3, 36],
            [6.7, 2.78, 11.2, 3.68, 2.7, -3, 38],
          ],
        ]);
      },
    },
    {
      chapter: 12,
      name: "Две внучки Солнца",
      place: "Колхида · Крит",
      hint: "Во дворце Миноса найди Ариадну. Она знает, как вернуться из Лабиринта.",
      source:
        "Гесиод · Теогония, 956–962. Аполлодор · Библиотека, I.9.23, III.1.2–4 и III.15.8. Эпитома, I.7–9",
      note: "Медея — дочь Ээта, а Ариадна — дочь Пасифаи. Ээт и Пасифая были детьми Гелиоса. Монтаж сопоставляет двух двоюродных сестёр. События на Крите не были следствием бегства Ясона из Колхиды.",
      shots: [
        [3.6, "", "", ""],
        [
          6.2,
          "Сказитель",
          "Вспомни Медею в Колхиде. Ради Ясона она пошла против воли отца, царя Ээта.",
          "",
        ],
        [
          6.2,
          "Сказитель",
          "У Ээта была сестра, дочь Солнца. Её звали Пасифая. Она стала царицей Крита.",
          "",
        ],
        [
          5.8,
          "Ариадна",
          "Пасифая — моя мать. А отец мой, Минос, требует от Афин страшную дань.",
          "daughter",
        ],
        [
          6.6,
          "Ариадна",
          "Семь девушек и семь юношей для Минотавра. Зачем ты сам пошёл с ними, Тесей?",
          "daughter",
        ],
      ],
      direct(lib) {
        const {
          set,
          prop,
          fire,
          floor,
          columns,
          run,
          actor,
          smooth,
          hand,
          block,
        } = lib;
        const garden = set(0.22, -0.28, 0.31);
        floor(27, 0, 0x684444);
        columns(0, 0, -4, 8, 1.69, 3.74);
        prop("groveBlossom", -3, 0.02, -1.5, 1.1);
        prop("palace", 4, 0, -8, 1.3, 0.06);
        fire(-1.67, 0.04, 0.87, 0.62);
        const sorceress = actor("medea", "witch", 0, 0, 0, 0.14);
        run((t, u, i) => {
          const trust = smooth(1, 1.68, i + u);
          hand(
            sorceress,
            "R",
            -0.22 - 0.87 * trust,
            -0.87 + 0.45 * trust,
            0.19,
          );
          grip(sorceress, -0.1);
          sorceress.joints.head.rotation.x = 0.31 - 0.33 * trust;
          sorceress.base.rotation.y = -0.17 + 0.64 * trust;
        });
        const palace = set(0.99, 0.19, 0.27, 0.28);
        floor(25, 0, 0xd09c6c);
        for (let i = -3; i <= 3; i++) {
          prop("minoan", i * 3.16, 0, -3.34, 1.51);
          if (i < 3) prop("labHorns", i * 3.16 + 1.58, 5.39, -3.34, 0.67);
        }
        block(0, 5.36, -3.34, 21, 0.51, 1.51, 0x7e2418);
        prop("labLattice", 5.34, 0, 1, 0.91);
        prop("hydria", -3.27, 0, 1.43, 0.85);
        const mother = actor("mother", "pyrrha", -2.31, 0, -1.61, 0.58);
        const daughter = actor("daughter", "ariadne", 0.72, 0, 0, -0.19, 1.06);
        const thread = prop("labSpool", 0, 0, 0, 0.63);
        const prince = actor("theseus", "prince", -4, 0, 1.11, 1.18);
        run((t, u, i) => {
          const turn = smooth(2.05, 2.97, i + u);
          const enter = smooth(3.88, 4.87, i + u);
          daughter.base.rotation.y = -1.22 + 0.87 * turn - 0.61 * enter;
          mother.joints.head.rotation.y = 0.38 * sin(t * 0.69);
          hand(mother, "R", -0.54, -1.14, 0.32);
          hand(daughter, "L", -0.42, -0.89, -0.27);
          daughter.joints.toolL.getWorldPosition(thread.position);
          thread.position.y -= 0.13;
          thread.rotation.z = 0.13 * cos(t);
          daughter.joints.head.rotation.y -= 0.35 * turn;
          prince.base.position.x = -5.07 + 3.44 * enter;
          stride(prince, enter * 12.5, arc(enter));
          prince.joints.head.rotation.y -= 0.35;
          hand(daughter, "R", -0.11 - 0.83 * enter, -0.38, 0.26);
        });
        return cuts(lib, [
          [
            garden,
            [-3.71, 4.45, 9.41, 0, 1.62, 0, 35],
            [-1.12, 2.84, 7.72, 0, 1.82, 0, 32],
          ],
          [
            garden,
            [0.51, 2.72, 4.46, 0, 2.24, 0.12, 28],
            [1.91, 2.46, 3.75, 0.26, 2.04, 0.37, 29],
          ],
          [
            palace,
            [-0.16, 2.51, 3.72, -1.69, 2.09, -1.26, 33],
            [2.41, 2.88, 6.38, -0.48, 2.27, 0, 30],
          ],
          [
            palace,
            [-2.7, 2.86, 4.85, 0.71, 2.48, 0, 26],
            [-0.92, 2.36, 4.49, 0.61, 2.26, 0.04, 29],
          ],
          [
            palace,
            [-2.56, 1.73, 7.88, -0.43, 1.87, 0.45, 32],
            [0.87, 2.22, 6.4, -0.49, 1.88, 0.23, 31],
          ],
        ]);
      },
    },
    {
      chapter: 13,
      name: "Ребёнок на Кифероне",
      place: "Фивы · Гора Киферон",
      hint: "Много лет спустя ты выйдешь из Коринфа за Эдипа. Найди место, где сходятся три дороги.",
      source:
        "Софокл · Царь Эдип, 707–725, 774–813, 1016–1046, 1121–1185. Аполлодор · Библиотека, III.5.7",
      note: "Два рассказа о потере сына. Дедал пытался спасти Икара. Лай, страшась оракула, сам отдал сына на смерть. Пастух пожалел младенца и передал его человеку из Коринфа. Позднее эти двое станут свидетелями в расследовании Эдипа.",
      shots: [
        [3.8, "", "", ""],
        [
          6.4,
          "Сказитель",
          "Дедал искал сына среди волн. В другой истории отец сам велел унести сына в горы.",
          "",
        ],
        [
          6.2,
          "Сказитель",
          "Фиванскому царю Лаю предсказали смерть от руки его ребёнка. Он решил опередить судьбу.",
          "",
        ],
        [
          5.6,
          "Пастух Лая",
          "Я должен был оставить его здесь. А он ухватился за мой палец.",
          "keeper",
        ],
        [
          6.2,
          "Коринфский пастух",
          "Дай мне мальчика. Я отнесу его в Коринф. В доме нашего царя нет детей.",
          "stranger",
        ],
      ],
      direct(lib) {
        const {
          set,
          prop,
          actor,
          sea,
          hill,
          hand,
          run,
          smooth,
          paint,
          block,
          group,
        } = lib;
        const coast = set(0.57, -0.2, 0.72, 0.15);
        sea();
        prop("crag", -2.4, -0.36, -3, [1.8, 1.62, 1.4], 0.42);
        const father = actor("father", "daedalus", -2.34, 0.67, -2.77, 0.78);
        const feather = group(0, 0, 0.47, 1.32);
        block(0, 0, 0, 0.027, 0.016, 1.32, 0xb49452, feather);
        for (let i = 0; i < 14; i++) {
          const width = 0.02 + 0.18 * arc(i / 14);
          for (const s of [-1, 1]) {
            const vane = prop(
              "goldBead",
              s * width * 0.52,
              0.005,
              i * 0.077 - 0.43,
              [width * 4.83, 0.13, 0.65],
              0,
              feather,
              paint(0xffefcf),
            );
            vane.rotation.y = -s * 0.43;
          }
        }
        run((t, u, i) => {
          const loss = i + u;
          father.joints.torso.rotation.x = 0.44;
          father.base.position.y = 0.92;
          hand(father, "R", -0.92, -0.27, 0.28);
          hand(father, "L", -0.56, -0.39, -0.58);
          feather.position.set(
            -0.14 + 0.49 * loss,
            0.22 + 0.085 * sin(t * 1.4),
            0.3 - 0.31 * loss,
          );
          feather.rotation.set(
            0.13 * cos(t),
            0.71 + 0.47 * loss,
            0.21 * sin(t),
          );
        });
        const slope = set(0.38, 0.35, 0.28);
        hill();
        prop("groveJuniper", -4.61, 0, -0.82, 1.32);
        prop("groveBasalt", 4.27, 0, -1.22, 1.73);
        for (let i = 0; i < 5; i++)
          prop(
            "sheep",
            i * 1.92 - 4.21,
            0,
            -2.54 + 0.47 * cos(i),
            0.78,
            1.55 * i,
          );
        const keeper = actor("keeper", "herdsman", -1, 0, 0, 0.84);
        const stranger = actor("stranger", "envoy", 1.12, 0, 0.02, -1.09);
        const child = prop("swaddled2", -0.64, 1.78, 0.39, 0.29);
        run((t, u, i) => {
          const arrive = smooth(2.02, 3.41, i + u),
            trust = smooth(4.15, 4.78, i + u);
          stranger.base.position.x = 4.32 - 3.4 * arrive - 0.17 * arc(trust);
          keeper.base.position.x = -1 + 0.18 * arc(trust);
          stride(stranger, arrive * 17, 0.91 * arc(arrive));
          keeper.joints.head.rotation.x = 0.37 - 0.26 * trust;
          keeper.joints.torso.rotation.x = 0.21 * arc(trust);
          stranger.joints.head.rotation.x = 0.12 + 0.23 * trust;
          stranger.joints.torso.rotation.x = 0.26 * arc(trust);
          child.position.set(
            -0.56 + 1.03 * trust,
            1.81 + 0.113 * arc(trust) + 0.03 * cos(t * 2.1),
            0.41,
          );
          if (trust < 0.72) holdChild(keeper, child, 0.06 * cos(2 * t));
          else hand(keeper, "R", -0.42, -0.6, 0.22);
          if (trust > 0.28) holdChild(stranger, child, 0.06 * cos(2 * t));
        });
        return cuts(lib, [
          [
            coast,
            [1.2, 1.48, 2.1, -0.21, 0.12, 0.18, 29],
            [1.27, 0.71, 2.54, 0.17, 0.2, 0.04, 29],
          ],
          [
            coast,
            [2.1, 1.34, 5.68, -1.37, 1.67, -1.53, 31],
            [0.97, 1.51, 3.9, -2.12, 2.41, -2.53, 28],
          ],
          [
            slope,
            [-4.13, 3.48, 9.6, 0, 1.42, -0.3, 34],
            [-1.31, 1.86, 7.37, -0.11, 1.67, 0.02, 31],
          ],
          [
            slope,
            [0.87, 2.59, 4.13, -0.89, 2.13, 0.25, 29],
            [-0.22, 2.91, 3.71, -0.68, 2.15, 0.27, 28],
          ],
          [
            slope,
            [-1.63, 2.41, 5.73, 0.31, 2.05, 0.18, 29],
            [0.79, 2.58, 4.5, 0.43, 2.04, 0.21, 29],
          ],
        ]);
      },
    },
    {
      chapter: 14,
      name: "Сыновья семерых",
      place: "Фивы · Гора Пелион",
      hint: "Перенесёмся на свадьбу Пелея и Фетиды. На гору Иду ты отправишься за Гермеса.",
      source:
        "Аполлодор · Библиотека, III.6–7. Гомер · Илиада, IV.370–410. «Киприи» в изложении Прокла",
      note: "Сыновья Эдипа, Этеокл и Полиник, погибли в борьбе за Фивы. Участников второго похода на город называют эпигонами. Среди них был Диомед, один из будущих героев Троянской войны. Следующий рассказ возвращается ко времени свадьбы родителей Ахилла. Походы на Фивы и на Трою имели разные причины.",
      shots: [
        [3.8, "", "", ""],
        [
          6.7,
          "Сказитель",
          "После Эдипа власть над Фивами оспорили два его сына. Братья убили друг друга у стен.",
          "",
        ],
        [
          6.5,
          "Диомед",
          "Мой отец Тидей ходил на Фивы с Полиником. Он не вернулся. Теперь у ворот стою я.",
          "son",
        ],
        [
          6.7,
          "Сказитель",
          "Через десять лет сыновья павших взяли Фивы. Диомеду предстоит ещё одна война. Под Троей.",
          "",
        ],
        [
          6.3,
          "Сказитель",
          "А причину той войны поэты ищут в прошлом. На свадьбе, где гостили сами боги.",
          "",
        ],
      ],
      direct(lib) {
        const {
          set,
          prop,
          floor,
          run,
          actor,
          hand,
          fire,
          hill,
          smooth,
          group,
          block,
        } = lib;
        const graves = set(0.12, -0.12, 0.23);
        floor(23, 0, 0x73544a);
        prop("gate", 0, 0, -6, 1.26);
        flank(lib, 3.55, -6);
        for (let sign of [-1, 1]) {
          prop("stela", sign * 1.34, 0, -0.3, 0.86, -sign * 0.21);
          prop(
            "watchShield",
            sign * 1.14,
            0,
            0.29,
            0.65,
            -sign * 0.18,
          ).rotation.x = -0.24;
          prop("bronzeHelm", sign * 1.92, 0, 0.74, 0.66, -sign * 0.46);
        }
        fire(0.03, 0, 0.78, 0.73);
        const sister = actor("sister", "antigone", -2.63, 0, 0.47, 0.84);
        run((t, u, i) => {
          const grief = smooth(0.94, 1.67, i + u);
          sister.joints.head.rotation.x = 0.24 + 0.23 * grief;
          sister.joints.torso.rotation.x = 0.26 * grief;
          hand(sister, "R", -0.24 - 1.03 * grief, -0.48, 0.27);
        });
        const gate = set(0.83, -0.07, 0.14);
        floor(31, 0, 0xa5725b);
        flank(lib, 3.93, -4.49);
        prop("gate", 0, 0, -4.8, 1.38);
        const door = group(-1.77, 0, -3.71);
        for (let i = 0; i < 9; i++)
          block(0.19 + 0.395 * i, 1.77, 0, 0.381, 3.54, 0.15, 0x653827, door);
        for (let i = 0; i < 3; i++)
          block(1.79, 0.66 + 1.16 * i, 0.12, 3.56, 0.15, 0.093, 0x986331, door);
        const general = actor("son", "cureteEast", -0.76, 0, -0.49, 0.39, 1.04);
        const army = [
          "youngSailor",
          "deiphobus",
          "hero",
          "runner",
          "cureteWest",
        ].map((r, k) =>
          actor("guard" + k, r, (k - 2) * 1.5, 0, -2.45, 0.48, 0.96),
        );
        run((t, u, i) => {
          const enter = smooth(3, 3.45, i + u),
            advance = smooth(3.13, 4.1, i + u);
          door.rotation.y = -1.53 * enter;
          general.base.position.set(
            -0.74 + 0.49 * advance,
            0,
            -0.53 + 2.1 * advance,
          );
          general.base.rotation.y = 0.37 + 0.65 * advance;
          stride(general, advance * 12, 0.82 * arc(advance));
          hand(general, "L", -0.23 - 0.43 * advance, -0.66, -0.27);
          grip(general, 0.14, "L");
          grip(general, 0.06 + 0.09 * arc(advance));
          army.forEach((a, k) => {
            const q = smooth(3.17 + k * 0.04, 4.03 + k * 0.04, i + u);
            a.base.position.z = -2.67 + 2.11 * q - (k % 2) * 0.58;
            a.base.position.x = (k - 2) * (1.32 + 0.35 * q);
            stride(a, k + q * 10, arc(q));
            grip(a, 0.21);
          });
        });
        const feast = set(0.93, 0.25, 0.25);
        hill();
        prop("groveBlossom", -4, 0, -1.7, 1.65);
        prop("groveBlossom", 4.45, 0, -1.19, 1.24);
        prop("feastSlab", 0, 0, 0, 1);
        for (let k = -2; k <= 2; k++)
          prop("goldenKylix", 1.3 * k, 1.5, 0.41, 0.57, k);
        const bride = actor("bride", "creusa", 0.83, 0, -1.1, -0.7);
        const groom = actor("groom", "youngSailor", -0.81, 0, -1.1, 0.7);
        run((t, u) => {
          const welcome = smooth(0.14, 0.86, u);
          hand(bride, "L", -0.62 - 0.52 * welcome, -0.33, -0.38);
          hand(groom, "R", -0.4 - 0.72 * welcome, -0.32, 0.28);
          bride.joints.head.rotation.z = -0.13 * welcome;
        });
        return cuts(lib, [
          [
            graves,
            [3.19, 4.19, 10, 0, 1.38, -1, 36],
            [0.46, 2.23, 8.23, 0, 1.37, -0.44, 34],
          ],
          [
            graves,
            [2.65, 1.22, 6.58, 0.03, 1.14, -0.18, 32],
            [-0.48, 1.62, 5.3, -1.67, 1.49, 0, 32],
          ],
          [
            gate,
            [0.62, 2.37, 4.61, -0.72, 2.24, -0.37, 27],
            [-1.43, 1.86, 3.87, -0.7, 2.27, -0.36, 29],
          ],
          [
            gate,
            [3.76, 2.09, 9.24, 0, 1.67, -2.1, 37],
            [-1.71, 4.17, 10.43, 0.23, 1.88, -0.46, 36],
          ],
          [
            feast,
            [-2.43, 3.8, 7.36, 0, 1.97, -0.8, 34],
            [1.02, 2.24, 4.1, 0, 2.22, -0.93, 27],
          ],
        ]);
      },
    },
    {
      chapter: 15,
      name: "Один взмах до беды",
      place: "Авлида · Лагерь ахейцев",
      hint: "Теперь пройди за Гектора через Трою. У ворот тебя ждёт Андромаха.",
      source:
        "Гомер · Илиада, I.1–52, 130–222, 318–348 и VI.369–403. «Киприи» в изложении Прокла",
      note: "По версии «Киприй», Артемида спасла Ифигению и дала флоту ветер. На десятом году войны Агамемнону приходится вернуть жрецу его пленённую дочь Хрисеиду. Взамен царь забирает у Ахилла Брисеиду. Афина, видимая одному Ахиллу, удерживает его от убийства Агамемнона.",
      shots: [
        [3.8, "", "", ""],
        [
          6.6,
          "Сказитель",
          "Ветер вывел корабли из Авлиды. На десятом году осады Трои в стане ахейцев разразилась ссора.",
          "",
        ],
        [
          6.3,
          "Агамемнон",
          "Жрецу вернут его дочь. А вместо неё я заберу твою пленницу, Ахилл. Брисеиду.",
          "king",
        ],
        [
          5.8,
          "Афина",
          "Ахилл, я здесь. Опусти руку. Брани царя сколько хочешь, но меч оставь в ножнах.",
          "wisdom",
        ],
        [
          6.5,
          "Ахилл",
          "Хорошо, богиня. Я не убью его. Но пусть теперь сам защищает свои корабли.",
          "runner",
        ],
      ],
      direct(lib) {
        const { set, sea, prop, actor, run, smooth, hand, block } = lib;
        const fleet = set(0.89, 0.12, 0.47);
        sea();
        const ships = Array.from({ length: 8 }, (_, i) =>
          prop("ship", 0, 0, -2 - (i % 3) * 5.6, i === 1 ? 1.31 : 1.1, -0.15),
        );
        run((t, u, i) =>
          ships.forEach((boat, k) => {
            boat.position.x =
              ((k % 3) - 1) * 9.3 +
              Math.floor(k / 3) * 2.71 -
              4 +
              3.68 * (i + u);
            waves(boat, t + k * 0.78);
          }),
        );
        const camp = set(0.91, -0.35, 0.08);
        sea(-0.66);
        block(0, -0.5, 0, 24, 1, 9, 0xbc865d);
        prop("spearStand", -3.17, 0, -2.1, 1.22, 0.15);
        prop("harborGoods", 3.3, 0, -1.79, 1.04, -0.34);
        const beached = prop("ship", 0.33, -0.2, -8, 1.65, 0.03);
        const leader = actor(
          "king",
          "diomedesThrace",
          -1.66,
          0,
          0.03,
          0.78,
          1.07,
        );
        const achilles = actor("runner", "fast", 1, 0, 0.08, -0.9, 1.09);
        const goddess = actor(
          "wisdom",
          "athena",
          2.4,
          0.28,
          -0.91,
          -0.92,
          1.11,
        );
        run((t, u, i) => {
          const phase = i + u;
          const demand =
            smooth(2.02, 2.52, phase) * (1 - smooth(2.69, 3.12, phase));
          const rage =
            smooth(2.67, 3.11, phase) * (1 - smooth(3.7, 4.41, phase));
          const turn =
            smooth(3.07, 3.54, phase) * (1 - smooth(4.36, 4.88, phase));
          const appear = smooth(2.92, 3.23, phase);
          hand(leader, "R", -0.28 - 1.05 * demand, -0.66 + 0.39 * demand, 0.21);
          leader.joints.torso.rotation.x += 0.21 * demand;
          leader.joints.head.rotation.x -= 0.13 * demand;
          achilles.base.rotation.y = -0.96 + 1.44 * turn;
          achilles.joints.head.rotation.y += 0.82 * turn;
          achilles.joints.torso.rotation.y += 0.18 * turn;
          hand(
            achilles,
            "R",
            -0.19 - 0.44 * rage,
            -0.58 - 0.56 * rage,
            0.35,
            -0.23 * rage,
          );
          grip(achilles, -2.8 + 1.37 * rage);
          goddess.base.visible = phase >= 3;
          goddess.base.position.set(
            1.85 + 0.4 * (1 - appear),
            0.42 * (1 - appear),
            -0.49,
          );
          const grab = smooth(3, 3.25, phase) * (1 - smooth(3.71, 4.13, phase));
          hand(goddess, "L", -0.21 - 1.82 * grab, -0.38, -0.21);
          if (grab > 0.72)
            filmReach(goddess, "L", achilles.joints.head, [0.58, 0.5, -0.22]);
          hand(goddess, "R", -0.34, -0.47, 0.24);
          grip(goddess, 0.14);
          waves(beached, t, 0.41);
          beached.position.y -= 0.82;
        });
        return cuts(lib, [
          [
            fleet,
            [6.24, 4.25, 14.28, 0, 2.12, -6.3, 38],
            [-0.61, 2.31, 12.61, -1.37, 2.02, -6.3, 33],
          ],
          [
            fleet,
            [10.85, 1.36, 6.62, 1, 2, -5, 33],
            [8.61, 4.14, 4.6, 2.16, 2, -5.7, 34],
          ],
          [
            camp,
            [1.59, 2.29, 6.55, -0.65, 1.85, 0.13, 31],
            [0.14, 2.31, 4.34, -1.47, 2.24, 0, 29],
          ],
          [
            camp,
            [-0.97, 2.92, 4.78, 1.41, 2.3, -0.2, 30],
            [0.57, 2.4, 4.12, 1.53, 2.59, -0.1, 29],
          ],
          [
            camp,
            [2.35, 2.63, 4.53, 1.03, 2.48, 0.08, 28],
            [-0.05, 2.42, 4.5, 0.94, 2.61, 0.05, 25],
          ],
        ]);
      },
    },
    {
      chapter: 16,
      name: "За закрытыми воротами",
      place: "Троя · Храм Афины",
      hint: "У подножия стен уже стоит конь. Подведи Одиссея к тайному входу.",
      source:
        "Гомер · Илиада, XXIV.777–804. «Эфиопида» и «Малая Илиада» в изложении Прокла. Гомер · Одиссея, VIII.492–520",
      note: "«Илиада» завершается погребением Гектора. В других песнях гибнет Ахилл, а Одиссей и Диомед похищают Палладий, священное изображение Афины. По замыслу Афины Эпей строит деревянного коня. Эти события принадлежат разным песням Троянского цикла.",
      shots: [
        [3.8, "", "", ""],
        [
          5.7,
          "Сказитель",
          "Прах Гектора погребли. Здесь кончается «Илиада». А ворота Трои по-прежнему закрыты.",
          "",
        ],
        [
          6.3,
          "Сказитель",
          "Другие песни расскажут, как погиб Ахилл. В город его товарищи проникли тайно.",
          "",
        ],
        [
          6.1,
          "Одиссей",
          "Диомед, бери Палладий. Пока святыня Афины в Трое, нам не взять город.",
          "king",
        ],
        [
          6.4,
          "Сказитель",
          "Святыню вынесли. Осталось переправить за стены целый отряд. За работу взялся Эпей.",
          "",
        ],
      ],
      direct(lib) {
        const {
          set,
          columns,
          fire,
          group,
          prop,
          run,
          actor,
          hand,
          floor,
          smooth,
          block,
        } = lib;
        const tomb = set(0.53, -0.22, 0.21);
        floor(22, 0, 0x896454);
        flank(lib, 3.31, -5.21);
        prop("gate", 0, 0, -5.51, 1.21);
        for (let i = 0; i < 13; i++) {
          const a = (i * 2 * PI) / 13;
          prop(
            "rock",
            cos(a) * 1.6,
            0.07,
            sin(a) * 1.04,
            [0.71, 0.67, 0.66],
            a,
          );
        }
        prop("rock", 0, 0.21, 0, [1.68, 1.21, 1.09]);
        prop("stela", 0.02, 0.71, 0, 0.78);
        prop("bronzeHelm", 0.46, 0.63, 1.12, 0.61, -0.47);
        const mourner = actor("widow", "andromache", -2.28, 0, 0.74, 0.92);
        run((t, u, i) => {
          const bend = smooth(0.86, 1.57, i + u);
          mourner.joints.torso.rotation.x = 0.47 * bend;
          mourner.joints.head.rotation.x = 0.21 + 0.13 * bend;
          hand(mourner, "L", -0.83, -1.47, -0.16);
          hand(mourner, "R", -0.49, -0.72, 0.28);
        });
        const shrine = set(0.075, 0.31, 0.42, 0.32);
        floor(24, 0, 0x64454a);
        columns(0, 0, -4.44, 7, 1.44, 3.49);
        prop("altar", 0, 0, 0, 1.13);
        fire(-2.81, 0.01, -1.6, 0.91);
        fire(3.31, 0.01, -1.6, 0.8, false);
        const odysseus = actor("king", "sailor", -1.62, 0, 0.42, 1);
        const diomedes = actor("diomedes", "cureteEast", 1.45, 0, 0.13, -1.1);
        const statue = group(0, 1.23, 0, 0.39);
        const palladium = actor("image", "athena", 0, 0, 0, 0, 1, statue);
        palladium.mat.color.set(0xe5ab56);
        run((t, u, i) => {
          const arrive = smooth(2.12, 2.89, i + u),
            take = smooth(3.22, 3.92, i + u);
          odysseus.base.position.x = -4.89 + 3.24 * arrive;
          diomedes.base.position.x = 3.82 - 2.62 * arrive + 0.12 * take;
          stride(odysseus, arrive * 15, arc(arrive));
          stride(diomedes, arrive * 13, arc(arrive));
          odysseus.joints.torso.rotation.x = 0.27;
          hand(odysseus, "R", -0.67 - 0.65 * arrive, -0.31, 0.12);
          odysseus.joints.head.rotation.y = 0.21 - 0.64 * take;
          for (const joint of [
            "head",
            "torso",
            "armL",
            "armR",
            "elbowL",
            "elbowR",
          ])
            palladium.joints[joint].rotation.set(0, 0, 0);
          palladium.joints.eyes.scale.y = 1;
          grip(palladium, 0);
          grip(palladium, 0, "L");
          statue.position.set(
            0.78 * take,
            1.23 + 0.32 * take + 0.21 * arc(take),
            0.21 * take,
          );
          diomedes.joints.torso.rotation.x = 0.39 * (1 - take);
          if (i === 3)
            for (const s of [-1, 1])
              filmReach(diomedes, s === 1 ? "R" : "L", statue, [
                s * 0.59,
                1.38,
                0,
              ]);
        });
        const camp = set(0.35, 0.34, 0.24, 0.12);
        floor(27, 0, 0x7c5846);
        prop("horse", 0.61, 0, -1.22, 1.16, -0.15);
        const builder = actor("builder", "smith", -1.28, 0, 0.45, 2.24);
        for (let i = 0; i < 6; i++)
          block(
            3.81,
            0.09 + i * 0.156,
            0.49,
            3.5,
            0.14,
            0.51,
            0xb37346,
          ).rotation.y = -0.21;
        fire(-3.88, 0, 0.57, 0.63);
        run((t) => {
          const strike = Math.pow(0.5 + 0.5 * sin(t * 4.8), 2);
          hand(builder, "R", -2.1 + 0.96 * strike, -0.74 + 0.47 * strike, 0.33);
          hand(builder, "L", -1.15, -0.24, -0.22);
          grip(builder, 0.22 + 1.06 * strike);
          builder.joints.torso.rotation.x = 0.14 + 0.24 * strike;
        });
        return cuts(lib, [
          [
            tomb,
            [0.46, 4.88, 11.67, 0, 2.4, -2, 34],
            [2.87, 2.53, 9.6, -0.41, 1.51, -0.5, 33],
          ],
          [
            tomb,
            [-0.43, 1.49, 6.47, -1.56, 1.43, 0.53, 32],
            [-1.42, 2.52, 7.81, 0, 2.41, -4.13, 29],
          ],
          [
            shrine,
            [2.33, 4.27, 9.08, 0.04, 1.34, -0.34, 37],
            [-0.73, 2.62, 6.47, -0.07, 1.57, -0.07, 32],
          ],
          [
            shrine,
            [-1.06, 2.03, 5.85, -0.47, 1.88, 0.23, 30],
            [0.42, 2.2, 4.56, 0.12, 1.84, 0.27, 31],
          ],
          [
            camp,
            [-2.91, 1.7, 5.96, -1.13, 1.99, 0.11, 32],
            [4.29, 2.6, 10.03, 0.28, 2.99, -1, 36],
          ],
        ]);
      },
    },
    {
      chapter: 17,
      name: "Гость без имени",
      place: "Схерия · Дом Алкиноя",
      hint: "На пиру Одиссей начинает рассказ. Перенесись к первому году его странствий.",
      source:
        "Эсхил · Эвмениды, 752–777. Гомер · Одиссея, VIII.487–586, IX.1–38",
      note: "Рассказ об Оресте у Эсхила и поэма о возвращении Одиссея по-разному продолжают историю Трои. На пиру феаков певец Демодок рассказывает о деревянном коне. Только царь Алкиной замечает слёзы гостя. Так слушатель одной песни становится рассказчиком другой.",
      shots: [
        [3.7, "", "", ""],
        [
          6.4,
          "Сказитель",
          "Мы оставили Ореста в Афинах. Послушаем теперь, как о Трое поют за морем, у феаков.",
          "",
        ],
        [
          6.4,
          "Сказитель",
          "Демодок поёт о деревянном коне. Один из гостей закрыл лицо плащом. Он плачет.",
          "",
        ],
        [
          5.6,
          "Алкиной",
          "Пусть певец умолкнет. Друг, кого ты потерял под Троей? Как тебя зовут?",
          "host",
        ],
        [
          6.2,
          "Одиссей",
          "Я Одиссей, сын Лаэрта. Мой дом на Итаке. Вот как я пытался туда вернуться.",
          "guest",
        ],
      ],
      direct(lib) {
        const {
          set,
          actor,
          run,
          hand,
          prop,
          columns,
          fire,
          floor,
          sea,
          smooth,
        } = lib;
        const palace = set(0.82, -0.19, 0.44);
        sea(-0.72);
        floor(27, 0, 0xc29366);
        columns(0, 0, -4.83, 8, 1.78, 3.13);
        prop("feastSlab", -0.38, 0, -1.94, 1.04);
        for (let k = 0; k < 6; k++)
          prop("goldenKylix", -2.7 + 1.01 * k, 1.52, -1.25, 0.63, k);
        prop("hydria", 4.41, 0, -0.97, 0.96, -0.47);
        prop("stoneSeat", 0.63, 0, 0.32, 1.12, 0.05);
        fire(-3.83, 0, -0.61, 0.71);
        fire(3.16, 0, -2.53, 0.67, false);
        const host = actor("host", "sisKing", 2.74, 0, -0.39, -0.87);
        const poet = actor("poet", "singer", -2.27, 0, 0.48, 0.71);
        const guest = actor("guest", "sailor", 0.53, 0, 0.65, -0.38, 1.05);
        const diners = ["andromeda", "telemachus", "pyrrha", "polyidus"].map(
          (role, k) =>
            actor("diner" + k, role, k * 1.45 - 2.37, 0, -3.4, 0.15 - k * 0.09),
        );
        run((t, u, i) => {
          const phase = i + u;
          const stop = smooth(3.03, 3.46, phase);
          const grief =
            smooth(1.95, 2.52, phase) * (1 - smooth(3.57, 4.36, phase));
          const face = smooth(3.43, 4.41, phase);
          for (const [k, listener] of diners.entries())
            listener.joints.head.rotation.y = 0.43 * face - 0.16 * k;
          hand(poet, "R", -0.46, -0.89, 0.29);
          grip(poet, -0.11);
          hand(
            poet,
            "L",
            -0.65,
            -1.31 + 0.31 * (1 - stop) * sin(t * 7),
            -0.06,
            -0.93,
          );
          poet.joints.head.rotation.z = 0.12 * (1 - stop) * cos(t * 2.1);
          poet.joints.eyes.scale.y = 0.034;
          host.base.position.x = 2.79 - 0.58 * stop;
          host.base.position.z = -0.41 + 0.46 * stop;
          hand(host, "R", -0.33 - 1.57 * stop + 0.88 * face, -0.54, 0.31);
          host.joints.head.rotation.y = 0.18 * face;
          guest.base.rotation.y = -0.55 + 1.38 * face;
          guest.joints.hip.position.y = 0.88 + 0.57 * face;
          guest.joints.torso.rotation.x = 0.12 + 0.49 * grief - 0.12 * face;
          guest.joints.head.rotation.x = 0.31 * grief;
          for (const s of [-1, 1]) {
            const side = s < 0 ? "L" : "R";
            guest.joints["hip" + side].rotation.x = -1.28 * (1 - face);
            guest.joints["knee" + side].rotation.x = 1.26 * (1 - face);
            hand(
              guest,
              side,
              -0.45 - 0.68 * grief,
              -0.26 - 1.35 * grief,
              0.14 * s,
              -s * 0.39 * grief,
            );
          }
        });
        return cuts(lib, [
          [
            palace,
            [4.64, 4.72, 11.1, -0.63, 1.92, -1.58, 38],
            [-0.59, 3.24, 10.41, -0.28, 1.65, -0.21, 34],
          ],
          [
            palace,
            [-0.02, 1.9, 6.52, -1.95, 1.66, 0.33, 31],
            [-0.88, 2.54, 4.63, -2.15, 2.16, 0.57, 28],
          ],
          [
            palace,
            [-3.15, 2.46, 6.6, -0.87, 1.66, 0.41, 32],
            [-0.37, 2.31, 4.65, 0.39, 1.39, 0.94, 29],
          ],
          [
            palace,
            [-0.15, 2.11, 4.96, 2.61, 2.21, -0.37, 31],
            [0.55, 2.28, 4.1, 2.22, 2.28, 0.02, 28],
          ],
          [
            palace,
            [3.11, 2.57, 5.43, 0.63, 2.19, 0.79, 31],
            [1.27, 2.62, 4.42, 0.53, 2.51, 0.67, 26],
          ],
        ]);
      },
    },
    {
      chapter: 18,
      name: "До дома один день",
      place: "Остров Эола · Море у Итаки",
      hint: "У берега лестригонов не останавливайся. Уводи корабль от падающих камней.",
      source: "Гомер · Одиссея, IX.502–536 и X.1–132",
      note: "Полифем назвал отцу имя обидчика. Возвращение Одиссея теперь под угрозой. Эол дал попутный Зефир, а остальные ветры запер в бычьей шкуре. Его подарок испортило недоверие спутников. После отказа Эола вновь помочь флот попал в страну лестригонов.",
      shots: [
        [3.8, "", "", ""],
        [
          6,
          "Полифем",
          "Отец мой, Посейдон! Если Одиссею суждено вернуться, пусть вернётся один, на чужом корабле!",
          "cyclops",
        ],
        [
          6,
          "Эол",
          "Этот мех я стянул серебряной нитью. Встречные ветры внутри. Один Зефир доведёт тебя до дома.",
          "winds",
        ],
        [
          6.1,
          "Гребец",
          "Вон уже костры Итаки. А что он везёт себе одному? Золото? Сейчас посмотрим.",
          "crew",
        ],
        [
          6.6,
          "Сказитель",
          "Пока Одиссей спал, спутники развязали мех. Буря отнесла их к Эолу. На этот раз он прогнал их.",
          "",
        ],
      ],
      direct(lib) {
        const {
          set,
          sea,
          group,
          actor,
          hand,
          run,
          block,
          prop,
          paint,
          smooth,
          dust,
          skyGlow,
        } = lib;
        const cliff = set(0.21, -0.16, 0.61, 0.22);
        sea();
        for (let n = -4; n <= 4; n++)
          prop(
            "crag",
            n * 2.48,
            -0.47,
            -3,
            [1.82, 1.7 + 0.53 * cos(n), 1.71],
            n,
          );
        block(0, 0.27, -0.86, 9, 0.79, 4, 0x503f44);
        const giant = actor("cyclops", "giant", 0, 0.65, -0.8, 0.28, 1.51);
        run((t, u, i) => {
          const curse = smooth(0.89, 1.64, i + u);
          giant.joints.eyes.scale.y = 0.025;
          giant.joints.head.rotation.x = 0.49 - 0.95 * curse;
          giant.joints.torso.rotation.x = 0.26 - 0.46 * curse;
          hand(giant, "R", -0.91 - 1.44 * curse, -0.57, 0.63);
          hand(
            giant,
            "L",
            -1.01 - 0.97 * curse,
            -1.43 + 0.86 * curse,
            -0.18 - 0.48 * curse,
          );
        });
        const deck = set(0.83, 0.19, 0.31);
        sea(-1.05);
        const hull = group();
        block(0, -0.75, 0, 7.68, 1.46, 4.49, 0x543126, hull);
        for (let i = -7; i <= 7; i++)
          block(
            i * 0.51,
            -0.09,
            0,
            0.5,
            0.18,
            4.5,
            i % 3 ? 0xa56948 : 0x8c5537,
            hull,
          );
        block(0, 0.14, -2.18, 7.71, 0.91, 0.24, 0x703429, hull);
        block(0, 0.67, -2.19, 7.81, 0.18, 0.29, 0xe4a54b, hull);
        block(-2.82, 3.1, -0.87, 0.27, 6.6, 0.33, 0x734830, hull);
        const aeolus = actor("winds", "asopus", -1.19, 0, 0, 0.9, 1.08, hull);
        const captain = actor(
          "captain",
          "sailor",
          1.13,
          0,
          0.11,
          -0.9,
          1.02,
          hull,
        );
        const crew = actor("crew", "rower", -0.84, 0, 0.19, 0.77, 1, hull);
        const bag = group(0, 0.83, 0.59, 1, hull);
        prop(
          "goldBead",
          0,
          0.42,
          0,
          [4.5, 5.93, 3.76],
          0,
          bag,
          paint(0x984222),
        );
        prop(
          "goldBead",
          0,
          0.99,
          0,
          [2.62, 1.37, 2.37],
          0,
          bag,
          paint(0x642e16),
        );
        const lace = prop(
          "goldBead",
          0,
          0.87,
          0,
          [2.69, 0.46, 2.37],
          0,
          bag,
          paint(0xd1e0e2),
        );
        for (let s of [-1, 1])
          block(
            0.13 * s,
            0.69,
            0.19,
            0.036,
            0.46,
            0.036,
            0xcbd6da,
            bag,
          ).rotation.z = 0.41 * s;
        const lights = Array.from({ length: 14 }, (_, k) =>
          prop(
            "goldBead",
            -5 + 0.77 * k,
            0.52,
            -9,
            0.71,
            k,
            undefined,
            paint(0xffb92c, false),
          ),
        );
        const rain = dust(1730, 0xc8e2ff, 3.83, 9, 1);
        run((t, u, i) => {
          const falling = smooth(3.57, 4.05, i + u),
            storm = smooth(3.95, 4.38, i + u);
          const handoff = smooth(0.31, 0.81, u);
          deck.userData.d = i === 2 ? 0.88 : 0.27 - 0.19 * storm;
          rain.visible = i === 4;
          waves(hull, t, 0.44 + 1.05 * storm);
          lights.forEach((o, k) => {
            o.visible = i === 3;
            o.position.y = 0.54 + 0.13 * sin(k + t);
          });
          aeolus.base.visible = i === 2;
          aeolus.base.position.x = -1.05 + 0.18 * arc(handoff);
          crew.base.visible = i !== 2;
          if (i === 2) {
            bag.position.set(
              -0.51 + 0.97 * handoff,
              1.21 + 0.09 * arc(handoff),
              0.38,
            );
            bag.scale.setScalar(0.87);
            bag.rotation.z = 0.04;
            hand(aeolus, "R", -1.04, -0.51, 0.41);
            hand(captain, "L", -0.73, -0.75, -0.13);
            if (handoff < 0.67) filmReach(aeolus, "L", bag, [-0.14, 0.87, 0]);
            if (handoff > 0.33)
              filmReach(captain, "R", bag, [0.38, 0.46, 0.23]);
          } else {
            bag.position.set(-0.21, 0.03, 0.5);
            bag.scale.setScalar(1 - 0.46 * storm);
            bag.rotation.z = -0.24 * falling;
            crew.joints.torso.rotation.x = 0.16 + 0.92 * falling - 1.23 * storm;
            crew.joints.head.rotation.x = 0.12 + 0.18 * falling;
            hand(crew, "L", -0.52, -0.32, -0.26 - 0.86 * storm);
            hand(crew, "R", -0.57, -0.31, 0.18 + 0.85 * storm);
            if (falling > 0.39 && storm < 0.4)
              filmReach(crew, "R", bag, [0, 0.87, 0]);
          }
          lace.visible = falling < 0.95;
          const asleep = i === 2 ? 0 : 1 - storm;
          captain.joints.eyes.scale.y *= 1 - 0.975 * asleep;
          captain.base.rotation.z = -1.54 * asleep;
          captain.base.position.set(
            i === 2 ? 1.05 - 0.18 * arc(handoff) : 1.13 - 0.96 * asleep,
            0.38 * asleep,
            -0.61 * asleep,
          );
          skyGlow.value = 0.33 * storm * Math.pow(Math.max(0, cos(8 * t)), 21);
        });
        return cuts(lib, [
          [
            cliff,
            [-6.36, 2.74, 14.1, 0, 2.32, -1.42, 38],
            [0.14, 1.35, 11.78, 0, 2.77, -0.7, 36],
          ],
          [
            cliff,
            [2.46, 3.26, 8.41, 0.15, 3.58, -0.49, 34],
            [-0.98, 2.32, 7.11, 0, 4.03, -0.64, 32],
          ],
          [
            deck,
            [0.26, 2.12, 5.92, 0, 1.9, 0.2, 32],
            [1.2, 2.77, 4.86, -0.34, 1.99, 0.15, 30],
          ],
          [
            deck,
            [2.84, 2.83, 7.15, 0, 1.66, 0, 33],
            [-0.09, 2.33, 6.55, -0.37, 1.51, 0.23, 35],
          ],
          [
            deck,
            [-0.36, 2.5, 4.88, -0.16, 0.93, 0, 34],
            [2.47, 2.3, 8.61, 0, 1.74, -0.6, 31],
            0.13,
          ],
        ]);
      },
    },
    {
      chapter: 19,
      name: "Спящий царь",
      place: "Итака · Гавань Форкина",
      hint: "Вернись на несколько лет назад. Помоги Пенелопе распустить полотно до рассвета.",
      source: "Гомер · Одиссея, II.85–110, XIII.70–202, XIX.137–156",
      note: "Пока Одиссей спит, феаки оставляют его на берегу Итаки с дарами. Во время его рассказа на пиру мы вернулись к минувшим годам. Теперь вернёмся ещё раз, чтобы увидеть, что в эти годы делала Пенелопа. Позднее линии мужа и жены сойдутся в одном доме.",
      shots: [
        [3.9, "", "", ""],
        [
          6.1,
          "Сказитель",
          "Одиссей закончил свой рассказ. Царь Алкиной сдержал слово. Феаки повезли гостя домой.",
          "",
        ],
        [
          6.4,
          "Сказитель",
          "Утром моряки вынесли его на берег вместе с покрывалом. Одиссей даже не проснулся.",
          "",
        ],
        [
          6,
          "Сказитель",
          "Афина окутала землю туманом. Открыв глаза, царь не узнал родной Итаки.",
          "",
        ],
        [
          6.6,
          "Сказитель",
          "Оставим его на берегу. Вернёмся на несколько лет назад. Как Пенелопа уберегла их дом?",
          "",
        ],
      ],
      direct(lib) {
        const {
          set,
          sea,
          prop,
          group,
          run,
          actor,
          hand,
          block,
          columns,
          floor,
          fire,
          smooth,
          day,
        } = lib;
        const crossing = set(0.14, 0.31, 0.76, 0.12);
        sea();
        const ship = prop("ship", 0, 0, -2, 1.54, 0.02);
        for (let k = 0; k < 8; k++) {
          prop(
            "crag",
            8 + k * 1.98,
            0,
            -12 + k * 0.37,
            [2.37, 2.3 + 0.93 * sin(k), 2.68],
            k,
          );
          if (k % 2) prop("pine", 8 + k * 2.04, 1.05, -12 + k * 0.37, 1.12, k);
        }
        run((t, u, i) => {
          day.value = 0.16 + 0.33 * (i + u);
          ship.position.x = -4.21 + 4.95 * (i + u);
          waves(ship, t, 0.63);
        });
        const haven = set(0.66, -0.24, 0.32);
        sea(-0.58);
        block(0, -0.5, 1, 25, 1, 8, 0xd3aa7a);
        prop("olive", -4.21, 0, -1.3, 1.4, 0.94);
        prop("groveJuniper", -5.19, 0, 1.39, 1.14, 0.94);
        const departing = prop("ship", 0.76, -0.04, -8.55, 1.21, 2.98);
        prop("chest", -2.69, 0.03, -0.77, 0.98, 0.39);
        prop("bronzeBowl", -2.15, 0.03, 0.21, 0.57, -0.3);
        prop("hydria", -3.25, 0.02, 0.02, 0.66, 0.55);
        const sleeper = group();
        sleeper.userData.fixed = true;
        for (const s of [-1, 1]) {
          block(1.8 * s, 0.36, 0, 0.086, 0.086, 1.04, 0xc58545, sleeper);
          for (const n of [-1, 1])
            block(
              1.8 * s,
              0.21,
              0.5 * n,
              0.085,
              0.33,
              0.085,
              0x925233,
              sleeper,
            );
        }
        block(0, 0.08, 0, 3.6, 0.12, 1.36, 0x9f3441, sleeper);
        for (let sign of [-1, 1])
          block(1.55 * sign, 0.152, 0, 0.12, 0.029, 1.37, 0xf5bf56, sleeper);
        const king = actor(
          "sleeper",
          "sailor",
          1.45,
          0.47,
          0,
          0.04,
          1,
          sleeper,
        );
        const carriers = [-1, 1].map((s, i) =>
          actor("bearer" + i, i ? "envoy" : "rower", s * 2.1, 0, 0, -s * 1.54),
        );
        run((t, u, i) => {
          const q = i + u,
            lower = smooth(2.27, 2.93, q),
            wake = smooth(3.38, 3.96, q);
          const leave = smooth(3, 3.47, q);
          const approach = smooth(2, 2.34, q);
          sleeper.position.set(0, 1.33 * (1 - lower), -0.79 + 0.84 * approach);
          king.base.rotation.z = (1 - wake) * 1.57;
          king.base.position.set(1.45 - 1.36 * wake, 0.51 - 0.35 * wake, 0);
          king.joints.eyes.scale.y *= 0.013 + 0.98 * wake;
          king.joints.head.rotation.y = 0.48 * sin(4 * t) * wake;
          king.joints.torso.rotation.x = 0.21 * arc(wake);
          hand(king, "L", -0.13, -0.32, -0.19 - 0.57 * wake);
          hand(king, "R", -0.17, -0.32, 0.17 + 0.43 * wake);
          carriers.forEach((a, k) => {
            const s = k ? 1 : -1;
            a.base.visible = i === 2;
            a.base.position.set(
              s * (2.19 + 0.09 * lower),
              0,
              sleeper.position.z - 0.01,
            );
            stride(a, 8 * approach, 0.49 * arc(approach));
            a.joints.torso.rotation.x = 1.02 * lower;
            a.joints.hip.position.y -= 0.56 * lower;
            for (const n of [-1, 1]) {
              const side = n > 0 ? "R" : "L";
              a.joints["hip" + side].rotation.x -= 0.57 * lower;
              a.joints["knee" + side].rotation.x += 1.1 * lower;
              filmReach(a, side, sleeper, [s * 1.8, 0.36, n * s * 0.42]);
            }
          });
          departing.position.x = 2.4 - 11 * leave;
          waves(departing, t, 0.73);
          departing.position.y -= 0.58;
          if (i === 3) lib.mist(0.3 + 0.42 * smooth(0, 0.5, u));
        });
        const hall = set(0.044, 0.32, 0.51);
        floor(27, 0, 0x804b42);
        columns(0, 0, -4.55);
        prop("oracleLoom", 2.83, 0.01, -1.17, 0.92, -0.32);
        prop("feastSlab", -0.41, 0, -1.68, 0.87, 0.04);
        for (let k = -2; k <= 2; k++)
          prop("goldenKylix", k * 0.89 - 0.2, 1.32, -1.29, 0.58, k);
        const wife = actor("wife", "wife", -0.22, 0, 0.54, -0.84);
        const spool = prop("labSpool", 0, 0, 0, 0.69);
        fire(-2.58, 0.04, -0.22, 0.81);
        run((t, u) => {
          const turn = smooth(0.05, 0.86, u);
          wife.base.rotation.y = -1.17 + 1.75 * turn;
          wife.joints.head.rotation.x = 0.21 + 0.06 * cos(t * 2.25);
          hand(wife, "L", -0.49, -0.77, -0.21);
          hand(wife, "R", -0.47, -1.04, 0.21);
          wife.joints.toolL.getWorldPosition(spool.position);
          spool.position.y -= 0.19;
          spool.rotation.z = -0.21;
        });
        return cuts(lib, [
          [
            crossing,
            [3.82, 3.49, 15, -4.12, 2.62, -2, 34],
            [0.83, 1.4, 13.08, 0.43, 2.55, -2, 34],
          ],
          [
            crossing,
            [-4.48, 1.11, 10.56, 0.78, 2.32, -2.35, 32],
            [0.67, 3.31, 8.88, 5.44, 2.49, -3, 35],
          ],
          [
            haven,
            [3.72, 4.62, 9.49, 0, 1.68, -0.41, 33],
            [-1.13, 2.54, 7.77, -0.06, 1.03, 0.09, 32],
          ],
          [
            haven,
            [-0.79, 2.06, 6.31, -0.49, 0.69, 0, 29],
            [1.86, 2.43, 6.58, -0.07, 1.7, 0, 35],
          ],
          [
            hall,
            [-3.38, 2.64, 7.13, 0.35, 1.75, 0.21, 33],
            [1.31, 2.48, 5.32, -0.12, 2.05, 0.62, 31],
          ],
        ]);
      },
    },
  ];
})();
