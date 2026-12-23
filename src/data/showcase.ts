// Peças da vitrine: a palavra é o nome do projeto e o objeto ocupa o lugar de uma letra (ou pousa nela).
export interface Piece {
  name: string; // chave em projects.ts
  before: string;
  letter?: string; // letra que o objeto substitui
  after: string;
  art: string;
  width: number;
  height: number;
  em: number; // largura total da palavra, em "em"
  emSpelled?: number; // largura com a letra no lugar do objeto, quando passa da anterior
  size: number; // largura do objeto, em "em" da palavra
  drop: number; // ajuste vertical, em "em"
  float?: boolean; // pousa sobre a palavra em vez de trocar uma letra
  hue: [paper: string, ink: string];
}

export const showcase: Piece[] = [
  {
    name: "Nexo",
    before: "NEX",
    letter: "O",
    after: "",
    art: "nexo",
    em: 4.02,
    width: 640,
    height: 403,
    size: 1.42,
    drop: 0.02,
    hue: ["#f2a5b9", "#5c0b22"],
  },
  {
    name: "Farol",
    before: "FARO",
    letter: "L",
    after: "",
    art: "farol",
    em: 3.98,
    emSpelled: 4.42,
    width: 274,
    height: 889,
    size: 0.44,
    drop: 0.09,
    hue: ["#ffcd00", "#0d3b45"],
  },
  {
    name: "Crusty",
    before: "CR",
    letter: "U",
    after: "STY",
    art: "crusty",
    em: 5.85,
    width: 640,
    height: 344,
    size: 1.34,
    drop: 0.03,
    hue: ["#5c0b22", "#f2a5b9"],
  },
  {
    name: "Colibri",
    before: "COLIBRI",
    after: "",
    art: "colibri",
    em: 6.1,
    width: 640,
    height: 482,
    size: 1.5,
    drop: -0.62,
    float: true,
    hue: ["#dfe9ee", "#1428aa"],
  },
  {
    name: "Perceptor",
    before: "PERCEPT",
    letter: "O",
    after: "R",
    art: "perceptor",
    em: 7.9,
    width: 560,
    height: 567,
    size: 0.86,
    drop: 0.05,
    hue: ["#0c0c0d", "#eef1f0"],
  },
];
