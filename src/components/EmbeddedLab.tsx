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
import Dojo from "./Dojo";
import Parade from "./Parade";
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
    <main id="main" className="lab">
      <section className="lab-hero" data-nav-bg="#0c0c0d" data-nav-ink="#eef1f0">
        <Parade />
        <h1>
          {t("optics.0.0")} {t("optics.0.1")}
        </h1>
        <p>{t("optics.0.2")}</p>
      </section>
      <section id="experiments" className="lab-part bench">
        <div>
          <span className="kicker">{t("orbit.vision")}</span>
          <h2>{experiments.tracker.name}</h2>
          <p>{t("lab.colorDesc")}</p>
          <p>{t("orbit.concept")}</p>
          <p className="row-links">
            <ExternalLink href={experiments.tracker.live}>{t("projects.view_live")}</ExternalLink>
            <ExternalLink href={experiments.tracker.href}>{t("projects.view_code")}</ExternalLink>
          </p>
        </div>
        <Tracker />
      </section>
      <section id="simulation" className="lab-part">
        <div className="bench">
          <div>
            <span className="kicker">{t("orbit.sim")}</span>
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
      <section id="robot" className="lab-part bench">
        <div>
          <span className="kicker">{t("lab.robotLabel")}</span>
          <h2>{t("lab.robotTitle")}</h2>
          <p>{t("lab.robotText")}</p>
        </div>
        <video
          className="robot-video"
          src={asset("media/sumo.mp4")}
          poster={asset("media/sumo.webp")}
          width={816}
          height={464}
          controls
          muted
          playsInline
          preload="none"
          aria-label={t("lab.robotVideo")}
        />
      </section>
      <section id="dojo" className="lab-part bench">
        <div>
          <span className="kicker">{t("lab.dojoLabel")}</span>
          <h2>{t("lab.dojoTitle")}</h2>
          <p>{t("lab.dojoText")}</p>
          <p>{t("lab.dojoTry")}</p>
          <p className="row-links">
            <ExternalLink href={experiments.dojo.live}>{t("lab.dojoOpen")}</ExternalLink>
            <ExternalLink href={experiments.dojo.href}>{t("projects.view_code")}</ExternalLink>
          </p>
        </div>
        <Dojo />
      </section>
      <section id="horizon" className="lab-part horizon">
        <div>
          <span className="kicker">{t("lab.futureLabel")}</span>
          <h2>{t("lab.futureTitle")}</h2>
          <p>{t("lab.futureText")}</p>
        </div>
        <ul>
          {(t("lab.futureItems", { returnObjects: true }) as string[]).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <section className="lab-part" id="lab-contact">
        <h2>{t("lab.contactTitle")}</h2>
        <div className="actions">
          <a className="btn" href={experiments.mail}>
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
