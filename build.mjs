import { readFileSync, writeFileSync, readdirSync } from "node:fs";
const read = (path) => readFileSync(path, "utf8");
const embedded = (name) => {
  let type = {
    webp: "image/webp",
    jpg: "image/jpeg",
    mp3: "audio/mpeg",
    mp4: "video/mp4",
    woff2: "font/woff2",
  }[name.split(".").pop()];
  return (
    "data:" +
    type +
    ";base64," +
    readFileSync("assets/" + name).toString("base64")
  );
};
const files = readdirSync("assets").filter((name) =>
  /\.(webp|jpg|mp3|mp4)$/.test(name),
);
const css = read("style.css").replace(/assets\/([\w.-]+)/g, (_, name) =>
  embedded(name),
);
const licenses = readdirSync("assets")
  .filter((name) => name.endsWith("license.txt"))
  .map((name) => read("assets/" + name))
  .join("\n");
const html = read("index.html")
  .replace(/<link rel="stylesheet" href="(hands|variants|arena|pace|pantheon|nights|fates)\.css">/g, (_, name) => "<style>" + read(name + ".css") + "</style>")
  .replace('<link rel="stylesheet" href="laurels.css">', () => "<style>" + read("laurels.css") + "</style>")
  .replace("assets/hero.webp", embedded("hero.webp"))
  .replace(
    '<link rel="stylesheet" href="kinScenes.css">',
    () => "<style>" + read("kinScenes.css") + "</style>",
  )
  .replace(
    '<link rel="stylesheet" href="style.css">',
    () => "<style>" + css + "</style>",
  )
  .replace(
    'const file = name => "assets/" + name',
    () =>
      "const assets=" +
      JSON.stringify(
        Object.fromEntries(files.map((name) => [name, embedded(name)])),
      ) +
      "; const file = name => assets[name]",
  )
  .replace(
    /<script src="(\w+\.js)"><\/script>/g,
    (_, name) => "<script>\n" + read(name) + "\n</script>",
  )
  .replace("__HELLAS_VERSION__", JSON.parse(read("package.json")).version)
  .replace(
    "</body>",
    () =>
      "<template>" + licenses.replaceAll("<", "&lt;") + "</template></body>",
  );
writeFileSync("Эллада.html", html);
