import { useEffect, useRef, type CSSProperties, type RefObject } from "react";
import { motion, useMotionValue, useTransform } from "framer-motion";
import { useTranslation } from "react-i18next";
import { ArrowUpRight } from "lucide-react";
import { projects } from "../data/projects";
import { showcase, type Piece } from "../data/showcase";
import contributors from "../data/contributors.json";
import { asset } from "../lib/utils";
import { useMedia, useStretch } from "../lib/scroll";

const people = contributors as Record<
  string,
  { login: string; avatar: string; href: string }[]
>;
const STRIP = 0.12; // faixa que cada cartaz deixa à mostra; igual a --strip no CSS

/** Cada cartaz sobe, mostra o projeto e encolhe até virar uma faixa. No fim, o letreiro inteiro está montado. */
export default function Showcase() {
  const { t } = useTranslation();
  const marks = [
    useRef<HTMLElement>(null),
    useRef<HTMLElement>(null),
    useRef<HTMLElement>(null),
    useRef<HTMLElement>(null),
    useRef<HTMLElement>(null),
  ];
  return (
    <section id="projects" className="showcase" aria-labelledby="projects-title">
      <h2 id="projects-title" className="sr">
        {t("projects.label")}
      </h2>
      {showcase.map((piece, i) => (
        <Poster
          key={piece.name}
          piece={piece}
          index={i}
          mark={marks[i]}
          next={marks[i + 1]}
        />
      ))}
    </section>
  );
}

function Poster({
  piece,
  index,
  mark,
  next,
}: {
  piece: Piece;
  index: number;
  mark: RefObject<HTMLElement>;
  next?: RefObject<HTMLElement>;
}) {
  const { t, i18n } = useTranslation();
  const pt = i18n.language.startsWith("pt");
  const word = useRef<HTMLSpanElement>(null);
  const object = useRef<HTMLImageElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const glyph = useRef<HTMLSpanElement>(null);
  // tela baixa ou movimento reduzido: cartazes em sequência, sem empilhar (mesma regra do CSS)
  const flat = useMedia(
    "(max-height: 599px), (max-width: 340px), (prefers-reduced-motion: reduce)",
  );
  const narrow = useMedia("(max-width: 900px)") && !flat;
  const p = useStretch(mark, ["start end", `start ${index * STRIP}`], 1);
  const cover = useStretch(next ?? mark, ["start end", `start ${(index + 1) * STRIP}`], 0);
  // lido direto da rolagem: encadear valores derivados atrasa um quadro e pode parar no meio num salto
  const covered = (from: number, to: number) =>
    next && !flat ? Math.min(1, Math.max(0, (cover.get() - from) / (to - from))) : 0;
  // muda quando a fonte ou a tela mudam, para refazer as medidas
  const size = useMotionValue(0);
  useEffect(() => {
    const bump = () => size.set(size.get() + 1);
    const observer = new ResizeObserver(bump);
    if (word.current) observer.observe(word.current);
    if (text.current) observer.observe(text.current);
    window.addEventListener("resize", bump);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", bump);
    };
  }, [size, narrow]);
  const letter = useTransform(() => 1 - covered(0.65, 0.85));
  // no computador o objeto entra solto e encaixa na palavra;
  // no celular ele ocupa o vazio do cartaz e só encaixa quando a próxima faixa sobe
  const transform = useTransform(() => {
    size.get();
    const enter = 1 - Math.min(1, Math.max(0, (p.get() - 0.3) / 0.7));
    const turn = enter * (index % 2 ? -14 : 14);
    const d = covered(0.2, 0.85);
    const o = object.current,
      w = word.current,
      box = text.current;
    if (!narrow || !o || !w || !box?.offsetParent)
      return `translateY(${-0.9 * enter}em) rotate(${turn}deg)`;
    const width = box.offsetParent.clientWidth;
    const top = w.offsetTop + w.offsetHeight * 1.1;
    const room = box.offsetTop - top;
    const big = Math.max(1, Math.min((width * 0.74) / o.offsetWidth, (room * 0.86) / o.offsetHeight));
    const away = 1 - d;
    const x = width / 2 - (w.offsetLeft + o.offsetLeft + o.offsetWidth / 2);
    const y = top + room / 2 - (w.offsetTop + o.offsetTop + o.offsetHeight / 2);
    return `translate(${x * away}px, ${(y - enter * 90) * away}px) rotate(${turn}deg) scale(${1 + (big - 1) * away})`;
  });
  const scale = useTransform(() => {
    const shrink = covered(0.25, 0.95);
    size.get();
    const height = word.current?.offsetHeight;
    if (!next || !height) return 1;
    const small = Math.min(1, (window.innerHeight * STRIP * 0.98) / height);
    return 1 + (small - 1) * shrink;
  });
  // aberto, a palavra fica no meio do vazio; coberto, sobe para a faixa
  const y = useTransform(() => {
    size.get();
    const away = 1 - covered(0.25, 0.95);
    const h = word.current?.offsetHeight ?? 0;
    const free = (text.current?.offsetTop ?? 0) - h;
    return flat ? 0 : away * (narrow ? 26 : Math.max(26, free * 0.46));
  });
  const close = useTransform(() => {
    size.get();
    const slot = object.current?.offsetWidth ?? 0;
    const own = glyph.current?.offsetWidth ?? 0;
    return narrow && piece.letter ? (own - slot) * (1 - covered(0.2, 0.85)) : 0;
  });
  const project = projects.find((x) => x.name === piece.name)!;
  const team = people[project.href.replace("https://github.com/", "")] ?? [];
  return (
    <>
      <i ref={mark} className="mark" aria-hidden="true" />
      <article
        className="poster"
        style={
          {
            background: piece.hue[0],
            color: piece.hue[1],
            "--i": index,
            "--em": (narrow && piece.emSpelled) || piece.em,
          } as CSSProperties
        }
        data-nav-bg={piece.hue[0]}
        data-nav-ink={piece.hue[1]}
        aria-labelledby={`poster-${piece.art}`}
      >
        <h3 id={`poster-${piece.art}`} aria-label={piece.name}>
          <motion.span ref={word} className="word" style={{ scale, y }} aria-hidden="true">
            {piece.before}
            {narrow && piece.letter && (
              <motion.span ref={glyph} className="letter" style={{ opacity: letter }}>
                {piece.letter}
              </motion.span>
            )}
            <motion.img
              ref={object}
              className={piece.float ? "piece piece-float" : "piece"}
              src={asset(`art/${piece.art}.webp`)}
              width={piece.width}
              height={piece.height}
              alt=""
              loading="lazy"
              style={{
                transform,
                width: `${piece.size}em`,
                bottom: `${-piece.drop}em`,
              }}
            />
            <motion.span className="after" style={{ x: close }}>
              {piece.after}
            </motion.span>
          </motion.span>
        </h3>
        <div className="poster-text" ref={text}>
          <p className="kind">{t(`design.category_${project.category}`)}</p>
          <p className="desc">{pt ? project.descPt : project.descEn}</p>
          <div className="poster-links">
            <ul className="team" aria-label={t("design.builtWith")}>
              {team.slice(0, 5).map((person) => (
                <li key={person.login}>
                  <a href={person.href} target="_blank" rel="noreferrer">
                    <img
                      src={`${person.avatar}&s=80`}
                      alt={person.login}
                      width={40}
                      height={40}
                      loading="lazy"
                    />
                  </a>
                </li>
              ))}
            </ul>
            <a
              className="btn"
              href={project.href}
              target="_blank"
              rel="noreferrer"
              style={{ "--btn": piece.hue[1], "--btn-ink": piece.hue[0] } as CSSProperties}
            >
              {t("projects.view_code")}
              <ArrowUpRight size={18} aria-hidden="true" />
              <span className="sr">{piece.name}</span>
            </a>
          </div>
        </div>
      </article>
    </>
  );
}
