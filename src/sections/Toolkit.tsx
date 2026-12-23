import { useEffect, useMemo, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { useTranslation } from "react-i18next";
import { skills } from "../data/skills";
import { certifications, certificateSource } from "../data/certifications";
import { asset, fetchJson } from "../lib/utils";
import { ExternalLink } from "../components/Ui";

export default function Toolkit() {
  const { t, i18n } = useTranslation();
  const pt = i18n.language.startsWith("pt");
  const month = new Intl.DateTimeFormat(pt ? "pt-BR" : "en", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  return (
    <section
      id="toolkit"
      className="toolkit"
      data-nav-bg="#ffcd00"
      data-nav-ink="#1428aa"
      aria-labelledby="toolkit-title"
    >
      <div className="cobogo-edge" aria-hidden="true" />
      <h2 id="toolkit-title" className="sr">
        {t("stack.label")}
      </h2>
      <div className="runs">
        {skills.map((group) => (
          <div key={group.key}>
            <h3>{t(`stack.${group.key}`)}</h3>
            <p>{group.items.join(", ")}</p>
          </div>
        ))}
      </div>
      <div className="certs">
        <header>
          <h3>{t("certifications.label")}</h3>
          <ExternalLink href={certificateSource} className="out">
            {t("certifications.source")}
          </ExternalLink>
        </header>
        <ul>
          {certifications.map((cert) => {
            const name = !pt && cert.nameEn ? cert.nameEn : cert.name;
            return (
              <li key={cert.name}>
                <a
                  href={cert.href ? asset(cert.href) : certificateSource}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={t(cert.href ? "certifications.viewPdf" : "certifications.view", {
                    name,
                  })}
                >
                  {cert.logo ? (
                    <img src={asset(`logos/${cert.logo}.webp`)} alt="" width={42} height={42} loading="lazy" />
                  ) : (
                    <i aria-hidden="true">{cert.issuer.split(" ")[0]}</i>
                  )}
                  <span>
                    <strong>{name}</strong>
                    {cert.issuer}, {month.format(new Date(`${cert.date}-01T12:00:00Z`))}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
      <Year />
    </section>
  );
}

interface Day {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

/** O ano no GitHub como retícula: quanto mais contribuições no dia, maior o ponto. */
function Year() {
  const { t, i18n } = useTranslation();
  const root = useRef<HTMLDivElement>(null);
  const near = useInView(root, { once: true, margin: "300px" });
  const [days, setDays] = useState<Day[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!near) return;
    const controller = new AbortController();
    setFailed(false);
    fetchJson<{ contributions: Day[] }>(
      "https://github-contributions-api.jogruber.de/v4/Bappoz?y=last",
      controller.signal,
    )
      .then(({ contributions }) =>
        setDays(
          contributions
            .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d.date) && Number.isFinite(d.count))
            .sort((a, b) => a.date.localeCompare(b.date)),
        ),
      )
      .catch(() => !controller.signal.aborted && setFailed(true));
    return () => controller.abort();
  }, [near, attempt]);
  const offset = days?.length ? new Date(`${days[0].date}T00:00:00Z`).getUTCDay() : 0;
  const total = days?.reduce((n, d) => n + d.count, 0) ?? 0;
  const path = useMemo(() => {
    if (!days) return "";
    const radius = [0.09, 0.24, 0.34, 0.44, 0.56];
    return days
      .map((d, i) => {
        const r = radius[d.level] ?? 0.09,
          x = Math.floor((i + offset) / 7) + 0.6,
          y = ((i + offset) % 7) + 0.6;
        return `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
      })
      .join("");
  }, [days, offset]);
  return (
    <div className="year" ref={root}>
      {failed ? (
        <p role="status">
          {t("activity.error")}{" "}
          <button className="btn" onClick={() => setAttempt(attempt + 1)}>
            {t("ui.retry")}
          </button>
        </p>
      ) : (
        <>
          <p className="year-total" aria-busy={!days}>
            <b>{days ? total.toLocaleString(i18n.language) : "…"}</b>{" "}
            {t("activity.contributions")}
          </p>
          <div className="year-dots">
            <svg
              viewBox="0 0 54.2 7.2"
              role="img"
              aria-label={`${total.toLocaleString(i18n.language)} ${t("activity.contributions")}`}
            >
              <path d={path} fill="currentColor" />
            </svg>
          </div>
        </>
      )}
      <ExternalLink href="https://github.com/Bappoz" className="out">
        {t("design.openGithub")}
      </ExternalLink>
    </div>
  );
}
