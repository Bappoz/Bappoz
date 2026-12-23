import { useRef, useState, type CSSProperties } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Pause, Play } from "lucide-react";
import { travelers, type Traveler } from "../data/parade";
import { asset } from "../lib/utils";

/** Colagem de papel: máquinas recortadas de revista atravessam a tela, cada uma no seu caminho. */
export default function Parade() {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const scene = useRef<HTMLDivElement>(null);
  const inView = useInView(scene);
  const [paused, setPaused] = useState(false);
  const group = (lane: Traveler["lane"], front = false) =>
    travelers
      .filter((item) => item.lane === lane && Boolean(item.front) === front)
      .map((item) => <Cutout key={item.id} item={item} />);
  return (
    <>
      <div className="parade" ref={scene} data-run={inView && !paused} aria-hidden="true">
        <div className="sky">{group("sky")}</div>
        <div className="sky near">{group("sky", true)}</div>
        <div className="lane road">
          <Strip seed={3} />
          {group("road")}
        </div>
        <div className="lane ring">
          <Strip seed={11} />
          {group("ring")}
        </div>
        <div className="lane sea">
          {group("sea")}
          <Strip seed={23} />
        </div>
      </div>
      {!reduced && (
        <button className="parade-pause" onClick={() => setPaused(!paused)}>
          {paused ? <Play size={16} fill="currentColor" /> : <Pause size={16} fill="currentColor" />}
          {t(paused ? "lab.play" : "lab.pause")}
        </button>
      )}
    </>
  );
}

function Cutout({ item }: { item: Traveler }) {
  return (
    <div
      className="cutout"
      data-back={item.back}
      style={
        {
          "--size": item.size,
          "--time": `${item.time}s`,
          "--start": `${-item.time * item.start}s`,
          "--rest": `${item.rest}vw`,
          top: item.lane === "sky" ? `${item.y}%` : undefined,
        } as CSSProperties
      }
    >
      <img src={asset(`lab/${item.id}.webp`)} width={item.w} height={item.h} alt="" />
    </div>
  );
}

/** Tira de papel colorido com a borda de cima rasgada à mão. */
function Strip({ seed }: { seed: number }) {
  return (
    <>
      <i style={{ clipPath: torn(seed, 0) }} />
      <i style={{ clipPath: torn(seed + 1, 7) }} />
    </>
  );
}

function torn(seed: number, drop: number) {
  let n = seed * 7919;
  const next = () => (n = (n * 16807) % 2147483647) / 2147483647;
  const edge: string[] = [];
  for (let x = 0; x <= 100; x += 0.9 + next() * 0.9) {
    const wave = Math.sin(x / 9 + seed) * 4 + Math.sin(x / 3.1 + seed * 2) * 2;
    edge.push(`${x.toFixed(1)}% ${(12 + drop + wave + next() * 4).toFixed(1)}px`);
  }
  return `polygon(${edge.join(",")},100% 20px,100% 100%,0 100%)`;
}
