// ---------------------------------------------------------------
// Data models (TypeScript interfaces) used across the whole app.
// An interface describes the "shape" of an object. It has no code,
// it only tells TypeScript which fields an object must have.
// ---------------------------------------------------------------

/** The categories a game can belong to. */
export type GameCategory = 'Arcade' | 'Puzzle' | 'Strategy' | 'Racing' | 'Cards' | 'Sports';

/**
 * One game in the catalog.
 * There is deliberately no rating or "players online" field: nobody has
 * rated these demo games and the site cannot count other players.
 */
export interface Game {
  id: string;
  title: string;
  category: GameCategory;
  description: string;
  /** An emoji used as the game icon (no image files needed). */
  icon: string;
  /** A CSS gradient used as the card "artwork". */
  gradient: string;
  /** Demo coins a visitor earns for one play session. */
  coinsPerPlay: number;
  /** Featured games are shown on the home page. */
  featured: boolean;
}

/** The type of reward a player can redeem coins for. */
export type RewardCategory = 'Gift Card' | 'In-Game' | 'Merch' | 'Boost';

/** One concept-preview reward item (cosmetic or boost, no monetary value, not functional in the demo). */
export interface Reward {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: RewardCategory;
  /** Price in coins. */
  cost: number;
  /** How many are left. `null` means no stock is tracked. */
  stock: number | null;
}

/**
 * A demo tier reached by earning XP (experience points). Only the name and icon
 * are shown; a tier does not unlock any bonus, prize or benefit in the demo.
 */
export interface RewardTier {
  name: string;
  icon: string;
  /** XP needed to reach this tier. */
  minXp: number;
  color: string;
}

/**
 * The visitor's device profile.
 * This is NOT a registered account: everything in it is chosen or earned in
 * this browser only and is never sent anywhere.
 */
export interface Player {
  /** Nickname chosen by the visitor. `null` until one is chosen (shown as "Guest"). */
  nickname: string | null;
  /** An emoji avatar. */
  avatar: string;
  /** Total experience points. Level is calculated from this. */
  xp: number;
  coins: number;
  /** Demo sessions started on this device. */
  gamesPlayed: number;
  /** ISO date-time of the first demo session on this device, `null` until then. */
  firstPlayedAt: string | null;
}

/** How often one game was played on this device. */
export interface GameActivity {
  gameId: string;
  plays: number;
  coinsEarned: number;
  /** ISO date-time string. */
  lastPlayedAt: string;
}

/** A record of coins earned or spent. */
export interface Transaction {
  id: string;
  type: 'earn' | 'redeem';
  title: string;
  /** Positive for earn, negative for redeem. */
  amount: number;
  /** ISO date-time string. */
  date: string;
}

/** One multiple-choice question inside a survey. */
export interface SurveyQuestion {
  id: string;
  text: string;
  /** The answers the player can pick from. Exactly one can be selected. */
  options: string[];
}

/** One survey players can complete. */
export interface Survey {
  id: string;
  title: string;
  description: string;
  /** An emoji used as the survey icon (no image files needed). */
  icon: string;
  /** Roughly how long the survey takes. */
  minutes: number;
  questions: SurveyQuestion[];
}

/** Payment methods shown in the redeem preview. None is connected; nothing is paid. */
export type RedeemMethod = 'Paytm' | 'UPI';

/** One request to convert points into money. */
export interface RedeemRequest {
  id: string;
  method: RedeemMethod;
  /** Points spent on this request. */
  points: number;
  /** Money value shown to the player, e.g. "₹50.00" or "$1.00". */
  value: string;
  /** Where the money would go, always in masked form: mobile number, UPI id or email. */
  destination: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Paid';
  /** ISO date-time string. */
  date: string;
}
