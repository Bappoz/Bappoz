// GitHub renders SVG as an isolated image, so the artwork travels inline.
import { readFile, writeFile } from "node:fs/promises";
const art = (await readFile("public/studio.webp")).toString("base64");
const stars = Array.from(
  { length: 26 },
  (_, i) =>
    `<path transform="translate(${(i * 197 + 37) % 810} ${(i * 27 + 20) % 132})" style="animation-delay:-${i * 0.63}s" d="M-1-4h2v3h3v2H1v3h-2V1h-3v-2h3z"/>`,
).join("");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 480" width="960" height="480" role="img" aria-label="Lucas Zanetti, AI engineer at DBS Web, Brasília">
<style>
text {font-family:system-ui,sans-serif;fill:#fff1da}
.small {font: bold 20px monospace;fill:#ffb278}
@media(prefers-reduced-motion:no-preference){
.stars path{animation:twinkle 3s ease-in-out infinite alternate}
.comet{animation:fly 8s linear infinite}
.cursor{animation:blink 1.2s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
@keyframes twinkle{from{opacity:.08}to{opacity:.9}}
@keyframes fly{0%{opacity:0}3%{opacity:1}14%,100%{opacity:0;transform:translate(-235px,120px)}}
}
</style>
<defs><clipPath id="frame"><rect width="960" height="480" rx="20"/></clipPath></defs>
<g clip-path="url(#frame)">
<image href="data:image/webp;base64,${art}" width="960" height="480"/>
<g class="stars" fill="#fff6e0">${stars}</g>
<path class="comet" d="M710 23l84-42-78 44z" opacity="0" fill="#fff"/>
<text x="42" y="125" class="small">@bappoz</text><path class="cursor" fill="#ffb278" d="M137 126h12v3h-12z"/>
<g font-weight="750" font-size="83" letter-spacing="-5">
<text x="38" y="215">Lucas</text>
<text x="38" y="289">Zanetti<tspan fill="#ffb278">.</tspan></text>
</g>
<text x="43" y="345" font-size="23" font-weight="600">AI Engineer · DBS Web</text>
<text x="43" y="381" font-size="21">Brasília, Brazil</text>
</g></svg>`;
await writeFile("assets/studio.svg", svg + "\n");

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
