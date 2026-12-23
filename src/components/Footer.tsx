import { useTranslation } from "react-i18next";

export default function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="foot">
      <span>
        © {new Date().getFullYear()} {t("studio.first")} {t("studio.last")}
      </span>
      <a href="#main">{t("design.backTop")}</a>
    </footer>
  );
}
