import { useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "framer-motion";
import { useTranslation } from "react-i18next";
import { ArrowUpRight, Scan, ArrowLeft, Move } from "lucide-react";
import { asset } from "../lib/utils";
import SimulationEvidence, { SimulationVideo } from "./SimulationDemo";
import Hero from "./Hero";
import { ExternalLink } from "./Ui";
import { experiments } from "../data/experiments";

function Tracker() {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const frame = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0),
    y = useMotionValue(0);
  const fx = useSpring(x, { stiffness: 105, damping: 18 }),
    fy = useSpring(y, { stiffness: 105, damping: 18 });
  const [color, setColor] = useState(0);
  const [point, setPoint] = useState([50, 50]);
  function move(px: number, py: number) {
    const rect = frame.current!.getBoundingClientRect();
    const a = Math.max(14, Math.min(86, px)),
      b = Math.max(20, Math.min(76, py));
    setPoint([Math.round(a), Math.round(b)]);
    x.set((rect.width * (a - 50)) / 100);
    y.set((rect.height * (b - 50)) / 100);
  }
  return (
    <div>
      <div
        className="scope"
        ref={frame}
        tabIndex={0}
        role="application"
        aria-label={t("orbit.move")}
        onKeyDown={(e) => {
          if (e.key.startsWith("Arrow")) {
            e.preventDefault();
            move(
              point[0] +
                (e.key === "ArrowLeft" ? -4 : e.key === "ArrowRight" ? 4 : 0),
              point[1] +
                (e.key === "ArrowUp" ? -4 : e.key === "ArrowDown" ? 4 : 0),
            );
          }
        }}
        onPointerMove={(e) => {
          if (!e.buttons) return;
          const r = e.currentTarget.getBoundingClientRect();
          move(
            (100 * (e.clientX - r.left)) / r.width,
            (100 * (e.clientY - r.top)) / r.height,
          );
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          const r = e.currentTarget.getBoundingClientRect();
          move(
            (100 * (e.clientX - r.left)) / r.width,
            (100 * (e.clientY - r.top)) / r.height,
          );
        }}
      >
        <output aria-live="off">
          {t("orbit.xy", { x: point[0], y: point[1] })}
        </output>
        <motion.div
          className="ball"
          style={{ x, y, color: experiments.colors[color] }}
        />
        <motion.div
          className="lock"
          style={{ x: reduced ? x : fx, y: reduced ? y : fy }}
        >
          <Scan size={108} strokeWidth={0.66} />
        </motion.div>
        <span>
          <Move size={16} />
          {t("orbit.move")}
        </span>
      </div>
      <div className="palette">
        {experiments.colors.map((c, i) => (
          <button
            key={c}
            style={{ background: c }}
            aria-label={t("orbit.colors." + i)}
            aria-pressed={i === color}
            onClick={() => setColor(i)}
          />
        ))}
        <button onClick={() => move(50, 50)}>{t("orbit.center")}</button>
      </div>
    </div>
  );
}
export default function EmbeddedLab() {
  const { t } = useTranslation();
  return (
    <main id="main">
      <Hero lab />
      <section id="experiments" className="section-shell section-space bench">
        <div>
          <span className="eyebrow">{t("orbit.vision")}</span>
          <h2>{experiments.tracker.name}</h2>
          <p>{t("lab.colorDesc")}</p>
          <p>{t("orbit.concept")}</p>
          <ExternalLink href={experiments.tracker.href}>
            {t("projects.view_code")}
          </ExternalLink>
        </div>
        <Tracker />
      </section>
      <section id="simulation" className="section-shell section-space">
        <div className="bench">
          <div>
            <span className="eyebrow">{t("orbit.sim")}</span>
            <h2>{experiments.sumo.name}</h2>
            <p>{t("lab.sumoDesc")}</p>
            <ExternalLink href={experiments.sumo.href}>
              {t("lab.privateCode")}
            </ExternalLink>
          </div>
          <SimulationVideo />
        </div>
        <SimulationEvidence />
      </section>
      <section id="horizon" className="section-shell horizon section-space">
        <div>
          <span className="eyebrow">{t("lab.futureLabel")}</span>
          <h2>{t("lab.futureTitle")}</h2>
          <p>{t("lab.futureText")}</p>
          <div className="tag-list">
            {[0, 1, 2].map((i) => (
              <span key={i}>{t("lab.futureItems." + i)}</span>
            ))}
          </div>
        </div>
        <figure>
          <img
            alt={t("lab.droneAlt")}
            src={asset("lab/drone.webp")}
            width={900}
            height={546}
            loading="lazy"
          />
          <figcaption>
            <a href={experiments.credit}>{t("orbit.credit")}</a>
          </figcaption>
        </figure>
      </section>
      <section className="section-shell section-space" id="lab-contact">
        <h2>{t("lab.contactTitle")}</h2>
        <div className="actions">
          <a className="pill" href={experiments.mail}>
            {t("contact.email_cta")}
            <ArrowUpRight size={17} />
          </a>
          <a href={asset("")}>
            <ArrowLeft size={17} />
            {t("orbit.home")}
          </a>
        </div>
      </section>
    </main>
  );
}
