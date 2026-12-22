import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  motion,
  useScroll,
  useReducedMotion,
  AnimatePresence,
  useMotionValueEvent,
} from "framer-motion";
import {
  ArrowDown,
  ArrowUpRight,
  MapPin,
  AudioLines,
  VolumeX,
} from "lucide-react";
import { asset } from "../lib/utils";

const formatter = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  hour: "2-digit",
  minute: "2-digit",
});
function LocalTime() {
  const [time, setTime] = useState(() => formatter.format(new Date()));
  useEffect(() => {
    const id = setInterval(() => setTime(formatter.format(new Date())), 10000);
    return () => clearInterval(id);
  }, []);
  return <time>{time}</time>;
}

// Quiet, original four-bar loop. Audio is only initialized by a click.
function Sound() {
  const { t } = useTranslation();
  const audio = useRef<AudioContext>();
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  useEffect(
    () => () => {
      void audio.current?.close();
    },
    [],
  );
  useEffect(() => {
    const context = audio.current;
    if (!playing || !context) return;
    let step = 0;
    const chords = [
      [38, 54, 57, 61, 64],
      [42, 52, 57, 61, 66],
      [35, 50, 54, 57, 61],
      [33, 52, 56, 59, 64],
    ];
    const bar = () => {
      const notes = chords[step++ % 4];
      [0, 1, 2, 4, 3, 2, 4, 1].forEach((degree, i) => {
        const start = context.currentTime + i * 0.42;
        const tone = context.createOscillator(),
          gain = context.createGain();
        tone.frequency.value = 440 * 2 ** ((notes[degree] - 69) / 12);
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(i === 0 ? 0.09 : 0.045, start + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 3.2);
        tone.connect(gain).connect(context.destination);
        tone.start(start);
        tone.stop(start + 3.25);
      });
    };
    bar();
    const id = setInterval(bar, 3360);
    return () => clearInterval(id);
  }, [playing]);
  const toggle = async () => {
    try {
      if (playing) {
        await audio.current?.close();
        audio.current = undefined;
      } else {
        audio.current = new AudioContext();
        await audio.current.resume();
      }
      setPlaying(!playing);
    } catch {
      setError(true);
    }
  };
  return (
    <button
      className="sound"
      onClick={toggle}
      aria-pressed={playing}
      disabled={error}
    >
      {playing ? <AudioLines size={18} /> : <VolumeX size={18} />}{" "}
      {t(error ? "studio.noAudio" : playing ? "studio.on" : "studio.off")}
    </button>
  );
}

import { Layers3, Rotate3d, ChevronDown } from "lucide-react";
import Model from "../object/Model";
export default function Hero({ lab = false }: { lab?: boolean }) {
  const { t } = useTranslation();
  const section = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: section,
    offset: ["start start", "end end"],
  });
  const [manual, setManual] = useState<number | null>(null);
  const [index, setIndex] = useState(0);
  const [secret, setSecret] = useState(false);
  const active = manual ?? (reduce ? 0 : index);
  const prefix = lab ? "optics" : "layers";
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (!reduce) {
      setManual(null);
      setIndex(v > 0.7 ? 1 : v > 0.3 ? 0.5 : 0);
    }
  });
  useEffect(() => {
    let sequence = "";
    function key(e: KeyboardEvent) {
      if (
        e.key.length !== 1 ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        (e.target instanceof HTMLElement &&
          (e.target.isContentEditable ||
            e.target.closest("input,select,textarea")))
      )
        return;
      sequence = (sequence + e.key.toLowerCase()).slice(-6);
      if (sequence === "bappoz") setSecret((x) => !x);
    }
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
  const target = lab ? "#experiments" : "#projects";
  return (
    <section
      ref={section}
      id="home"
      className={"stage" + (secret ? " secret" : "")}
    >
      <div className="pin">
        <div className="scene section-shell">
          <div className="copy">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                className={active ? "deep" : ""}
                key={active}
                initial={{ opacity: 0, y: reduce ? 0 : 22 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduce ? 0 : -16 }}
                transition={{ duration: reduce ? 0 : 0.22 }}
              >
                <div className="byline">
                  {lab ? (
                    <span />
                  ) : (
                    <img
                      src={asset("portraits/bappoz.webp")}
                      width={34}
                      height={34}
                      alt=""
                    />
                  )}
                  {t(lab ? "lab.label" : "orbit.byline")}
                </div>
                <h1>
                  {t(prefix + "." + active * 2 + ".0")}
                  <br />
                  <em>{t(prefix + "." + active * 2 + ".1")}</em>
                </h1>
                <p>{t(prefix + "." + active * 2 + ".2")}</p>
              </motion.div>
            </AnimatePresence>
            <div className="actions">
              <a className="pill" href={target}>
                {t(lab ? "lab.projects" : "hero.cta_projects")}
                <ArrowDown size={17} />
              </a>
              <a href={lab ? asset("") : "#contact"}>
                {t(lab ? "orbit.home" : "nav.contact")}{" "}
                <ArrowUpRight size={17} />
              </a>
            </div>
          </div>
          <div className="product">
            <Model lab={lab} progress={scrollYProgress} manual={manual} />
            <div className="controls">
              <button
                className="split"
                aria-pressed={active === 1}
                onClick={() => setManual(active === 1 ? 0 : 1)}
              >
                <Layers3 size={17} />
                {t(active === 1 ? "orbit.close" : "orbit.open")}
              </button>
              <span title={t("orbit.drag")}>
                <Rotate3d size={18} />
                {t("orbit.rotate")}
              </span>
            </div>
          </div>
        </div>
        <div className="footline section-shell">
          <span>
            <MapPin size={15} />
            {t("hero.location")} <LocalTime />
          </span>
          <a href={target}>
            <ChevronDown size={17} />
            {t("hero.scroll")}
          </a>
          <Sound />
        </div>
      </div>
    </section>
  );
}
