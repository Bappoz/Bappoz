/** Cada frase do "Sobre mim" vira o mural. Sem imagem, os azulejos mostram o próprio desenho. */
export const about: { id: string; image?: string; links?: { label: string; href: string }[] }[] = [
  { id: "home" },
  { id: "unb", image: "art/mural/unb.webp" },
  {
    id: "dbs",
    image: "art/mural/dbs.webp",
    links: [{ label: "dbsweb.com.br", href: "https://dbsweb.com.br" }],
  },
  {
    id: "mlh",
    image: "art/mural/mlh.webp",
    links: [{ label: "Nexo", href: "https://github.com/Hacktown-BSB/Nexo" }],
  },
  {
    id: "rust",
    image: "art/mural/rust.webp",
    links: [
      { label: "Crusty", href: "https://github.com/Bappoz/Crusty" },
      { label: "Colibri", href: "https://bappoz.github.io/Colibri/" },
    ],
  },
];
/** Azulejo e giro (em quartos de volta) de cada casa do mural, linha a linha. */
export const tiles: [name: "quarto" | "faixa" | "meia" | "amarelo", turn: number][] = [
  ["quarto", 0], ["faixa", 1], ["meia", 2], ["quarto", 3], ["faixa", 0],
  ["faixa", 3], ["quarto", 2], ["amarelo", 0], ["meia", 1], ["quarto", 1],
  ["meia", 0], ["faixa", 2], ["quarto", 1], ["faixa", 0], ["meia", 3],
  ["quarto", 2], ["amarelo", 2], ["faixa", 1], ["quarto", 0], ["faixa", 2],
];
