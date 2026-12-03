// Builds the static site into dist/: Finnish at the root, English under /en/.
// Content: src/content.json (edited in /admin on the live site, see worker/index.mjs).
// Run: npm run build
import { mkdirSync, rmSync, writeFileSync, cpSync, readdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
import { createSite } from "./src/render.mjs";

const OUT = "dist";
const content = JSON.parse(readFileSync("src/content.json", "utf8"));

rmSync(OUT, { recursive: true, force: true });
const write = (file, text) => { const f = `${OUT}/${file}`; mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, text); };
for (const [file, render] of createSite(content)) write(file, render());
cpSync("public", OUT, { recursive: true });
// The admin page, and the menu photos it can pick from
cpSync("admin", `${OUT}/admin`, { recursive: true });
write("admin/photos.json", JSON.stringify(readdirSync("public/img/menu").filter((f) => /\.jpg$/.test(f) && !/-800\.jpg$/.test(f)).map((f) => f.replace(/\.jpg$/, "")).sort()));
console.log("dist/:", readdirSync(OUT, { recursive: true }).filter((f) => f.endsWith(".html") && !f.startsWith("admin")).length, "pages");
