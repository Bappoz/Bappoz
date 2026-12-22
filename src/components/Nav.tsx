import { useRef, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Menu, X, Moon, Sun, ArrowUpRight } from "lucide-react";
import { asset } from "../lib/utils";
export default function Nav({ lab = false }: { lab?: boolean }) {
  const { t, i18n } = useTranslation();
  const pt = i18n.language.startsWith("pt");
  const dialog = useRef<HTMLDialogElement>(null);
  const [dark, setDark] = useState(
    () => document.documentElement.dataset.theme === "dark",
  );
  const [current, setCurrent] = useState("");
  const menu = lab
    ? [
        ["experiments", "orbit.experiments"],
        ["simulation", "orbit.sim"],
        ["horizon", "lab.futureLabel"],
        ["lab-contact", "nav.contact"],
      ]
    : [
        ["projects", "nav.projects"],
        ["about", "nav.about"],
        ["experience", "nav.work"],
        ["chess", "nav.chess"],
      ];
  const more = lab
    ? []
    : [
        ["stack", "nav.stack"],
        ["activity", "nav.activity"],
        ["contact", "nav.contact"],
      ];
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setCurrent(e.target.id);
      },
      { rootMargin: "-15% 0px -55%" },
    );
    document
      .querySelectorAll("main section[id]")
      .forEach((e) => obs.observe(e));
    return () => obs.disconnect();
  }, []);
  function theme() {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    setDark(!dark);
    try {
      localStorage.setItem("finish", next);
    } catch {}
  }
  function link([id, label]: string[]) {
    return (
      <a
        key={id}
        aria-current={current === id ? "location" : undefined}
        href={asset(lab ? "lab/" : "") + "#" + id}
        onClick={() => dialog.current?.close()}
      >
        {t(label)}
      </a>
    );
  }
  const other = (
    <a
      className="other"
      onClick={() => dialog.current?.close()}
      href={asset(lab ? "" : "lab/")}
    >
      {t(lab ? "orbit.home" : "orbit.lab")}
      <ArrowUpRight size={15} />
    </a>
  );
  return (
    <>
      <header className="bar">
        <a className="logo" href={asset("")} aria-label={t("ui.home")}>
          <img src={asset("brand/lz.svg")} width="38" height="28" alt="" />
        </a>
        <nav aria-label={t("ui.navigation")}>
          {menu.map(link)}
          {other}
        </nav>
        <div className="tools">
          <button
            onClick={() => i18n.changeLanguage(pt ? "en" : "pt")}
            aria-label={t("studio.lang")}
          >
            {pt ? "EN" : "PT"}
          </button>
          {!lab && (
            <button
              onClick={theme}
              aria-label={t(dark ? "ui.light" : "ui.dark")}
            >
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          )}
          <button
            className="menu"
            onClick={() => dialog.current?.showModal()}
            aria-label={t("ui.menu")}
          >
            <Menu size={20} />
          </button>
        </div>
      </header>
      <dialog
        className="sheet"
        ref={dialog}
        aria-label={t("ui.navigation")}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div>
          <button
            className="dismiss"
            aria-label={t("ui.close")}
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
          {[...menu, ...more].map(link)}
          {other}
        </div>
      </dialog>
    </>
  );
}
