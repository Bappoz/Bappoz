import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { useTranslation } from "react-i18next";
import EmbeddedLab from "./components/EmbeddedLab";
import Nav from "./components/Nav";
import Footer from "./components/Footer";
import ScrollRail from "./components/ScrollRail";
import Hero from "./sections/Hero";
import Showcase from "./sections/Showcase";
import Catalogue from "./sections/Catalogue";
import Desk from "./sections/Desk";
import Motion from "./sections/Motion";
import Brasilia from "./sections/Brasilia";
import Toolkit from "./sections/Toolkit";
import Chess from "./sections/Chess";
import Contact from "./sections/Contact";
import { useLenis } from "./hooks/useLenis";
import { asset } from "./lib/utils";

export default function App() {
  const { t, i18n } = useTranslation();
  useLenis();
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const path = window.location.pathname.replace(/\/$/, "");
  const isHome = path === base || path === `${base}/index.html` || path === "";
  const isLab = path === `${base}/lab` || path === `${base}/lab/index.html`;
  useEffect(() => {
    document.documentElement.dataset.portfolio = isLab ? "lab" : "software";
  }, [isLab]);
  useEffect(() => {
    document.documentElement.lang = i18n.language.startsWith("pt")
      ? "pt-BR"
      : "en";
    document.title = isLab
      ? t("lab.pageTitle")
      : isHome
        ? t("design.pageTitle")
        : t("notFound.pageTitle");
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", t("design.metaDescription"));
  }, [i18n.language, isHome, isLab, t]);

  useEffect(() => {
    if ((!isHome && !isLab) || !window.location.hash) return;
    let cancelled = false;
    // A static-host entry can resolve its fragment before React mounts the sections.
    // Wait for local fonts so the section position is also stable on first load.
    void document.fonts.ready.then(() => {
      if (cancelled) return;
      const id = window.location.hash.slice(1);
      document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
    });
    return () => {
      cancelled = true;
    };
  }, [isHome, isLab]);
  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#main">
        {t("ui.skip")}
      </a>
      <Nav page={isHome ? "home" : isLab ? "lab" : "other"} />
      {isHome ? (
        <main id="main">
          <Hero />
          <Showcase />
          <Catalogue />
          <Desk />
          <Motion />
          <Brasilia />
          <Toolkit />
          <Chess />
          <Contact />
        </main>
      ) : isLab ? (
        <EmbeddedLab />
      ) : (
        <main id="main" className="lost" data-nav-bg="#eef1f0" data-nav-ink="#1428aa">
          <b aria-hidden="true">404</b>
          <h1>{t("notFound.title")}</h1>
          <p>{t("notFound.description")}</p>
          <a className="btn" href={asset("")}>
            {t("notFound.back")}
          </a>
        </main>
      )}
      <Footer />
      <ScrollRail />
    </MotionConfig>
  );
}
