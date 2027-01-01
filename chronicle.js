"use strict";
// One continuous dramatic arc through the twenty chapters. The last pair of
// shots returns us to the hillside from the very first film.
const coda = {
  chapter: 19,
  end: true,
  name: "Последнее копьё",
  place: "Итака · Геликон",
  source: "Гомер · Одиссея, XXIV, 531–548. Гесиод · Теогония, 22–34",
  note: "В «Одиссее» Афина прекращает бой и связывает стороны клятвой. Она принимает облик Ментора. Здесь мы показываем её в знакомом образе. Возвращение к поэту на Геликоне придумано для игры.",
  hint: "В финале откройте свою книгу и сравните, как Гея, Рея и Пенелопа защищали свой дом.",
  shots: [
    [4, "", "", ""],
    [
      6.5,
      "Сказитель",
      "Отцы женихов взялись за оружие. Лаэрт убил их вожака. Сейчас прольётся новая кровь.",
      "",
    ],
    [
      5.5,
      "Афина",
      "Люди Итаки, бросьте оружие! Пора разойтись по домам.",
      "lady",
    ],
    [
      5.5,
      "Сказитель",
      "Но Одиссей рванулся следом. Тогда перед Афиной ударила молния Зевса.",
      "",
    ],
    [
      6,
      "Афина",
      "Сын Лаэрта, довольно! Ты вернулся домой. Хочешь опять уйти на войну?",
      "lady",
    ],
    [
      5.5,
      "Сказитель",
      "Одиссей остановился. Афина связала враждующие семьи клятвой мира.",
      "",
    ],
    [
      6,
      "Гесиод",
      "Когда вы дали мне эту ветвь, я хотел узнать, кто первым получил власть.",
      "poet",
    ],
    [5, "Муза", "А теперь?", "muse"],
    [6, "Гесиод", "Теперь я думаю о тех, кто первым опустил оружие.", "poet"],
  ],
  direct({
    set,
    hill,
    prop,
    actor,
    hand,
    run,
    cam,
    play,
    smooth,
    dust,
    light,
    skyGlow,
    group,
    block,
  }) {
    const orchard = set(0.56, 0.44, 0, 0.13);
    hill();
    dust(280, 0xffdf96, 0.7);
    for (let j = 0; j < 9; j++) {
      prop(
        ["appleTree", "figTree", "pearTree"][j % 3],
        -9 + 2.3 * j,
        0,
        -4 + Math.cos(j) * 0.4,
        1.12,
        j,
      );
    }
    const lady = actor("lady", "athena", 0, 0.22, -1, 0.05, 1.2);
    const king = actor("king", "sailor", -3.1, 0, 0.23, 1.14);
    const father = actor("father", "laertes", -5.02, 0, -0.8, 0.94);
    const son = actor("son", "telemachus", -4.2, 0, -2.1, 0.86);
    const men = ["herdsman", "rower", "hero", "troyan"].map((r, i) =>
      actor(
        "other" + i,
        r,
        2.88 + i * 0.82,
        0,
        -1.2 + Math.sin(i * 2) * 1.54,
        -1.09,
      ),
    );
    const weapons = men.map(() => group());
    for (const s of weapons) {
      block(0, 0, 0, 0.049, 3.3, 0.049, 0x8e5634, s);
      block(0, 1.67, 0, 0.137, 0.29, 0.113, 0xffd996, s);
    }
    const bolt = group(0.1, 0, 0.4);
    let x = 0;
    for (let i = 0; i < 16; i++) {
      let dx = Math.sin(i * 4.3) * 0.61;
      const a = block(
        x + dx / 2,
        i * 0.56 + 0.28,
        0,
        0.078,
        Math.hypot(0.56, dx) + 0.04,
        0.066,
        0xffffdf,
        bolt,
      );
      a.rotation.z = -Math.atan2(dx, 0.56);
      x += dx;
    }
    run((t, u, i) => {
      const warn = smooth(10.1, 12.2, t),
        stop = smooth(19, 21, t),
        peace = smooth(26, 30, t),
        charge = smooth(16, 19, t);
      lady.base.position.y = 0.36 * (1 - peace) + Math.sin(t * 2) * 0.04;
      hand(
        lady,
        "R",
        -0.26 - 0.97 * warn + 0.86 * peace,
        -0.48,
        0.8 * warn - 0.54 * peace,
      );
      hand(lady, "L", -0.3 - 0.55 * warn, -0.6, -0.3 - 0.61 * peace);
      lady.joints.head.rotation.y = -0.5 * stop;
      king.base.position.x = -3.1 + charge * 1.8;
      king.base.rotation.y = 1.27 + stop * 0.87;
      king.joints.toolR.visible = true;
      hand(king, "R", -1.33 + stop * 1.13, -0.36, 0.2);
      king.joints.head.rotation.x = stop * 0.26 - peace * 0.23;
      for (const side of ["L", "R"]) {
        const s = side === "L" ? 1 : -1;
        king.joints["hip" + side].rotation.x =
          s * 0.55 * Math.sin(14 * t) * Math.sin(charge * Math.PI);
        king.joints["knee" + side].rotation.x =
          0.65 * Math.max(0, s * Math.cos(t * 14)) * Math.sin(charge * Math.PI);
      }
      hand(father, "L", -0.5, -1.02, -0.41);
      hand(son, "R", -0.82, 0.03, 0.57);
      men.forEach((m, j) => {
        const fear = smooth(12.4 + 0.31 * j, 13.62 + 0.31 * j, t);
        const fall = smooth(12.7 + 0.31 * j, 13.4 + 0.31 * j, t);
        m.base.rotation.y = -1.09 + 2 * fear;
        m.base.position.x = 2.88 + j * 0.82 + 0.55 * fear;
        hand(m, "L", -0.78 + 0.43 * fear, -0.7, -0.2);
        const w = weapons[j];
        w.position.set(
          2.21 + j * 0.86,
          1.7 - fall * 1.62,
          -1 + Math.sin(j * 2) * 1.54,
        );
        w.rotation.z = 0.26 + 1.31 * fall;
      });
      bolt.visible = t > 18.45 && t < 18.88;
      skyGlow.value = bolt.visible ? 0.6 : 0;
      if (bolt.visible) light.intensity = 4.7;
    });
    const ridge = set(0.17, 0.24, 0, 0.19);
    hill();
    dust(550, 0xffbe66, 0.47);
    prop("groveWildOlive", -5, 0, -1, 1.51);
    prop("groveWildOlive", 6, 0, -3, 1.48, 2.3);
    for (let j = 0; j < 6; j++)
      prop("sheep", -5.5 + j * 0.87, 0, 1 + Math.sin(1.18 * j), 0.68, j * 0.85);
    const poet = actor("poet", "herdsman", -1.37, 0, 0, 0.85),
      muse = actor("muse", "pythia", 1.41, 0, 0, -0.95);
    const laurel = prop("laurelOfSong", 0, 0, 0, 0.77);
    run((t, u, i) => {
      const lower = smooth(44, 49, t);
      hand(poet, "R", -0.91 + lower * 0.68, -0.83, 0.1);
      hand(muse, "L", -0.4, -0.65, -0.06);
      poet.joints.head.rotation.x = 0.33 - 0.49 * smooth(33, 39, t);
      poet.joints.toolR.getWorldPosition(laurel.position);
      laurel.rotation.z = -0.24 + 0.1 * Math.cos(t);
      muse.joints.head.rotation.x = 0.17 * Math.sin(t * 1.8);
    });
    const cuts = [
      [
        [-5, 5, 13, 0, 1, -1, 43],
        [0, 3, 12, 0, 1, -1, 40],
      ],
      [
        [1, 2, 8, -2, 1.6, 0.1, 34],
        [3, 2.6, 7, -2, 1.7, 0, 33],
      ],
      [
        [1.6, 2, 4, 0, 2.91, -1, 34],
        [-0.33, 2.45, 3.2, 0, 2.96, -1, 32],
      ],
      [
        [-1, 1, 9, 0, 1.6, 0, 44],
        [2.5, 1.25, 6, 0, 2, 0, 46],
      ],
      [
        [-2.7, 2.5, 3.8, 0, 2.9, -1, 35],
        [-2, 2.1, 2.8, 0, 2.87, -1, 32],
      ],
      [
        [0.87, 1, 6, -1, 1.7, -0.4, 36],
        [2, 5, 12, 0, 1.25, -0.7, 46],
      ],
      [
        [1.25, 2.3, 3, -1.3, 2.4, 0, 34],
        [0.55, 2.1, 2.8, -1.31, 2.4, 0, 33],
      ],
      [
        [-0.76, 2.8, 3, 1.41, 2.5, 0, 35],
        [-0.35, 2.4, 2.4, 1.41, 2.49, 0, 34],
      ],
      [
        [1, 2.4, 3, -1.37, 2.31, 0, 36],
        [0.4, 4.5, 11, -0.1, 1.67, 0, 41],
      ],
    ];
    return (i, u, t, s) => {
      play(i < 6 ? orchard : ridge, u, i, t, s);
      cam(...cuts[i], u);
    };
  },
};
const backstories = [...window.earlyReels, ...window.laterReels, coda].map(
  (spec, n) => {
    let duration = 0;
    const shots = spec.shots.map(([length, who, text, actor], index) => {
      const start = duration;
      duration += length;
      return { index, start, length, who, text, actor };
    });
    const music = [
      "shades",
      "lyre",
      "pursuit",
      "homecoming",
      "lyre",
      "shades",
      "homecoming",
      "shades",
      "lyre",
      "pursuit",
      "lyre",
      "homecoming",
      "shades",
      "lyre",
      "pursuit",
      "shades",
      "homecoming",
      "shades",
      "lyre",
      "homecoming",
    ][n];
    return {
      ...spec,
      shots,
      duration,
      act: chapters[spec.chapter].era,
      bridge: true,
      music,
      start: spec.end ? 3 : 2 + ((n * 7) % 14),
    };
  },
);
const reels = [...overtures, ...backstories];
const filmOrder = chapters
  .flatMap((_, ch) => [
    ...(ch ? [ch + 4] : []),
    ...overtures.filter((f) => f.chapter === ch).map((f) => f.act),
  ])
  .concat(24);
