import { readFileSync, writeFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
const read = (f) => readFileSync(f, "utf8");
const {
  dramas,
  regions,
  annals,
  extras,
  chapters,
  eras,
  fates, fateCycles, fateFor, nightTales, pantheon, afterStories, afterPortrait, afterName, afterChaptersFor,
  bridges,
  names,
  fullStory,
  branches,
  dialogueOf,
  forks,
  duets,
  records,
  paths,
  readerReview,
  lineName,
} = runInNewContext(
  read("story.js") +
    "\n" +
    read("myths.js") +
    "\n" +
    read("remembrance.js") +
    "\n" +
    read("voyage.js") +
    "\n" +
    read("dramas.js") +
    "\n" +
    read("epochs.js") +
    "\n" +
    read("scrolls.js") + "\n" +
    read("atlas.js") +
    "\n" +
    read("forks.js") +
    "\n" +
    read("voices.js") +
    "\n" +
    read("genealogy.js") + "\n" +
    read("pantheon.js") + "\n" +
    read("aftermaths.js") + "\n" +
    read("fates.js") + "\n" +
    read("nights.js") + "\n" +
    read("regions.js") +
    ";({fates,fateCycles,fateFor,dramas,regions,forks,duets,records:atlasEntries(),paths,annals,extras,chapters,eras,nightTales,pantheon,afterStories,afterPortrait,afterName,afterChaptersFor,bridges,names,fullStory,branches,dialogueOf,readerReview,lineName})",
);
const assets = {};
const file = (id) => {
  if (!assets[id])
    assets[id] =
      "data:image/webp;base64," +
      readFileSync("assets/" + id + ".webp").toString("base64");
  return id;
};
let art = [
  "origin",
  "cosmos",
  "crete",
  "hollows",
  "olympus",
  "olympus",
  "fields",
  "fields",
  "hades",
  "forest",
  "forest",
  "argos",
  "labyrinth",
  "court",
  "olympus",
  "troy",
  "troy",
  "hades",
  "sea",
  "court",
];
let image = (id, alt, cls = "") =>
  '<img class="' + cls + '" data-src="' + file(id) + '" alt="' + alt + '">';
function inBook(i) {
  const a = dramas.all[i];
  const art = image("memory-" + a.id.slice(0, -1), a.title);
  return `<figure class="inBook"><div class="sheet q${i % 4}">${art}</div><figcaption><h3>${a.title}</h3>${a.body}<p>${a.echo.reason}</p><small>${a.source}</small></figcaption>${a.questions.map(([q, name, text]) => `<details><summary>${q}</summary><b>${name}</b>　${text}</details>`).join("")}</figure>`;
}
const links = chapters
  .map(
    (ch, i) =>
      '<a href="#ch' +
      (i + 1) +
      '"><em>' +
      String(i + 1).padStart(2, "0") +
      "</em>" +
      ch.title +
      "</a>",
  )
  .join("");
const html = `<!doctype html><html lang="ru"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Нити мифов · Книга Эллады</title>
<style>
@font-face{font-family:A;src:url(data:font/woff2;base64,${readFileSync("assets/alegreya-sc-cyrillic-700-normal.woff2").toString("base64")})}
*{box-sizing:border-box}body{margin:0;font:20px/1.66 Georgia,serif;background:#fffaef;color:#322337}main{max-width:850px;margin:auto;padding:0 30px 70px}header{position:relative;background:#16112a;color:#ffedce}header img{width:100%;display:block;max-height:82vh;object-fit:cover}
header div{position:absolute;top:34%;left:7%;text-shadow:0 2px 20px #100a2b}
h1,h2,h3{font:700 2em/1.2 A,Georgia;letter-spacing:.01em;margin:.55em 0}
h1{font-size:clamp(28px,7.4vw,148px);margin:0;letter-spacing:.06em}header small{color:#ffe4a5;font-size:clamp(13px,2.4vw,50px);letter-spacing:.13em}
a{color:#794726;text-decoration-color:#bd9166;text-underline-offset:4px}
h2{font-size:2.45em}h3{font-size:1.44em;color:#803429;margin-top:1.22em}
article{padding-top:38px;margin-top:34px;border-top:1px solid #ccb899;scroll-margin-top:14px}
em{display:inline-block;font:15px Arial;color:#b47337;min-width:33px}
summary,b,nav a{font:700 1.02em/1.25 A,Georgia}
nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 24px}
nav a{text-decoration:none;padding:7px 0;border-bottom:1px solid #decfab}summary{cursor:pointer;color:#813d2b;font-size:1.19em}
.inBook{margin:26px 0;break-inside:avoid}.sheet{width:100%;position:relative;aspect-ratio:16/9;overflow:hidden;border-radius:6px}.sheet img{position:absolute;max-width:none;width:205%;height:205%;left:-1.25%;top:-1.25%}.q1 img,.q3 img{left:-103.75%}.q2 img,.q3 img{top:-103.75%}
.cover{position:relative}.scape{display:block;width:100%;aspect-ratio:2.25;object-fit:cover;border-radius:5px}
.actor{position:absolute;width:30%;height:80%;object-fit:contain;right:10%;bottom:4%;filter:drop-shadow(0 6px 5px #2311245e)}
.references,.related,small,.leads{font:16px/1.7 system-ui;color:#6b5853}.related{display:flex;flex-wrap:wrap;gap:10px}.related a{border:1px solid #c4a67d;padding:5px 9px;text-decoration:none;border-radius:6px}
details{padding:1em 0;border-bottom:1px solid #d5bc98}aside{padding:2px 22px 22px;background:#f3e8d4;margin:25px 0;border-left:4px solid #ba7d43}aside h3{margin-top:12px}
small a{margin-left:10px}.quote{font-size:1.21em;color:#70402a;font-style:italic}
.top{position:fixed;bottom:18px;right:18px;background:#261434;color:#ffdda3;border:1px solid #d99455;border-radius:36px;font:16px system-ui;text-decoration:none;padding:9px 18px}
@media(max-width:650px){main{padding:0 20px 60px}body{font-size:18px}nav{grid-template-columns:1fr}header div{left:4%;top:32%}h2{font-size:1.9em}}
@media print{.top{display:none}article{break-before:page}}
.divine,.storyEnd{display:flow-root;scroll-margin-top:12px;overflow-wrap:anywhere}
.godIcon{width:min(31%,160px);float:left;margin:0 18px 6px 0;border-radius:50%;background:radial-gradient(#925844,#392238)}
.nightRead h3,.storyEnd h3,.divine .related{clear:both}.storyEnd summary{color:#734a24}
@media(max-width:550px){.godIcon{width:118px;float:none;margin:14px auto;display:block}}
</style></head><body><header>${image("cover", "Гея и Эгейское море")}<div><h1>Эллада</h1><small>Нити мифов</small></div></header><main>
<h2>От Хаоса до Итаки</h2><p>Начните с рождения Земли или выберите героя в оглавлении. Ссылки под главами ведут к событиям, которые объясняют друг друга. В конце книги есть <a href="#fates">двадцать судеб</a>, <a href="#nights">двенадцать вечеров</a>, <a href="#endings">развязки всех глав</a>, <a href="#places">девять историй из прогулки</a>, <a href="#who">справочник богов</a> и <a href="#other">указатель преданий</a>.</p>
<p>В этом пересказе встречаются греческие поэмы, гимны и трагедии, позднейшие сборники и римские версии. Они не всегда согласны друг с другом. Поэтому рядом с каждой историей приведены её источники. Главы идут по смысловым связям. Поколения героев могут пересекаться во времени.</p>
<h3 id="menu">Оглавление</h3><nav>${links}</nav>
${chapters
  .map(
    (
      ch,
      i,
    ) => `<article id="ch${i + 1}"><small>Акт ${["I", "II", "III", "IV", "V"][ch.era]} · ${eras[ch.era]}　 ◆　 Глава ${i + 1}</small><h2>${ch.title}</h2><div class="cover">${image(art[i], ch.title, "scape")}${image(ch.guide, names[ch.guide], "actor")}</div>
${[...ch.pre, ...ch.post]
  .filter((a) => a.quote)
  .map(
    (l) =>
      '<p class="quote">«' +
      l.text.replace(/,$/, "…") +
      "»</p><small>" +
      names[l.id] +
      " · " +
      ch.source +
      "</small>",
  )
  .join("")}
${fullStory(i, true)}<aside><h3>${extras[i][0]}</h3>${extras[i][2]}<br><small>${extras[i][3]}</small></aside>
<p class="leads">${ch.note}</p>
${inBook(i)}
${readerReview(i)}
<div class="related">${fates.filter(f=>f.ch===i+1).map(f=>`<a href="#fate-${f.id}">Судьбы · ${f.hero}　↗</a>`).join("")}${regions.map((r, j) => (r.chapters.includes(i + 1) ? `<a href="#region${j}">Дороги Эллады · ${r.name}　↗<br><small>${r.connections[i + 1]}</small></a>` : "")).join("")}</div>
<details class="pair"><summary>Два голоса · ${duets[i][0]}</summary><small>Монологи написаны для игры</small><p><b>${duets[i][2]}</b>　${duets[i][3]}</p><p><b>${duets[i][5]}</b>　${duets[i][6]}</p><aside>${duets[i][7]}</aside></details>
${forks
  .filter((f) => f.ch === i + 1)
  .map(
    (f) =>
      `<details><summary>На перепутье · ${f.title}</summary><p>${f.intro}</p>${f.branches.map((b) => `<h3>${b[0]}</h3><p><b>${b[2]}</b>　${b[6]}</p><p><b>${f.player}</b>　${b[7]}</p><aside>${b[8]}</aside>`).join("")}<small>Авторская сцена · ${f.source}</small></details>`,
  )
  .join("")}
${paths
  .filter((p) => p.chapter === i + 1)
  .map(
    (p) =>
      `<details><summary>Большое путешествие · ${p.title}</summary>${p.legs.map((l) => `<h3>${l[1]}</h3><p>${l[6]}</p><p>${l[7]}</p>`).join("")}<aside>${p.note}<br><small>${p.source}</small></aside><details><summary>${p.quiz[0]}</summary><p>${p.quiz[4]}</p></details></details>`,
  )
  .join("")}
${records
  .filter((r) => r[0] === i + 1)
  .map(
    ([a, b, title, story, q, x, y, z, result, source]) =>
      `<details class="atlas"><summary>Атлас · ${title}</summary><p>${story}</p><details><summary>${q}</summary><p><b>${x}.</b> ${result}</p></details><small>${source}</small><p><a href="#ch${b}">Связь с главой ${b} · ${chapters[b - 1].title}</a></p></details>`,
  )
  .join("")}
<details><summary>Сцены и диалоги игры</summary><small>Реплики персонажей написаны для игры. Дословные фрагменты переводов выделены кавычками. Сказитель пересказывает события.</small>${dialogueOf(
      i,
    )
      .filter((line) => !line.ref)
      .map(
        (line) =>
          "<p><b>" +
          lineName(line) +
          "</b>　" +
          (line.quote ? "«" + line.text.replace(/,$/, "…") + "»" : line.text) +
          "</p>",
      )
      .join("")}</details>
<p>${bridges[i]}</p><details class="storyEnd" id="end-${i+1}"><summary>Развязки · ${afterStories[i].title}</summary>
<p>${afterStories[i].intro}</p>
${afterStories[i].parts.map(([id,title,body,source])=>`<h3>${afterName(id)} · ${title}</h3>${image(afterPortrait(id),afterName(id),"godIcon")}<p>${body}</p><small>${source}</small>`).join("")}
</details></article>`,
  )
  .join("")}
<h2 id="places">Дороги Эллады</h2>
<p>В игре Гермес встречает этих собеседников на одной карте. Места и времена сведены вместе для прогулки. Реплики написаны для игры. Под каждой находкой указан источник предания.</p>
${regions
  .map(
    (
      r,
      j,
    ) => `<details class="region" id="region${j}"><summary>${r.name} · ${r.title}</summary><p><b>${r.speaker}</b>　${r.hello}</p>
${r.sites.map(([, title, , body, ref]) => `<h3>${title}</h3><p>${body}</p><small>${ref}</small>`).join("")}
<aside><h3>${r.speaker}</h3>${r.end}<br><small>${r.source}</small></aside>
<div class="related">${r.chapters.map((n) => `<a href="#ch${n}">${n} · ${chapters[n - 1].title}</a>`).join("")}</div></details>`,
  )
  .join("")}
<h2 id="fates">Судьбы</h2>
<p>Семь цепочек преданий. Реплики персонажей написаны для игры. Номера книг и стихов указаны под развязками.</p>
<nav>${fates.map(f=>`<a href="#fate-${f.id}">${f.hero} · ${f.title}</a>`).join("")}</nav>
${fateCycles.map(([cycle],i)=>`<h3>${cycle}</h3>`+fates.filter(f=>f.cycle===i).map(f=>`
<details class="fateRead" id="fate-${f.id}"><summary>${f.hero} · ${f.title}</summary>
<p>${image(f.art,f.hero,"godIcon")}${f.lead}</p>
<p><b>${f.voice[0]}</b>　${f.voice[1]}</p><p>${f.end}</p><p>${f.echo}</p>
<small>${f.source}</small><div class="related" style="clear:both">${[f.ch,f.to].map(ch=>`<a href="#ch${ch}">${ch} · ${chapters[ch-1].title}</a>`).join("")}</div>
</details>`).join("")).join("")}
<h2 id="nights">Двенадцать вечеров</h2><nav>${nightTales.map(t=>`<a href="#night-${t.i}">${t.i+1} · ${t.title}</a>`).join("")}</nav>
${nightTales.map(t=>`<details class="nightRead" id="night-${t.i}"><summary>${t.title} · ${t.name}</summary>${image(t.art,t.name,"godIcon")}${t.lines.map(x=>`<p>${x}</p>`).join("")}<h3>${t.ending[0]}</h3><p>${t.ending[1]}</p><small>${t.source}</small><h3>${t.echo[0]}</h3><p>${t.echo[1]}</p><small>${t.echo[2]}</small><p><a href="#ch${t.ch}">Глава ${t.ch} · ${chapters[t.ch-1].title}</a></p></details>`).join("")}
<h2 id="endings">Развязки</h2><nav>${afterStories.map((a,i)=>`<a href="#end-${i+1}">${i+1} · ${a.title}</a>`).join("")}</nav>
<h2 id="who">Боги и их знаки</h2>
<nav>${[...pantheon.cards].sort((a,b)=>a.short.localeCompare(b.short,"ru")).map(a=>`<a href="#god-${a.id}">${a.name}</a>`).join("")}</nav>
${pantheon.cards.map(a=>`<details class="divine" id="god-${a.id}"><summary>${a.name} · ${a.role}</summary>
<p>${image(a.portrait,a.short,"godIcon")}${a.story}</p>
${a.note?`<p>${a.note}</p>`:""}
${a.question?`<p><b>${a.question}</b> ${a.answer}</p>`:""}
<small>${a.source}</small><p class="related">${fateFor(a.id)?`<a href="#fate-${fateFor(a.id).id}">Судьбы · ${fateFor(a.id).title}</a>`:""}<a href="#ch${a.chapter+1}">${chapters[a.chapter].title}</a>${afterChaptersFor(a).map(i=>`<a href="#end-${i+1}">${afterStories[i].title}</a>`).join("")}${a.other.map(id=>`<a href="#god-${id}">${pantheon.by[id].short}</a>`).join("")}</p></details>`).join("")}
<h2 id="other">Указатель преданий</h2><nav>${[
  ...regions.flatMap((r, j) =>
    r.sites.map((a) => [r.name + " · " + a[1], "region" + j]),
  ),
  ...fates.map(f=>[f.hero+" · "+f.title,"fate-"+f.id]),
  ...records.slice(0,records.length-fates.length).map((a) => [a[2], a[0]]),
  ...paths.map((p) => [p.title, p.chapter]),
  ...branches.map((a) => [a[0], a[3]]),
  ...extras.map((a, i) => [a[0], i + 1]),
]
  .sort((a, b) => a[0].localeCompare(b[0], "ru"))
  .map(
    ([name, n]) =>
      '<a href="#' +
      (typeof n === "number" ? "ch" + n : n) +
      '">' +
      name +
      "</a>",
  )
  .join("")}</nav>
<p class="leads">Цитаты даны в переводах В. Вересаева, Н. Гнедича и В. Жуковского. Указания на тексты находятся в главах. Для открытия внешних ссылок нужен интернет. В самой книге можно читать и переходить между главами без сети.</p>
</main><a class="top" href="#menu">↑ К главам</a><script>function openPlace(){const el=document.getElementById(location.hash.slice(1));if(el?.matches("details.region,details.divine,details.storyEnd,details.nightRead,details.fateRead")){el.open=true;el.scrollIntoView()}}addEventListener("hashchange",openPlace);addEventListener("load",openPlace);const pictures=${JSON.stringify(assets)};for(let img of document.images)img.src=pictures[img.dataset.src]</script><template>${read("assets/alegreya-sc-license.txt")}</template></body></html>`;
writeFileSync("Книга Эллады.html", html);
