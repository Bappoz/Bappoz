import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { asset } from "../lib/utils";

export default function Nav({ page }: { page: "home" | "lab" | "other" }) {
  const { t, i18n } = useTranslation();
  const bar = useRef<HTMLElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState({ hidden: false, solid: false });
  const pt = i18n.language.startsWith("pt");
  const home = page === "home" ? "" : asset("");
  const links = [
    [`${home}#projects`, t("nav.projects")],
    [`${home}#desk`, t("nav.desk")],
    [`${home}#motion`, t("nav.motion")],
    [`${home}#experience`, t("nav.path")],
    [`${home}#contact`, t("nav.contact")],
    [asset("lab/"), t("orbit.lab")],
  ];
  // a barra pega as cores do trecho que está embaixo dela
  useEffect(() => {
    let last = window.scrollY,
      raf = 0;
    const paint = () => {
      raf = 0;
      const y = window.scrollY;
      let under: HTMLElement | undefined;
      for (const el of document.querySelectorAll<HTMLElement>("[data-nav-bg]")) {
        const r = el.getBoundingClientRect();
        if (r.top <= 34 && r.bottom > 34) under = el;
      }
      if (under) {
        bar.current?.style.setProperty("--nav-bg", under.dataset.navBg!);
        bar.current?.style.setProperty("--nav-ink", under.dataset.navInk!);
      }
      const down = y > last;
      if (Math.abs(y - last) > 4 || y < 40)
        setState((old) => {
          const next = { hidden: down && y > 200, solid: y > 40 };
          return old.hidden === next.hidden && old.solid === next.solid ? old : next;
        });
      last = y;
    };
    const ask = () => (raf ||= requestAnimationFrame(paint));
    paint();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, [page]);
  const language = (
    <button
      lang={pt ? "en" : "pt-BR"}
      aria-label={t("studio.lang")}
      onClick={() => void i18n.changeLanguage(pt ? "en" : "pt")}
    >
      {pt ? "EN" : "PT"}
    </button>
  );
  return (
    <>
      <header className="nav" ref={bar} data-hidden={state.hidden} data-solid={state.solid}>
        <a className="brand" href={page === "home" ? "#main" : asset("")} aria-label={t("ui.home")}>
          LZ
        </a>
        {links.map(([href, label]) => (
          <a key={href} href={href} aria-current={page === "lab" && href.endsWith("lab/") ? "page" : undefined}>
            {label}
          </a>
        ))}
        {language}
        <button className="menu" aria-haspopup="dialog" onClick={() => sheet.current?.showModal()}>
          {t("ui.menu")}
        </button>
      </header>
      <dialog className="sheet" ref={sheet} aria-label={t("ui.menu")}>
        <div className="sheet-top">
          <button onClick={() => sheet.current?.close()}>{t("ui.close")}</button>
        </div>
        <nav>
          {links.map(([href, label]) => (
            <a key={href} href={href} onClick={() => sheet.current?.close()}>
              {label}
            </a>
          ))}
        </nav>
      </dialog>
    </>
  );
}
