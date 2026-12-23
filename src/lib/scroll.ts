import { useEffect, useState } from "react";
import { useReducedMotion, useScroll, useTransform } from "framer-motion";
import type { MotionValue, UseScrollOptions } from "framer-motion";
import type { RefObject } from "react";

/** Progresso de 0 a 1 de um trecho da página. Com movimento reduzido, fica parado em `still`. */
export function useStretch(
  target: RefObject<HTMLElement>,
  offset: UseScrollOptions["offset"],
  still = 1,
): MotionValue<number> {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target,
    offset,
    layoutEffect: false, // o alvo pode ser um irmão que ainda não montou
  });
  return useTransform(scrollYProgress, (v) => (reduced ? still : v));
}

export function useMedia(query: string) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatch(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);
  return match;
}
