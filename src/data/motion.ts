// Tudo aqui saiu do código dos próprios vídeos: cada PNG é uma parte do personagem ou um plano da cena.
export const outfits = [
  "mineiro",
  "fazendeiro",
  "cientista",
  "detetive",
  "cozinheiro",
  "astronauta",
  "explorador",
  "natal",
] as const;
export type Outfit = (typeof outfits)[number];

export type Clip = { id: string; short: string };

/** Vídeos publicados, do mais novo para o mais antigo; `short` é o código no YouTube. */
export const series: { id: string; channel: string; clips: Clip[] }[] = [
  {
    id: "cavuca",
    channel: "https://www.youtube.com/@CavucaPordentro",
    clips: [
      { id: "panela", short: "UzHS5u2nX1E" },
      { id: "panetone", short: "dn9BzuF0nfE" },
      { id: "elevador", short: "I8Ibaydy7g4" },
      { id: "girassol", short: "LHship909lU" },
      { id: "cadeado", short: "B0yIpbnQzEM" },
      { id: "relogio", short: "fn0u7tRlL6E" },
    ],
  },
  {
    id: "cismundo",
    channel: "https://www.youtube.com/@ocismundo",
    clips: [
      { id: "noel", short: "ch4ThJn8H_4" },
      { id: "beijo", short: "7aT9cRL6DzU" },
      { id: "gps", short: "X3cPqFFEhIQ" },
    ],
  },
];

/** Planos da pradaria, do fundo para a frente, com a profundidade usada na cena original. */
export const planes = [
  { id: "ceu", depth: 0.05 },
  { id: "serra", depth: 0.16 },
  { id: "morros", depth: 0.3 },
  { id: "campo", depth: 0.45 },
  { id: "varal", depth: 0.62 },
  { id: "toca", depth: 1 },
  { id: "capim", depth: 1.5 },
] as const;

/** x em % da tela; y e tamanho em relação à cena; plane = em qual plano o bicho pisa. */
export const cast = [
  { id: "impostor", w: 356, h: 360, x: 9, y: 1235, size: 0.12, plane: "varal", small: false },
  { id: "filhote", w: 235, h: 268, x: 34, y: 1225, size: 0.07, plane: "varal", small: true },
  { id: "prima", w: 259, h: 383, x: 80, y: 1222, size: 0.095, plane: "varal", small: false },
  { id: "carregador", w: 301, h: 317, x: 17, y: 1560, size: 0.19, plane: "toca", small: true },
  { id: "smoking", w: 261, h: 366, x: 34, y: 1470, size: 0.14, plane: "toca", small: false },
  { id: "assistente", w: 267, h: 337, x: 69, y: 1480, size: 0.14, plane: "toca", small: false },
  { id: "porteiro", w: 268, h: 411, x: 86, y: 1575, size: 0.18, plane: "toca", small: true },
] as const;
