import { useRef, useState } from "react";
import { motion, useTransform } from "framer-motion";
import { useTranslation } from "react-i18next";
import { ArrowLeft, ArrowRight, Play, X } from "lucide-react";
import { asset } from "../lib/utils";
import { useStretch } from "../lib/scroll";
import { ExternalLink } from "../components/Ui";
import Mural from "../components/Mural";

type Job = {
  role: string;
  company: string;
  period: string;
  points: string[];
  intro?: string;
  href?: string;
  tags?: string[];
  site?: string;
  siteLabel?: string;
  logo?: string;
};
type Event = {
  id: string;
  role: string;
  period: string;
  text: string;
  image?: string;
  alternateImage?: string;
  images?: string[];
  link?: string;
  linkLabel?: string;
  videoId?: string;
  videoSrc?: string;
};

export default function Brasilia() {
  const { t } = useTranslation();
  const view = useRef<HTMLDivElement>(null);
  const p = useStretch(view, ["start end", "end start"], 0.62);
  const sky = useTransform(p, [0, 1], ["-9%", "5%"]);
  const words = useTransform(p, [0.1, 0.5], ["46%", "0%"]);
  const arcade = useTransform(p, [0.1, 0.5], ["34%", "0%"]);
  const tree = useTransform(p, [0.15, 0.5], ["26%", "0%"]);
  const wall = useTransform(p, [0.24, 0.47], ["0%", "-106%"]);
  return (
    <section id="about" className="brasilia" aria-labelledby="about-title">
      <Strata />
      <div className="view" ref={view} data-nav-bg="#0b3f8a" data-nav-ink="#ffffff">
        <motion.img
          className="view-sky"
          style={{ y: sky }}
          src={asset("art/ceu.webp")}
          width={1344}
          height={756}
          alt=""
          loading="lazy"
        />
        <motion.h2 id="about-title" style={{ y: words }}>
          <span>{t("design.aboutTitle1")}</span>
          <span>{t("design.aboutTitle2")}</span>
        </motion.h2>
        <motion.img
          className="view-arcade"
          style={{ y: arcade }}
          src={asset("art/concreto.webp")}
          width={1242}
          height={295}
          alt=""
          loading="lazy"
        />
        <motion.img
          className="view-tree"
          style={{ y: tree }}
          src={asset("art/ipe.webp")}
          width={700}
          height={901}
          alt={t("about.view")}
          loading="lazy"
        />
        <motion.div className="view-wall" style={{ x: wall }} aria-hidden="true" />
      </div>
      <Mural />
      <Path />
    </section>
  );
}

/** O chão da pradaria vira a terra vermelha de Brasília, camada por camada. */
function Strata() {
  return (
    <svg
      className="strata"
      viewBox="0 0 1440 200"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path fill="#3b2233" d="M0 34C190 8 330 62 560 44S930 6 1130 34s250 6 310-8v174H0z" />
      <path fill="#5f2520" d="M0 84c150-30 340 14 540 2s330-38 540-12 270 20 360-6v132H0z" />
      <path fill="#8d3417" d="M0 140c220-34 380 22 640 4s420-30 800-6v64H0z" />
    </svg>
  );
}

function Path() {
  const { t } = useTranslation();
  const jobs = t("work.jobs", { returnObjects: true }) as Job[];
  const events = t("work.events", { returnObjects: true }) as Event[];
  const rail = useRef<HTMLUListElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [playing, setPlaying] = useState<Event | null>(null);
  const move = (dir: number) =>
    rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.7, behavior: "smooth" });
  return (
    <>
      <div id="experience" className="path" data-nav-bg="#e9e4db" data-nav-ink="#6b2410">
        <h2>{t("design.experienceTitle")}</h2>
        <div className="jobs">
          {jobs.map((job, i) => (
            <details key={job.company} open={i === 0}>
              <summary>
                <span className="when">{job.period}</span>
                <span className="who">
                  <strong>{job.company}</strong>
                  {job.role}
                </span>
                <i aria-hidden="true" />
              </summary>
              <div className="job-body">
                {job.logo && (
                  <a className="job-logo" href={job.site} target="_blank" rel="noreferrer">
                    <img src={asset(job.logo)} alt={job.company} width={1297} height={549} loading="lazy" />
                  </a>
                )}
                {job.intro && <p>{job.intro}</p>}
                <ul>
                  {job.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                {job.site && (
                  <ExternalLink href={job.site} className="out">
                    {job.siteLabel}
                  </ExternalLink>
                )}
                {job.href && (
                  <ExternalLink href={job.href} className="out">
                    {t("design.experienceSource")}
                  </ExternalLink>
                )}
              </div>
            </details>
          ))}
        </div>
      </div>
      <div id="events" className="events" data-nav-bg="#e9e4db" data-nav-ink="#6b2410">
        <header>
          <h3>{t("work.events_title")}</h3>
          <div>
            <button onClick={() => move(-1)} aria-label={t("events.previous")}>
              <ArrowLeft />
            </button>
            <button onClick={() => move(1)} aria-label={t("events.next")}>
              <ArrowRight />
            </button>
          </div>
        </header>
        <ul ref={rail} tabIndex={0} aria-label={t("work.events_title")}>
          {events.map((event) => (
            <Photo
              key={event.id}
              event={event}
              onPlay={() => {
                setPlaying(event);
                dialog.current?.showModal();
              }}
            />
          ))}
        </ul>
      </div>
      <dialog
        ref={dialog}
        className="cinema"
        aria-label={playing?.role}
        onClose={() => setPlaying(null)}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      >
        <header>
          {playing?.role}
          <button onClick={() => dialog.current?.close()} aria-label={t("ui.close")}>
            <X />
          </button>
        </header>
        {playing?.videoId && (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${playing.videoId}?autoplay=1`}
            title={playing.role}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        )}
        {playing?.videoSrc && (
          <video src={asset(playing.videoSrc)} controls autoPlay muted playsInline />
        )}
      </dialog>
    </>
  );
}

function Photo({ event, onPlay }: { event: Event; onPlay: () => void }) {
  const { t } = useTranslation();
  const [shot, setShot] = useState(0);
  const images =
    event.images ??
    [event.image, event.alternateImage].filter((x): x is string => Boolean(x));
  const hasVideo = event.videoId || event.videoSrc;
  return (
    <li>
      <div className="shot">
        <img src={asset(images[shot])} alt={event.role} width={720} height={540} loading="lazy" />
        {images.length > 1 && (
          <button
            className="shot-next"
            onClick={() => setShot((shot + 1) % images.length)}
            aria-label={t("design.nextEventPhoto", { event: event.role })}
          >
            {shot + 1}/{images.length}
          </button>
        )}
        {hasVideo && (
          <button className="shot-play" onClick={onPlay}>
            <Play size={18} fill="currentColor" aria-hidden="true" />
            {event.linkLabel}
          </button>
        )}
      </div>
      <p className="when">{event.period}</p>
      <h4>{event.role}</h4>
      <p>{event.text}</p>
    </li>
  );
}
