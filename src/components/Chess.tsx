import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  SkipBack,
  SkipForward,
  Play,
  Pause,
  Copy,
} from "lucide-react";
import { assets, music, themes, layouts, type Game } from "../data/chess";
import { asset, fetchJson } from "../lib/utils";

function Replay({ game }: { game: Game }) {
  const { t } = useTranslation();
  const [ply, setPly] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [guess, setGuess] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const last = game.frames.length - 1;
  const frame = game.frames[ply];
  const cells = frame.board
    .replace(/[1-8]/g, (n) => ".".repeat(Number(n)))
    .split("/")
    .join("")
    .split("");
  const black = game.side === "b";
  if (black) cells.reverse();
  function go(index: number) {
    setPlaying(false);
    setPly(index);
    setGuess(null);
    setSolved(false);
  }
  function choose(coord: string) {
    const finish = game.frames[last];
    if (guess === finish.from && coord === finish.to) {
      go(last);
      setSolved(true);
    } else setGuess(coord);
  }
  useEffect(() => {
    if (!playing) return;
    if (ply === last) {
      setPlaying(false);
      return;
    }
    const id = setTimeout(() => setPly(ply + 1), 720);
    return () => clearTimeout(id);
  }, [playing, ply, last]);
  return (
    <div className="match">
      <h3>
        {t("chess.replay")}{" "}
        <span>
          {t("chess.versus")} {game.opponent}
        </span>
      </h3>
      <div
        className="board"
        role={guess === null ? "img" : "group"}
        aria-label={t("chess.board") + " · " + (frame.san || t("chess.start"))}
      >
        {cells.map((piece, i) => {
          const idx = black ? 63 - i : i;
          const coord = "abcdefgh"[idx % 8] + (8 - Math.floor(idx / 8));
          const active =
            guess !== null
              ? guess === coord
              : frame.from === coord || frame.to === coord;
          return (
            <div
              key={i}
              className={
                active
                  ? "moved"
                  : (i + Math.floor(i / 8)) % 2
                    ? "dark-square"
                    : ""
              }
            >
              {guess !== null && (
                <button
                  className="target"
                  aria-label={
                    coord +
                    " · " +
                    t("chess.pieces." + (piece === "." ? "empty" : piece))
                  }
                  onClick={() => choose(coord)}
                />
              )}
              {piece !== "." && (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 100 100"
                  className={
                    piece.toUpperCase() === piece
                      ? "white-piece"
                      : "black-piece"
                  }
                >
                  <use
                    href={asset("brand/chess.svg") + "#" + piece.toLowerCase()}
                  />
                </svg>
              )}
            </div>
          );
        })}
      </div>
      <div className="scrub">
        <input
          type="range"
          aria-label={t("chess.move")}
          min={0}
          max={last}
          value={ply}
          onChange={(e) => go(+e.target.value)}
        />
        <output>
          {frame.san} {ply}/{last}
        </output>
      </div>
      <div className="transport">
        <button
          disabled={!ply}
          aria-label={t("chess.start")}
          onClick={() => go(0)}
        >
          <SkipBack />
        </button>
        <button
          disabled={!ply}
          aria-label={t("chess.back")}
          onClick={() => go(ply - 1)}
        >
          <ChevronLeft />
        </button>
        <button
          aria-label={t(playing ? "chess.pause" : "chess.play")}
          onClick={() => {
            if (ply === last) setPly(0);
            setGuess(null);
            setSolved(false);
            setPlaying(!playing);
          }}
        >
          {playing ? <Pause /> : <Play />}
        </button>
        <button
          disabled={ply === last}
          aria-label={t("chess.next")}
          onClick={() => go(ply + 1)}
        >
          <ChevronRight />
        </button>
        <button
          disabled={ply === last}
          aria-label={t("chess.finish")}
          onClick={() => go(last)}
        >
          <SkipForward />
        </button>
      </div>
      {game.frames[last].san?.endsWith("#") && (
        <div className="puzzle">
          <button
            className="text-link"
            onClick={() => {
              if (guess === null) {
                go(last - 1);
                setGuess("");
              } else go(0);
            }}
          >
            {t(guess === null ? "chess.puzzle" : "chess.reset")}
          </button>
          <p role="status">
            {solved
              ? t("chess.solved")
              : guess === null
                ? ""
                : t(
                    guess === game.frames[last].from
                      ? "chess.where"
                      : guess
                        ? "chess.again"
                        : "chess.find",
                  )}
          </p>
        </div>
      )}
    </div>
  );
}

function Builder() {
  const { t } = useTranslation();
  const [theme, setTheme] = useState("frost");
  const [card, setCard] = useState("pocket");
  const [status, setStatus] = useState("");
  const [failed, setFailed] = useState("");
  const url =
    assets +
    "chess-" +
    card +
    (theme === "premium" ? "" : "-" + theme) +
    ".svg";
  const markdown = "![Chess.com](" + url + ")";
  useEffect(() => {
    setStatus("");
  }, [url]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(markdown);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  }
  return (
    <div className="builder">
      <h3>{t("chess.cards")}</h3>
      <div className="options">
        <label>
          {t("chess.theme")}
          <select value={theme} onChange={(e) => setTheme(e.target.value)}>
            {themes.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("chess.layout")}
          <select value={card} onChange={(e) => setCard(e.target.value)}>
            {layouts.map((x, i) => (
              <option key={x} value={x}>
                {t("chess.modes." + i)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="sample">
        {failed === url ? (
          <p>{t("design.chessError")}</p>
        ) : (
          <img
            key={url}
            width="778"
            height="350"
            alt={t("chess.modes." + layouts.indexOf(card))}
            src={url}
            loading="lazy"
            onError={() => setFailed(url)}
          />
        )}
      </div>
      <button className="text-link" onClick={copy}>
        <Copy size={16} />
        {t(status === "copied" ? "chess.copied" : "chess.copy")}
      </button>
      {status === "manual" && (
        <input
          aria-label={t("chess.copy")}
          value={markdown}
          readOnly
          onFocus={(e) => e.target.select()}
        />
      )}
      <p>{t("chess.tip")}</p>
    </div>
  );
}

export default function Chess() {
  const { t } = useTranslation();
  const [game, setGame] = useState<Game | null>();
  const [live, setLive] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetchJson<Game | null>(assets + "replay.json", controller.signal)
      .then((data) => {
        if (!controller.signal.aborted)
          setGame(data?.frames?.length ? data : null);
      })
      .catch(() => {
        if (!controller.signal.aborted) setGame(null);
      });
    return () => controller.abort();
  }, []);
  return (
    <section id="chess" className="section-shell lounge section-space">
      <div className="section-heading">
        <h2>{t("chess.title")}</h2>
        <a className="text-link" href="https://www.chess.com/member/bappozl">
          {t("design.chessLink")}
          <ArrowUpRight size={17} />
        </a>
      </div>
      <div className="playroom">
        {game ? (
          <Replay game={game} />
        ) : (
          <p>{t(game === null ? "design.chessError" : "chess.loading")}</p>
        )}
        <Builder />
      </div>
      <a
        className="music"
        href={
          live ? music + "/redirect" : "https://open.spotify.com/user/bappoz"
        }
      >
        <h3>
          {t("chess.music")} <ArrowUpRight />
        </h3>
        <div className="sleeve">
          <img
            alt={t("chess.track")}
            src={asset("listening.svg")}
            width="778"
            height="224"
          />
          <img
            alt=""
            className={live ? "loaded" : ""}
            src={music + "/api/orchestrator?theme=sound"}
            loading="lazy"
            width="778"
            height="224"
            onLoad={(e) => setLive(e.currentTarget.naturalWidth === 778)}
            onError={() => setLive(false)}
          />
        </div>
      </a>
    </section>
  );
}
