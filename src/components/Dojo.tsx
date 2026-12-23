import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { asset } from "../lib/utils";
import { experiments } from "../data/experiments";

function Fight({ generation, wins }: { generation: number; wins: number }) {
  const { t, i18n } = useTranslation();
  const reduced = useReducedMotion();
  const video = useRef<HTMLVideoElement>(null);
  // roda só enquanto está na tela; quem pede menos movimento dá o play
  useEffect(() => {
    const el = video.current;
    if (!el || reduced) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.35 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced]);
  return (
    <figure>
      <video
        ref={video}
        src={asset(`media/dojo-${generation}.mp4`)}
        poster={asset(`media/dojo-${generation}.webp`)}
        width={560}
        height={560}
        controls
        muted
        loop
        playsInline
        preload="none"
        aria-label={t(`lab.dojoVideo_${generation}`)}
      />
      <figcaption>
        <strong>{t(`lab.dojoAge_${generation}`)}</strong>
        <span>{t("lab.dojoScore", { wins: wins.toLocaleString(i18n.language) })}</span>
        <meter min={0} max={1000} value={wins} aria-hidden="true" />
      </figcaption>
    </figure>
  );
}

export default function Dojo() {
  return (
    <div className="dojo">
      {experiments.dojo.fights.map((fight) => (
        <Fight key={fight.generation} {...fight} />
      ))}
    </div>
  );
}
