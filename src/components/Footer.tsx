import { useTranslation } from "react-i18next";
import { ArrowUp } from "lucide-react";
export default function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="section-shell">
      <span>
        © {new Date().getFullYear()} {t("studio.first")} {t("studio.last")}
      </span>
      <a href="#main">
        {t("design.backTop")} <ArrowUp size={16} />
      </a>
    </footer>
  );
}
