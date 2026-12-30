"use strict";
// Board rules are a playable interpretation. The following scene cites the text.
const challenges = (() => {
  const seq = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
  const button = (v, text, cls = "", label = "") =>
    `<button type="button" class="${cls}" data-move="${v}" ${label ? 'aria-label="' + label + '"' : ""}>${text}</button>`;
  const svg = (w, h, body) =>
    `<svg aria-hidden="true" viewBox="0 0 ${w} ${h}">${body}</svg>`;
  const motifs = {
    ship: '<path fill="#ffcf70" d="M5 42Q28 48 59 38L47 54H16Z"/><path d="M30 7v37" stroke="#dc924a" stroke-width="4"/><path fill="#fff4d7" d="M26 11 9 37H26ZM34 9Q49 17 51 34L34 37Z"/><path d="M12 46q16 5 34-2" stroke="#995636" stroke-width="2.5" fill="none"/>',
    leaf: '<path fill="#8ee38b" d="M30 41Q4 37 5 12Q35 12 30 41M32 31Q31 5 60 5Q59 29 32 31"/><path stroke="#e8ffd1" stroke-width="3.5" fill="none" d="M31 57Q29 30 47 18M31 44 18 27"/>',
    snake:
      '<path fill="none" stroke="#f5c871" stroke-width="7.5" stroke-linecap="round" d="M6 48C58 53 54 20 30 28S26 54 52 37 4 19 24 10"/><ellipse cx="29" cy="10" rx="8.5" ry="5.5" fill="#fedb94"/><circle cx="26" cy="9" r="1.4" fill="#2b1925"/><circle cx="32" cy="9" r="1.4" fill="#2b1925"/>',
    reef: '<path fill="#233749" d="M3 47 15 23 32 10 45 17 61 48Z"/><path fill="#5c8294" d="M3 47 15 23 32 10 24 32 43 26 25 45Z"/><path d="M5 49q15 6 28 0t26 0" fill="none" stroke="#b9e6d8" stroke-width="3"/>',
    crag: '<path fill="#4b1f2d" d="M4 52 14 26 28 8 44 15 52 29 60 52Z"/><path fill="#cf4f46" d="M14 26 28 8 44 15 35 28 24 25 22 44 4 52Z"/><path fill="#ffbb66" d="M28 8 36 19 28 23 22 18Z" opacity=".72"/><path d="M4 54q16 6 30 0t26 0" fill="none" stroke="#ffc999" stroke-width="2.5" opacity=".75"/>',
    brazier:
      '<path fill="#7c4732" d="M19 52h26l-3-12H22z"/><path fill="#d89d54" d="M14 38h36l-4 7H18z"/><path fill="#ff9f3b" d="M32 7Q46 20 41 34Q32 41 23 34Q18 20 32 7Z"/><path fill="#ffe891" d="M32 16Q40 24 36 33Q32 37 28 33Q24 24 32 16Z"/>',
    rubble:
      '<path fill="#4b3036" d="M6 52V28l11-8h14l7 9 14-5 6 10v18z"/><path fill="#9c7260" d="M6 28l11-8h14l7 9-8 10H12z"/><path fill="#d1a687" d="M12 39h20v13H12zM35 32h17v20H35z"/><path d="M10 38h44M32 32v20M18 20l4 18" stroke="#47282b" stroke-width="2.4" fill="none"/>',
    limestone:
      '<rect x="7" y="14" width="50" height="38" rx="6" fill="#2c4347" stroke="#7ea298" stroke-width="2.5"/><path fill="#527572" d="M9 17h46v18l-16 6-14-4-16 3z"/><path d="M14 26h14M34 31h16M16 40h22" stroke="#243a3e" stroke-width="2.5" stroke-linecap="round"/><path d="M22 14v8M42 14v10" stroke="#9ec4b2" stroke-width="1.5" opacity=".45"/>',
    urn: '<path fill="#e39c57" d="M20 10H44L38 21Q61 34 40 52L45 56H19L24 52Q3 34 26 21Z"/><path fill="#f8cb7e" d="M22 12h20l-2 4H24z"/><path stroke="#592e2b" stroke-width="4.5" d="M15 33H49"/><path stroke="#ffd888" stroke-width="2" stroke-dasharray="3 3" d="M17 28H47"/>',
    stela:
      '<path fill="#efe4ca" d="M14 50H50V57H14ZM19 47V18L32 6 45 18V47Z"/><path d="M24 25H40M24 31H40M24 37H36" stroke="#715369" stroke-width="3"/><circle cx="32" cy="16" r="3" fill="#dfa554"/>',
    mirrorA:
      '<path stroke="#9c6a3b" stroke-width="3" d="M18 46h28M32 46v-8"/><line x1="15" y1="15" x2="49" y2="49" stroke="#5b3a29" stroke-width="11" stroke-linecap="round"/><line x1="15" y1="15" x2="49" y2="49" stroke="#ffd884" stroke-width="6" stroke-linecap="round"/><line x1="18" y1="13" x2="46" y2="41" stroke="#fff6d6" stroke-width="1.8" stroke-linecap="round"/>',
    mirrorB:
      '<path stroke="#9c6a3b" stroke-width="3" d="M18 46h28M32 46v-8"/><line x1="49" y1="15" x2="15" y2="49" stroke="#5b3a29" stroke-width="11" stroke-linecap="round"/><line x1="49" y1="15" x2="15" y2="49" stroke="#ffd884" stroke-width="6" stroke-linecap="round"/><line x1="46" y1="13" x2="18" y2="41" stroke="#fff6d6" stroke-width="1.8" stroke-linecap="round"/>',
  };
  const icon = (k) => svg(64, 64, motifs[k]);
  const arrows = ["↑", "→", "↓", "←"],
    dirs = [-7, 1, 7, -1];
  const pad = (extra) =>
    '<div class="pad">' +
    arrows.map((a, i) => button(i, a)).join("") +
    (extra || "") +
    "</div>";
  const grid = (cell, extra = "") =>
    '<div class="seaGrid ' +
    extra +
    '">' +
    seq(42, (i) => "<div>" + cell(i) + "</div>") +
    "</div>";
  function step(p, d, rock) {
    const n = p + dirs[d];
    return n < 0 ||
      n >= 42 ||
      Math.abs((n % 7) - (p % 7)) > 1 ||
      rock.includes(n)
      ? -1
      : n;
  }
  const reef = [0, 16, 18, 21, 27, 32, 33, 36, 39],
    stones = [2, 3, 11, 18, 19, 30, 31, 37, 38];
  const patrol = [2, 3, 4, 3, 2, 1],
    wall = [1, 3, 4, 5, 9, 11, 14, 22, 25, 32, 36, 37, 38];
  const watched = (p, n) => p % 7 === patrol[n % 6] && p >= 7 && p < 35;
  const mirrors = [29, 8, 10, 24, 26, 5, 16, 32, 13],
    rocks = [7, 14, 20, 33, 36];
  function beam(a) {
    let pos = 28,
      d = 1,
      lines = "";
    const lit = [];
    for (let j = 0; j < 50; j++) {
      const m = mirrors.indexOf(pos);
      if (m >= 0) {
        lit.push(pos);
        d = a[m] ? 3 - d : d ^ 1;
      }
      let next = step(pos, d, []);
      if (next < 0 || rocks.includes(pos) || pos === 6) break;
      lines += `<path d="M${(pos % 7) + 0.5} ${Math.floor(pos / 7) + 0.5}l${(next % 7) - (pos % 7)} ${Math.floor(next / 7) - Math.floor(pos / 7)}" />`;
      pos = next;
    }
    return { lit, pos, lines };
  }
  const cloth = `<rect width="300" height="300" fill="#22585c"/>
    <g fill="none" stroke="#e8b666" stroke-width="6"><path d="M12 280V14H285V195"/><circle cx="150" cy="139" r="97"/>
    ${seq(12, (i) => `<path transform="rotate(${30 * i} 150 139)" d="M142 63q-23 -48 14 -27q17 10 -2 23"/>`)}
    <path d="M31 263Q161 308 260 237"/></g>
    <g fill="#ffcf83"><path d="M76 110Q150 58 224 110L202 184L150 213L98 184Z"/>
    ${seq(6, (i) => `<path transform="translate(${35 + 27 * i} ${260 + 12 * Math.sin(i / 2)})" d="M0 0Q-19 -8 -10 -27Q7 -11 0 0"/>`)}</g>
    <path fill="#392441" d="M88 120Q133 113 140 142Q104 151 88 120M212 120Q167 113 160 142Q196 151 212 120M125 175H175Q150 212 125 175"/>
    <circle cx="118" cy="133" r="6" fill="#fff"/><circle cx="182" cy="133" r="6" fill="#fff"/>`;
  const neighbors = (a, b) =>
    Math.abs((a % 3) - (b % 3)) +
      Math.abs(Math.floor(a / 3) - Math.floor(b / 3)) ===
    1;
  const pots = [
    ["Из колодца в 5", "Из колодца в 3"],
    ["Из 5 в 3", "Из 3 в 5"],
    ["Опустошить 5", "Опустошить 3"],
  ];
  const dove = [
    "001000",
    "001100",
    "011101",
    "111111",
    "011110",
    "110000",
  ].join("");
  const runs = (line) =>
    line
      .split("0")
      .filter(Boolean)
      .map((v) => v.length)
      .join(" ");
  function clue(j, col) {
    return runs(seq(6, (i) => dove[col ? i * 6 + j : j * 6 + i]));
  }
  const both = (a, i) =>
    runs(seq(6, (j) => (a[6 * i + j] === 1 ? 1 : 0))) === clue(i, false) &&
    runs(seq(6, (j) => (a[6 * j + i] === 1 ? 1 : 0))) === clue(i, true);
  const scale = (a, side) => a.pans.filter((v) => v === side).length;
  return {
    2: {
      title: "Ветер к Крисе",
      story:
        "Купцы шли своим курсом. Теперь у корабля новый кормчий — Аполлон в облике дельфина.",
      rules:
        "Пройдите через обе золотые звезды и войдите в гавань ⚓. Ветер несёт судно до рифа или края поля. У гавани можно повернуть.",
      hint: "Оттолкнитесь от западной границы. Путь к нижней звезде проходит под двумя рифами. Риф может служить тормозом.",
      initial: () => ({ p: 35, seen: [], wake: [] }),
      draw: (a) =>
        grid((i) =>
          i === a.p
            ? icon("ship")
            : reef.includes(i)
              ? icon("reef")
              : i === 6
                ? "⚓"
                : [25, 10].includes(i) && !a.seen.includes(i)
                  ? "<b>✦</b>"
                  : a.wake.includes(i)
                    ? "•"
                    : "",
        ) + pad(),
      status: (a) => "Звёзды на пути　" + a.seen.length + " / 2",
      move(a, d) {
        a.wake = [];
        for (;;) {
          let n = step(a.p, d, reef);
          if (n < 0) break;
          a.wake.push(a.p);
          a.p = n;
          if ([10, 25].includes(n) && !a.seen.includes(n)) a.seen.push(n);
          if (n === 6) break;
        }
        if (a.p === 6)
          return (
            a.seen.length === 2 ||
            "В гавани ждут оба знака. Выходите в море ещё раз."
          );
        if (!a.wake.length)
          return "Здесь риф или край карты. Выберите другой курс.";
      },
    },
    5: {
      title: "Свет из скорлупы",
      story:
        "У посвящённой две памяти о начале мира. Попробуйте открыть ту, в которой первым появляется Фанет.",
      rules:
        "Поверните три небесных круга так, чтобы все звёзды встали под верхним лучом. Каждое колесо влечёт следующее за собой.",
      hint: "Считайте риски по часовой стрелке. Полный оборот равен шести шагам. Внешний круг сдвигает также внутренний.",
      initial: () => [3, 2, 5],
      draw: (a) =>
        svg(
          420,
          420,
          `<path d="M210 0V208" stroke="#ffe091" stroke-width="4"/>` +
            seq(
              3,
              (i) =>
                `<g transform="translate(210 210)"><circle r="${66 + i * 57}" fill="none" stroke="#cda069" stroke-width="2"/>${seq(6, (j) => `<circle transform="rotate(${j * 60})" cy="-${66 + i * 57}" r="6" fill="#ae8972"/>`)}<text transform="rotate(${a[i] * 60})" y="-${50 + i * 57}" text-anchor="middle" fill="${a[i] ? "#ffcc78" : "#75ffcb"}" font-size="46">✦</text></g>`,
            ) +
            `<ellipse cx="210" cy="210" rx="21" ry="32" fill="#fff0cf"/>`,
        ) +
        '<div class="pad">' +
        ["Малый", "Средний", "Внешний"]
          .map((v, i) => button(i, v + " ↻"))
          .join("") +
        "</div>",
      status: (a) => "Под лучом　" + a.filter((x) => !x).length + " / 3",
      move(a, n) {
        for (let j of [n, (n + 1) % 3]) a[j] = (a[j] + 1) % 6;
        return a.every((x) => !x);
      },
    },
    10: {
      title: "Дозор Креонта",
      story:
        "Стража смела пыль с тела Полиника. Пройдите вместе с Антигоной к месту, где она решится повторить обряд.",
      rules:
        "Возьмите землю из сосуда и дойдите до стелы. Дозор смещается после каждого шага. Красный луч показывает, где он сейчас, точки — где будет через ход. Можно переждать.",
      hint: "За пределами четырёх средних рядов вас не видят. Смотрите на пунктир, прежде чем шагнуть в следующий столбец.",
      initial: () => ({ p: 35, n: 0, earth: false }),
      draw: (a) =>
        grid(
          (i) =>
            `<span class="${watched(i, a.n) ? "litRay" : ""} ${watched(i, a.n + 1) ? "nextRay" : ""}">${i === a.p ? "♟" : i === 6 ? icon("stela") : i === 28 && !a.earth ? icon("urn") : wall.includes(i) ? icon("rubble") : ""}</span>`,
          "dust",
        ) + pad(button(4, "Ждать")),
      status: (a) =>
        a.earth ? "Земля в руках　·　К стеле" : "Найдите сосуд с землёй",
      move(a, d) {
        const n = d === 4 ? a.p : step(a.p, d, wall);
        if (n < 0) return "Здесь завал.";
        a.p = n;
        a.n = (a.n + 1) % 6;
        if (watched(n, a.n)) {
          a.p = 35;
          a.n = 0;
          return "Дозор заметил движение. Попробуйте выйти из укрытия позже.";
        }
        if (n === 28) a.earth = true;
        if (n === 6) return a.earth || "Для обряда нужна земля.";
      },
    },
    15: {
      title: "Ложная гавань",
      story:
        "Сквозь бурю гребцы заметили свет. Проследите путь обманчивого сигнала до скал Каферейского мыса.",
      rules:
        "Поворачивайте бронзовые зеркала. Проведите луч от огня слева к красной скале в правом верхнем углу. Тёмные скалы гасят свет.",
      hint: "Следите за концом луча. Сначала поднимите свет от первого отражения к верхней паре зеркал.",
      initial: () => [1, 1, 0, 0, 1, 1, 0, 1, 1],
      draw(a) {
        const b = beam(a);
        return (
          '<div class="beacon">' +
          grid((i) => {
            const n = mirrors.indexOf(i);
            return i === 28
              ? icon("brazier")
              : i === 6
                ? icon("crag")
                : n >= 0
                  ? button(
                      n,
                      icon(a[n] ? "mirrorA" : "mirrorB"),
                      b.lit.includes(i) ? "burn" : "",
                      "Зеркало " + (n + 1),
                    )
                  : rocks.includes(i)
                    ? icon("reef")
                    : "";
          }) +
          svg(
            7,
            6,
            '<g stroke="#ff9f2e" stroke-width=".16" stroke-linecap="round" opacity=".42">' +
              b.lines +
              '</g><g stroke="#ffe688" stroke-width=".068" stroke-linecap="round">' +
              b.lines +
              "</g>",
          ) +
          "</div>"
        );
      },
      status: (a) => "Зеркал на пути света　" + beam(a).lit.length,
      move(a, n) {
        a[n] ^= 1;
        return beam(a).pos === 6;
      },
    },
    19: {
      title: "Знак на ткани",
      story:
        "Креуса должна назвать вещи, которых ещё не видела. Среди примет её сына — ткань с изображением Горгоны.",
      need: 17,
      lock: "Сначала выясните, как ребёнок попал в Дельфы",
      rules:
        "Восстановите узор. Нажимайте на плитку рядом с пустым местом, чтобы сдвинуть её. Номера идут от 1 до 8 по строкам. Пустой угол внизу справа.",
      hint: "Начните с верхнего ряда. Когда он собран, двигайте по кругу нижние шесть плиток.",
      initial: () => [6, 0, 2, 1, 3, 5, 4, 7, 8],
      draw: (a) =>
        '<div class="weave">' +
        a
          .map((v, i) =>
            v === 8
              ? "<div></div>"
              : button(
                  i,
                  `<svg viewBox="${(v % 3) * 100} ${Math.floor(v / 3) * 100} 100 100">${cloth}</svg><small>${v + 1}</small>`,
                  "",
                  "Плитка " + (v + 1),
                ),
          )
          .join("") +
        "</div>",
      status: (a) =>
        "На своём месте　" +
        a.filter((v, i) => v === i && i !== 8).length +
        " / 8",
      move(a, n) {
        const i = a.indexOf(8);
        if (!neighbors(i, n)) return "Сдвинуть можно только соседнюю плитку.";
        a[i] = a[n];
        a[n] = 8;
        return a.every((v, i) => v === i);
      },
    },
    23: {
      title: "Мера воды",
      story:
        "Прежде чем лить воду в дырявый сосуд Данаид, отмерьте одну порцию в целых кувшинах. Что останется после переливания?",
      need: 21,
      lock: "Отыщите воду для кувшинов",
      rules:
        "Наберите ровно четыре меры в большом кувшине. При переливании вода течёт, пока один кувшин не опустеет или другой не наполнится.",
      hint: "Попробуйте получить в малом кувшине две меры. Тогда в нём останется место ровно для одной.",
      initial: () => [0, 0],
      draw: (a) =>
        svg(
          480,
          292,
          `<defs>${seq(2, (i) => {
            const w = i ? 3 : 5;
            const pathD = i
              ? "M52 104H110L100 120Q136 146 124 196Q114 226 81 226Q48 226 38 196Q26 146 62 120Z"
              : "M44 26H118L104 46Q150 86 138 164Q126 226 81 226Q36 226 24 164Q12 86 58 46Z";
            return `<clipPath id="hyd${i}"><path d="${pathD}"/></clipPath>`;
          })}</defs>` +
            seq(2, (i) => {
              const w = i ? 3 : 5;
              const yTop = i ? 104 : 26;
              const innerH = i ? 114 : 190;
              const lvlY = 224 - (a[i] / w) * innerH;
              const pathD = i
                ? "M52 104H110L100 120Q136 146 124 196Q114 226 81 226Q48 226 38 196Q26 146 62 120Z"
                : "M44 26H118L104 46Q150 86 138 164Q126 226 81 226Q36 226 24 164Q12 86 58 46Z";
              return `<g transform="translate(${46 + i * 224} 0)">
                <path d="${i ? "M43 136Q14 148 36 184M119 136Q148 148 126 184" : "M48 76Q6 98 22 146M114 76Q156 98 140 146"}" fill="none" stroke="#c8894c" stroke-width="11" stroke-linecap="round"/>
                <path d="${pathD}" fill="#3b2632" stroke="#e4b06b" stroke-width="4.5"/>
                <g clip-path="url(#hyd${i})">
                  <rect x="0" y="${lvlY}" width="162" height="${240 - lvlY}" fill="#229cbc"/>
                  ${a[i] ? `<ellipse cx="81" cy="${lvlY}" rx="68" ry="6" fill="#7be8ef" opacity=".75"/>` : ""}
                  <path d="M12 162H150" stroke="#784231" stroke-width="5" opacity=".45"/>
                  <path d="M12 170H150" stroke="#f1c074" stroke-width="2" stroke-dasharray="6 5" opacity=".42"/>
                </g>
                <ellipse cx="81" cy="${yTop + 2}" rx="${i ? 32 : 40}" ry="7" fill="#5e3229" stroke="#f1be70" stroke-width="3.5"/>
                ${seq(w - 1, (j) => {
                  const ty = 224 - ((j + 1) / w) * innerH;
                  return `<path d="M36 ${ty}h18M108 ${ty}h18" stroke="#ffe5ad" stroke-width="3" opacity=".85"/>`;
                })}
                <rect x="54" y="224" width="54" height="10" rx="4" fill="#c98f52" stroke="#532d25" stroke-width="2"/>
                <text x="81" y="272" font-size="30" fill="#fff4d9" text-anchor="middle">${a[i]} / ${w}</text>
              </g>`;
            }),
        ) +
        '<div class="pour">' +
        pots
          .flat()
          .map((v, i) => button(i, v))
          .join("") +
        "</div>",
      status: (a) => "Нужно отмерить　4 из 5",
      move(a, n) {
        const i = n % 2,
          j = 1 - i,
          max = [5, 3];
        if (n < 2) a[i] = max[i];
        else if (n > 3) a[i] = 0;
        else {
          let v = Math.min(a[i], max[j] - a[j]);
          a[i] -= v;
          a[j] += v;
        }
        return a[0] === 4;
      },
    },
    27: {
      title: "Трава для змеи",
      story:
        "Минос запер Полиида с мёртвым Главком. Здесь вторая змея покажет прорицателю, как вернуть жизнь.",
      need: 26,
      lock: "Узнайте, что случилось с Главком",
      rules:
        "Доставьте лист к золотой змее. Вы можете только толкать его, шагнув на клетку с листом. Чтобы сменить направление, обойдите его.",
      hint: "Зайдите к листу справа. Сначала его придётся отодвинуть от змеи. Чтобы толкнуть его вверх, оставляйте проход снизу.",
      initial: () => ({ p: 35, leaf: 23 }),
      draw: (a) =>
        grid(
          (i) =>
            i === a.p
              ? "◆"
              : i === 10
                ? icon("snake")
                : i === a.leaf
                  ? icon("leaf")
                  : stones.includes(i)
                    ? icon("limestone")
                    : "",
          "grotto",
        ) + pad(),
      status: () => "◆　Проводник　　 ☘　Трава",
      move(a, d) {
        const n = step(a.p, d, stones);
        if (n < 0) return "Проход закрыт.";
        if (n === a.leaf) {
          const v = step(n, d, stones);
          if (v < 0)
            return "Лист упирается в камень. Отмените ход или зайдите с другой стороны.";
          a.leaf = v;
        }
        a.p = n;
        return a.leaf === 10;
      },
    },
    31: {
      title: "Хитрость Кресфонта",
      story:
        "Кресфонту нужна последняя доля. Для его уловки нужен ком земли. В нашей игре он легче восьми одинаковых камешков.",
      rules:
        "Найдите его за два взвешивания. Щелчок по жребию меняет его место — левая чаша, правая, стол. Сравнивайте равные группы. В конце выберите лёгкий жребий.",
      hint: "Разделите жребии на три равные группы. Если весы в равновесии, ищите среди тех, кто остался на столе.",
      initial: () => ({
        pans: Array(9).fill(0),
        light: Math.floor(Math.random() * 9),
        log: [],
      }),
      draw(a) {
        const last = a.log.at(-1);
        const tilt = !last
          ? 0
          : last.sign === "<"
            ? -11
            : last.sign === ">"
              ? 11
              : 0;
        const scaleSvg = `<svg class="scaleSvg" aria-hidden="true" viewBox="0 0 260 92">
          <path d="M116 84h28M130 84V18" stroke="#d59d54" stroke-width="6" stroke-linecap="round"/>
          <circle cx="130" cy="18" r="6" fill="#ffe18c"/>
          <g transform="rotate(${tilt} 130 22)">
            <path d="M40 22H220" stroke="#f5cb78" stroke-width="5" stroke-linecap="round"/>
            <path d="M46 22L30 56M46 22L62 56M214 22L198 56M214 22L230 56" stroke="#c29258" stroke-width="2"/>
            <path d="M22 56q24 14 48 0z" fill="#c98548" stroke="#ffe196" stroke-width="2"/>
            <path d="M190 56q24 14 48 0z" fill="#2c7a74" stroke="#8de8cf" stroke-width="2"/>
          </g></svg>`;
        return (
          scaleSvg +
          '<div class="balance">' +
          (last
            ? a.log
                .map(
                  (v) =>
                    "<div>" +
                    v.left +
                    "　" +
                    v.sign +
                    "　" +
                    v.right +
                    "</div>",
                )
                .join("")
            : "Две чаши　·　девять жребиев") +
          '</div><div class="lots">' +
          a.pans
            .map((v, i) =>
              button(
                i,
                i +
                  1 +
                  "<small>" +
                  (a.log.length === 2
                    ? "Выбрать"
                    : ["Стол", "Слева", "Справа"][v]) +
                  "</small>",
                ["", "bronze", "jade"][v],
              ),
            )
            .join("") +
          "</div>" +
          (a.log.length < 2
            ? button(9, "Сравнить чаши　" + scale(a, 1) + " / " + scale(a, 2))
            : "")
        );
      },
      status: (a) =>
        a.log.length === 2
          ? "Какой из жребиев легче?"
          : "Взвешивания　" + a.log.length + " / 2",
      move(a, n) {
        if (a.log.length === 2) {
          if (n === a.light) return true;
          Object.assign(a, this.initial());
          return "В воде остался камень. Жребии перемешаны. Попробуйте снова.";
        }
        if (n < 9) {
          a.pans[n] = (a.pans[n] + 1) % 3;
          return;
        }
        if (!scale(a, 1) || scale(a, 1) !== scale(a, 2))
          return "Положите одинаковое количество жребиев на обе чаши.";
        const list = (s) =>
          a.pans.flatMap((v, i) => (v === s ? [i + 1] : [])).join(" · ");
        a.log.push({
          left: list(1),
          right: list(2),
          sign: ["=", "<", ">"][a.pans[a.light]],
        });
        a.pans.fill(0);
      },
      noUndo: true,
    },
    35: {
      title: "Птица в ладони",
      story:
        "Деревянное изваяние погибло в огне. Восстановите по рядам резьбы силуэт одного из двух существ, которых держала Деметра.",
      rules:
        "Числа показывают длину закрашенных групп подряд. Между группами нужна хотя бы одна пустая клетка. Щелчок ставит золото, затем крестик или стирает метку.",
      hint: "Начните с ряда, в котором все шесть клеток золотые. Одиночная единица означает одну клетку во всём ряду.",
      initial: () => Array(36).fill(0),
      draw: (a) => {
        const rowDone = (i) =>
          runs(seq(6, (j) => (a[6 * i + j] === 1 ? 1 : 0))) === clue(i, false);
        const colDone = (i) =>
          runs(seq(6, (j) => (a[6 * j + i] === 1 ? 1 : 0))) === clue(i, true);
        return (
          '<div class="dove"><span>✦</span>' +
          seq(
            6,
            (i) =>
              `<span class="${colDone(i) ? "clueOk" : ""}">` +
              clue(i, true).split(" ").join("<br>") +
              "</span>",
          ) +
          seq(
            6,
            (i) =>
              `<span class="${rowDone(i) ? "clueOk" : ""}">` +
              clue(i, false) +
              "</span>" +
              seq(6, (j) => {
                const n = 6 * i + j;
                return button(
                  n,
                  a[n] === 2 ? "×" : "",
                  a[n] === 1 ? "bronze" : "",
                  "Ряд " + (i + 1) + ", столбец " + (j + 1),
                );
              }),
          ) +
          "</div>"
        );
      },
      status: (a) =>
        "Совпало пар строк и столбцов　" +
        [0, 1, 2, 3, 4, 5].filter((i) => both(a, i)).length +
        " / 6",
      move(a, n) {
        a[n] = (a[n] + 1) % 3;
        return [0, 1, 2, 3, 4, 5].every((i) => both(a, i));
      },
    },
  };
})();
function playTrial(s, host, memo, persist, win, leave) {
  const q = challenges[s.id],
    history = [];
  let board = memo.boards[s.id] ?? q.initial(),
    finished = false;
  c.clearRect(0, 0, W, H);
  host.className = "trialRoom";
  host.innerHTML = `<div class="trialCard"><div class="trialCopy">
  <small>${regions[s.i].name}　 /　 ${s.label}</small>
  <h2>${q.title}</h2><p>${q.story}</p><p>${q.rules}</p>
  <div class="trialMessage" role="status"></div>
  <div class="trialTools"><button id="trialHint">Подсказка</button>${q.noUndo ? "" : '<button id="trialUndo">Отменить ход</button>'}<button id="trialReset">Заново</button></div>
  <small>Задача по мотивам мифа　·　Esc　Вернуться</small></div>
  <div class="trialTable"><div id="trialBoard"></div><b id="trialCount"></b></div>
  <button id="trialLeave" aria-label="Вернуться">×</button></div>`;
  const message = host.querySelector(".trialMessage");
  function draw(note = "") {
    const root = $("trialBoard");
    root.innerHTML = q.draw(board);
    $("trialCount").textContent = q.status(board);
    message.textContent = note;
    if ($("trialUndo")) $("trialUndo").disabled = !history.length;
    root.querySelectorAll("button").forEach(
      (b) =>
        (b.onclick = () => {
          if (finished || !host.contains(b)) return;
          const before = JSON.stringify(board);
          const result = q.move(board, +b.dataset.move);
          if (result === true) {
            finished = true;
            delete memo.boards[s.id];
            win();
            return;
          }
          if (!q.noUndo && before !== JSON.stringify(board)) {
            history.push(before);
            if (history.length > 100) history.shift();
          }
          draw(typeof result === "string" ? result : "");
          root
            .querySelector('[data-move="' + b.dataset.move + '"]')
            ?.focus({ preventScroll: true });
        }),
    );
    memo.boards[s.id] = board;
    persist();
  }
  $("trialHint").onclick = () => (message.textContent = q.hint);
  if ($("trialUndo"))
    $("trialUndo").onclick = () => {
      if (history.length) {
        board = JSON.parse(history.pop());
        draw();
      }
    };
  $("trialReset").onclick = () => {
    history.length = 0;
    board = q.initial();
    draw();
  };
  $("trialLeave").onclick = leave;
  draw();
  return {
    key(k) {
      if (k === "Escape") return leave();
      const buttons = [
        ...host.querySelectorAll(
          "#trialBoard button, .trialTools button:not(:disabled),#trialLeave",
        ),
      ];
      const idx = buttons.indexOf(document.activeElement);
      if (k === "Tab") return buttons[(idx + 1) % buttons.length].focus();
      if (k === "Enter" && idx >= 0) return buttons[idx].click();
      const d = [
        ["KeyW", "ArrowUp"],
        ["KeyD", "ArrowRight"],
        ["KeyS", "ArrowDown"],
        ["KeyA", "ArrowLeft"],
      ].findIndex((p) => p.includes(k));
      if (d >= 0 && host.querySelector(".pad") && [2, 10, 27].includes(s.id))
        return host.querySelector('.pad [data-move="' + d + '"]').click();
      if (s.id === 10 && k === "Space")
        return host.querySelector('.pad [data-move="4"]').click();
      if (d >= 0 && s.id === 19) {
        const n = board.indexOf(8),
          m = n + [-3, 1, 3, -1][d];
        if (m >= 0 && m < 9 && Math.abs((n % 3) - (m % 3)) <= 1)
          host.querySelector('[data-move="' + m + '"]')?.click();
      }
      if (/^Digit[1-9]$/.test(k))
        host.querySelectorAll("#trialBoard button")[+k.slice(-1) - 1]?.click();
    },
  };
}
