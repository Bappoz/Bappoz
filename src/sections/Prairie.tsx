import { useRef, useState } from "react";
import {
  motion,
  useAnimationControls,
  useInView,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useTranslation } from "react-i18next";
import { cast, planes } from "../data/motion";
import { asset } from "../lib/utils";
import { useStretch } from "../lib/scroll";

const img = (name: string) => asset(`motion/pradaria/${name}.webp`);
const H = 1700;

export default function Prairie() {
  const { t } = useTranslation();
  const root = useRef<HTMLDivElement>(null);
  const p = useStretch(root, ["start end", "end start"], 0.5);
  const [active, setActive] = useState<string>("porteiro");
  return (
    <div className="prairie" ref={root} data-nav-bg="#3f46a8" data-nav-ink="#fff3c4">
      <div className="prairie-world">
        {planes.map((plane) => (
          <Plane key={plane.id} depth={plane.depth} p={p}>
            <img
              className="land"
              src={img(plane.id)}
              width={1640}
              height={H}
              alt=""
              loading="lazy"
            />
            {plane.id === "toca" && <Burrow />}
            {cast
              .filter((dog) => dog.plane === plane.id)
              .map((dog) => (
                <Dog
                  key={dog.id}
                  dog={dog}
                  active={active === dog.id}
                  onPick={() => setActive(dog.id)}
                />
              ))}
          </Plane>
        ))}
      </div>
      <div className="prairie-copy">
        <h3>{t("motion.castTitle")}</h3>
        <p>{t("motion.castText")}</p>
      </div>
    </div>
  );
}

function Plane({
  depth,
  p,
  children,
}: {
  depth: number;
  p: MotionValue<number>;
  children: React.ReactNode;
}) {
  // no meio da passagem todos os planos se encontram no desenho original
  const y = useTransform(p, (v) => `${((0.55 - v) * depth * 17).toFixed(3)}%`);
  return (
    <motion.div className="plane" style={{ y }}>
      {children}
    </motion.div>
  );
}

function Dog({
  dog,
  active,
  onPick,
}: {
  dog: (typeof cast)[number];
  active: boolean;
  onPick: () => void;
}) {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const controls = useAnimationControls();
  const name = t(`motion.cast.${dog.id}`);
  const pick = () => {
    onPick();
    if (!reduced)
      void controls.start({
        scaleY: [1, 0.86, 1.09, 1, 0.95, 1],
        y: ["0%", "0%", "-17%", "-9%", "0%", "0%"],
        transition: { duration: 0.62, times: [0, 0.16, 0.44, 0.6, 0.82, 1] },
      });
  };
  return (
    <button
      className="dog"
      data-small={dog.small}
      data-active={active}
      data-edge={dog.x > 75}
      style={{
        left: `${dog.x}%`,
        bottom: `${((H - dog.y) / H) * 100}%`,
        width: `calc(var(--world) * ${dog.size})`,
      }}
      onClick={pick}
      onPointerEnter={(e) => e.pointerType === "mouse" && onPick()}
      onFocus={onPick}
    >
      <motion.img
        src={img(dog.id)}
        width={dog.w}
        height={dog.h}
        alt=""
        loading="lazy"
        animate={controls}
        style={{ originY: 1 }}
      />
      <span>{name}</span>
    </button>
  );
}

function Burrow() {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const root = useRef<HTMLButtonElement>(null);
  const inView = useInView(root, { amount: 0.6 });
  const [scared, setScared] = useState(false);
  return (
    <button
      ref={root}
      className="burrow"
      aria-label={t("motion.cast.heroi")}
      onClick={() => setScared(!scared)}
    >
      <img src={img("monte-tras")} width={753} height={247} alt="" loading="lazy" />
      <span className="hole">
        <motion.img
          src={img(scared ? "susto" : "alegre")}
          width={scared ? 267 : 238}
          height={scared ? 391 : 383}
          alt=""
          loading="lazy"
          initial={false}
          animate={{ y: inView || reduced ? "26%" : "105%" }}
          transition={{ type: "spring", stiffness: 170, damping: 14, delay: reduced ? 0 : 0.25 }}
        />
      </span>
      <img className="lip" src={img("monte-frente")} width={743} height={173} alt="" loading="lazy" />
    </button>
  );
}
