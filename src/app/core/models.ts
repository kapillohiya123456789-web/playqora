// ---------------------------------------------------------------
// Data models (TypeScript interfaces) used across the whole app.
// An interface describes the "shape" of an object. It has no code,
// it only tells TypeScript which fields an object must have.
// ---------------------------------------------------------------

/** The categories a game can belong to. */
export type GameCategory = 'Arcade' | 'Puzzle' | 'Strategy' | 'Racing' | 'Cards' | 'Sports';

/** One game in the catalog. */
export interface Game {
  id: string;
  title: string;
  category: GameCategory;
  description: string;
  /** An emoji used as the game icon (no image files needed). */
  icon: string;
  /** A CSS gradient used as the card "artwork". */
  gradient: string;
  /** Average rating from 0 to 5. */
  rating: number;
  /** How many people are playing right now. */
  playersOnline: number;
  /** Coins a player earns for one play session. */
  coinsPerPlay: number;
  /** Featured games are shown on the home page. */
  featured: boolean;
}

/** The type of reward a player can redeem coins for. */
export type RewardCategory = 'Gift Card' | 'In-Game' | 'Merch' | 'Boost';

/** One item in the rewards shop. */
export interface Reward {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: RewardCategory;
  /** Price in coins. */
  cost: number;
  /** How many are left. `null` means unlimited. */
  stock: number | null;
}

/** A membership tier unlocked by earning XP (experience points). */
export interface RewardTier {
  name: string;
  icon: string;
  /** XP needed to reach this tier. */
  minXp: number;
  perks: string[];
  color: string;
}

/** A player account. */
export interface Player {
  id: string;
  username: string;
  /** An emoji avatar. */
  avatar: string;
  country: string;
  /** Total experience points. Level is calculated from this. */
  xp: number;
  coins: number;
  gamesPlayed: number;
  wins: number;
  /** Points scored this week (used by the leaderboard). */
  weeklyScore: number;
  /** Points scored since joining (used by the leaderboard). */
  allTimeScore: number;
  /** ISO date string, e.g. "2025-03-14". */
  joinedAt: string;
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

/** How a player can be paid out when redeeming points. */
export type RedeemMethod = 'Paytm' | 'UPI' | 'PayPal';

/** One request to convert points into money. */
export interface RedeemRequest {
  id: string;
  method: RedeemMethod;
  /** Points spent on this request. */
  points: number;
  /** Money value shown to the player, e.g. "₹50.00" or "$1.00". */
  value: string;
  /** Where the money goes: mobile number, UPI id or email. */
  destination: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Paid';
  /** ISO date-time string. */
  date: string;
}
