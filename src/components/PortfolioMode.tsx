import { useTranslation } from "react-i18next";
import { ArrowUpRight } from "lucide-react";
import { asset } from "../lib/utils";
import {
  motion,
  useScroll,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { useRef } from "react";
export default function LabPortal() {
  const { t } = useTranslation();
  const ref = useRef<HTMLAnchorElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const rotate = useTransform(scrollYProgress, [0, 1], [-24, 24]);
  const y = useTransform(scrollYProgress, [0, 1], ["10%", "-10%"]);
  const reduce = useReducedMotion();
  return (
    <a className="portal section-shell" href={asset("lab/")} ref={ref}>
      <div>
        <h2>{t("lab.label")}</h2>
        <p>{t("lab.portalText")}</p>
        <span>
          {t("lab.switch")}
          <ArrowUpRight size={17} />
        </span>
      </div>
      <motion.img
        width="1200"
        height="1200"
        alt=""
        src={asset("optic.webp")}
        style={reduce ? {} : { rotate, y }}
        loading="lazy"
      />
    </a>
  );
}
