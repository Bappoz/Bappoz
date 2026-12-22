export const assets =
  "https://raw.githubusercontent.com/Bappoz/chess_readme_status/main/assets/";
export const music = "https://spotify-now-playing-m4yj.onrender.com";
export const themes = [
  "frost",
  "carbon",
  "dusk",
  "premium",
  "claude",
  "editorial",
  "wood",
  "tech",
  "glass",
  "piece",
  "light",
  "light-editorial",
  "chess",
  "matrix",
  "midnight",
  "neon",
  "ocean",
  "github",
  "github-light",
];
export const layouts = [
  "pocket",
  "rings",
  "pulse",
  "studio",
  "gitlog",
  "last-game",
  "openings",
  "activity",
  "stats",
  "stats-rapid",
  "stats-blitz",
  "stats-bullet",
  "stats-daily",
];
export interface Frame {
  board: string;
  san?: string;
  from?: string;
  to?: string;
}
export interface Game {
  opponent: string;
  side: "w" | "b";
  frames: Frame[];
}
