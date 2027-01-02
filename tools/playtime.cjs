// Usage: TIMINGS=/tmp/hellas-times.json node campaign.cjs
//        node tools/playtime.cjs /tmp/hellas-times.json
// Scenario arithmetic only. No device data or actual player statistics.
const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
const raw = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
assert.equal(raw.length, 20);
const scripts =
  "story myths remembrance voyage dramas epochs scrolls atlas forks voices genealogy pantheon aftermaths nights fates regions".split(
    " ",
  );
const data = vm.runInNewContext(
  scripts.map((k) => fs.readFileSync(k + ".js", "utf8")).join("\n") +
    ";({atlas:atlasEntries(),duets,paths,forks,afterStories,nightTales,fates,pantheon,regions})",
);
const sum = (f) => raw.reduce((n, r) => n + r[f], 0);
const seen = new Set();
function words(strings) {
  let n = 0;
  for (const text of strings.flat(Infinity)) {
    if (!text) continue;
    const s = text
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
    if (seen.has(s)) continue;
    seen.add(s);
    n += (s.match(/[а-яёa-z]+/gi) || []).length;
  }
  return n;
}
const parts = {
  voices: words(data.duets.map((d) => [d[3], d[6]])),
  paths: words(data.paths.map((p) => p.legs.map((l) => [l[6], l[7]]))),
  dilemmas: words(
    data.forks.map((f) => [f.intro, f.branches.map((b) => b.slice(6, 9))]),
  ),
  regions: words(data.regions.map((r) => r.sites.map((s) => s[3]))),
  fates: words(data.fates.map(f => [f.lead,f.voice[1],f.end,f.echo])),
  nights: words(data.nightTales.map((t) => [t.lines, t.ending[1], t.echo[1]])),
  endings: words(
    data.afterStories.map((a) => [a.intro, a.parts.map((p) => p[2])]),
  ),
};
const extra = Object.values(parts).reduce((x, y) => x + y, 0);
const references = {
  atlas: words(data.atlas.slice(0, 179).map((r) => [r[3], r[8]])),
  pantheon: words(data.pantheon.cards.map((c) => [c.story, c.note, c.answer])),
};
const core = sum("words"),
  movie = sum("film"),
  field = sum("field");
console.log({ core, movie, field, parts, extra, references });
for (const wpm of [100, 120, 160, 200]) {
  const min = (n) => +(n / wpm + movie / 60).toFixed(1);
  const campaign = min(core),
    extended = min(core + extra),
    all = min(core + extra + references.atlas + references.pantheon);
  console.log({
    wpm,
    campaign,
    extended,
    all,
    otherMinutesForSixHourExtendedRoute: Math.round(360 - extended),
  });
}
