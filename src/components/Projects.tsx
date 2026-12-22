import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Plus,
  X,
  ChevronLeft,
  ChevronRight,
  Cpu,
  GitBranch,
  Network,
  Sparkles,
  Trophy,
} from "lucide-react";
import {
  motion,
  useMotionValue,
  useSpring,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { projects, type Project, type Category } from "../data/projects";
import contributors from "../data/contributors.json";

import { ExternalLink, Tooltip } from "./Ui";
import { asset } from "../lib/utils";

const people = contributors as Record<
  string,
  { login: string; avatar: string; href: string }[]
>;
const categoryIcons = { systems: Cpu, ai: Sparkles, web: Network };

function Avatar({
  person,
}: {
  person: { login: string; avatar: string; href: string };
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  return (
    <Tooltip text={person.login}>
      <a
        className="contributor-avatar"
        href={person.href}
        target="_blank"
        rel="noreferrer"
        aria-label={`${person.login} — GitHub`}
      >
        {(!loaded || failed) && (
          <span className="avatar-initials">
            {person.login.slice(0, 2).toUpperCase()}
          </span>
        )}
        {!failed && (
          <img
            src={person.avatar + "&s=80"}
            alt={person.login}
            width={36}
            height={36}
            loading="lazy"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
          />
        )}
      </a>
    </Tooltip>
  );
}

function Card({
  project: p,
  index,
  open,
}: {
  project: Project;
  index: number;
  open: () => void;
}) {
  const { t } = useTranslation();
  const ref = useRef<HTMLButtonElement>(null);
  const reduced = useReducedMotion();
  const rx = useMotionValue(0),
    ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: 180, damping: 18 });
  const rotateY = useSpring(ry, { stiffness: 180, damping: 18 });
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center center"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [45 + (index % 3) * 27, 0]);
  const tilt = useTransform(scrollYProgress, [0, 1], [16, 0]);
  const Icon = categoryIcons[p.category];
  const cover = p.artwork ?? p.visual?.src;
  return (
    <div className="perspective">
      <motion.div style={reduced ? {} : { y, rotateX: tilt }}>
        <motion.button
          ref={ref}
          className={
            "cover " + (p.artwork ? "cinema" : "tile tile" + (index % 4))
          }
          aria-label={t("design.selectProject", { name: p.name })}
          aria-haspopup="dialog"
          style={reduced ? {} : { rotateX, rotateY }}
          onPointerMove={(e) => {
            if (reduced || e.pointerType !== "mouse") return;
            const r = e.currentTarget.getBoundingClientRect();
            ry.set(((e.clientX - r.left - r.width / 2) / r.width) * 16);
            rx.set((0.5 - (e.clientY - r.top) / r.height) * 16);
          }}
          onPointerLeave={() => {
            rx.set(0);
            ry.set(0);
          }}
          onClick={open}
        >
          {cover ? (
            <img
              src={asset(cover)}
              alt=""
              loading="lazy"
              width="720"
              height="720"
            />
          ) : (
            <Icon className="symbol" size={120} strokeWidth={1} />
          )}
          <div className="caption">
            <span>{t("design.category_" + p.category)}</span>
            <strong>{p.name}</strong>
          </div>
          <span className="expand">
            <Plus size={22} />
          </span>
        </motion.button>
      </motion.div>
    </div>
  );
}

export default function Projects() {
  const { t, i18n } = useTranslation();
  const [filter, setFilter] = useState<Category | "all">("all");
  const [limit, setLimit] = useState(3);
  const [selected, setSelected] = useState(projects[0]);
  const [showAllPeople, setShowAllPeople] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const list = projects.filter(
    (p) => filter === "all" || p.category === filter,
  );
  const team = people[selected.href.replace("https://github.com/", "")] ?? [];
  const pt = i18n.language.startsWith("pt");
  function choose(p: Project) {
    setSelected(p);
    setShowAllPeople(false);
    dialog.current?.scrollTo(0, 0);
  }
  function shift(step: number) {
    choose(list[(list.indexOf(selected) + step + list.length) % list.length]);
  }
  return (
    <section id="projects" className="section-shell section-space">
      <div className="section-heading">
        <h2>{t("design.projectsTitle")}</h2>
        <div
          className="filters"
          role="group"
          aria-label={t("design.filterLabel")}
        >
          {(["all", "ai", "systems", "web"] as const).map((c) => (
            <button
              key={c}
              aria-pressed={filter === c}
              onClick={() => {
                setFilter(c);
                setLimit(3);
              }}
            >
              {t(c === "all" ? "projects.all_filter" : "orbit." + c)}
            </button>
          ))}
        </div>
      </div>
      <div className="covers">
        {list.slice(0, limit).map((p, i) => (
          <Card
            key={p.href}
            project={p}
            index={i}
            open={() => {
              choose(p);
              dialog.current?.showModal();
            }}
          />
        ))}
      </div>
      <div className="more">
        {limit < list.length && (
          <button onClick={() => setLimit((l) => l + 6)}>
            <Plus size={18} />
            {t("design.moreProjects")}
          </button>
        )}
        <ExternalLink href="https://github.com/Bappoz?tab=repositories">
          {t("design.allRepos")}
        </ExternalLink>
      </div>
      <dialog
        className="project-window"
        ref={dialog}
        aria-label={selected.name}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") shift(-1);
          if (e.key === "ArrowRight") shift(1);
        }}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <article>
          <header>
            <button aria-label={t("design.previous")} onClick={() => shift(-1)}>
              <ChevronLeft />
            </button>
            <button aria-label={t("design.next")} onClick={() => shift(1)}>
              <ChevronRight />
            </button>
            <button
              aria-label={t("ui.close")}
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </header>
          {selected.visual && (
            <div key={selected.name} className="detail-visual">
              <img
                width="680"
                height="280"
                alt={selected.name}
                src={asset(selected.visual.src)}
              />
            </div>
          )}
          <div id="project-details" className="project-details">
            <div className="project-description">
              <div className="project-detail-title">
                <h3 aria-live="polite">{selected.name}</h3>
                {selected.award && (
                  <span className="award-chip">
                    <Trophy size={13} />
                    {selected.award}
                  </span>
                )}
              </div>
              <p>{pt ? selected.descPt : selected.descEn}</p>
              <div className="tag-list">
                {selected.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </div>
            <div className="project-meta">
              <div className="project-links">
                {selected.live && (
                  <ExternalLink
                    href={selected.live}
                    className="button button-primary"
                  >
                    {t("projects.view_live")}
                  </ExternalLink>
                )}
                {selected.repositories ? (
                  selected.repositories.map((repository) => (
                    <ExternalLink
                      key={repository.href}
                      href={repository.href}
                      className="button button-outline"
                    >
                      <GitBranch size={15} />
                      {pt ? repository.labelPt : repository.labelEn}
                    </ExternalLink>
                  ))
                ) : (
                  <ExternalLink
                    href={selected.href}
                    className="button button-outline"
                  >
                    <GitBranch size={15} />
                    {t("projects.view_code")}
                  </ExternalLink>
                )}
              </div>
              <div className="project-team">
                <span className="team-label">{t("design.builtWith")}</span>
                <div className="avatar-circles">
                  {(showAllPeople ? team : team.slice(0, 5)).map((person) => (
                    <Avatar key={person.login} person={person} />
                  ))}
                  {team.length > 5 && !showAllPeople && (
                    <button
                      className="avatar-more"
                      onClick={() => setShowAllPeople(true)}
                      aria-label={t("design.moreContributors", {
                        count: team.length - 5,
                      })}
                    >
                      +{team.length - 5}
                    </button>
                  )}
                  {team.length === 0 && (
                    <ExternalLink href={`${selected.href}/graphs/contributors`}>
                      {t("design.viewContributors")}
                    </ExternalLink>
                  )}
                </div>
              </div>
            </div>
          </div>
        </article>
      </dialog>
    </section>
  );
}
