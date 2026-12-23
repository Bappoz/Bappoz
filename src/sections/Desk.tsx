import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  animate,
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  families,
  plan,
  requests,
  roles,
  scale,
  tape,
  type Cord,
  type Family,
  type Line,
  type Pane,
  type RequestId,
} from "../data/desk";
import { asset } from "../lib/utils";

type Point = [x: number, y: number];
const part = (name: string) => asset(`desk/${name}.webp`);
const LINE = 260; // ritmo das linhas no terminal, em ms

/** Mesa telefônica: cada pedido é ligado por cabos a quem faz e a quem confere, com os terminais à vista. */
export default function Desk() {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const board = useRef<HTMLDivElement>(null);
  const seen = useInView(board, { once: true, amount: 0.3 });
  const inView = useInView(board, { amount: 0.15 });
  const [pick, setPick] = useState<RequestId>("bug");
  const [touches, setTouches] = useState(true);
  const [production, setProduction] = useState(false);
  const [step, setStep] = useState(-1);
  const [auto, setAuto] = useState(true);
  const [refused, setRefused] = useState(0);
  const { size, spots } = useSpots(board);
  const run = useMemo(() => plan(pick, touches, production), [pick, touches, production]);
  const last = run.steps.length - 1;
  const now = run.steps[Math.max(step, 0)];

  useEffect(() => {
    if (!seen || !auto || !inView || step >= last) return;
    if (reduced) {
      setStep(0);
      setAuto(false);
      return;
    }
    const wait = step < 0 ? 350 : run.steps[step].lines.length * LINE + 3600;
    const id = setTimeout(() => setStep(step + 1), wait);
    return () => clearTimeout(id);
  }, [seen, inView, reduced, step, last, auto, run]);

  /** Recomeça o caminho depois de qualquer mudança no pedido. */
  const restart = () => {
    setRefused(0);
    setStep(reduced ? 0 : -1);
    setAuto(!reduced);
  };
  const go = (index: number) => {
    setRefused(0);
    setAuto(false);
    setStep(index);
  };

  const done = run.steps.slice(0, step + 1);
  const cords = done.flatMap((s) => s.cords ?? []);
  const lit = new Map<string, Family>();
  for (const cord of cords) {
    if (cord.from === "in") lit.set("in", cord.family);
    lit.set(cord.to, cord.family);
  }
  const proofs = done.some((s) => s.proofs);
  const maker = run.maker;
  const route = `${pick}-${touches}-${production}`;
  const jack = (id: string, label: string) => (
    <Jack key={id} id={id} label={label} on={lit.get(id)} bad={refused > 0 && maker.family === id} />
  );

  return (
    <section
      id="desk"
      className="desk"
      data-nav-bg="#0c0c0d"
      data-nav-ink="#f1e8d2"
      aria-labelledby="desk-title"
    >
      <header>
        <h2 id="desk-title">{t("desk.title")}</h2>
        <p>{t("desk.intro")}</p>
      </header>
      <div className="board-desk" ref={board} data-rail-ink="#17201b">
        <div className="desk-pick">
          <h3>{t("desk.pick")}</h3>
          {requests.map((id) => (
            <button
              key={id}
              className="slip"
              aria-pressed={id === pick}
              onClick={() => {
                setPick(id);
                setTouches(id === "bug");
                setProduction(false);
                restart();
              }}
            >
              {t(`desk.requests.${id}`)}
            </button>
          ))}
          <div className="switches">
            <Switch
              label={t("desk.touches")}
              on={touches}
              onChange={(on) => {
                setTouches(on);
                restart();
              }}
            />
            <Switch
              label={t("desk.production")}
              on={production}
              onChange={(on) => {
                setProduction(on);
                restart();
              }}
            />
          </div>
        </div>
        <div className="desk-in">{jack("in", t("desk.in"))}</div>
        <div className="desk-work">
          <h3>{t("desk.work")}</h3>
          <div>{roles.map((role) => jack(role, t(`desk.roles.${role}`)))}</div>
        </div>
        <div className="desk-review">
          <h3>{t("desk.review")}</h3>
          <div>{families.map((name) => jack(name, t(`desk.families.${name}`)))}</div>
        </div>
        <div className="desk-note">
          <div className="desk-steps" role="group" aria-label={t("desk.path")}>
            {run.steps.map((s, i) => (
              <button
                key={s.id}
                aria-current={i === step ? "step" : undefined}
                data-done={i < step}
                onClick={() => go(i)}
              >
                {t(`desk.steps.${s.id}.label`)}
              </button>
            ))}
          </div>
          <p key={`${route}-${step}-${refused}`} role="status">
            {refused > 0 ? t("desk.refused") : t(`desk.steps.${now.id}.${now.text}`)}
          </p>
          <div className="desk-more">
            {step >= last && !refused && (
              <button onClick={() => setRefused(1)}>{t("desk.refuse")}</button>
            )}
            {step >= last && !reduced && <button onClick={restart}>{t("desk.again")}</button>}
          </div>
        </div>
        <Screen
          key={route}
          panes={run.panes}
          lines={done.map((s) => s.lines)}
          refused={refused > 0 ? maker.family : undefined}
        />
        <ul className="desk-proofs" aria-label={t("desk.proofs")}>
          {(t("desk.checks", { returnObjects: true }) as string[]).map((label, i) => (
            <li key={label}>
              <Lamp on={proofs} delay={i * 380} />
              <b>{label}</b>
            </li>
          ))}
        </ul>
        <div className="desk-memory">{jack("memory", t("desk.memory"))}</div>
        <svg className="desk-cords" viewBox={`0 0 ${size[0]} ${size[1]}`} aria-hidden="true">
          <AnimatePresence>
            {cords.map((cord, i) => (
              <Cable
                key={`${route}-${cord.from}-${cord.to}`}
                cord={cord}
                spots={spots}
                delay={(i % 2) * 0.22}
              />
            ))}
            {refused > 0 && (
              <Cable
                key="refused"
                cord={{ from: maker.jack, to: maker.family, family: maker.family }}
                spots={spots}
                refused
              />
            )}
          </AnimatePresence>
        </svg>
      </div>
      <Tape />
      <footer>
        <p>{t("desk.tools")}</p>
        <p>{t("desk.private")}</p>
      </footer>
    </section>
  );
}

function Switch({ label, on, onChange }: { label: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <button className="switch" role="switch" aria-checked={on} onClick={() => onChange(!on)}>
      <img src={part("chave")} width={120} height={160} alt="" loading="lazy" />
      <span>{label}</span>
    </button>
  );
}

/** Os terminais do pedido: um por agente, cada um com a sua cópia do código. */
function Screen({ panes, lines, refused }: { panes: Pane[]; lines: Line[][]; refused?: Family }) {
  const { t } = useTranslation();
  // cada linha espera as anteriores do mesmo passo, mesmo em terminais diferentes
  const all = lines.flatMap((group, s) => group.map((line, i) => ({ line, id: `${s}-${i}`, wait: i * LINE })));
  if (refused)
    all.push(
      { line: ["lead", "cmd", `aegis wave-handoff --reviewer ${refused} --author ${refused}`], id: "r0", wait: 0 },
      { line: ["lead", "bad", `refused: ${refused} cannot review ${refused}`], id: "r1", wait: LINE * 2 },
    );
  return (
    <div className="desk-screen" data-panes={panes.length} role="group" aria-label={t("desk.screen")}>
      {panes.map((pane) => {
        const own = all.filter(({ line }) => line[0] === pane.id);
        return (
          <section key={pane.id} data-family={pane.family} data-pane={pane.id} aria-label={pane.role}>
            <header>
              <b>{pane.role}</b> {pane.model}
              <i>{t(pane.id === "review" ? "desk.readonly" : `desk.panes.${pane.id === "lead" ? "lead" : "maker"}`)}</i>
            </header>
            <ol>
              {own.map(({ line, id, wait }) => (
                <li key={id} data-kind={line[1]} style={{ animationDelay: `${wait}ms` }}>
                  {line[2].replace(/--(?=\w)/g, "-\u2060-\u2060")}
                </li>
              ))}
              {own.length === 0 && <li data-kind="idle">{t("desk.idle")}</li>}
            </ol>
          </section>
        );
      })}
    </div>
  );
}

const lanes = Math.max(...tape.map(([, , lane]) => lane)) + 1;
const busy = (minute: number) => tape.filter(([start, length]) => start <= minute && minute < start + length).length;
const peak = Array.from({ length: 1440 }, (_, m) => m).reduce((best, m) => (busy(m) > busy(best) ? m : best), 0);

/** Fita perfurada com um dia real: a barra de latão lê quantos agentes trabalhavam em cada minuto. */
function Tape() {
  const { t, i18n } = useTranslation();
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root, { once: true, amount: 0.6 });
  const reduced = useReducedMotion();
  const [minute, setMinute] = useState(peak);
  const sweep = useRef<ReturnType<typeof animate>>();
  useEffect(() => {
    if (!seen || reduced) return;
    sweep.current = animate(0, peak, {
      duration: 4,
      ease: [0.3, 0, 0.2, 1],
      onUpdate: (v) => setMinute(Math.round(v)),
    });
    return () => sweep.current?.stop();
  }, [seen, reduced]);
  const count = busy(minute);
  const clock = `${Math.floor(minute / 60)}:${String(minute % 60).padStart(2, "0")}`;
  const reading = t("desk.tape.now", { clock, count });
  const number = (n: number) => n.toLocaleString(i18n.language);
  return (
    <div className="tape" ref={root}>
      <div className="tape-text">
        <h3>{t("desk.tape.title")}</h3>
        <p>{t("desk.tape.text")}</p>
        <p>
          {t("desk.tape.month", {
            sessions: number(scale.sessions),
            hours: number(scale.hours),
            gates: number(scale.gates),
            failed: number(scale.failed),
          })}
        </p>
      </div>
      <div className="tape-reel">
        <output>{reading}</output>
          <div className="tape-paper">
            <svg viewBox={`0 0 1440 ${lanes}`} preserveAspectRatio="none" aria-hidden="true">
              {tape.map(([start, length, lane, family], i) => (
                <rect
                  key={i}
                  x={start}
                  y={lanes - 1 - lane + 0.16}
                  width={Math.max(3, length)}
                  height={0.68}
                  data-family={families[family]}
                />
              ))}
            </svg>
            <input
              type="range"
              min={0}
              max={1439}
              value={minute}
              aria-label={t("desk.tape.label")}
              aria-valuetext={reading}
              onChange={(e) => {
                sweep.current?.stop();
                setMinute(Number(e.target.value));
              }}
            />
          </div>
          <p className="tape-hours" aria-hidden="true">
            {[0, 6, 12, 18, 24].map((h) => (
              <span key={h}>{h}h</span>
            ))}
          </p>
        <p className="tape-key">
          <span data-family="claude">{t("desk.families.claude")}</span>
          <span data-family="codex">{t("desk.families.codex")}</span>
        </p>
      </div>
    </div>
  );
}
function Jack({ id, label, on, bad }: { id: string; label: string; on?: Family; bad?: boolean }) {
  return (
    <div className="jack" data-family={families.includes(id as Family) ? id : undefined}>
      <Lamp on={Boolean(on) || Boolean(bad)} tone={bad ? "bad" : on} />
      <img data-jack={id} src={part("tomada")} width={160} height={160} alt="" loading="lazy" />
      <span>{label}</span>
    </div>
  );
}

function Lamp({ on, tone = "claude", delay = 0 }: { on: boolean; tone?: string; delay?: number }) {
  return (
    <i className="lamp" data-on={on} data-tone={tone} style={{ transitionDelay: `${delay}ms` }}>
      <img src={part("lampada")} width={96} height={96} alt="" loading="lazy" />
    </i>
  );
}

/** Um cabo de pano com um pino em cada ponta. A ponta de destino viaja da origem até a tomada. */
function Cable({
  cord,
  spots,
  delay = 0,
  refused = false,
}: {
  cord: Cord;
  spots: Map<string, Point>;
  delay?: number;
  refused?: boolean;
}) {
  const reduced = useReducedMotion();
  const travel = useMotionValue(reduced && !refused ? 1 : 0);
  const a = spots.get(cord.from);
  const b = spots.get(cord.to);
  useEffect(() => {
    if (reduced) {
      travel.set(refused ? 0.8 : 1);
      return;
    }
    const control = refused
      ? animate(travel, [0, 0.97, 0.7, 0.8, 0.77], { duration: 1.1, times: [0, 0.4, 0.62, 0.82, 1] })
      : animate(travel, 1, { type: "spring", stiffness: 70, damping: 13, delay });
    return () => control.stop();
  }, [reduced, refused, delay, travel]);

  const end = useTransform(travel, (v): Point => {
    if (!a || !b) return [0, 0];
    const lift = Math.sin(Math.min(1, Math.max(0, v)) * Math.PI) * 60;
    return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v + lift];
  });
  const path = useTransform(end, (p) => {
    if (!a) return "";
    const y1 = a[1] + PIN;
    const y2 = p[1] + PIN;
    const sag = 46 + Math.hypot(p[0] - a[0], p[1] - a[1]) * 0.24;
    return `M${a[0]} ${y1}C${a[0]} ${y1 + sag} ${p[0]} ${y2 + sag} ${p[0]} ${y2}`;
  });
  const x = useTransform(end, (p) => p[0] - 13);
  const y = useTransform(end, (p) => p[1] - 8);
  if (!a || !b) return null;
  return (
    <motion.g data-family={cord.family} exit={{ opacity: 0, transition: { duration: 0.25 } }}>
      <motion.path className="cord-shadow" d={path} />
      <motion.path className="cord" d={path} />
      <motion.path className="cord-weave" d={path} />
      <image href={part("pino")} x={a[0] - 13} y={a[1] - 8} width={26} height={PIN + 10} />
      <motion.image href={part("pino")} width={26} height={PIN + 10} style={{ x, y }} />
    </motion.g>
  );
}
const PIN = 58; // distância do furo até a ponta do cabo, em px

/** Mede o centro de cada tomada dentro da mesa, para os cabos servirem a qualquer largura. */
function useSpots(board: React.RefObject<HTMLDivElement>) {
  const [state, setState] = useState<{ size: Point; spots: Map<string, Point> }>({
    size: [1, 1],
    spots: new Map(),
  });
  useLayoutEffect(() => {
    const el = board.current!;
    const measure = () => {
      const box = el.getBoundingClientRect();
      const spots = new Map<string, Point>();
      for (const jack of el.querySelectorAll<HTMLElement>("[data-jack]")) {
        const r = jack.getBoundingClientRect();
        spots.set(jack.dataset.jack!, [
          r.left - box.left + r.width / 2,
          r.top - box.top + r.height / 2,
        ]);
      }
      setState({ size: [box.width, box.height], spots });
    };
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    for (const child of el.children) if (child instanceof HTMLElement) watch.observe(child);
    return () => watch.disconnect();
  }, [board]);
  return state;
}
