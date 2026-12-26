import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionStyle,
  type MotionValue,
} from "framer-motion";
import { useTranslation } from "react-i18next";
import { Play, X } from "lucide-react";
import { outfits, series, type Clip, type Outfit } from "../data/motion";
import { ExternalLink } from "../components/Ui";
import { asset } from "../lib/utils";
import Prairie from "./Prairie";

const src = (name: string) => asset(`motion/cavuca/${name}.webp`);

export default function Motion() {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const seen = useInView(stage, { once: true, amount: 0.45 });
  const near = useInView(stage, { once: true, margin: "600px" });
  const [apart, setApart] = useState(false);
  const [outfit, setOutfit] = useState<Outfit>("mineiro");
  const gap = useMotionValue(0);
  const turnTo = useMotionValue(0);
  const turn = useSpring(turnTo, { stiffness: 90, damping: 20 });
  const rotateY = useTransform(() => -34 * gap.get() + turn.get());
  const rotateX = useTransform(gap, (g) => 5 * g);
  const x = useTransform(gap, (g) => `calc(var(--shift) * ${g})`);

  useEffect(() => {
    if (!seen) return;
    const id = setTimeout(() => setApart(true), reduced ? 0 : 700);
    return () => clearTimeout(id);
  }, [seen, reduced]);
  useEffect(() => {
    if (reduced) {
      gap.set(apart ? 1 : 0);
      return;
    }
    const control = animate(gap, apart ? 1 : 0, {
      type: "spring",
      stiffness: 60,
      damping: 15,
    });
    return () => control.stop();
  }, [apart, reduced, gap]);

  const layers = [
    { id: "scene", z: 0 },
    { id: "props", z: 1 },
    { id: "body", z: 2 },
    { id: "outfit", z: 3 },
    { id: "glasses", z: 4 },
    { id: "hat", z: 5 },
    { id: "caption", z: 6 },
  ];
  const art: Record<string, { front?: string; back?: string }> = {
    body: { front: "corpo" },
    outfit: { front: `${outfit}-roupa` },
    glasses: { front: "oculos", back: "oculos-tras" },
    hat: { front: `${outfit}-chapeu`, back: `${outfit}-chapeu-tras` },
  };

  return (
    <section id="motion" className="motion" aria-labelledby="motion-title">
      <div
        className="studio"
        data-nav-bg="#1d1024"
        data-nav-ink="#ffd23f"
        onPointerMove={(e) => {
          if (e.pointerType === "mouse" && !reduced)
            turnTo.set((e.clientX / window.innerWidth - 0.5) * 16);
        }}
      >
        <div className="studio-copy">
          <h2 id="motion-title">{t("motion.title")}</h2>
          <p>{t("motion.intro")}</p>
          <button className="pixel-btn" onClick={() => setApart(!apart)}>
            {t(apart ? "motion.join" : "motion.split")}
          </button>
          <fieldset>
            <legend>{t("motion.outfit")}</legend>
            {outfits.map((name) => (
              <button
                key={name}
                aria-pressed={outfit === name}
                onPointerEnter={() => {
                  for (const part of ["roupa", "chapeu", "chapeu-tras"])
                    new Image().src = src(`${name}-${part}`);
                }}
                onClick={() => setOutfit(name)}
              >
                {t(`motion.outfits.${name}`)}
              </button>
            ))}
          </fieldset>
        </div>
        <div className="stage" ref={stage} role="img" aria-label={t("motion.alt")}>
          <motion.div className="rig" style={{ rotateY, rotateX, x }}>
            {near &&
              layers.map(({ id, z }) => (
                <Sheet key={id} z={z} gap={gap} label={t(`motion.layers.${id}`)}>
                  {id === "scene" && <img src={src("oficina")} width={360} height={640} alt="" />}
                  {id === "props" && <img src={src("objetos")} width={360} height={640} alt="" />}
                  {id === "caption" && <p>{t("motion.caption")}</p>}
                  {art[id]?.front && <Sprite name={art[id].front!} />}
                </Sheet>
              ))}
            {near &&
              layers
                .filter(({ id }) => art[id]?.back)
                .map(({ id, z }) => (
                  // o lado de trás do chapéu e dos óculos fica atrás da cabeça enquanto o quadro está montado
                  <Sheet key={`${id}-back`} z={z} rest={1.5} gap={gap}>
                    <Sprite name={art[id].back!} />
                  </Sheet>
                ))}
          </motion.div>
        </div>
      </div>
      <Clips />
      <Prairie />
    </section>
  );
}

function Sheet({
  z,
  rest = z,
  gap,
  label,
  children,
}: {
  z: number;
  rest?: number;
  gap: MotionValue<number>;
  label?: string;
  children: React.ReactNode;
}) {
  const transform = useTransform(
    gap,
    (g) =>
      `translateZ(calc(${rest * (1 - g)}px + var(--gap) * ${((z - 3) * g).toFixed(4)}))`,
  );
  const opacity = useTransform(gap, [0.2, 0.9], [0, 1]);
  return (
    <motion.div className="cel" style={{ transform }}>
      {label && <motion.span className="cel-edge" style={{ opacity, "--row": (6 - z) % 3 } as MotionStyle}><b>{label}</b></motion.span>}
      {children}
    </motion.div>
  );
}

const Sprite = ({ name }: { name: string }) => (
  <i className="sprite" style={{ backgroundImage: `url(${src(name)})` }} />
);

function Clips() {
  const { t } = useTranslation();
  const dialog = useRef<HTMLDialogElement>(null);
  const [clip, setClip] = useState<Clip | null>(null);
  return (
    <div className="clips" data-nav-bg="#1d1024" data-nav-ink="#ffd23f">
      <h3>{t("motion.clipsTitle")}</h3>
      <div className="series">
        {series.map(({ id, channel, clips }) => (
          <section key={id} data-series={id} aria-labelledby={`series-${id}`}>
            <header>
              <h4 id={`series-${id}`}>{t(`motion.series.${id}.name`)}</h4>
              <p>{t(`motion.series.${id}.text`)}</p>
              <ExternalLink href={channel} className="out">
                {t("motion.channel")}
              </ExternalLink>
            </header>
            <ul>
              {clips.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => {
                      setClip(item);
                      dialog.current?.showModal();
                    }}
                    aria-label={`${t("motion.watch")}: ${t(`motion.clips.${item.id}.title`)}`}
                  >
                    <img
                      src={asset(`motion/clipe-${item.id}.webp`)}
                      width={432}
                      height={768}
                      alt=""
                      loading="lazy"
                    />
                    <Play fill="currentColor" size={26} aria-hidden="true" />
                  </button>
                  <h5>{t(`motion.clips.${item.id}.title`)}</h5>
                  <p>{t(`motion.clips.${item.id}.text`)}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <dialog
        ref={dialog}
        className="cinema tall"
        aria-label={clip ? t(`motion.clips.${clip.id}.title`) : undefined}
        onClose={() => setClip(null)}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      >
        <header>
          {clip && t(`motion.clips.${clip.id}.title`)}
          <button onClick={() => dialog.current?.close()} aria-label={t("ui.close")}>
            <X />
          </button>
        </header>
        {clip && (
          <video
            src={asset(`motion/clipe-${clip.id}.mp4`)}
            poster={asset(`motion/clipe-${clip.id}.webp`)}
            width={432}
            height={768}
            controls
            autoPlay
            muted
            loop
            playsInline
          />
        )}
        {clip && (
          <footer>
            <ExternalLink href={`https://youtube.com/shorts/${clip.short}`} className="out">
              {t("motion.full")}
            </ExternalLink>
          </footer>
        )}
      </dialog>
    </div>
  );
}
