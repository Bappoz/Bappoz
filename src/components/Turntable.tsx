import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { music } from "../data/chess";
import { asset, fetchJson } from "../lib/utils";
import { ExternalLink } from "./Ui";

type Track = { name: string; artist: string; album: string; url: string; cover: string; played_at?: string };
type Recent = { playing: Track | null; tracks: Track[] };

/** Vitrola com as últimas músicas do Spotify. Passar por uma música coloca o disco dela. */
export default function Turntable() {
  const { t, i18n } = useTranslation();
  const [recent, setRecent] = useState<Recent | null>();
  const [pick, setPick] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    // o serviço gratuito dorme e pode levar um minuto para acordar
    fetchJson<Recent>(`${music}/api/recent`, controller.signal, 80000)
      .then((data) => setRecent(data.playing || data.tracks?.length ? data : null))
      .catch(() => {
        if (!controller.signal.aborted) setRecent(null);
      });
    return () => controller.abort();
  }, []);
  const playing = recent?.playing;
  const tracks = recent
    ? [...(playing ? [playing] : []), ...recent.tracks.filter((x) => x.url !== playing?.url)].slice(0, 10)
    : [];
  const disc = tracks[pick];
  return (
    <div className="turntable" data-idle={!disc}>
      <div className="record" aria-hidden="true">
        <img
          className="vinyl"
          data-spin={Boolean(disc)}
          src={asset("art/vinil.webp")}
          width={640}
          height={645}
          alt=""
          loading="lazy"
        />
        {disc && <img key={disc.cover} className="cover" src={disc.cover} width={640} height={640} alt="" />}
      </div>
      <div className="queue">
        <h3>{t("chess.music")}</h3>
        {disc ? (
          <ol>
            {tracks.map((track, i) => (
              <li key={track.url}>
                <a
                  href={track.url}
                  target="_blank"
                  rel="noreferrer"
                  data-on={i === pick}
                  onPointerEnter={() => setPick(i)}
                  onFocus={() => setPick(i)}
                >
                  <img src={track.cover} width={48} height={48} alt="" loading="lazy" />
                  <span>
                    <strong>{track.name}</strong>
                    {track.artist}
                  </span>
                  <small>
                    {track === playing ? t("chess.now") : track.played_at && ago(track.played_at, i18n.language)}
                  </small>
                </a>
              </li>
            ))}
          </ol>
        ) : (
          <p role="status">{t(recent === null ? "chess.musicOff" : "chess.musicWait")}</p>
        )}
        <ExternalLink href="https://open.spotify.com/user/bappoz" className="out">
          {t("chess.profile")}
        </ExternalLink>
      </div>
    </div>
  );
}

function ago(date: string, language: string) {
  const minutes = Math.round((Date.parse(date) - Date.now()) / 60000);
  const format = new Intl.RelativeTimeFormat(language, { numeric: "auto", style: "short" });
  if (minutes > -60) return format.format(Math.min(0, minutes), "minute");
  if (minutes > -1440) return format.format(Math.round(minutes / 60), "hour");
  return format.format(Math.round(minutes / 1440), "day");
}
