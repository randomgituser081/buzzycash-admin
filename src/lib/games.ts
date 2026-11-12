// The 11 PluserGames virtual games, keyed by the category the API stores with each round.
export type GameInfo = { category: string; name: string; image: string };

export const GAMES: GameInfo[] = [
  { category: "Crash", name: "Crash", image: "/games/crash.png" },
  { category: "Mines", name: "Mines", image: "/games/mines.png" },
  { category: "Dice", name: "Dice", image: "/games/dice.png" },
  { category: "Lottery", name: "Lottery", image: "/games/lottery.png" },
  { category: "Card", name: "Card", image: "/games/card.png" },
  { category: "Toss", name: "Coin", image: "/games/coin.png" },
  { category: "Pot", name: "Hot Cold", image: "/games/hotcold.png" },
  { category: "Box", name: "Lucky Box", image: "/games/luckybox.png" },
  { category: "Reel", name: "Reel Streak", image: "/games/reel.png" },
  { category: "RockPaperScissors", name: "RPS Bet", image: "/games/rps.png" },
  { category: "SpinTheWheel", name: "Spin 2 Win", image: "/games/spin.png" },
];

const byCategory = new Map(GAMES.map((g) => [g.category.toLowerCase(), g]));

export function gameInfo(category: string): GameInfo {
  return byCategory.get((category || "").toLowerCase()) || { category, name: category || "Unknown", image: "" };
}

export type RoundResult = {
  stake: number;
  payout: number;
  won: boolean;
  draw: boolean;
  multiplier: string;
  detail: Record<string, unknown>;
};

// The API returns each round's stored result as base64 JSON (a Go []byte). Each game uses its
// own shape, so keys are matched loosely and searched in nested objects.
export function decodeMetadata(raw: unknown): Record<string, unknown> {
  if (!raw) return {};
  if (typeof raw === "object") return raw as Record<string, unknown>;
  if (typeof raw !== "string") return {};
  for (const attempt of [() => JSON.parse(atob(raw)), () => JSON.parse(raw)]) {
    try {
      const v = attempt();
      if (v && typeof v === "object") return v as Record<string, unknown>;
    } catch {
      /* try the next form */
    }
  }
  return {};
}

const clean = (k: string) => k.toLowerCase().replace(/[_\s]/g, "");

function search(data: Record<string, unknown>, keys: string[]): unknown {
  const wanted = keys.map(clean);
  for (const [k, v] of Object.entries(data)) {
    if (wanted.includes(clean(k))) return v;
  }
  for (const v of Object.values(data)) {
    if (v && typeof v === "object" && !Array.isArray(v)) {
      const found = search(v as Record<string, unknown>, keys);
      if (found !== undefined) return found;
    }
  }
  return undefined;
}

export function roundResult(metadata: unknown): RoundResult {
  const detail = decodeMetadata(metadata);
  const stake = Number(search(detail, ["stake"]) ?? 0) || 0;
  const payout = Number(search(detail, ["payout"]) ?? 0) || 0;
  const winner = String(search(detail, ["winner"]) ?? "").toLowerCase();
  // Most games store is_win; Dice stores win, Card stores correct, RPS stores the winner.
  const isWin = search(detail, ["is_win", "iswin", "win", "correct"]);
  const won = isWin === true || winner === "user";
  const draw = winner === "draw";
  const mult = search(detail, ["multiplier"]);
  return { stake, payout, won, draw, multiplier: mult === undefined ? "" : String(mult), detail };
}
