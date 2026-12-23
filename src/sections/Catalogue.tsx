import { useState, type CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import { projects } from "../data/projects";
import { showcase } from "../data/showcase";
import { asset } from "../lib/utils";
import { ExternalLink } from "../components/Ui";

const rest = projects.filter((p) => !showcase.some((s) => s.name === p.name));

export default function Catalogue() {
  const { t, i18n } = useTranslation();
  const pt = i18n.language.startsWith("pt");
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const shown = open === null ? rest[active] : null;
  return (
    <section
      id="more"
      className="catalogue"
      data-nav-bg="#0c0c0d"
      data-nav-ink="#eef1f0"
      aria-labelledby="more-title"
    >
      <div className="catalogue-back" aria-hidden="true">
        {shown && (
          <span
            key={shown.name}
            data-kind={shown.category}
            style={{ "--n": (shown.coverTitle ?? shown.name).length } as CSSProperties}
          >
            {shown.coverTitle ?? shown.name}
          </span>
        )}
      </div>
      <header>
        <h2 id="more-title">{t("catalogue.title")}</h2>
        <ExternalLink href="https://github.com/Bappoz?tab=repositories" className="out">
          {t("design.allRepos")}
        </ExternalLink>
      </header>
      <ol>
        {rest.map((project, i) => (
          <li key={project.name} data-open={open === i}>
            <button
              aria-expanded={open === i}
              aria-controls={`row-${i}`}
              onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setOpen(open === i ? null : i)}
            >
              <i data-kind={project.category} aria-hidden="true" />
              <strong>{project.name}</strong>
              <span>{project.language}</span>
              <span>{t(`orbit.${project.category}`)}</span>
            </button>
            {open === i && (
              <div id={`row-${i}`} className="row-detail">
                <div>
                  <p>{pt ? project.descPt : project.descEn}</p>
                  <p className="row-links">
                    {project.live && (
                      <ExternalLink href={project.live} className="out">
                        {t("projects.view_live")}
                      </ExternalLink>
                    )}
                    {project.repositories ? (
                      project.repositories.map((repo) => (
                        <ExternalLink key={repo.href} href={repo.href} className="out">
                          {pt ? repo.labelPt : repo.labelEn}
                        </ExternalLink>
                      ))
                    ) : (
                      <ExternalLink href={project.href} className="out">
                        {t("projects.view_code")}
                      </ExternalLink>
                    )}
                  </p>
                </div>
                {project.visual && (
                  <img
                    className={project.visual.kind}
                    src={asset(project.visual.src)}
                    alt=""
                    width={420}
                    height={260}
                    loading="lazy"
                  />
                )}
              </div>
            )}
          </li>
        ))}
      </ol>
      <p className="lab-door">
        <a href={asset("lab/")}>{t("catalogue.lab")}</a>
        <span>{t("lab.portalText")}</span>
      </p>
    </section>
  );
}
