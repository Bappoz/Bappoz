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

export const clips: { id: string; href?: string }[] = [
  { id: "cavuca", href: "https://youtube.com/shorts/LHship909lU" },
  { id: "gps" },
];
