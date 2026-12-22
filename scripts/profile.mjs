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
