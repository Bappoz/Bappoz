import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { asset } from "../lib/utils";
import { GraduationCap, Languages, MapPin, ArrowUpRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Reveal, SectionLabel } from "./Reveal";
function FieldNotes() {
  const { t } = useTranslation();
  const strip = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: strip,
    offset: ["start end", "end start"],
  });
  const x = useTransform(scrollYProgress, [0, 1], ["4%", "-13%"]);
  const events = t("work.events", { returnObjects: true }) as {
    id: string;
    role: string;
    image?: string;
    alternateImage?: string;
    images?: string[];
  }[];
  return (
    <div className="field-notes" ref={strip}>
      <motion.div style={reduce ? {} : { x }}>
        {[
          "toyota-visit",
          "campus",
          "sae-brazil-bloom",
          "codigo-seguro",
          "pmi-hackathon",
        ].map((id) => {
          const e = events.find((event) => event.id === id);
          if (!e) return null;
          const src =
            id === "campus" ? e.alternateImage : e.image || e.images?.[0];
          return (
            src && (
              <a href="#events" key={id} title={e.role}>
                <img
                  src={asset(src)}
                  width="400"
                  height="280"
                  loading="lazy"
                  alt={e.role}
                />
              </a>
            )
          );
        })}
      </motion.div>
    </div>
  );
}

export default function About() {
  const { t } = useTranslation();
  return (
    <section id="about" className="about section-shell section-space">
      <SectionLabel number="02">{t("nav.about")}</SectionLabel>
      <div className="about-grid">
        <Reveal as="h2">
          {t("design.aboutTitle1")}
          <br />
          <span>{t("design.aboutTitle2")}</span>
        </Reveal>
        <Reveal className="about-copy">
          <p>{t("about.p1")}</p>
          <p>{t("about.p2")}</p>
          <a className="text-link" href="#experience">
            {t("design.experienceLink")}
            <ArrowUpRight size={17} />
          </a>
        </Reveal>
      </div>
      <FieldNotes />
      <div className="about-facts">
        {[
          [GraduationCap, "edu"],
          [Languages, "lang"],
          [MapPin, "loc"],
        ].map(([Icon, key]) => {
          const I = Icon as typeof MapPin;
          return (
            <div key={key as string}>
              <I size={20} strokeWidth={1.5} />
              <div>
                <span>{t(`about.fact_${key}`)}</span>
                <p>{t(`about.fact_${key}_v`)}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
