"use strict";
// Each board is independent of the DOM. Inputs produce serializable states;
// the same rules drive hints, undo, save migration and the offline test.
function nightBoard(i, level) {
  const range = (n) => Array.from({ length: n }, (_, j) => j);
  const button = (a, body, cls = "", style = "", title = "") =>
    `<button type="button" data-na="${a}" class="${cls}" style="${style}" ${title ? 'aria-label="' + title + '"' : ""}>${body}</button>`;
  const grid = (n, items, cls = "") =>
    `<div class="nGrid ${cls}" style="--n:${n}">${items.join("")}</div>`;
  const strip = (...items) =>
    '<div class="nStrip">' + items.join("") + "</div>";
  const sign = (text) => '<div class="nSign">' + text + "</div>";
  const token = (id) =>
    `<img alt="" src="${file(afterPortrait(id) + ".webp")}">`;
  const dirs = ["↑", "→", "↓", "←"];
  function step(a, d, w, h = w) {
    if (a < 0 || (d === 1 && a % w === w - 1) || (d === 3 && a % w === 0))
      return -1;
    let p = a + [-w, 1, w, -1][d];
    return p >= 0 && p < w * h ? p : -1;
  }
  const pad = (actions) =>
    strip(
      ...dirs.map((d, j) =>
        button(j, d, actions.includes(j) ? "nDir" : "nOff", "", "Шаг " + d),
      ),
    );
  const toggle = (s, j) => s ^ (1 << j);
  function search(b, s, cap = 42000) {
    const key = b.key || JSON.stringify;
    const nodes = [{ s }],
      seen = new Set([key(s)]);
    for (let p = 0; p < nodes.length && p < cap; p++) {
      const u = nodes[p];
      if (b.won(u.s)) {
        const path = [];
        for (let it = u; it.parent; it = it.parent) path.push(it.a);
        return path.reverse();
      }
      if (b.lost?.(u.s)) continue;
      for (const a of b.actions(u.s)) {
        const v = b.change(u.s, a),
          k = key(v);
        if (seen.has(k)) continue;
        seen.add(k);
        nodes.push({ s: v, parent: u, a });
      }
    }
    return [];
  }
  let b;
  if (i === 0) {
    // The edges form a polygon. Any cyclic ordering in either direction wins.
    const start = [
        [2, 5, 4, 1, 3, 0],
        [5, 1, 4, 2, 6, 0, 7, 3],
        [3, 7, 2, 9, 4, 1, 8, 6, 0, 5],
      ][level],
      n = start.length;
    const pt = (j) => [
      300 + 225 * Math.cos((2 * Math.PI * j) / n - 1.57),
      219 + 183 * Math.sin((2 * Math.PI * j) / n - 1.57),
    ];
    const actions = range(n).flatMap((j) =>
      range(n - j - 1).map((k) => 10 * j + k + j + 1),
    );
    function swap(s, a) {
      let j = Math.floor(a / 10),
        k = a % 10,
        v = s.slice();
      [v[j], v[k]] = [v[k], v[j]];
      return v;
    }
    function path(s) {
      let best;
      for (let h = 0; h < n; h++)
        for (let d of [1, -1]) {
          let v = s,
            moves = [];
          for (let j = 0; j < n; j++) {
            const k = v.indexOf((h + d * j + n) % n);
            if (k === j) continue;
            moves.push(j * 10 + k);
            v = swap(v, j * 10 + k);
          }
          if (!best || moves.length < best.length) best = moves;
        }
      return best;
    }
    b = {
      start,
      pair: true,
      actions: () => actions,
      change: swap,
      solve: path,
      won: (s) => path(s).length === 0,
      rule: "Меняй местами две звезды. Линии должны образовать замкнутый контур без пересечений.",
      clue: "На кольце каждая звезда должна оказаться между теми двумя, с которыми соединена.",
      explain: (s, a) =>
        "Поменяй местами звёзды " +
        (s[Math.floor(a / 10)] + 1) +
        " и " +
        (s[a % 10] + 1) +
        ".",
      draw(s, p) {
        const points = range(n).map((j) => pt(s.indexOf(j)));
        return (
          '<div class="nSky"><svg viewBox="0 0 600 438"><polygon points="' +
          points.map((v) => v.join(",")).join(" ") +
          '" fill="#7bbccd24" stroke="#ffda83" stroke-width="3"/></svg>' +
          s
            .map((x, j) =>
              button(
                j,
                x + 1,
                "nStar" + (p === j ? " chosen" : ""),
                "left:" + pt(j)[0] + "px;top:" + pt(j)[1] + "px",
              ),
            )
            .join("") +
          "</div>"
        );
      },
    };
  } else if (i === 1) {
    const [w, from, to, mirrors] = [
      [5, 3, 1, [2, 4, 3, 18, 5, 9]],
      [6, 4, 1, [16, 6, 21, 1, 20, 14, 29, 27, 12]],
      [7, 5, 1, [5, 40, 38, 15, 2, 6, 32, 31, 17, 12, 44, 46]],
    ][level];
    const path = (s) => {
      let cell = from * w,
        d = 1,
        points = [[-0.1, from + 0.5]],
        seen = new Set();
      while (cell >= 0 && !seen.has(4 * cell + d)) {
        points.push([(cell % w) + 0.5, Math.floor(cell / w) + 0.5]);
        seen.add(4 * cell + d);
        const m = mirrors.indexOf(cell);
        if (m >= 0) d ^= s & (1 << m) ? 3 : 1;
        const exit = cell % w === w - 1 && d === 1;
        if (exit) {
          points.push([w + 0.1, Math.floor(cell / w) + 0.5]);
          return { ok: Math.floor(cell / w) === to, points };
        }
        cell = step(cell, d, w);
      }
      return { ok: false, points };
    };
    b = {
      start: [13, 214, 2217][level],
      actions: () => range(mirrors.length),
      change: toggle,
      won: (s) => path(s).ok,
      rule: "Поворачивай зеркала. Проведи солнечный луч от левого края к золотому алтарю справа.",
      clue: "Веди луч от алтаря назад. Разворот зеркала меняет отражение на 90°.",
      explain: (s, a) =>
        "Поверни зеркало в ряду " +
        (1 + Math.floor(mirrors[a] / w)) +
        ", столбец " +
        (1 + (mirrors[a] % w)) +
        ".",
      draw(s) {
        const cells = range(w * w).map((j) => {
          const k = mirrors.indexOf(j);
          return k < 0
            ? "<span></span>"
            : button(k, s & (1 << k) ? "╲" : "╱", "nMirror");
        });
        return (
          '<div class="nBeam" style="--unit:' +
          420 / w +
          'px"><b style="top:' +
          ((from + 0.5) * 420) / w +
          'px">☀</b><b style="top:' +
          ((to + 0.5) * 420) / w +
          'px">♜</b>' +
          grid(w, cells) +
          '<svg viewBox="0 0 ' +
          w +
          " " +
          w +
          '"><polyline points="' +
          path(s)
            .points.map((x) => x.join(","))
            .join(" ") +
          '" fill="none" stroke="#fff395" stroke-width=".047"/></svg></div>'
        );
      },
    };
  } else if (i === 2) {
    const start = [
      ["012", "102", "210", "", ""],
      ["312", "103", "021", "230", "", ""],
      ["041", "132", "204", "310", "423", "", ""],
    ][level];
    const seeds = ["●", "❖", "◒", "◆", "✶"];
    b = {
      start,
      pair: true,
      directed: true,
      rule: "Раздели семена по видам. Выбери чашу, затем пустую или с таким же верхним зерном. В каждой чаше три места.",
      clue: "Свободные чаши — временный запас. Сначала освободи те зёрна, которые встречаются на дне других чаш.",
      actions: (s) =>
        s.flatMap((v, j) =>
          !v
            ? []
            : s.flatMap((x, k) =>
                k !== j && x.length < 3 && (!x || v.at(-1) === x.at(-1))
                  ? [j * 10 + k]
                  : [],
              ),
        ),
      key: (s) => s.slice().sort().join("/"),
      change(s, a) {
        const r = s.slice(),
          f = Math.floor(a / 10);
        r[a % 10] += r[f].slice(-1);
        r[f] = r[f].slice(0, -1);
        return r;
      },
      won: (s) =>
        s.every((v) => !v || (v.length === 3 && new Set(v).size === 1)),
      explain: (s, a) =>
        "Переложи одно зерно из чаши " +
        (Math.floor(a / 10) + 1) +
        " в чашу " +
        (1 + (a % 10)) +
        ".",
      draw(s, p) {
        return (
          sign("По одному зерну　·　сверху вниз") +
          strip(
            ...s.map((v, j) =>
              button(
                j,
                "<span>" +
                  [...v]
                    .map((x) => '<i class="seed' + x + '">' + seeds[x] + "</i>")
                    .join("") +
                  "</span><small>" +
                  (j + 1) +
                  "</small>",
                "nJar" + (p === j ? " chosen" : ""),
              ),
            ),
          )
        );
      },
    };
  } else if (i === 3) {
    const [w, h, rocks, finish] = [
      [4, 4, [6, 5, 10, 4], 12],
      [5, 5, [7, 8, 23, 20], 24],
      [6, 6, [16, 15, 20, 31, 14, 1], 30],
    ][level];
    const left = (s) => w * h - rocks.length - s.length;
    const actions = (s) =>
      range(4)
        .map((d) => step(s.at(-1), d, w, h))
        .filter(
          (j) =>
            j >= 0 &&
            !s.includes(j) &&
            !rocks.includes(j) &&
            (j !== finish || left(s) === 1),
        );
    function trail(s) {
      if (!left(s)) return [];
      for (let a of actions(s)) {
        const rest = trail(s.concat(a));
        if (rest) return [a, ...rest];
      }
      return null;
    }
    b = {
      start: [0],
      actions,
      solve: (s) => trail(s) || [],
      change: (s, a) => s.concat(a),
      won: (s) => !left(s) && s.at(-1) === finish,
      lost: (s) => left(s) > 0 && !actions(s).length,
      rule: "Засей всю пашню одной бороздой. Нажимай соседние участки по стороне. Закончи у ворот ♜.",
      clue: "Углы и узкие участки легко отрезать. Смотри, чтобы к оставшейся земле был проход.",
      explain: (s, a) =>
        "Следующий участок " + dirs[[-w, 1, w, -1].indexOf(a - s.at(-1))] + ".",
      draw(s) {
        return (
          sign("Осталось засеять　" + left(s)) +
          grid(
            w,
            range(w * h).map((j) =>
              button(
                j,
                j === s.at(-1)
                  ? "✦"
                  : s.includes(j)
                    ? "♧"
                    : j === finish
                      ? "♜"
                      : rocks.includes(j)
                        ? "▲"
                        : "",
                "nEarth " +
                  (actions(s).includes(j)
                    ? "next"
                    : s.includes(j)
                      ? "sown"
                      : rocks.includes(j)
                        ? "rock"
                        : ""),
              ),
            ),
            "plot",
          )
        );
      },
    };
  } else if (i === 4) {
    const attacks = [
      [0, 1, 2, 0],
      [1, 0, 1, 2, 0],
      [2, 1, 0, 0, 1, 2],
    ][level];
    const moves = [
      "Уйти вбок",
      "Упереться",
      "Захват",
      "Поднять",
      "Сжать",
      "Передышка",
    ];
    const names = ["Наскок", "Толчок", "Отдыхает"];
    const actions = (s) =>
      s.hold === 2
        ? [4]
        : s.hold === 1
          ? [3]
          : s.open
            ? s.en >= 3
              ? [2, 5]
              : [5]
            : attacks[s.t % attacks.length] === 2
              ? [5]
              : [0, 1, 5];
    b = {
      start: { hp: 3, en: 4, hold: 0, open: false, t: 0, hits: 0 },
      rule: "От наскока уйди, толчок сдержи. После защиты сделай захват, подними и сожми. Сбереги 3 силы для приёма.",
      clue: "Защита стоит одну силу. Передышка возвращает четыре, но если противник атакует, ты потеряешь сердце. Можно отдыхать и вместо захвата.",
      actions,
      change(s, a) {
        const x = { ...s };
        if (s.hold) {
          if (!s.en) {
            x.hold = 0;
            x.hp--;
            x.en = 4;
            return x;
          }
          x.en--;
          x.hold = a === 3 ? 2 : 0;
          if (a === 4) x.hits++;
          return x;
        }
        if (s.open) {
          x.open = false;
          if (a === 2 && x.en >= 3) {
            x.hold = 1;
            x.en--;
          } else if (a === 5) x.en = 4;
          else {
            x.hp--;
            x.en = 4;
          }
          return x;
        }
        const move = attacks[x.t++ % attacks.length];
        if (move === 2 && a !== 5) return { ...s, hp: s.hp - 1 };
        if (a === 5) {
          x.en = 4;
          if (move !== 2) x.hp--;
        } else if (a === move && x.en) {
          x.en--;
          x.open = true;
        } else if (move !== 2) x.hp--;
        return x;
      },
      won: (s) => s.hits >= level + 1,
      lost: (s) => s.hp <= 0,
      explain: (s, a) => moves[a] + ".",
      draw(s) {
        return (
          sign(
            "♥ " +
              s.hp +
              "　·　Силы " +
              s.en +
              "/4　·　Приёмы " +
              s.hits +
              "/" +
              (level + 1),
          ) +
          '<div class="nFight ' +
          (s.hold === 2 ? "lift" : s.open ? "bend" : "") +
          '">' +
          token("heracles") +
          token("antaeus") +
          "</div>" +
          sign(
            s.hold === 1
              ? "Захват! Не дай коснуться земли"
              : s.hold === 2
                ? "Антей в воздухе"
                : s.open
                  ? "Антей открылся"
                  : "Антей　·　" + names[attacks[s.t % attacks.length]],
          ) +
          strip(...actions(s).map((j) => button(j, moves[j])))
        );
      },
    };
  } else if (i === 5) {
    const vessel = level
      ? `<svg viewBox="0 0 110 90"><path d="M49 13V69M20 19L87 12" stroke="#352133" stroke-width="4"/>
     <path d="M21 19Q40 39 23 59L89 55Q106 28 86 13Z" fill="#ffdeb0" stroke="#ad5837" stroke-width="2"/>
     <path d="M35 17Q52 35 37 58M75 15Q94 35 76 56" fill="none" stroke="#a43a43" stroke-width="7"/>
     <circle cx="60" cy="36" r="12" fill="#be4a37"/><path d="M51 37Q60 22 69 37Q60 48 51 37" fill="#ffdf8e"/><circle cx="60" cy="36" r="4" fill="#291835"/>
     <path d="M6 55Q33 72 89 60L99 47L105 52Q96 84 37 82Q15 82 6 55Z" fill="#762e36" stroke="#ecb052" stroke-width="4"/>
     <path d="M18 78Q38 89 98 77" fill="none" stroke="#afe7d6" stroke-width="3"/></svg>`
      : `<svg viewBox="0 0 110 90"><path d="M73 47Q69 9 45 10L51 30L22 22L42 51L4 46L19 66L39 60Q72 75 88 44L102 39L91 35Q83 24 73 47" fill="#fff4db" stroke="#977b8b" stroke-width="2"/>
      <path d="M70 49Q38 62 25 31L47 41L32 17Q55 18 70 49" fill="#ddd8ef"/>
      <circle cx="85" cy="37" r="2" fill="#150d23"/></svg>`;
    const rocks = `<svg class="nRocks" viewBox="0 0 540 150"><defs><g id="cliff">
    <path d="M100 0L138 21L189 13L222 42L240 37L267 66L280 44L319 46L353 11L380 15L417 0" fill="#5d5064" stroke="#312539" stroke-width="4"/>
    <path d="M188 12L222 41L208 5L257 0L241 37L267 66L249 23L288 0L278 44L320 44L315 17L351 12L380 15L417 0" fill="#93808b"/>
    <path d="M135 26L184 19L219 47L238 43L266 70L283 50L319 52L355 16" fill="none" stroke="#c2ecdc" stroke-width="2"/>
    </g></defs><use href="#cliff" class="rockNorth"/><use href="#cliff" transform="translate(540 150) rotate(180)" class="rockSouth"/></svg>`;
    const goal = level + 2,
      center = [0.47, 0.59, 0.37][level],
      width = [0.25, 0.2, 0.16][level];
    const wave = (ms) => 0.5 - 0.5 * Math.cos(ms / (510 - 62 * level)),
      inside = (v) => Math.abs(v - center) <= width / 2;
    b = {
      start: { hits: 0, hp: 3 },
      actions: () => [1],
      timed: true,
      wave,
      inside,
      center,
      change: (s, a) =>
        a === 1 ? { ...s, hits: s.hits + 1 } : { ...s, hp: s.hp - 1 },
      won: (s) => s.hits === goal,
      lost: (s) => s.hp === 0,
      rule:
        level === 0
          ? "Дождись, когда метка окажется в золотой полосе. Нажми пробел или кнопку, чтобы выпустить голубку."
          : "Нажимай пробел или кнопку, когда указатель в золотой полосе. Каждый гребок требует нового взмаха.",
      clue: "Стрелка пересекает полосу в обе стороны. Удерживать кнопку не нужно. Кнопка «Медленнее» увеличивает время реакции.",
      explain: () => "Попробуй замедлить движение. Смотри на середину полосы.",
      draw(s) {
        return (
          sign(
            "Попытки " +
              s.hp +
              "　·　" +
              (level ? "Гребки" : "Взмахи") +
              " " +
              s.hits +
              " / " +
              goal,
          ) +
          '<div class="nChannel">' +
          rocks +
          '<div style="left:' +
          (3 + (76 * s.hits) / goal) +
          '%">' +
          vessel +
          '</div></div><div class="nGauge"><i style="left:' +
          (center - width / 2) * 100 +
          "%;width:" +
          width * 100 +
          '%"></i><b id="nNeedle"></b></div>' +
          strip(
            button(1, level ? "Гребок　␣" : "Взмах　␣", "primary"),
            '<button id="nSlow">Медленнее</button>',
          )
        );
      },
    };
  } else if (i === 6) {
    const loads = [
      [1, 2, 3, 4, 5, 6],
      [2, 5, 1, 4, 3, 2, 6],
      [4, 2, 3, 7, 2, 5, 1, 3],
    ][level];
    const positions = range(loads.length).map((j) =>
      level === 0 ? 1 : 1 + ((j + level) % 3),
    );
    const total = (s) =>
      loads.reduce((v, x, j) => v + positions[j] * x * !!(s & (1 << j)), 0);
    const count = (s) => range(loads.length).filter((j) => s & (1 << j)).length;
    const goal = [9, 22, 37][level],
      limit = level + 2;
    b = {
      start: 0,
      actions: () => range(loads.length),
      change: toggle,
      won: (s) => total(s) === goal && count(s) === limit,
      rule: [
        "Подними плиту. Выбери ровно два груза, чтобы уравновесить камень.",
        "Согни сосну тремя верёвками. Умножай вес на длину плеча каждой. Их сумма должна совпасть с целью.",
        "Останови рычаг ложа четырьмя грузами. Сложи произведения веса и плеча.",
      ][level],
      clue: "Повторное нажатие снимает груз. Оставь свободное место и проверь, какую разницу должен дать последний груз.",
      explain: (s, a) =>
        (s & (1 << a) ? "Сними" : "Положи") + " груз № " + (1 + a) + ".",
      draw(s) {
        return (
          sign(
            "Грузов " +
              count(s) +
              " / " +
              limit +
              "　·　Усилие " +
              total(s) +
              " из " +
              goal,
          ) +
          '<div class="nScale"><div style="transform:rotate(' +
          clampSafe((total(s) - goal) * 0.86, -11, 11) +
          'deg)"><b>' +
          goal +
          "</b><b>" +
          total(s) +
          "</b></div></div>" +
          strip(
            ...loads.map((v, j) =>
              button(
                j,
                "<small>" +
                  (j + 1) +
                  "</small>" +
                  v +
                  (level ? "×" + positions[j] : ""),
                "nWeight" + (s & (1 << j) ? " chosen" : ""),
              ),
            ),
          )
        );
      },
    };
  } else if (i === 7) {
    const pattern = [
        ["0110", "1111", "0110", "0010"],
        ["01010", "11111", "01110", "00100", "00100"],
        ["001000", "011100", "101110", "001011", "011100", "111110"],
      ][level],
      w = pattern.length;
    const goal = pattern.join("");
    const clue = (row) =>
      row
        .split("0")
        .filter(Boolean)
        .map((x) => x.length)
        .join(" ") || "0";
    const col = (v, k) =>
      range(w)
        .map((r) => v[r * w + k])
        .join("");
    const checks = range(w).map((j) => [clue(pattern[j]), clue(col(goal, j))]);
    b = {
      start: "0".repeat(w * w),
      actions: () => range(w * w),
      change: (s, a) =>
        s.slice(0, a) + (s[a] === "0" ? "1" : "0") + s.slice(a + 1),
      won: (s) =>
        checks.every(
          ([x, y], k) =>
            clue(s.slice(k * w, k * w + w)) === x && clue(col(s, k)) === y,
        ),
      solve: (s) => range(w * w).filter((k) => s[k] !== goal[k]),
      rule: "Числа задают длины групп пурпурных стежков подряд. Между группами оставляй просвет. Сверху читай вниз, слева направо.",
      clue: "Начни с самых длинных полос. Например, в ряду из пяти клеток с числом 3 средняя точно закрашена. Верные числа становятся бирюзовыми.",
      explain: (s, a) =>
        (s[a] === "1" ? "Убери" : "Добавь") +
        " стежок. Ряд " +
        (Math.floor(a / w) + 1) +
        ", столбец " +
        ((a % w) + 1) +
        ".",
      draw(s) {
        const hint = (s, e) =>
          '<span class="' + (s === e ? "nMatch" : "") + '">' + s + "</span>";
        return grid(
          w + 1,
          [
            "<span></span>",
            ...range(w).map((j) => hint(checks[j][1], clue(col(s, j)))),
            ...range(w).flatMap((j) => [
              hint(checks[j][0], clue(s.slice(j * w, j * w + w))),
              ...range(w).map((k) =>
                button(j * w + k, "", s[j * w + k] === "1" ? "stitch" : ""),
              ),
            ]),
          ],
          "loom",
        );
      },
    };
  } else if (i === 8) {
    const all = ["Огонь", "Вода", "Зверь"],
      symbols = ["♨", "≋", "♞"],
      seq = [
        [0, 1, 2],
        [1, 2, 0, 1, 0],
        [2, 0, 2, 1, 0, 1, 2],
      ][level];
    b = {
      start: [],
      actions: () => [0, 1, 2],
      memory: true,
      seq,
      rule: "Запомни превращения по очереди. Когда знаки погаснут, повтори их в том же порядке. Нажми «Показать ещё раз», если нужно.",
      clue: "Следи за парами знаков. Свяжи образы в короткую историю. Повторный показ сохраняет верные ответы.",
      change: (s, a) => s.concat(a),
      lost: (s) => s.some((x, j) => x !== seq[j]),
      won: (s) => s.length === seq.length && s.every((x, j) => x === seq[j]),
      solve: (s) => seq.slice(s.length),
      explain: (s, a) => "Дальше — " + all[a].toLowerCase() + ".",
      draw(s) {
        return (
          strip(
            ...seq.map(
              (a, j) =>
                '<span class="nForm ' +
                (j < s.length ? "seen" : "") +
                '">' +
                (j < s.length ? symbols[s[j]] : "·") +
                "</span>",
            ),
          ) +
          strip(
            ...all.map((x, j) =>
              button(j, "<b>" + symbols[j] + "</b>" + x, "nElement e" + j),
            ),
          ) +
          strip('<button id="nShow">Показать ещё раз</button>')
        );
      },
    };
  } else if (i === 9 || i === 10) {
    const surf = i === 10;
    const rows = (
        surf
          ? [
              ["S##.#", "...#.", "....#", "..#..", "..##E"],
              ["S..###", "......", "#....#", "..###.", ".#...#", "...#.E"],
              [
                "S..##..",
                "#..#.##",
                "..#...#",
                "....#..",
                ".....#.",
                "...#...",
                "####..E",
              ],
            ]
          : [
              ["S...#", "..#X.", ".#...", "#...X", ".X..E"],
              ["SX#...", "..#X..", ".X#.#.", ".X....", "....#.", "....#E"],
              [
                "S..#...",
                "XX#.X..",
                "..##X..",
                "..##...",
                ".##....",
                "X......",
                ".....#E",
              ],
            ]
      )[level],
      w = rows.length,
      cells = rows.join("");
    function change(s, d) {
      let at = s.at,
        rocks = s.rocks;
      for (;;) {
        const p = step(at, d, w);
        if (p < 0 || cells[p] === "#") break;
        if (rocks.includes(p)) {
          const k = step(p, d, w);
          if (
            k < 0 ||
            cells[k] === "#" ||
            rocks.includes(k) ||
            cells[k] === "E"
          )
            break;
          rocks = rocks.map((j) => (j === p ? k : j)).sort((x, y) => x - y);
        }
        at = p;
        if (!surf || cells[p] === "E") break;
      }
      return { at, rocks };
    }
    const actions = (s) => range(4).filter((d) => change(s, d).at !== s.at);
    b = {
      start: { at: 0, rocks: range(w * w).filter((j) => cells[j] === "X") },
      actions,
      change,
      won: (s) => cells[s.at] === "E",
      rule: surf
        ? "Направляй пловца к устью реки ✧. Волна несёт по прямой до скалы, берега или цели. Меняй курс после остановки."
        : "Дойди до кипариса ♠ с Анхисом на плечах. Толкай по одному блоку на свободную клетку. В огонь ходить нельзя.",
      clue: surf
        ? "Думай с конца. На какой прямой нужно оказаться, чтобы волна принесла к устью?"
        : "Освободи узкий проход. Блок можно сдвинуть только вперёд. В тупике отмени ход.",
      arrows: true,
      explain: (s, a) =>
        (surf ? "Плыви " : "Шагни ") +
        ["вверх", "вправо", "вниз", "влево"][a] +
        ".",
      draw(s) {
        const valid = actions(s);
        return (
          grid(
            w,
            range(w * w).map((j) => {
              const d = valid.find((k) => step(s.at, k, w) === j);
              const [kind, body] =
                s.at === j
                  ? ["nMe", token(surf ? "sailor" : "aeneas")]
                  : cells[j] === "#"
                    ? ["hazard", surf ? "▲" : "♨"]
                    : cells[j] === "E"
                      ? ["ngate", surf ? "✧" : "♠"]
                      : s.rocks.includes(j)
                        ? ["debris", "◈"]
                        : ["", d != null ? dirs[d] : ""];
              return d == null
                ? '<span class="' + kind + '">' + body + "</span>"
                : button(d, body, "nNext " + kind);
            }),
            surf ? "waves" : "cinders",
          ) + pad(valid)
        );
      },
    };
  } else {
    const w = level + 3,
      mask = range(w * w).map((j) =>
        [
          j,
          ...range(4)
            .map((d) => step(j, d, w))
            .filter((k) => k >= 0),
        ].reduce((v, k) => toggle(v, k), 0),
      );
    const change = (s, a) => s ^ mask[a];
    const initial = [
      [0, 2, 4, 7],
      [1, 4, 7, 9, 10, 12, 14],
      [0, 4, 5, 7, 8, 13, 15, 18, 19, 21, 22, 24],
    ][level].reduce(change, 0);
    // Every first-row choice determines all rows below it. Keep a shortest solution.
    function path(s) {
      let best;
      for (let m = 0; m < 1 << w; m++) {
        let v = s,
          moves = [];
        for (let j = 0; j < w * w; j++) {
          if (j < w ? m & (1 << j) : v & (1 << (j - w))) {
            moves.push(j);
            v = change(v, j);
          }
        }
        if (!v && (!best || moves.length < best.length)) best = moves;
      }
      return best || [];
    }
    b = {
      start: initial,
      actions: () => range(w * w),
      change,
      won: (s) => s === 0,
      solve: path,
      rule: "Распусти все золотые петли. Нажатие меняет петлю и соседние по стороне. Пустая станет золотой, золотая исчезнет.",
      clue: "Меняй первый ряд, затем двигайся вниз. Чтобы погасить петлю сверху, нажми прямо под ней. Один узел не нужно трогать дважды.",
      explain: (s, a) =>
        "Нажми на ряд " +
        (1 + Math.floor(a / w)) +
        ", столбец " +
        (1 + (a % w)) +
        ".",
      draw(s, p, hover) {
        return grid(
          w,
          range(w * w).map((j) =>
            button(
              j,
              s & (1 << j) ? "✥" : "·",
              (s & (1 << j) ? "gilt " : "") +
                (hover != null && mask[hover] & (1 << j) ? "preview" : ""),
              "",
              "Узел " + (j + 1),
            ),
          ),
          "knots",
        );
      },
    };
  }
  function clampSafe(v, a, z) {
    return Math.max(a, Math.min(z, v));
  }
  if (!b.solve) b.solve = (s) => search(b, s);
  return b;
}

// Modal returns to the exact recap or library page. Nothing here enters a
// campaign chapter, changes the player's hearts or advances its checkpoint.
const nightPlay = (() => {
  let root,
    tale,
    board,
    record,
    origin,
    level,
    choice,
    undo,
    callback,
    oldFocus;
  let saved = true,
    hinted = false,
    slow = false,
    clock = 0,
    lastTime,
    flash = 0,
    rearmed = true,
    needle = 0;
  const count = (k) => save.nightQuests?.[k]?.cleared || 0;
  function persist() {
    const records = (save.nightQuests ??= {});
    records[tale.i] = record;
    saved = write();
    status();
  }
  function status() {
    if (!root) return;
    const n = Object.values(save.nightQuests || {}).reduce(
      (n, a) => n + a.cleared,
      0,
    );
    $("nightStat").textContent = saved
      ? "Испытания　" + n + " / 36"
      : "Не удалось сохранить";
  }
  function open(k, back) {
    if (root || !nightTales[k]) return;
    callback = back;
    oldFocus = document.activeElement;
    origin = state;
    speechStop();
    pace.flush();
    root = document.createElement("section");
    root.id = "nightQuest";
    root.tabIndex = -1;
    root.setAttribute("aria-label", "Двенадцать приключений");
    $("game").append(root);
    setState("night");
    $("overlay").hidden = true;
    root.innerHTML =
      '<div class="nBack"></div><div id="nightBar"><button id="nightExit">‹　Вернуться</button><span id="nightCap"></span><span id="nightStat"></span></div><div id="nightMain"></div><nav id="nightsList"></nav>';
    root.onclick = click;
    $("nightMain").onpointerover = (e) => {
      if (tale.i !== 11 || !board) return;
      const el = e.target.closest("[data-na]");
      const all = root.querySelectorAll(".knots button"),
        w = level + 3;
      all.forEach((t, j) =>
        t.classList.toggle(
          "preview",
          !!el &&
            Math.abs((j % w) - (+el.dataset.na % w)) +
              Math.abs(Math.floor(j / w) - Math.floor(+el.dataset.na / w)) <=
              1,
        ),
      );
    };
    select(k);
  }
  function close() {
    if (!root) return;
    pace.flush();
    root.remove();
    root = null;
    board = null;
    setState(origin);
    if (origin === "film" && scene) scene.start = t;
    if (callback) callback();
    else if (oldFocus?.isConnected) oldFocus.focus({ preventScroll: true });
  }
  function select(k) {
    pace.flush();
    tale = nightTales[k];
    record = save.nightQuests?.[k] || { cleared: 0, hints: 0 };
    root.querySelector(".nBack").style.backgroundImage =
      "url(" + file(tale.bg + ".webp") + ")";
    $("nightCap").textContent = "Вечер " + roman(k) + "　·　" + tale.title;
    status();
    nav();
    if (record.cleared === 3 && !record.run) ending();
    else round(record.run?.level ?? record.cleared);
  }
  function nav() {
    $("nightsList").innerHTML = nightTales
      .map(
        (x, j) =>
          `<button title="${x.title}" aria-label="${x.title}" aria-current="${j === tale.i}" data-night="${j}" class="${count(j) === 3 ? "finished" : count(j) ? "begun" : ""}"><img alt="" src="${file(x.art + ".webp")}"><span>${roman(j)}</span></button>`,
      )
      .join("");
    root.focus({ preventScroll: true });
  }
  function round(n) {
    level = n;
    choice = null;
    hinted = false;
    flash = 0;
    lastTime = null;
    rearmed = false;
    clock = 0;
    needle = 0;
    board = nightBoard(tale.i, n);
    if (!record.run || record.run.level !== n)
      record.run = { level: n, moves: [] };
    // Reconstruct from the last bounded undo window. Store data only.
    undo = record.run.moves;
    const s = current();
    $("nightMain").innerHTML =
      `<aside><div class="nCast"><img alt="" src="${file(tale.art + ".webp")}"><div><small>Глава ${roman(tale.ch - 1)}　·　${level + 1} из 3</small><h2>${tale.name}</h2></div></div>
      <p>${tale.lines[level]}</p><small>${tale.source}</small></aside>
      <div class="nTable"><h2>${tale.trial}</h2><div id="nBoard"></div></div>
      <aside class="nHelp"><small>Как играть</small><p>${board.rule}</p><div id="nMessage" aria-live="polite"></div><div id="nButtons"></div></aside>`;
    draw();
    if (board.memory && !board.won(s) && !board.lost(s)) reveal();
    root.focus({ preventScroll: true });
  }
  function current() {
    return undo.at(-1) ?? board.start;
  }
  function message(text) {
    $("nMessage").textContent = text;
  }
  function draw(note = "") {
    const s = current(),
      won = board.won(s),
      lost = board.lost?.(s);
    $("nBoard").innerHTML = board.draw(s, choice);
    if ($("nSlow")) {
      const boat = root.querySelector(".nChannel div");
      if (
        undo.length &&
        s.hits > (undo.at(-2)?.hits || 0) &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        boat.animate(
          [{ transform: "translateX(-82px)" }, { transform: "translateX(0)" }],
          { duration: 350, easing: "ease-out" },
        );
    }
    $("nBoard").classList.toggle("cleared", won);
    $("nBoard").classList.toggle("defeat", !!lost);
    if ($("nSlow"))
      $("nSlow").textContent = slow ? "Обычный темп" : "Медленнее";
    const text = won
      ? "✓　Испытание пройдено"
      : lost
        ? [
            "",
            "",
            "",
            "Борозда замкнулась. Вернись на развилку.",
            "Антей устоял. Попробуй другой приём.",
            "Скалы сомкнулись.",
            "",
            "",
            "Нарушен порядок. Отмени последний знак.",
          ][tale.i]
        : note;
    message(text);
    $("nButtons").innerHTML = won
      ? `<button class="primary" id="nNext">${level === 2 ? "Развязка" : "Дальше"}　›</button>`
      : `<button id="nHint" ${lost ? "disabled" : ""}>${hinted ? "Показать ход" : "Подсказка"}</button>
      <button id="nUndo" ${!undo.length || board.timed ? "disabled" : ""}>Отменить ход</button><button id="nReset">Сначала</button>`;
    if (won) {
      record.cleared = Math.max(record.cleared, level + 1);
      nav();
      $("nNext").focus({ preventScroll: true });
    }
  }
  function input(a) {
    const s = current();
    if (!board || board.won(s) || board.lost?.(s) || flash) return;
    if (board.pair) {
      if (choice == null || choice === a) {
        choice = choice === a ? null : a;
        draw(
          choice == null
            ? ""
            : board.directed
              ? "В какую чашу?"
              : "Выбери вторую звезду.",
        );
        return;
      }
      a = board.directed || choice < a ? choice * 10 + a : a * 10 + choice;
      choice = null;
    }
    if (!board.actions(s).includes(a)) {
      draw(
        board.directed
          ? "Нужна пустая чаша или то же зерно сверху."
          : "Сюда нельзя. Выбери соседний свободный участок.",
      );
      return;
    }
    let note = "";
    if (board.timed) {
      if (!rearmed) return;
      a = board.inside(needle) ? 1 : 0;
      note = a ? "Есть!" : "Мимо. Дождись золотой полосы.";
      rearmed = false;
      clock = 0;
      lastTime = null;
      needle = 0;
    }
    const next = board.change(s, a);
    if (tale.i === 4)
      note =
        next.hp < s.hp
          ? "Антей попал. Потеряно сердце."
          : next.hits > s.hits
            ? "Приём проведён!"
            : "";
    undo.push(next);
    if (undo.length > 64) undo.shift();
    hinted = false;
    draw(note);
    persist();
  }
  function advance() {
    if (level < 2) {
      round(level + 1);
      persist();
      return;
    }
    delete record.run;
    persist();
    ending();
  }
  function ending() {
    board = null;
    flash = 0;
    $("nightMain").innerHTML =
      `<div class="nEnding"><div><img alt="" src="${file(tale.art + ".webp")}"><small>${tale.name}　·　3 / 3</small></div>
    <div><h2>${tale.ending[0]}</h2><p>${tale.ending[1]}</p><small>${tale.source}</small>
    <h2>${tale.echo[0]}</h2><p>${tale.echo[1]}</p><small>${tale.echo[2]}</small>
    <div class="nStrip"><button id="nReplay">Пройти снова</button><button id="nReturn" class="primary">Вернуться　›</button></div></div></div>`;
    $("nReturn").focus({ preventScroll: true });
  }
  function reveal() {
    const items = [...root.querySelectorAll(".nForm")];
    flash = performance.now() + 4400;
    items.forEach((t, j) => {
      t.textContent = ["♨", "≋", "♞"][board.seq[j]];
      t.classList.add("reveal");
      t.style.animationDelay = j * 0.21 + "s";
    });
    message("Смотри слева направо. Запомни порядок знаков.");
  }
  function frame() {
    if (!board || document.hidden) return;
    let now = performance.now();
    if (flash && now >= flash) {
      flash = 0;
      draw("Твоя очередь.");
    }
    if (!board.timed || board.won(current()) || board.lost(current())) return;
    clock += lastTime ? Math.min(45, now - lastTime) * (slow ? 0.38 : 1) : 0;
    lastTime = now;
    needle = board.wave(clock);
    const gap = 32 * Math.max(0, 1 - Math.abs(needle - board.center) / 0.3);
    root
      .querySelector(".rockNorth")
      .setAttribute("transform", "translate(0 " + -gap + ")");
    root
      .querySelector(".rockSouth")
      .setAttribute(
        "transform",
        "translate(540 " + (150 + gap) + ") rotate(180)",
      );
    if (clock > 130) rearmed = true;
    $("nNeedle").style.left = needle * 100 + "%";
  }
  function click(e) {
    const el = e.target.closest("button");
    if (!el || el.disabled) return;
    if (el.dataset.night !== undefined) return select(+el.dataset.night);
    if (el.id === "nightExit" || el.id === "nReturn") return close();
    if (el.id === "nReplay") {
      delete record.run;
      round(0);
      persist();
      return;
    }
    if (!board || (board.won(current()) && el.id !== "nNext")) return;
    if (el.dataset.na !== undefined) return input(+el.dataset.na);
    if (el.id === "nNext") advance();
    if (el.id === "nUndo") {
      undo.pop();
      choice = null;
      flash = 0;
      hinted = false;
      draw();
      persist();
    }
    if (el.id === "nReset") {
      delete record.run;
      round(level);
      persist();
    }
    if (el.id === "nSlow") {
      slow = !slow;
      root.focus({ preventScroll: true });
      el.textContent = slow ? "Обычный темп" : "Медленнее";
    }
    if (el.id === "nShow") reveal();
    if (el.id === "nHint") {
      choice = null;
      flash = 0;
      let text = board.clue;
      if (hinted) {
        const s = current(),
          path = board.solve(s);
        text = path.length
          ? board.explain(s, path[0])
          : "Вернись на несколько ходов или начни это испытание заново.";
      }
      hinted = true;
      record.hints++;
      draw(text);
      persist();
    }
  }
  function key(e) {
    if (e.repeat) {
      e.preventDefault();
      return;
    }
    if (e.code === "Escape") {
      e.preventDefault();
      close();
      return;
    }
    if (!board) return;
    const d = ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"].indexOf(
      e.code,
    );
    if (d >= 0 && board.arrows) {
      e.preventDefault();
      input(d);
    }
    if (
      e.code === "Space" &&
      board.timed &&
      !board.won(current()) &&
      e.target?.id !== "nSlow"
    ) {
      e.preventDefault();
      input(1);
    }
    if (e.code === "Backspace") {
      e.preventDefault();
      $("nUndo")?.click();
    }
  }
  return {
    open,
    close,
    count,
    key,
    frame,
    get index() {
      return tale?.i;
    },
  };
})();
