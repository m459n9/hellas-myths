"use strict";
// Each save owns its own clock. Wall time never depends on simulation speed.
const pace = (() => {
  let previous = performance.now(),
    idle = 0,
    dirty = 0,
    current,
    lastBucket,
    back;
  const sum = (a) => a.reduce((n, v) => n + v, 0);
  const stamp = (seconds) => {
    let s = Math.floor(seconds);
    return (
      (s >= 3600 ? Math.floor(s / 3600) + " ч " : "") +
      String(Math.floor(s / 60) % 60).padStart(2, "0") +
      " мин " +
      String(s % 60).padStart(2, "0") +
      " с"
    );
  };
  const fresh = () => ({
    parts: chapters.map(() => [0, 0, 0]),
    extra: 0,
    replay: 0,
  });
  function reset() {
    flush();
    save.pace = fresh();
    previous = performance.now();
    idle = 0;
    lastBucket = null;
  }
  function category() {
    if (
      document.hidden ||
      !document.hasFocus() ||
      standaloneScene ||
      prologue.flag() ||
      prologue.waiting()
    )
      return null;
    if (state === "fates") return fatePlay.current() ? "fate-"+fatePlay.current() : null;
    if (state === "night") return "night-"+nightPlay.index;
    if (!hasJourney() && !inHellas()) return null;
    if (["roads", "laurels", "library", "variants", "after"].includes(state))
      return "extra";
    const type = {
      field: 0,
      film: 1,
      choice: 2,
      music: 2,
      riddle: 2,
      hands: 2,
    }[state];
    if (
      type == null ||
      !hasJourney() ||
      (state === "film" && scene?.movie && movie.paused && !movie.ended)
    )
      return null;
    if (g?.replay) return "replay";
    return 3 * index + type;
  }
  function clock() {
    const now = performance.now(),
      sec = (now - previous) / 1000;
    previous = now;
    const bucket = category(),
      was = lastBucket;
    lastBucket = bucket;
    if (current !== save) {
      current = save;
      dirty = 0;
      return;
    }
    if (bucket == null || sec <= 0 || sec > 2) return;
    // A playing film advances without input. Silence elsewhere is capped.
    if (
      prologue.active() ||
      (state === "film" && scene?.movie && !movie.paused)
    )
      idle = 0;
    else idle += sec;
    if (idle > 60 || bucket !== was) return;
    const ledger = (save.pace ??= fresh());
    if (typeof bucket === "number")
      ledger.parts[Math.floor(bucket / 3)][bucket % 3] += sec;
    else if (bucket.startsWith("night-")) {
      const times = ledger.nights ??= Array(12).fill(0);
      times[nightPlay.index] += sec;
      ledger.extra += sec;
    } else if (bucket.startsWith("fate-")) {
      const times = ledger.fates ??= {};
      const id = bucket.slice(5);
      times[id] = (times[id] || 0) + sec;
      ledger.extra += sec;
    } else ledger[bucket] += sec;
    save.played = (save.played || 0) + sec;
    dirty += sec;
    if (dirty >= 15) flush();
  }
  function flush() {
    if (current === save && dirty > 0) {
      dirty = 0;
      write();
    }
  }
  function interrupt() {
    previous = performance.now();
    lastBucket = null;
    flush();
  }
  for (const e of ["pointermove", "pointerdown", "keydown", "wheel"])
    addEventListener(
      e,
      () => {
        idle = 0;
      },
      { passive: true },
    );
  for (const e of ["pagehide", "blur", "focus"]) addEventListener(e, interrupt);
  document.addEventListener("visibilitychange", interrupt);
  function summary() {
    const data = save.pace || fresh(),
      chaptersTotal = data.parts.map(sum),
      first = sum(chaptersTotal),
      active = first + data.extra + data.replay,
      earlier = Math.max(0, (save.played || 0) - active),
      totals = [0, 1, 2].map((k) => sum(data.parts.map((a) => a[k])));
    return { data, chaptersTotal, totals, first, active, earlier };
  }
  // Never derive a first-finish time from an old save or a return to the ending.
  function finish() {
    flush();
    if(save.ending || save.done.length !== chapters.length || !save.pace || save.pace.finish) return;
    const {first,active,data,chaptersTotal}=summary();
    if(chaptersTotal.some(t=>!t))return;
    data.finish={first,active,extra:data.extra,replay:data.replay};
  }
  function show(returnTo) {
    flush();
    back = returnTo;
    setState("pace");
    const { data, chaptersTotal, totals, first, active, earlier } = summary();
    const titles = ["В мире", "Сцены", "Задачи"];
    const format = (v) => (v >= 1 ? stamp(v) : "—");
    let rows = "",
      report = [
        "Эллада · Время в этой записи",
        save.done.length + " из 20 глав",
        "Сюжет  " + stamp(first),
        "Вместе с остальными занятиями  " + stamp(active),
        "Дополнения  " + stamp(data.extra),
        "Повторы  " + stamp(data.replay),
        "",
        ["Глава", ...titles, "Всего"].join("　"),
      ];
    for (const [i, chapter] of chapters.entries()) {
      if (i === 0 || chapter.era !== chapters[i - 1].era) {
        const s =
          "Акт " +
          roman(chapter.era) +
          "　·　" +
          stamp(
            sum(
              chaptersTotal.filter((v, j) => chapters[j].era === chapter.era),
            ),
          );
        rows += '<tr><th class="act" colspan="5">' + s + "</th></tr>";
        report.push(s);
      }
      const title =
        roman(i) + "　" + chapter.title + (save.done.includes(i) ? " ✓" : "");
      const spans = [...data.parts[i], chaptersTotal[i]].map(format);
      rows +=
        "<tr><th>" +
        title +
        "</th>" +
        spans.map((s) => "<td>" + s + "</td>").join("") +
        "</tr>";
      report.push([title, ...spans].join("　"));
    }
    const note =
      "«В мире» включает бои и дорогу. В «Дополнениях» учтены прогулки, путешествия, испытания, библиотека и атлас. Время на паузе и в фоне, просмотр альбома, кинозал и бездействие дольше минуты исключены.";
    const old = earlier >= 1 ? "Вне этого замера　·　" + stamp(earlier) : "";
    if(data.nights) {
      report.push("", "В том числе в дополнениях");
      data.nights.forEach((sec,i) => report.push(nightTales[i].title+"　·　"+stamp(sec)));
    }
    if (data.fates) {
      report.push("", "Судьбы · в составе дополнений");
      for(const f of fates) if(data.fates[f.id]) report.push(f.hero+"　·　"+stamp(data.fates[f.id]));
    }
    const finishLine=data.finish?
      "До первого финала　"+stamp(data.finish.active)+"　·　из них сюжет　"+stamp(data.finish.first):"";
    if(finishLine)report.splice(2,0,finishLine);
    report.push("", note, old);
    $("overlay").innerHTML =
      `<section class="journeyTime"><header><div><div class="cap">Путь до Итаки　·　${save.done.length} / 20</div><h2>Время в игре</h2></div><button id="timeReport">Текст отчёта</button><button id="timeBack">Вернуться　×</button></header>
    <div class="spans">${[
      ["Основной сюжет", first],
      ["Дополнения", data.extra],
      ["Повторы", data.replay],
      ["Вся партия", active],
    ]
      .map(([a, s]) => `<div>${a}<strong>${stamp(s)}</strong></div>`)
      .join("")}</div>
    <div class="timeScroll" tabindex="0"><table><thead><tr><th>Глава</th>${titles.map((v, j) => "<th>" + v + " · " + stamp(totals[j]) + "</th>").join("")}<th>Всего</th></tr></thead><tbody>${rows}</tbody></table></div>
    <textarea id="timeText" aria-label="Отчёт для копирования" readonly hidden></textarea>
    <p>${note}</p><small>${finishLine||old}</small></section>`;
    $("timeBack").onclick = back;
    $("timeText").value = report.join("\n");
    $("timeReport").onclick = () => {
      let input = $("timeText");
      input.hidden = !input.hidden;
      document.querySelector(".timeScroll").hidden = !input.hidden;
      $("timeReport").textContent = input.hidden ? "Текст отчёта" : "Таблица";
      if (!input.hidden) {
        input.focus();
        input.select();
      }
    };
  }
  function key(e) {
    if (state !== "pace") return false;
    if (e.code === "Escape" && !e.repeat) {
      e.preventDefault();
      back();
    }
    return true;
  }
  return { clock, flush, show, key, reset, summary, finish };
})();
