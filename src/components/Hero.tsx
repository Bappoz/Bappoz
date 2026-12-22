import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  motion,
  useScroll,
  useReducedMotion,
  useTransform,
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

export default function Hero() {
  const { t } = useTranslation();
  const section = useRef<HTMLElement>(null);
  const [pets, setPets] = useState(0);
  const [night, setNight] = useState(false);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: section,
    offset: ["start start", "end start"],
  });
  const drift = useTransform(scrollYProgress, [0, 1], ["0%", "27%"]);
  const rise = useTransform(scrollYProgress, [0, 0.7], ["0%", "-20%"]);
  const fade = useTransform(scrollYProgress, [0, 0.53], [1, 0]);
  const shade = useTransform(scrollYProgress, [0, 0.85], [0, 0.86]);
  useEffect(() => {
    let input = "";
    function key(e: KeyboardEvent) {
      if (
        e.target instanceof HTMLElement &&
        (e.target.isContentEditable ||
          e.target.closest("input,textarea,select"))
      )
        return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
      input = (input + e.key.toLowerCase()).slice(-6);
      if (input === "bappoz") setNight((value) => !value);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  return (
    <section
      id="home"
      ref={section}
      className={"studio" + (night ? " midnight" : "")}
    >
      <motion.div className="window" style={reduce ? {} : { y: drift }}>
        <img
          className="view"
          src={asset("studio.webp")}
          alt={t("studio.art")}
          width={1774}
          height={887}
        />
        <div className="sky" aria-hidden="true">
          {Array.from({ length: 31 }, (_, i) => (
            <i
              key={i}
              style={{
                top: ((i * 17) % 39) + "%",
                left: ((i * 37) % 97) + "%",
                animationDelay: -i * 0.67 + "s",
              }}
            />
          ))}
          <div className="comet" />
        </div>
        <button
          className="cat"
          aria-label={t("studio.pet")}
          onClick={() => {
            setPets((p) => p + 1);
            if (pets % 3 === 2) setNight((v) => !v);
          }}
        >
          <span role="status">
            {pets > 0 && (
              <b key={pets}>{t(night ? "studio.night" : "studio.heart")}</b>
            )}
          </span>
        </button>
      </motion.div>
      <motion.div className="dimmer" style={{ opacity: reduce ? 0 : shade }} />
      <motion.div
        className="intro section-shell"
        style={reduce ? {} : { y: rise, opacity: fade }}
      >
        <div className="occupation">
          <i />
          {t("studio.role")}
        </div>
        <h1>
          {t("studio.first")} <br />
          {t("studio.last")}
          <span>.</span>
        </h1>
        <p>{t("studio.bio")}</p>
        <div className="studio-actions">
          <a href="#projects">
            {t("hero.cta_projects")}
            <ArrowDown size={17} />
          </a>
          <a href="#contact">
            {t("nav.contact")}
            <ArrowUpRight size={17} />
          </a>
        </div>
      </motion.div>
      <div className="studio-base section-shell">
        <span>
          <MapPin size={16} />
          {t("hero.location")} <LocalTime />
        </span>
        <Sound />
      </div>
    </section>
  );
}
