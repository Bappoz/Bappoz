import tapeData from "./tape.json";

export type Family = "claude" | "codex" | "gemini";
export type Cord = { from: string; to: string; family: Family };
export type StepId = "route" | "build" | "prove" | "review" | "learn";
/** Linha de terminal: comando, saída, aprovação ou reprovação. */
export type Line = [pane: PaneId, kind: "cmd" | "out" | "ok" | "bad", text: string];
export type PaneId = "lead" | "maker" | "second" | "review";
export interface Pane {
  id: PaneId;
  role: string; // nome do papel no Aegis
  model: string;
  family: Family;
}
export interface Step {
  id: StepId;
  text: string; // variante do texto em desk.steps.<id>
  cords?: Cord[];
  proofs?: boolean;
  lines: Line[];
}
export interface Run {
  panes: Pane[];
  steps: Step[];
  maker: { jack: string; family: Family };
}

export const families: Family[] = ["claude", "codex", "gemini"];
export const roles = [
  "quick",
  "software",
  "web",
  "design",
  "image",
  "motion",
  "video",
  "ai",
  "data",
  "infra",
  "security",
  "research",
];
export const requests = ["page", "bug", "video", "typo"] as const;
export type RequestId = (typeof requests)[number];

/**
 * Medido nos registros locais em 22/12/2026: sessões e horas de atividade de agentes nos 30 dias
 * anteriores (pausas de mais de 5 minutos não contam) e recibos de `aegis gate` que terminaram.
 */
export const scale = { sessions: 931, hours: 346, gates: 338, failed: 24 };

/** Um dia real, 16/12/2026: [minuto de início, duração em minutos, trilha, 0 Claude | 1 Codex]. */
export const tape = tapeData as [number, number, number, number][];

const lead: Pane = { id: "lead", role: "Overseer", model: "Claude Opus 5.6", family: "claude" };
const argus: Pane = { id: "review", role: "Argus", model: "Gemini 4 Neon", family: "gemini" };
const cerberus: Pane = { id: "review", role: "Cerberus", model: "GPT-6.3 Astra", family: "codex" };
const forge: Pane = { id: "maker", role: "Forge", model: "Claude Sonnet 5.6", family: "claude" };

/**
 * O caminho de um pedido. Papéis, modelos, revisor e rigor são os que `aegis route` e
 * `aegis flow plan` devolvem para cada combinação; arquivos e testes são exemplos.
 */
export function plan(id: RequestId, touches: boolean, production: boolean): Run {
  const high = touches || production;
  const flags = (touches ? " --touches auth" : "") + (production ? " --stage production" : "");
  const reviewer = high ? cerberus : argus;
  const checks = high ? "strict" : "targeted";
  const gate: Line[] = [
    ["lead", "cmd", `aegis gate quality --environment local${production ? " --fresh" : ""}`],
  ];
  const cross = (from: string): Cord => ({ from, to: reviewer.family, family: reviewer.family });
  const learn = (task: string, retries: number): Step => ({
    id: "learn",
    text: "text",
    cords: [
      {
        from: id === "typo" && !high ? "quick" : reviewer.family,
        to: "memory",
        family: id === "typo" && !high ? "codex" : reviewer.family,
      },
    ],
    lines: [
      ["lead", "cmd", `aegis learn record --task ${task} --outcome passed --retries ${retries}`],
      ["lead", "cmd", `aegis memory handoff --task ${task} --evidence gate.json`],
      ["lead", "cmd", "aegis board --status completed --evidence gate.json"],
      ["lead", "ok", "completed"],
    ],
  });

  if (id === "page")
    return {
      maker: { jack: "web", family: "claude" },
      panes: [
        lead,
        { id: "maker", role: "Artificer", model: "Claude Opus 5.6", family: "claude" },
        { id: "second", role: "Atelier", model: "Claude Sonnet 5.6", family: "claude" },
        reviewer,
      ],
      steps: [
        {
          id: "route",
          text: high ? "high" : "text",
          lines: [
            ["lead", "cmd", `aegis flow plan --branches design,web${flags}`],
            ["lead", "out", "design   design-director  claude opus"],
            ["lead", "out", "web      web-builder      claude sonnet"],
            ["lead", "out", `review   ${high ? "revisor-producao  codex" : "revisor-gemini  gemini"}`],
            ["lead", "out", `checks   ${checks}`],
          ],
        },
        {
          id: "build",
          text: "parallel",
          cords: [
            { from: "in", to: "design", family: "claude" },
            { from: "in", to: "web", family: "claude" },
          ],
          lines: [
            ["lead", "cmd", "aegis capacity"],
            ["lead", "out", "available_gib 15.5  action admit"],
            ["lead", "cmd", "aegis dispatch --role design-director --owns docs/page"],
            ["maker", "out", "worktree page-design"],
            ["maker", "out", "+ docs/page/direction.md"],
            ["lead", "cmd", "aegis dispatch --role web-builder --owns src/page"],
            ["second", "out", "worktree page-web"],
            ["second", "out", "+ src/page/Page.tsx"],
            ["second", "out", "+ src/page/page.css"],
          ],
        },
        {
          id: "prove",
          text: "text",
          proofs: true,
          lines: [
            ...gate,
            ["second", "ok", "tsc && vite build"],
            ["second", "ok", "playwright 360 768 1366 1920"],
            ["second", "bad", "360 px: horizontal overflow 14 px"],
            ["second", "out", "~ src/page/page.css"],
            ["second", "ok", "playwright 360 768 1366 1920"],
            ["lead", "ok", "exit_code 0  fresh true"],
          ],
        },
        {
          id: "review",
          text: "text",
          cords: [cross("web")],
          lines: [
            ["review", "cmd", "git diff main...page"],
            ["review", "bad", "major: button contrast 3.1:1"],
            ["second", "out", "~ src/page/page.css"],
            ["second", "ok", "contrast 7.4:1"],
            ["review", "cmd", "git diff --stat HEAD~1"],
            ["review", "ok", "accepted"],
          ],
        },
        learn("page", 1),
      ],
    };

  if (id === "video")
    return {
      maker: { jack: "video", family: "claude" },
      panes: [
        lead,
        { id: "maker", role: "Canvas", model: "GPT-6.1 Terra", family: "codex" },
        { id: "second", role: "Cineast", model: "Claude Opus 5.6", family: "claude" },
        reviewer,
      ],
      steps: [
        {
          id: "route",
          text: high ? "high" : "text",
          lines: [
            ["lead", "cmd", `aegis flow plan --branches image,video${flags}`],
            ["lead", "out", "image    image-director   codex terra"],
            ["lead", "out", "video    video-director   claude opus"],
            ["lead", "out", `review   ${high ? "revisor-producao  codex" : "revisor-gemini  gemini"}`],
            ["lead", "out", `checks   ${checks}`],
          ],
        },
        {
          id: "build",
          text: "contract",
          cords: [
            { from: "in", to: "image", family: "codex" },
            { from: "image", to: "video", family: "claude" },
          ],
          lines: [
            ["lead", "cmd", "aegis dispatch --role image-director --owns assets"],
            ["maker", "out", "+ assets/plano-1.png"],
            ["maker", "out", "+ assets/plano-2.png"],
            ["maker", "ok", "alpha, size, license"],
            ["lead", "cmd", "aegis dispatch --role video-director --owns film"],
            ["second", "out", "+ film/timeline.ts"],
            ["second", "out", "render 1080x1920 30 fps"],
          ],
        },
        {
          id: "prove",
          text: "film",
          proofs: true,
          lines: [
            ...gate,
            ["second", "cmd", "ffprobe film.mp4"],
            ["second", "ok", "h264 1080x1920 30 fps"],
            ["second", "bad", "00:07 caption outside safe area"],
            ["second", "out", "~ film/timeline.ts"],
            ["second", "ok", "12 key frames checked"],
            ["lead", "ok", "exit_code 0  fresh true"],
          ],
        },
        {
          id: "review",
          text: "text",
          cords: [cross("video")],
          lines: [
            ["review", "cmd", "ffmpeg -i film.mp4 frames/%03d.png"],
            ["review", "bad", "minor: cut at 00:12 breaks rhythm"],
            ["second", "out", "~ film/timeline.ts"],
            ["review", "ok", "accepted"],
          ],
        },
        learn("film", 1),
      ],
    };

  if (id === "bug")
    return {
      maker: { jack: "software", family: "claude" },
      panes: [lead, forge, reviewer],
      steps: [
        {
          id: "route",
          text: high ? "high" : "text",
          lines: [
            ["lead", "cmd", `aegis route --kind bug --risk medium${flags}`],
            ["lead", "out", `risk         ${high ? "high" : "medium"}`],
            ["lead", "out", "role         implementador  claude sonnet"],
            ["lead", "out", `review_role  ${high ? "revisor-producao  codex astra" : "revisor-gemini"}`],
            ["lead", "out", "max_rounds   2"],
            ["lead", "out", `checks       ${checks}`],
          ],
        },
        {
          id: "build",
          text: "test",
          cords: [{ from: "in", to: "software", family: "claude" }],
          lines: [
            ["lead", "cmd", "aegis memory packet --query login --kind bug"],
            ["lead", "out", "2 notes"],
            ["lead", "cmd", "aegis dispatch --role implementador --owns src/login"],
            ["maker", "out", "worktree fix-login"],
            ["maker", "out", "+ tests/login.test.ts"],
            ["maker", "bad", "FAIL keeps the session after refresh"],
            ["maker", "out", "~ src/login/session.ts"],
            ["maker", "ok", "PASS keeps the session after refresh"],
          ],
        },
        {
          id: "prove",
          text: "text",
          proofs: true,
          lines: [
            ...gate,
            ["maker", "ok", "typecheck"],
            ["maker", "ok", "all tests"],
            ["maker", "ok", "login checked in the browser"],
            ["lead", "ok", "exit_code 0  fresh true"],
          ],
        },
        {
          id: "review",
          text: high ? "strict" : "text",
          cords: [cross("software")],
          lines: [
            ["review", "cmd", "git diff main...fix-login"],
            ["review", "bad", "blocker: old token still valid"],
            ["maker", "out", "+ tests/token.test.ts"],
            ["maker", "ok", "PASS old token is rejected"],
            ["review", "cmd", "git diff --stat HEAD~1"],
            ["review", "ok", "accepted"],
          ],
        },
        learn("fix-login", 1),
      ],
    };

  // Um texto trocado: barato por padrão, mas o risco muda até quem escreve.
  const jack = high ? "software" : "quick";
  const writer: Pane = high
    ? forge
    : { id: "maker", role: "Gear", model: "GPT-6 Luna", family: "codex" };
  return {
    maker: { jack, family: writer.family },
    panes: high ? [lead, writer, reviewer] : [lead, writer],
    steps: [
      {
        id: "route",
        text: high ? "high" : "low",
        lines: [
          ["lead", "cmd", `aegis route --kind mechanical --risk low${flags}`],
          ["lead", "out", `risk    ${high ? "high" : "low"}`],
          ["lead", "out", `role    ${high ? "implementador  claude sonnet" : "mecanico  codex luna"}`],
          ["lead", "out", `checks  ${checks}`],
        ],
      },
      {
        id: "build",
        text: "text",
        cords: [{ from: "in", to: jack, family: writer.family }],
        lines: [
          ["lead", "cmd", `aegis dispatch --role ${high ? "implementador" : "mecanico"} --owns src/i18n`],
          ["maker", "out", "~ src/i18n/pt.json"],
          ["maker", "out", "~ src/i18n/en.json"],
        ],
      },
      {
        id: "prove",
        text: "text",
        proofs: true,
        lines: [
          ...gate,
          ["maker", "ok", "tsc && vite build"],
          ["maker", "ok", "same keys in pt and en"],
          ["lead", "ok", "exit_code 0  fresh true"],
        ],
      },
      high
        ? {
            id: "review",
            text: "text",
            cords: [cross(jack)],
            lines: [
              ["review", "cmd", "git diff main...typo"],
              ["review", "ok", "accepted"],
            ],
          }
        : {
            id: "review",
            text: "skip",
            lines: [["lead", "out", "low risk + green gate: no reviewer"]],
          },
      learn("typo", 0),
    ],
  };
}
