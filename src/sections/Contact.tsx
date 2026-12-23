import { useRef, useState } from "react";
import { motion, useTransform } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Check, Copy } from "lucide-react";
import { socials } from "../data/socials";
import { useStretch } from "../lib/scroll";

const mail = socials.find((s) => s.key === "email")!;

export default function Contact() {
  const { t } = useTranslation();
  const root = useRef<HTMLElement>(null);
  const p = useStretch(root, ["start end", "end end"], 1);
  // as três tintas chegam fora de registro e se encaixam no fim da página
  const left = useTransform(p, [0.2, 0.95], ["-9%", "0%"]);
  const right = useTransform(p, [0.2, 0.95], ["11%", "0%"]);
  const up = useTransform(p, [0.2, 0.95], ["30%", "0%"]);
  const topics = t("design.contactTopics", { returnObjects: true }) as string[];
  const [topic, setTopic] = useState(0);
  const [state, setState] = useState<"" | "copied" | "failed">("");
  const words = [t("design.contactTitle1"), t("design.contactTitle2")];
  const word = (
    <>
      {words[0]}
      <br />
      {words[1]}
    </>
  );
  return (
    <section
      id="contact"
      className="contact"
      ref={root}
      data-nav-bg="#eef1f0"
      data-nav-ink="#1428aa"
    >
      <h2 aria-label={words.join(" ")}>
        <motion.span className="y" style={{ x: right, y: up }} aria-hidden="true">
          {word}
        </motion.span>
        <motion.span className="r" style={{ x: left }} aria-hidden="true">
          {word}
        </motion.span>
        <motion.span className="b" style={{ x: right }} aria-hidden="true">
          {word}
        </motion.span>
      </h2>
      <div className="contact-grid">
        <div>
          <p className="lead">{t("contact.subtitle")}</p>
          <div className="topics" role="group" aria-label={t("design.contactSubject")}>
            {topics.map((label, i) => (
              <button key={label} aria-pressed={topic === i} onClick={() => setTopic(i)}>
                {label}
              </button>
            ))}
          </div>
          <a
            className="btn"
            href={`${mail.href}?subject=${encodeURIComponent(topics[topic])}`}
          >
            {t("contact.email_cta")}
          </a>
          <p className="address">
            {mail.handle}
            <button
              onClick={() =>
                navigator.clipboard
                  .writeText(mail.handle)
                  .then(() => setState("copied"))
                  .catch(() => setState("failed"))
              }
              aria-label={t("design.copyEmail")}
            >
              {state === "copied" ? <Check size={18} /> : <Copy size={18} />}
            </button>
          </p>
          <p role="status" className="note">
            {state && t(state === "copied" ? "design.copied" : "design.copyError")}
          </p>
        </div>
        <ul>
          {socials
            .filter((s) => s.key !== "email")
            .map((s) => (
              <li key={s.key}>
                <a href={s.href} target="_blank" rel="noreferrer">
                  {s.label}
                </a>
              </li>
            ))}
        </ul>
      </div>
    </section>
  );
}
