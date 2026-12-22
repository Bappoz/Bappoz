// One-time design export. Start Vite, then run with Playwright on NODE_PATH.
// Frames come from the site's actual procedural mesh. No runtime dependencies on GitHub.
import { writeFile, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
});
let sheet;
try {
  const p = await browser.newPage();
  await p.goto("http://127.0.0.1:5173/");
  sheet = await p.evaluate(async () => {
    const { createRenderer } = await import("/src/object/render.ts");
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 400;
    const out = document.createElement("canvas");
    out.width = 400;
    out.height = 400 * 30;
    const ctx = out.getContext("2d");
    const renderer = createRenderer(canvas, false);
    for (let i = 0; i < 30; i++) {
      const t = (1 - Math.cos((Math.PI * i) / 29)) / 2;
      renderer.draw(-0.58 + 1.19 * t, 0.76 - 0.31 * t, 0.122 + 0.535 * t);
      ctx.drawImage(canvas, 0, i * 400);
    }
    renderer.dispose();
    return out.toDataURL("image/webp", 0.84);
  });
} finally {
  await browser.close();
}
const wrap = (
  w,
  h,
  content,
) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
<style>text{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif}</style>
${content}</svg>`;
const save = (name, svg) => writeFile("assets/" + name + ".svg", svg + "\n");
const arrow = (x, y) =>
  `<path transform="translate(${x} ${y})" d="M0 14L14 0M0 0H14V14" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
await save(
  "studio",
  wrap(
    960,
    400,
    `
<style>
@media(prefers-reduced-motion:no-preference){.frames{animation:turn 3s steps(29,end) infinite alternate}}
@keyframes turn{from{transform:translateY(0)}to{transform:translateY(-11600px)}}
</style>
<defs>
<linearGradient id="mist" x1=".1" y1=".7" x2="1" y2=".2"><stop stop-color="#f7f8fb"/><stop offset=".64" stop-color="#e7edff"/><stop offset="1" stop-color="#efe6ff"/></linearGradient>
<linearGradient id="iris"><stop stop-color="#2464c8"/><stop offset=".6" stop-color="#6e57d4"/><stop offset="1" stop-color="#a74e98"/></linearGradient>
<radialGradient id="shadow"><stop stop-color="#3a4e88" stop-opacity=".32"/><stop offset="1" stop-color="#526499" stop-opacity="0"/></radialGradient>
</defs>
<rect width="960" height="400" rx="34" fill="url(#mist)"/>
<ellipse cx="733" cy="355" rx="160" ry="32" fill="url(#shadow)"/>
<g font-weight="700" font-size="88" letter-spacing="-5"><text x="50" y="127" fill="#15161b">Lucas</text><text x="50" y="207" fill="url(#iris)">Zanetti</text></g>
<text x="55" y="275" font-size="26" font-weight="600" fill="#21222a">AI Engineer at DBS Web</text>
<text x="55" y="314" font-size="23" fill="#515460">Software Engineering · UnB</text>
<text x="55" y="350" font-size="20" fill="#515460">Brasília, Brazil</text>
<image class="frames" x="520" y="0" width="400" height="12000" href="${sheet}"/>`,
  ),
);
const buttons = [
  [
    "portfolio",
    "Portfolio",
    "#202126",
    "M5 3H1v20h9v-3H4V3zm7 0h13v3L15 20h10v3H11v-3L21 6h-9z",
  ],
  [
    "lab",
    "Lab",
    "#834620",
    "M7 1h12v3h-2v6l8 13H1L9 10V4H7zm5 3v7l-3 5h8l-3-5V4z",
  ],
  [
    "linkedin",
    "LinkedIn",
    "#075bb9",
    "M1 8h5v16H1zM1 1h5v5H1zM9 8h5v2q10-6 10 6v8h-5v-8q0-6-5-2v10H9z",
  ],
  [
    "youtube",
    "YouTube",
    "#bc193d",
    "M0 6Q0 3 5 3H20Q25 3 25 7V19Q25 22 21 22H4Q0 22 0 18ZM10 8V17L18 12.5Z",
  ],
];
for (const [name, label, color, icon] of buttons) {
  await save(
    name,
    wrap(
      232,
      70,
      `<rect x="1" y="1" width="230" height="68" rx="24" fill="${color}"/><path d="${icon}" transform="translate(20 22)" fill="white" fill-rule="evenodd"/><text x="60" y="43" font-size="23" font-weight="600" fill="#fff">${label}</text><g color="white">${arrow(194, 28)}</g>`,
    ),
  );
}
for (const [i, [name, label]] of [
  ["Nexo", "Code intelligence"],
  ["Farol", "Career tools"],
  ["Perceptor", "Mobile robotics"],
].entries()) {
  const art = (await readFile("public/projects/film-" + i + ".webp")).toString(
    "base64",
  );
  await save(
    "work-" + i,
    wrap(
      360,
      398,
      `<defs><clipPath id="r"><rect width="360" height="398" rx="32"/></clipPath>
 <linearGradient id="veil" x2="0" y2="1"><stop stop-color="#000" stop-opacity=".67"/><stop offset=".42" stop-opacity="0"/></linearGradient></defs>
 <g clip-path="url(#r)"><image href="data:image/webp;base64,${art}" width="360" height="398" preserveAspectRatio="xMidYMid slice"/><rect width="360" height="398" fill="url(#veil)"/></g>
 <g fill="white"><text x="26" y="51" font-size="35" font-weight="700" letter-spacing="-1.5">${name}</text><text x="27" y="81" font-size="20">${label}</text>
 <circle cx="310" cy="348" r="25"/></g>${arrow(303, 341)}`,
    ),
  );
}
