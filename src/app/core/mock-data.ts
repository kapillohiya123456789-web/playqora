// ---------------------------------------------------------------
// Demo catalog data: sample games, surveys, rewards and tiers.
// Everything here is content the site offers, never people or activity.
// There are no sample players, no sample history and no sample payments:
// a visitor starts from zero and only what they do in this browser is shown.
// ---------------------------------------------------------------
import { Game, Player, Reward, RewardTier, Survey } from './models';

export const MOCK_GAMES: Game[] = [
  {
    id: 'neon-racer',
    title: 'Neon Racer',
    category: 'Racing',
    description: 'Drift through glowing city streets and outrun rival drivers in high-speed night races.',
    icon: '🏎️',
    gradient: 'linear-gradient(135deg, #0ea5e9 0%, #8b5cf6 100%)',
    coinsPerPlay: 40,
    featured: true,
  },
  {
    id: 'block-blast',
    title: 'Block Blast',
    category: 'Puzzle',
    description: 'Match falling blocks and trigger explosive chain reactions before the grid fills up.',
    icon: '🧩',
    gradient: 'linear-gradient(135deg, #f472b6 0%, #fb923c 100%)',
    coinsPerPlay: 25,
    featured: true,
  },
  {
    id: 'galaxy-defender',
    title: 'Galaxy Defender',
    category: 'Arcade',
    description: 'Pilot a starfighter and protect the last colony from endless waves of alien invaders.',
    icon: '🚀',
    gradient: 'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)',
    coinsPerPlay: 35,
    featured: true,
  },
  {
    id: 'kingdom-clash',
    title: 'Kingdom Clash',
    category: 'Strategy',
    description: 'Build your castle, train an army and conquer neighbouring realms turn by turn.',
    icon: '🏰',
    gradient: 'linear-gradient(135deg, #10b981 0%, #3b82f6 100%)',
    coinsPerPlay: 50,
    featured: true,
  },
  {
    id: 'royal-poker',
    title: 'Royal Poker',
    category: 'Cards',
    description: 'Bluff, bet and read your opponents in fast-paced free-to-play poker tables.',
    icon: '🃏',
    gradient: 'linear-gradient(135deg, #ef4444 0%, #a855f7 100%)',
    coinsPerPlay: 30,
    featured: false,
  },
  {
    id: 'pixel-striker',
    title: 'Pixel Striker',
    category: 'Sports',
    description: 'Retro-style football with power shots, trick passes and quick 3-minute matches.',
    icon: '⚽',
    gradient: 'linear-gradient(135deg, #22c55e 0%, #eab308 100%)',
    coinsPerPlay: 20,
    featured: false,
  },
  {
    id: 'crystal-quest',
    title: 'Crystal Quest',
    category: 'Puzzle',
    description: 'Swap and match magical crystals across 500 hand-crafted levels.',
    icon: '💎',
    gradient: 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)',
    coinsPerPlay: 25,
    featured: false,
  },
  {
    id: 'turbo-drift',
    title: 'Turbo Drift',
    category: 'Racing',
    description: 'Master tight corners and nitro boosts across desert, snow and coastal tracks.',
    icon: '🏁',
    gradient: 'linear-gradient(135deg, #f97316 0%, #ef4444 100%)',
    coinsPerPlay: 35,
    featured: false,
  },
  {
    id: 'zombie-rush',
    title: 'Zombie Rush',
    category: 'Arcade',
    description: 'Survive the night. Grab weapons, barricade doors and hold out until sunrise.',
    icon: '🧟',
    gradient: 'linear-gradient(135deg, #14b8a6 0%, #84cc16 100%)',
    coinsPerPlay: 30,
    featured: false,
  },
  {
    id: 'chess-arena',
    title: 'Chess Arena',
    category: 'Strategy',
    description: 'Ranked chess with timed blitz modes and daily puzzles from grandmaster games.',
    icon: '♟️',
    gradient: 'linear-gradient(135deg, #64748b 0%, #0f172a 100%)',
    coinsPerPlay: 45,
    featured: false,
  },
  {
    id: 'solitaire-gold',
    title: 'Solitaire Gold',
    category: 'Cards',
    description: 'Classic Klondike and Spider solitaire with daily challenges and golden streaks.',
    icon: '🂡',
    gradient: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
    coinsPerPlay: 15,
    featured: false,
  },
  {
    id: 'hoops-legend',
    title: 'Hoops Legend',
    category: 'Sports',
    description: 'Street basketball with slam-dunk combos, 1v1 duels and weekly tournaments.',
    icon: '🏀',
    gradient: 'linear-gradient(135deg, #f97316 0%, #8b5cf6 100%)',
    coinsPerPlay: 20,
    featured: false,
  },
];

export const MOCK_REWARDS: Reward[] = [
  {
    id: 'amazon-5',
    title: '$5 Amazon Gift Card',
    description: 'Digital code delivered to your email within 24 hours.',
    icon: '🎁',
    category: 'Gift Card',
    cost: 5000,
    stock: null,
  },
  {
    id: 'steam-10',
    title: '$10 Steam Wallet',
    description: 'Top up your Steam wallet and grab the next big sale.',
    icon: '🎮',
    category: 'Gift Card',
    cost: 9500,
    stock: null,
  },
  {
    id: 'xp-boost',
    title: '2x XP Boost (24h)',
    description: 'Double your experience points for one full day.',
    icon: '⚡',
    category: 'Boost',
    cost: 800,
    stock: null,
  },
  {
    id: 'coin-boost',
    title: 'Coin Magnet (7 days)',
    description: 'Earn 50% more coins from every game for a week.',
    icon: '🧲',
    category: 'Boost',
    cost: 1500,
    stock: null,
  },
  {
    id: 'neon-skin',
    title: 'Neon Racer Car Skin',
    description: 'Exclusive chrome-violet paint job for your Neon Racer ride.',
    icon: '🎨',
    category: 'In-Game',
    cost: 1200,
    stock: null,
  },
  {
    id: 'legend-frame',
    title: 'Legendary Avatar Frame',
    description: 'Animated golden frame shown next to your name on the leaderboard.',
    icon: '🖼️',
    category: 'In-Game',
    cost: 2500,
    stock: null,
  },
  {
    id: 'hoodie',
    title: 'Playqora Hoodie',
    description: 'Premium black hoodie with the glowing Playqora logo. Free shipping.',
    icon: '🧥',
    category: 'Merch',
    cost: 18000,
    stock: null,
  },
  {
    id: 'mousepad',
    title: 'XL Gaming Mousepad',
    description: 'Desk-sized mousepad with the Playqora neon grid design.',
    icon: '🖱️',
    category: 'Merch',
    cost: 7000,
    stock: null,
  },
];

export const MOCK_TIERS: RewardTier[] = [
  {
    name: 'Bronze',
    icon: '🥉',
    minXp: 0,
    perks: ['Earn coins from every game', 'Weekly leaderboard entry'],
    color: '#cd7f32',
  },
  {
    name: 'Silver',
    icon: '🥈',
    minXp: 2500,
    perks: ['+10% coin bonus', 'Early access to new games', 'Silver profile badge'],
    color: '#c0c0c0',
  },
  {
    name: 'Gold',
    icon: '🥇',
    minXp: 7500,
    perks: ['+25% coin bonus', 'Monthly bonus chest', 'Gold profile badge', 'Priority support'],
    color: '#fbbf24',
  },
  {
    name: 'Diamond',
    icon: '💎',
    minXp: 20000,
    perks: ['+50% coin bonus', 'Exclusive Diamond rewards', 'Animated avatar frame', 'VIP tournaments'],
    color: '#22d3ee',
  },
];

/**
 * Where every visitor starts: no nickname, no coins, no history.
 * The nickname and avatar can be chosen on the profile page and are saved
 * in this browser only. This is a device profile, not a registered account.
 */
export const DEFAULT_PLAYER: Player = {
  nickname: null,
  avatar: '🎮',
  xp: 0,
  coins: 0,
  gamesPlayed: 0,
  firstPlayedAt: null,
};

/** Emoji avatars a visitor can pick for the device profile. */
export const AVATAR_CHOICES: readonly string[] = ['🎮', '🦊', '🐺', '🐉', '🌙', '🔥', '🧘', '🤖', '🔮', '👻', '🐼', '🦄'];

export const MOCK_SURVEYS: Survey[] = [
  {
    id: 's1',
    title: 'Your gaming habits',
    description: 'Tell us how, when and where you like to play.',
    icon: '🎮',
    minutes: 2,
    questions: [
      { id: 'q1', text: 'How often do you play games on Playqora?', options: ['Every day', 'A few times a week', 'Once a week', 'Less often'] },
      { id: 'q2', text: 'Which device do you play on most?', options: ['Phone', 'Tablet', 'Laptop or desktop', 'All of them'] },
      { id: 'q3', text: 'When do you usually play?', options: ['Morning', 'Afternoon', 'Evening', 'Late night'] },
      { id: 'q4', text: 'How long is a typical session?', options: ['Under 10 minutes', '10 to 30 minutes', '30 to 60 minutes', 'More than an hour'] },
    ],
  },
  {
    id: 's2',
    title: 'Favourite game types',
    description: 'Help us decide which kinds of games to add next.',
    icon: '🕹️',
    minutes: 1,
    questions: [
      { id: 'q1', text: 'Which category do you enjoy most?', options: ['Arcade', 'Puzzle', 'Strategy', 'Racing', 'Cards', 'Sports'] },
      { id: 'q2', text: 'Do you prefer playing alone or against others?', options: ['Alone', 'Against friends', 'Against anyone online', 'No preference'] },
      { id: 'q3', text: 'What matters most in a game?', options: ['Fast action', 'Deep thinking', 'Great graphics', 'High coin rewards'] },
    ],
  },
  {
    id: 's3',
    title: 'Rewards feedback',
    description: 'Rate the rewards shop and tell us what you would like to see.',
    icon: '🎁',
    minutes: 2,
    questions: [
      { id: 'q1', text: 'How happy are you with the rewards on offer?', options: ['Very happy', 'Happy', 'Neutral', 'Not happy'] },
      { id: 'q2', text: 'Which reward type would you redeem first?', options: ['Gift Card', 'In-Game', 'Merch', 'Boost'] },
      { id: 'q3', text: 'Are the coin prices fair?', options: ['Too cheap', 'Fair', 'A bit expensive', 'Far too expensive'] },
      { id: 'q4', text: 'How easy was it to find a reward you wanted?', options: ['Very easy', 'Easy', 'Hard', 'Very hard'] },
      { id: 'q5', text: 'Would you recommend the rewards shop to a friend?', options: ['Definitely', 'Probably', 'Not sure', 'No'] },
    ],
  },
  {
    id: 's4',
    title: 'Site experience',
    description: 'A quick check on how Playqora looks and feels to you.',
    icon: '✨',
    minutes: 1,
    questions: [
      { id: 'q1', text: 'How would you rate the look of the site?', options: ['Excellent', 'Good', 'Okay', 'Needs work'] },
      { id: 'q2', text: 'How fast do pages load for you?', options: ['Instant', 'Fast', 'A little slow', 'Slow'] },
      { id: 'q3', text: 'Which page do you visit most?', options: ['Home', 'Games', 'Rewards', 'Leaderboard', 'Profile'] },
    ],
  },
];

