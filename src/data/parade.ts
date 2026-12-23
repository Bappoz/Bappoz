// Recortes que atravessam a abertura do laboratório. `y` é a altura em % da cena; `rest` é a posição sem movimento, em vw.
export type Traveler = {
  id: string;
  w: number;
  h: number;
  size: number; // largura em vw
  lane: "sky" | "road" | "ring" | "sea";
  y: number;
  time: number; // segundos para atravessar
  start: number; // ponto do percurso em que começa, de 0 a 1
  back?: boolean; // vai da direita para a esquerda
  front?: boolean;
  rest: number;
};

export const travelers: Traveler[] = [
  { id: "aviao", w: 760, h: 268, size: 30, lane: "sky", y: 9, time: 27, start: 0.62, rest: 58 },
  { id: "helicoptero", w: 680, h: 256, size: 21, lane: "sky", y: 29, time: 36, start: 0.3, back: true, front: true, rest: 74 },
  { id: "drone", w: 560, h: 232, size: 15, lane: "sky", y: 47, time: 23, start: 0.72, rest: 46 },
  { id: "carro", w: 600, h: 316, size: 21, lane: "road", y: 0, time: 17, start: 0.42, rest: 12 },
  { id: "moto", w: 440, h: 232, size: 14, lane: "road", y: 0, time: 12, start: 0.86, rest: 44 },
  { id: "rover", w: 480, h: 343, size: 15, lane: "road", y: 0, time: 48, start: 0.2, back: true, rest: 78 },
  { id: "sumo", w: 460, h: 202, size: 15, lane: "ring", y: 0, time: 21, start: 0.36, rest: 26 },
  { id: "ratinho", w: 420, h: 158, size: 10, lane: "ring", y: 0, time: 21, start: 0.55, rest: 52 },
  { id: "submarino", w: 700, h: 331, size: 22, lane: "sea", y: 0, time: 41, start: 0.45, back: true, rest: 66 },
];
