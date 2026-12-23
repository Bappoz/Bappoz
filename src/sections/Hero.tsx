import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { useTranslation } from "react-i18next";
import { projects, type Category } from "../data/projects";
import { asset } from "../lib/utils";

// Cada tinta é uma categoria real de projects.ts; o retrato é a soma das três.
const plates: { src: string; category?: Category; out: [number, number] }[] = [
  { src: "tinta-papel", out: [0, 0] },
  { src: "tinta-amarela", category: "web", out: [0, 1] },
  { src: "tinta-vermelha", category: "ai", out: [-1, 0] },
  { src: "tinta-azul", category: "systems", out: [-2, -1] },
];
const CAP = 0.686; // altura da maiúscula da Archivo
const TOP = 0.157; // vão acima da maiúscula com line-height 1

interface Frame {
  photo: { left: number; top: number; width: number };
  gap: number;
  labels: number[];
  labelTop: number;
  floor: number;
  narrow: boolean;
}

/** Alarga a letra até o limite da fonte e só então mexe no corpo. */
function fit(el: HTMLElement, target: number, size: number, max: number) {
  const width = () => el.offsetWidth;
  el.style.fontSize = `${size}px`;
  let low = 62,
    high = 125;
  for (let i = 0; i < 8; i++) {
    const mid = (low + high) / 2;
    el.style.fontStretch = `${mid}%`;
    if (width() > target) high = mid;
    else low = mid;
  }
  el.style.fontStretch = `${low}%`;
  size = Math.min(max, (size * target) / width());
  el.style.fontSize = `${size}px`;
  return size;
}

export default function Hero() {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLSpanElement>(null);
  const last = useRef<HTMLSpanElement>(null);
  const [frame, setFrame] = useState<Frame>();
  const [open, setOpen] = useState(false);
  const split = useMotionValue(reduced ? 0 : 0.42);
  const { scrollY } = useScroll();
  // enquanto a próxima seção sobe por cima, as tintas se soltam sozinhas
  const leaving = useTransform(scrollY, (y) =>
    reduced ? 0 : y / window.innerHeight,
  );
  const spread = useTransform(() =>
    Math.min(1, Math.max(split.get(), leaving.get() * 1.5)),
  );
  const visibility = useTransform(scrollY, (y) =>
    y > window.innerHeight * 1.1 ? "hidden" : "visible",
  );
  const red = useTransform(spread, [0, 0.35], [1, 0]);
  const labels = useTransform(spread, [0.55, 1], [0, 1]);

  useLayoutEffect(() => {
    let alive = true;
    const layout = () => {
      const box = root.current,
        fitBox = stage.current,
        a = first.current,
        z = last.current;
      if (!alive || !box || !fitBox || !a || !z) return;
      const W = box.clientWidth,
        H = box.clientHeight,
        narrow = W < H * 0.82;
      const k = narrow
        ? Math.min(W / 390, H / 700)
        : Math.min(W / 1440, H / 810);
      const w = W / k,
        h = H / k,
        pad = narrow ? 18 : 56,
        foot = narrow ? 76 : 64;
      fitBox.style.cssText = `width:${w}px;height:${h}px;transform:scale(${k})`;
      box.style.setProperty("--foot", `${foot * k}px`);
      const zSize = fit(
        z,
        w - pad * 2,
        narrow ? 104 : 280,
        narrow ? 150 : Math.min(400, h * 0.42),
      );
      const base = h - foot - (narrow ? 14 : 10),
        top = base - zSize * CAP;
      z.style.left = `${pad}px`;
      z.style.top = `${top - zSize * TOP}px`;
      const redTop = narrow ? 74 : 96;
      const width = narrow
        ? Math.min(620, (top - redTop - 104) * 1.25)
        : Math.min(764, (top - 70) * 1.36);
      const center = narrow
        ? w * 0.52
        : pad + z.offsetWidth - width * 0.25 - (w > 1600 ? 40 : 0);
      const left = center - width * 0.497,
        photoTop = top - width * (narrow ? 0.93 : 0.85);
      const aSize = fit(
        a,
        narrow ? w - pad * 2 : left + width * 0.27 - pad + 30,
        narrow ? 150 : 430,
        narrow ? 170 : Math.min(520, (top - redTop) * 0.98),
      );
      a.style.left = `${pad}px`;
      a.style.top = `${redTop - aSize * TOP}px`;
      const gap = narrow
        ? w * 0.27
        : Math.min(width * 0.72, (center - width * 0.27 - pad) / 2);
      setFrame({
        photo: { left, top: photoTop, width },
        gap,
        narrow,
        labels: narrow
          ? [center - gap - 8, center, center + gap + 8]
          : [center - 2 * gap, center - gap, center],
        labelTop: photoTop + width * (narrow ? 0.13 : 0.18) - (narrow ? 0 : 46),
        floor: h - base,
      });
    };
    void document.fonts.load('900 20px "Archivo Variable"').then(layout);
    const observer = new ResizeObserver(layout);
    if (root.current) observer.observe(root.current);
    return () => {
      alive = false;
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!frame) return;
    if (reduced) {
      split.set(open ? 1 : 0);
      return;
    }
    const control = animate(split, open ? 1 : 0, {
      duration: 1.25,
      ease: [0.7, 0, 0.12, 1],
    });
    return () => control.stop();
  }, [open, reduced, split, Boolean(frame)]);

  return (
    <motion.section
      ref={root}
      id="top"
      className="hero"
      style={{ visibility }}
      data-nav-ink="#1428aa"
      data-nav-bg="#eef1f0"
    >
      <div className="hero-fit" ref={stage} data-ready={Boolean(frame)}>
        <h1 aria-label={`${t("studio.first")} ${t("studio.last")}`}>
          <motion.span
            ref={first}
            className={`first ${frame?.narrow ? "" : "over"}`}
            style={{ opacity: red }}
            aria-hidden="true"
          >
            {t("studio.first").toUpperCase()}
          </motion.span>
          <span ref={last} className="last" aria-hidden="true">
            {t("studio.last").toUpperCase()}
          </span>
        </h1>
        {frame &&
          plates.map((plate) => (
            <Plate key={plate.src} {...{ plate, frame, spread }} />
          ))}
        {frame && (
          <div className="hero-floor" style={{ height: frame.floor }} />
        )}
        {frame &&
          (["systems", "ai", "web"] as const).map((category, i) => (
            <motion.p
              key={category}
              className="hero-label"
              style={{
                left: frame.labels[i],
                top: frame.labelTop,
                opacity: labels,
              }}
            >
              <b>{t(`orbit.${category}`)}</b>
              {projects
                .filter((p) => p.category === category)
                .slice(0, 3)
                .map((p) => p.name)
                .join(", ")}
            </motion.p>
          ))}
      </div>
      <div className="hero-bar">
        <p>
          <b>{t("studio.role")}</b> {t("hero.at")}
        </p>
        <button
          className="btn"
          onClick={() => setOpen(!open)}
        >
          {t(open ? "hero.join" : "hero.split")}
        </button>
      </div>
    </motion.section>
  );
}

function Plate({
  plate,
  frame,
  spread,
}: {
  plate: (typeof plates)[number];
  frame: Frame;
  spread: ReturnType<typeof useMotionValue<number>>;
}) {
  const { t } = useTranslation();
  const x = useTransform(
    spread,
    (v) => v * frame.gap * plate.out[frame.narrow ? 1 : 0],
  );
  const opacity = useTransform(spread, [0, 0.12], [1, 0]);
  const paper = !plate.category;
  return (
    <motion.div
      className={`plate ${paper ? "" : "ink"}`}
      style={{ ...frame.photo, x, opacity: paper ? opacity : 1 }}
    >
      <img
        src={asset(`art/${plate.src}.webp`)}
        width={paper ? 900 : 1300}
        height={paper ? 1200 : 1733}
        alt={plate.category === "systems" ? t("hero.portrait") : ""}
      />
    </motion.div>
  );
}
