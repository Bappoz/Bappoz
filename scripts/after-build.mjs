import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
// GitHub Pages serves this document at unknown paths, retaining the requested URL.
// Vite's absolute /Bappoz/ asset base lets the React 404 screen load at any depth.
await copyFile(
  new URL("../dist/index.html", import.meta.url),
  new URL("../dist/404.html", import.meta.url),
);

await mkdir(new URL("../dist/lab/", import.meta.url), { recursive: true });
const home = await readFile(
  new URL("../dist/index.html", import.meta.url),
  "utf8",
);
const lab = home
  .replaceAll("Software & AI & Data Engineer", "Embedded Systems Lab")
  .replaceAll("Software &amp; AI &amp; Data Engineer", "Embedded Systems Lab")
  .replace(/<!-- home:start -->[\s\S]*?<!-- home:end -->\s*/, "")
  .replace('content="#eef1f0"', 'content="#0c0c0d"');
await writeFile(new URL("../dist/lab/index.html", import.meta.url), lab);
