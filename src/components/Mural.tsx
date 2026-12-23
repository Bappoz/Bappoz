import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useInView } from "framer-motion";
import { useTranslation } from "react-i18next";
import { about, tiles } from "../data/about";
import { asset } from "../lib/utils";
import { ExternalLink } from "./Ui";

const COLS = 5;
const ROWS = 4;

/** Mural de azulejos: cada frase que chega ao meio da tela vira as peças e forma outra imagem. */
export default function Mural() {
  const { t } = useTranslation();
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const near = useInView(root, { once: true, margin: "600px" });
  // as duas faces de cada peça; a que está escondida recebe a próxima imagem e a peça gira
  const [wall, setWall] = useState({ step: 0, turns: 0, faces: [0, 0] });
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((entry) => entry.isIntersecting);
        if (!hit) return;
        const step = Number((hit.target as HTMLElement).dataset.step);
        setWall((old) => {
          if (old.step === step) return old;
          const turns = old.turns + 1;
          const faces = [...old.faces];
          faces[turns % 2] = step;
          return { step, turns, faces };
        });
      },
      { rootMargin: "-55% 0px -44% 0px" },
    );
    for (const item of list.current!.children) observer.observe(item);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (near)
      for (const { image } of about) if (image) new Image().src = asset(image);
  }, [near]);
  return (
    <div className="bio" ref={root} data-nav-bg="#8d3417" data-nav-ink="#fff4ea">
      <div className="mural" role="img" aria-label={t(`about.steps.${about[wall.step].id}.alt`)}>
        {tiles.map(([name, turn], i) => {
          const col = i % COLS;
          const row = Math.floor(i / COLS);
          return (
            <div key={i} style={{ "--wave": col + row } as CSSProperties}>
              <div style={{ transform: `rotateY(${wall.turns * 180}deg)` }}>
                {wall.faces.map((step, side) => {
                  const image = about[step].image;
                  return (
                    <i
                      key={side}
                      style={
                        !near
                          ? undefined
                          : image
                            ? {
                                backgroundImage: `url(${asset(image)})`,
                                backgroundSize: `${COLS * 100}% ${ROWS * 100}%`,
                                backgroundPosition: `${(col / (COLS - 1)) * 100}% ${(row / (ROWS - 1)) * 100}%`,
                              }
                            : {
                                backgroundImage: `url(${asset(`art/azulejos/${name}.webp`)})`,
                                rotate: `${turn * 90}deg`,
                              }
                      }
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <ol ref={list}>
        {about.map(({ id, links }, i) => (
          <li key={id} data-step={i} data-on={i === wall.step}>
            <p className="lead">{t(`about.steps.${id}.lead`)}</p>
            <p>{t(`about.steps.${id}.text`)}</p>
            {links && (
              <p className="bio-links">
                {links.map((link) => (
                  <ExternalLink key={link.href} href={link.href} className="out">
                    {link.label}
                  </ExternalLink>
                ))}
              </p>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
