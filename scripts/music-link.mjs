// Keep GitHub's image proxy away from Render errors during auth or deploy outages.
// Only switch between known URLs. No provider content is written to the repo.
import { readFile, writeFile } from "node:fs/promises";
const base = "https://spotify-now-playing-m4yj.onrender.com";
const endpoint = base + "/api/orchestrator?theme=sound";
let available = false;
try {
  const response = await fetch(endpoint, {
    signal: AbortSignal.timeout(45000),
  });
  available =
    response.ok &&
    response.headers.get("content-type")?.startsWith("image/svg+xml") &&
    (await response.text()).includes('viewBox="0 0 778 224"');
} catch {
  /* fall back to the local sleeve */
}
const link = available
  ? base + "/redirect"
  : "https://open.spotify.com/user/bappoz";
const image = available ? endpoint : "./public/listening.svg";
const alt = available
  ? "Spotify · now playing or recent tracks"
  : "Open my Spotify profile";
const current = await readFile("README.md", "utf8");
const next = current.replace(
  /<!-- listening:start -->[\s\S]*?<!-- listening:end -->/,
  `<!-- listening:start -->
<a href="${link}"><img src="${image}" width="100%" alt="${alt}" /></a>
<!-- listening:end -->`,
);
if (next !== current) await writeFile("README.md", next);
console.log(available ? "Sound available" : "Using local sleeve");
