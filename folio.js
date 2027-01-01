"use strict";
// Build the personal edition solely from the unlocked records in the album.
const folio = (() => {
  let entries = [],
    cursor = 0,
    returnTo,
    writing = false;
  const escape = (text) =>
    String(text)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
  function citation(a) {
    if (a.source) return a.source;
    const step = journeys[a.chapter][a.beat];
    if (step.kind === "vault")
      return "Псевдо-Аполлодор, «Мифологическая библиотека», II, 5, 11";
    return insertScenes[step.kind]?.source || chapters[a.chapter].source;
  }
  function words(a) {
    const e = echoes[a.id];
    return (
      '<div class="leafLabel">' +
      escape(album.groupName(a.chapter)) +
      "</div><h2>" +
      escape(a.title) +
      "</h2><p>" +
      escape(a.body) +
      "</p><blockquote><b>" +
      escape(e.name) +
      "</b> " +
      escape(e.speech) +
      "</blockquote><p>" +
      escape(e.reason) +
      "</p>"
    );
  }
  function groups() {
    return entries
      .map((a, i) => (i === 0 || entries[i - 1].chapter !== a.chapter ? i : -1))
      .filter((i) => i >= 0);
  }
  function open() {
    entries = album.collected();
    if (!entries.length) return;
    returnTo = state;
    setState("folio");
    let id = null;
    try {
      id = localStorage.getItem("hellas-leaf");
    } catch {}
    cursor = Math.max(
      0,
      entries.findIndex((e) => e.id === id),
    );
    $("overlay").innerHTML =
      '<div class="folio"><header><button id="leafClose">‹　Назад</button><span>Эллада　·　Книга событий</span><button id="leafSave" class="primary">Сохранить книгу</button></header><div id="leaf"></div><footer><button id="leafPrev">←</button><select id="leafIndex" aria-label="Перейти к главе"></select><span id="leafNumber"></span><button id="leafNext">→</button></footer></div>';
    for (const n of groups())
      $("leafIndex").add(new Option(album.groupName(entries[n].chapter), n));
    $("leafIndex").onchange = (e) => render(+e.target.value);
    $("leafPrev").onclick = () => render(cursor - 1);
    $("leafNext").onclick = () => render(cursor + 1);
    $("leafClose").onclick = close;
    $("leafSave").onclick = download;
    render(cursor);
  }
  function close() {
    if (returnTo === "finish") return ending();
    setState("album");
    album.redraw();
  }
  function render(n) {
    if (n < 0 || n >= entries.length) return;
    const a = entries[(cursor = n)];
    try {
      localStorage.setItem("hellas-leaf", a.id);
    } catch {}
    $("leaf").innerHTML =
      '<div class="folioScene"></div><article>' +
      words(a) +
      "<small>" +
      escape(citation(a)) +
      "<br>Реплика написана для игры.</small></article>";
    $("leaf").firstChild.append(album.art(a));
    $("leafPrev").disabled = !n;
    $("leafNext").disabled = n === entries.length - 1;
    $("leafNumber").textContent = n + 1 + " / " + entries.length;
    $("leafIndex").value = groups()
      .filter((i) => i <= n)
      .at(-1);
  }
  function key(e) {
    if (state !== "folio") return false;
    if (e.code === "Escape") {
      e.preventDefault();
      if (!e.repeat) close();
    } else if (
      e.target.tagName !== "SELECT" &&
      ["ArrowRight", "ArrowLeft"].includes(e.code)
    ) {
      e.preventDefault();
      render(cursor + (e.code === "ArrowRight" ? 1 : -1));
    }
    return true;
  }
  // A partial collection must never include the unseen corners of a contact sheet.
  async function picture(a) {
    const url = album.asset(a);
    if (!a.id.match(/[0-3]$/) && url.startsWith("data:")) return url;
    const img = new Image();
    img.src = url;
    await img.decode();
    const i = +a.id.at(-1),
      tile = Number.isInteger(i),
      w = img.naturalWidth / (tile ? 2 : 1),
      h = img.naturalHeight / (tile ? 2 : 1);
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const pad = tile ? 0.013 : 0;
    c.getContext("2d").drawImage(
      img,
      tile ? w * ((i % 2) + pad) : 0,
      tile ? h * ((i >> 1) + pad) : 0,
      w * (1 - 2 * pad),
      h * (1 - 2 * pad),
      0,
      0,
      w,
      h,
    );
    return c.toDataURL("image/jpeg", 0.93);
  }
  const style = `
 *{box-sizing:border-box}body{margin:0;background:#201828;color:#3c2530;font:21px/1.36 Georgia,'Times New Roman',serif}
 main{display:grid;gap:22px;justify-content:center;padding:25px}
 article{position:relative;break-after:page;width:min(100%,740px);min-height:930px;padding:34px 44px 70px;background:#fff4da;outline:1px solid #b5834e;outline-offset:-16px;box-shadow:0 10px 25px #0a061b70}
 article:last-child{break-after:auto}
 img{width:100%;aspect-ratio:16/9;object-fit:cover;display:block;border-radius:3px}
 .leafLabel,footer,b,nav,small{font:600 14px/1.35 Arial,sans-serif;color:#854221}
 .leafLabel{letter-spacing:2px;text-transform:uppercase;margin-top:24px}
 h2{font:700 40px/1.04 Georgia,serif;margin:10px 0 16px}p{margin:12px 0}
 blockquote{font-style:italic;color:#71402a;border-left:3px solid #bc8341;padding-left:18px;margin:19px 0}
 b{display:block;color:#8c381c;margin-bottom:4px}
 footer{position:absolute;bottom:33px;left:44px;right:44px;display:flex;justify-content:space-between;gap:20px;border-top:1px solid #bb9a68;padding-top:10px;font-size:13px}
 a{color:inherit;text-decoration:none}nav{display:grid;gap:5px;font-size:16px}nav a{display:flex;justify-content:space-between;border-bottom:1px dotted #b5834e}
 .cover{text-align:center;padding:0;color:#ffeabd;background:#170e28;outline-color:#d2a76d;outline-offset:-19px}
 .cover img{height:565px;object-fit:cover;mask-image:linear-gradient(black 74%,transparent)}
 h1{font:700 91px/1 Georgia,serif;margin:14px 0 0}
 .cover p{font-size:30px;color:#efba7d;margin:13px}
 .cover small{display:block;margin-top:42px;color:#efc490;letter-spacing:4px;text-transform:uppercase}
 @media screen and (max-width:740px){main{padding:7px;gap:8px}article{min-height:0;padding:24px 24px 100px}footer{left:24px;right:24px}.cover img{height:50vh}.cover{padding-bottom:52px}h1{font-size:64px}h2{font-size:32px}nav{gap:12px}}
 @page{size:740px 944px;margin:0}
 @media print{body{print-color-adjust:exact;-webkit-print-color-adjust:exact}main{display:block;padding:0}article{width:740px;height:943px;margin:0;box-shadow:none}}
 `;
  async function edition(progress = () => {}) {
    const pages = entries.slice(),
      toc = groups()
        .map(
          (n) =>
            '<a href="#leaf' +
            n +
            '">' +
            escape(album.groupName(pages[n].chapter)) +
            "<span>" +
            (n + 1) +
            "</span></a>",
        )
        .join("");
    const front = pages.find((a) => a.id === "gaia") || pages[0];
    const cover = await picture(front);
    const result = [
      '<!DOCTYPE html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Эллада · Книга событий</title><style>' +
        style +
        '</style><main><article class="cover"><img alt="" src="' +
        cover +
        '"><h1>Эллада</h1><p>От Хаоса до Итаки</p><small>Книга событий　·　' +
        pages.length +
        ' из 119</small></article><article id="contents"><h2>Оглавление</h2><p>Здесь собраны открытые вами истории. Сначала идут главы путешествия, затем — родственные предания. Герои говорят словами авторов игры. Источник сюжета указан на каждой странице.</p><nav>' +
        toc +
        "</nav><footer>Эллада · Нити мифов<span>Книга событий</span></footer></article>",
    ];
    for (const [i, a] of pages.entries()) {
      progress(i + 1, pages.length);
      result.push(
        '<article id="leaf' +
          i +
          '"><img alt="' +
          escape(a.title) +
          '" src="' +
          (await picture(a)) +
          '">' +
          words(a) +
          "<footer><span>" +
          escape(citation(a)) +
          '</span><a href="#contents">Оглавление　◆　' +
          (i + 1) +
          "</a></footer></article>",
      );
    }
    return result.join("") + "</main></html>";
  }
  async function download() {
    if (writing) return;
    const btn = $("leafSave");
    btn.disabled = true;
    writing = true;
    try {
      const html = await edition(
        (n, total) => (btn.textContent = "Собираю　" + n + " / " + total),
      );
      const bridge = window.webkit?.messageHandlers?.saveEdition;
      if (bridge) bridge.postMessage(html);
      else {
        const href = URL.createObjectURL(
            new Blob([html], { type: "text/html;charset=utf-8" }),
          ),
          a = document.createElement("a");
        a.href = href;
        a.download = "Эллада — книга событий.html";
        a.click();
        setTimeout(() => URL.revokeObjectURL(href), 60000);
      }
      btn.textContent = "Сохранить книгу";
    } catch {
      btn.textContent = "Повторить сохранение";
    } finally {
      btn.disabled = false;
      writing = false;
    }
  }
  return { open, key };
})();
