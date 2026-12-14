// Tidebound Angler — species, spots and tackle data.
export const SPECIES = [
  { name: "Sunny Perch",      spot: 0, rarity: 0, kg: [0.2, 0.9],  price: 6,   body: "#f4b942", fin: "#e07b2a", fight: 0.5 },
  { name: "Harbor Mullet",    spot: 0, rarity: 0, kg: [0.4, 1.6],  price: 9,   body: "#9fb6c3", fin: "#5d7d8c", fight: 0.7 },
  { name: "Coral Snapper",    spot: 0, rarity: 1, kg: [0.8, 2.8],  price: 22,  body: "#ef6f6c", fin: "#c94f4d", fight: 1.0 },
  { name: "Golden Koi",       spot: 0, rarity: 3, kg: [1.5, 4.0],  price: 140, body: "#ffd166", fin: "#f08c00", fight: 1.3, when: "dawn" },
  { name: "Mangrove Jack",    spot: 1, rarity: 0, kg: [0.6, 2.2],  price: 16,  body: "#7a9e43", fin: "#4c6b26", fight: 1.0 },
  { name: "Mudskipper King",  spot: 1, rarity: 1, kg: [0.3, 1.0],  price: 30,  body: "#b08968", fin: "#7f5539", fight: 0.8 },
  { name: "Silver Barramundi",spot: 1, rarity: 2, kg: [2.0, 6.5],  price: 65,  body: "#cfd8dc", fin: "#78909c", fight: 1.6 },
  { name: "Emerald Arowana",  spot: 1, rarity: 3, kg: [1.0, 3.2],  price: 180, body: "#2ec4b6", fin: "#0e7c72", fight: 1.8, when: "dusk" },
  { name: "Moon Tang",        spot: 2, rarity: 1, kg: [0.5, 1.8],  price: 40,  body: "#5e60ce", fin: "#3f37c9", fight: 1.2 },
  { name: "Reef Grouper",     spot: 2, rarity: 1, kg: [2.5, 8.0],  price: 75,  body: "#8d6e63", fin: "#5d4037", fight: 1.9 },
  { name: "Phantom Marlin",   spot: 2, rarity: 2, kg: [8.0, 22.0], price: 220, body: "#4361ee", fin: "#7209b7", fight: 2.6 },
  { name: "Starlight Leviathan", spot: 2, rarity: 3, kg: [15.0, 40.0], price: 500, body: "#caf0f8", fin: "#48cae4", fight: 3.2, when: "night" },
];
export const RARITY = ["Common", "Uncommon", "Rare", "Legendary"];
export const RARITY_COLOR = ["#cfe8f3", "#7bf1a8", "#c77dff", "#ffd166"];
export const SPOTS = [
  { name: "Dawn Pier",     cost: 0,   sky: ["#f7c59f", "#f2a65a", "#7fb3d5"], water: ["#2e86ab", "#155e75"], hill: "#5b8e7d" },
  { name: "Mangrove Bend", cost: 120, sky: ["#b7e4c7", "#74c69d", "#40916c"], water: ["#1b7a6e", "#0d4f46"], hill: "#2d6a4f" },
  { name: "Moonlit Reef",  cost: 350, sky: ["#0b1d3a", "#173a5e", "#2a6f97"], water: ["#14476b", "#082f49"], hill: "#12324a" },
];
export const GEAR = [
  { key: "rod",  name: "Rod",   desc: "Longer casts, faster reeling", tiers: ["Bamboo Pole", "Carbon Rod", "Titanium Rod", "Aurora Rod"], prices: [0, 60, 160, 380] },
  { key: "line", name: "Line",  desc: "Wider safe tension zone",      tiers: ["Twine", "Braided Line", "Steel Leader", "Dragon Silk"], prices: [0, 50, 140, 320] },
  { key: "lure", name: "Lure",  desc: "Rarer fish bite more often",   tiers: ["Worm", "Shiny Spoon", "Glow Jig", "Starlight Lure"], prices: [0, 70, 180, 420] },
];
export const PHASES = ["Dawn", "Morning", "Midday", "Afternoon", "Dusk", "Night"];
