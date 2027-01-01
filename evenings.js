"use strict";
const hearth = (() => {
  const host = $("roads");
  let stage, participants, d, i, page, since, reading, focused, deck;
  const seen = () => (save.voices ??= {});
  const mark = (n) => (seen()[n] || 0) === 3;
  const group = (i) => evenings.findIndex((a) => a.includes(i));
  const themes =
    "alpine dusk wood fire ivory fire coast orchard under river wood coast hall gloom ivory dusk war under river night".split(
      " ",
    );
  function clear() {
    speechStop();
    reading = false;
    stage?.dispose();
    stage = null;
    participants = null;
    c.clearRect(0, 0, W, H);
  }
  function list() {
    clear();
    host.className = "roadPanel";
    host.innerHTML = `<div class="cap">РАЗГОВОРЫ ПОСЛЕ ГЛАВ　·　${duets.filter((_, n) => mark(n)).length} / 20</div><h2>Два голоса</h2><p>План на 12 вечеров. Проходите главы в своём темпе, слушайте обе стороны и обсуждайте без оценок.</p>
 <div id="nights">${evenings.map((a, k) => `<div><small>ВЕЧЕР ${k + 1}</small>${a.map((n) => `<button data-night="${n}">${mark(n) ? "✓　" : ""}${roman(n)}　${chapters[n].title}</button>`).join("")}</div>`).join("")}</div>
 <div class="row"><button onclick="roads.close()">Вернуться</button><button onclick="roads.open()">Путешествия</button><button class="primary" id="resumeReading">К закладке　›</button></div>`;
    host
      .querySelectorAll("[data-night]")
      .forEach((b) => (b.onclick = () => start(+b.dataset.night)));
    $("resumeReading").onclick = () =>
      start(save.bookmark?.index ?? save.index, save.bookmark?.page ?? 0);
  }
  function start(n, p = 0) {
    clear();
    i = n;
    d = duets[i];
    const a = annals[i];
    stage = trailStage("voices", themes[i], 20);
    stage.lower = 1.23;
    participants = [
      stage.person(d[1], 7, 0, 1, 3.19),
      stage.person(d[4], 13, 0, -1, 3.19),
    ];
    host.className = "inRoad";
    deck = [
      [d[2], d[3], "Сценический монолог · " + chapters[i].source],
      [d[5], d[6], "Сценический монолог · " + chapters[i].source],
      [
        "Обсудить вместе",
        d[7],
        "Здесь нет правильного ответа. Сравните мотивы героев или откройте подробный пересказ.",
      ],
      ...a.body.split("|").map((s) => [a.title, s, a.source]),
      [a.branch, a.more, a.source],
      [extras[i][0], extras[i][2], extras[i][3]],
      ...branches.filter((b) => b[3] === i + 1).map((b) => b.slice(0, 3)),
      ...records
        .filter((r) => r[0] === i + 1)
        .map((r) => [r[2], r[3] + " " + r[8], r[9]]),
      ["Дальше по нити", bridges[i], a.source],
    ];
    show(clamp(p, 0, deck.length - 1));
  }
  let readId = 0;
  function narrate() {
    const token = ++readId;
    speechStop();
    reading = false;
    if (!window.speechSynthesis) {
      $("narrate").textContent = "Озвучка недоступна";
      return;
    }
    const localVoice = russianVoices()[0];
    if (!localVoice && !navigator.onLine) {
      $("narrate").textContent = "Нет голоса ru-RU";
      return;
    }
    const parts = deck[page][1].match(/[^.!?…]+[.!?…]*/g) || [];
    function next() {
      if (token !== readId || !stage) return;
      if (!parts.length) {
        reading = false;
        $("narrate").textContent = "Читать вслух";
        return;
      }
      const line = new SpeechSynthesisUtterance(parts.shift().trim());
      line.lang = "ru-RU";
      if (localVoice) line.voice = localVoice;
      line.rate = 0.94;
      line.onend = next;
      line.onerror = () => {
        if (token === readId && stage) {
          reading = false;
          $("narrate").textContent = "Проверить голос ru-RU";
        }
      };
      reading = true;
      $("narrate").textContent = "Остановить";
      speechSynthesis.speak(line);
    }
    next();
  }
  function show(n) {
    ++readId;
    speechStop();
    reading = false;
    page = n;
    since = t;
    focused = n < 2 ? n : -1;
    save.bookmark = { index: i, page: n };
    write();
    const [title, body, src] = deck[n],
      last = n === deck.length - 1;
    host.innerHTML = `<button class="roadExit" onclick="hearth.list()">‹　12 вечеров</button>
 <div id="rTop"><small>Вечер ${group(i) + 1}　·　Глава ${roman(i)}</small><strong>${d[0]}</strong></div>
 <button class="voiceExit" onclick="roads.close()">Вернуться　×</button>
 <div class="voiceBox"><div class="voiceTabs"><button data-speaker="0">${d[2]}</button><button data-speaker="1">${d[5]}</button><button data-speaker="2">Обсудить</button><button data-speaker="3">Разобраться</button><button id="narrate">Читать вслух</button></div>
 <div class="voiceBody"><h3>${title}</h3><p>${body}</p><small>${src}</small></div>
 <div class="voiceFoot"><button id="prevVoice" ${n === 0 ? "disabled" : ""}>‹　Назад</button><span>${n + 1} / ${deck.length}　·　${chapters[i].title}</span><button class="primary" id="nextVoice">${last ? "К вечерам" : n === 0 ? "Другой взгляд" : n === 1 ? "Обсудить" : n === 2 ? "К пересказу" : "Дальше"}　›</button></div></div>`;
    for (const b of host.querySelectorAll("[data-speaker]")) {
      b.classList.toggle("active", +b.dataset.speaker === Math.min(3, n));
      b.onclick = () => show(+b.dataset.speaker);
    }
    $("narrate").onclick = () => {
      if (reading) {
        ++readId;
        speechStop();
        reading = false;
        $("narrate").textContent = "Читать вслух";
      } else narrate();
    };
    $("prevVoice").onclick = () => show(n - 1);
    $("nextVoice").onclick = () => (last ? list() : show(n + 1));
  }
  function frame() {
    if (!stage) return;
    const age = t - since;
    if (page < 2 && age > 1.5 && !(seen()[i] & (1 << page))) {
      seen()[i] = (seen()[i] || 0) | (1 << page);
      write();
    }
    participants.forEach((p, k) => {
      const speaking =
        focused === k && (reading || age < deck[page][1].length / 12);
      p.a.monologue = speaking;
      p.gesture = speaking ? 0.48 + 0.39 * Math.sin(age * 2.8 + k) : 0;
      p.dir = (k ? -1 : 1) * (speaking ? 0.44 : 0.9);
      p.z = speaking ? 0.35 * Math.sin(Math.min(age * 3, Math.PI / 2)) : 0;
    });
    stage.render(
      8.66 + (focused === 0 ? -0.55 : focused === 1 ? 0.55 : 0),
      true,
    );
    c.clearRect(0, 0, W, H);
  }
  function key(k) {
    if (k === "Escape") return stage ? list() : roads.close();
    if (!stage) {
      if (k === "Enter")
        document.activeElement?.closest("#roads button")?.click();
      return;
    }
    if (["Enter", "Space", "ArrowRight", "KeyE"].includes(k))
      $("nextVoice").click();
    if (k === "ArrowLeft") $("prevVoice").click();
    if (/^Digit[1-4]$/.test(k)) show(+k.at(-1) - 1);
  }
  return {
    clear,
    start,
    frame,
    list,
    key,
    get page() {
      return page;
    },
    get count() {
      return deck.length;
    },
    get reading() {
      return reading;
    },
  };
})();
