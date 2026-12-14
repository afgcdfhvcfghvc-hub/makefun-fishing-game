// Tideledger content tables: 48 fish species, 6 fishing spots, 8 baits, 6 rods,
// 6 upgrades, 12 quests and 4 weathers. Every number in the title and HUD is
// counted from these arrays at runtime, so the game can never over-claim.

export const RARITY = [
  { name: "Common", color: "#b8c7c9", stars: 1 },
  { name: "Uncommon", color: "#7fd08a", stars: 2 },
  { name: "Rare", color: "#57b7e8", stars: 3 },
  { name: "Epic", color: "#c792ea", stars: 4 },
  { name: "Legendary", color: "#ffb84d", stars: 5 },
];

// shape: 0 deep-bodied, 1 torpedo, 2 flat/ray, 3 eel, 4 shark-like, 5 round
// pattern: stripes | spots | bands | scales | plain | glow
function fish(name, spot, rarity, minKg, maxKg, price, colors, pattern, shape, bait, time, fight, blurb) {
  return { name, spot, rarity, minKg, maxKg, price, colors, pattern, shape, bait, time, fight, blurb };
}

export const SPECIES = [
  // --- Willow Pond (spot 0) ---
  fish("Sun Perch", 0, 0, 0.2, 0.9, 14, ["#e8a33d", "#f7e3b0", "#c96f1e"], "stripes", 0, 0, "day", 0.25, "Warm as the shallows it haunts."),
  fish("Mud Minnow", 0, 0, 0.05, 0.3, 9, ["#8a7a5c", "#d8c9a3", "#5c4f38"], "spots", 1, 1, "any", 0.15, "Small, brave, everywhere."),
  fish("Reed Carp", 0, 0, 0.8, 3.4, 11, ["#7d9b57", "#e3ecc8", "#4d6b34"], "scales", 0, 1, "dawn", 0.4, "Tastes faintly of summer rain."),
  fish("Speckled Trout", 0, 1, 0.4, 1.8, 26, ["#9db8a4", "#f2ecd8", "#d96b4f"], "spots", 1, 2, "dawn", 0.5, "Each spot a freckle of cold water."),
  fish("Golden Tench", 0, 1, 0.6, 2.6, 30, ["#d9b84a", "#f7ecc0", "#a87f24"], "scales", 0, 5, "dusk", 0.45, "The pond's slow, gilded elder."),
  fish("Pond Pikelet", 0, 2, 1.2, 4.8, 34, ["#5f7f4a", "#dfe8c0", "#31481f"], "bands", 1, 3, "day", 0.7, "A grin with fins. Mind your fingers."),
  fish("Mirror Carp", 0, 2, 1.5, 6.0, 38, ["#c9a86a", "#f4e8cc", "#8a6a34"], "scales", 5, 1, "dusk", 0.65, "Its scales throw back the whole sky."),
  fish("Kingfisher Koi", 0, 3, 1.0, 3.2, 95, ["#2e8fa3", "#f4f0e0", "#e86a3d"], "bands", 0, 6, "dawn", 0.8, "Blue as the bird it is named for."),
  // --- Misty River (spot 1) ---
  fish("Silver Dace", 1, 0, 0.1, 0.5, 12, ["#b9cdd6", "#f4f8f8", "#6d8a96"], "plain", 1, 0, "any", 0.2, "A coin flipping in the current."),
  fish("Current Chub", 1, 0, 0.5, 2.2, 13, ["#8fa3a8", "#e8ece0", "#54686e"], "scales", 1, 1, "day", 0.35, "Built by the river, for the river."),
  fish("Brown Trout", 1, 1, 0.5, 2.8, 30, ["#a8793f", "#f0e0bc", "#5c3d1e"], "spots", 1, 2, "dawn", 0.6, "Wary, spotted, worth the wait."),
  fish("River Barbel", 1, 1, 0.9, 4.0, 24, ["#9a8a6a", "#ece2c8", "#66573c"], "plain", 1, 0, "dusk", 0.55, "Whiskers that taste the riverbed."),
  fish("Ghost Catfish", 1, 2, 2.0, 9.0, 42, ["#aebfc4", "#eef4f4", "#72868e"], "plain", 3, 3, "night", 0.75, "Pale as fog, strong as a root."),
  fish("King Salmon", 1, 2, 2.5, 11.0, 55, ["#c97a6a", "#f4e2d4", "#7d4034"], "spots", 1, 4, "dawn", 0.85, "It swam an ocean to meet your hook."),
  fish("Rapids Sturgeon", 1, 3, 4.0, 18.0, 78, ["#6d7f88", "#d8e2e4", "#3d4c54"], "bands", 4, 3, "day", 0.95, "Armoured like a sunken knight."),
  fish("Mist Leviathan", 1, 4, 8.0, 26.0, 160, ["#7fa8b8", "#eef6f8", "#3d6a7d"], "glow", 4, 6, "night", 1.15, "The river keeps one secret. This is it."),
  // --- Coral Lagoon (spot 2) ---
  fish("Reef Damsel", 2, 0, 0.05, 0.25, 22, ["#3d7fd9", "#cfe6f8", "#1e4a8a"], "plain", 0, 3, "day", 0.2, "A sapphire with opinions."),
  fish("Parrot Wrasse", 2, 0, 0.4, 1.6, 28, ["#3db894", "#d8f4e4", "#e86a8a"], "bands", 0, 3, "day", 0.4, "Crunching coral since dawn."),
  fish("Sunset Anthias", 2, 1, 0.1, 0.4, 40, ["#f08a3d", "#fde8cc", "#c94f6a"], "stripes", 0, 2, "dusk", 0.3, "A piece of the evening, swimming."),
  fish("Lionfish", 2, 1, 0.5, 1.4, 48, ["#b84a3d", "#f8e8d8", "#6e2418"], "stripes", 0, 3, "any", 0.55, "Beautiful. Do not hug."),
  fish("Moray Eel", 2, 2, 1.5, 6.5, 52, ["#5c7a3d", "#e4ecc8", "#33481e"], "spots", 3, 3, "night", 0.8, "All muscle, all grin."),
  fish("Lagoon Grouper", 2, 2, 2.5, 12.0, 46, ["#7a6a8a", "#e8e0f0", "#463a54"], "spots", 5, 3, "day", 0.85, "A boulder that decided to swim."),
  fish("Prism Angel", 2, 3, 0.3, 1.0, 130, ["#e8e4f4", "#ffffff", "#57b7e8"], "bands", 2, 6, "dawn", 0.6, "Light bends politely around it."),
  fish("Crown Manta", 2, 4, 15.0, 45.0, 150, ["#3d4a6e", "#d8e4f4", "#ffb84d"], "spots", 2, 4, "dusk", 1.2, "A flying carpet with a crown of gold."),
  // --- Mangrove Bay (spot 3) ---
  fish("Mudskipper", 3, 0, 0.05, 0.2, 16, ["#8a6a4a", "#e8dcc4", "#54402a"], "spots", 5, 2, "day", 0.15, "It walks. It judges. It bites."),
  fish("Archerfish", 3, 0, 0.2, 0.7, 24, ["#c9c2a8", "#f6f2e2", "#3d3a2e"], "bands", 0, 2, "day", 0.3, "Spits at flies, falls for crickets."),
  fish("Mangrove Snapper", 3, 1, 0.8, 3.6, 36, ["#c96a4a", "#f8e4d4", "#7d3a24"], "stripes", 0, 3, "dusk", 0.55, "Roots above, teeth below."),
  fish("Bonefish", 3, 1, 1.0, 4.2, 44, ["#c4d2d6", "#f8fcfc", "#7d929a"], "plain", 1, 3, "dawn", 0.7, "The flats' silver ghost."),
  fish("Bay Tarpon", 3, 2, 3.0, 15.0, 58, ["#9fb8c4", "#eef6f8", "#54707e"], "scales", 1, 4, "dawn", 0.95, "It leaps like it owes the sky money."),
  fish("Hammer Pup", 3, 2, 2.0, 8.0, 62, ["#8a9aa8", "#eef2f4", "#4a5a68"], "plain", 4, 3, "day", 0.9, "A small shark with a wide view."),
  fish("Golden Pomfret", 3, 3, 1.2, 4.5, 110, ["#e3b84a", "#fdf0cc", "#a87f24"], "plain", 2, 6, "dusk", 0.75, "A coin the bay minted itself."),
  fish("Pearl Barracuda", 3, 4, 4.0, 16.0, 170, ["#b8cdd4", "#ffffff", "#e8a3c4"], "stripes", 1, 6, "night", 1.25, "Fast, pale, and suddenly very close."),
  // --- Frozen Fjord (spot 4) ---
  fish("Ice Cod", 4, 0, 0.8, 3.8, 20, ["#a8bcc4", "#eef6f8", "#5c747e"], "spots", 1, 3, "any", 0.4, "Cold outside, colder inside."),
  fish("Arctic Char", 4, 0, 0.6, 2.8, 32, ["#7d94a8", "#f4e4dc", "#d96b4f"], "spots", 1, 2, "dawn", 0.5, "Pink-bellied under the ice."),
  fish("Snow Haddock", 4, 1, 0.7, 3.2, 28, ["#c4d4da", "#ffffff", "#72868e"], "plain", 1, 0, "day", 0.45, "Wearing the fjord's colours."),
  fish("Frost Pike", 4, 1, 1.5, 6.0, 40, ["#6d94a8", "#e4f0f4", "#33505e"], "bands", 1, 4, "day", 0.75, "Winter, given a jaw."),
  fish("Glacier Salmon", 4, 2, 2.0, 9.5, 66, ["#c98a7a", "#f8ece4", "#7d4a3d"], "spots", 1, 4, "dawn", 0.9, "It remembers a colder ocean."),
  fish("Crystal Eel", 4, 2, 1.0, 4.0, 84, ["#bfe6f2", "#ffffff", "#57b7e8"], "glow", 3, 5, "night", 0.8, "You can see its heart beating."),
  fish("Aurora Trout", 4, 3, 0.8, 3.0, 140, ["#4a7d8a", "#e8f8ec", "#7fd08a"], "glow", 1, 6, "night", 0.85, "It carries the northern lights."),
  fish("Fjord Leviathan", 4, 4, 12.0, 40.0, 190, ["#4a6a7d", "#d8ecf4", "#bfe6f2"], "bands", 4, 6, "dusk", 1.3, "The ice groans when it turns."),
  // --- Volcanic Deep (spot 5) ---
  fish("Ash Angler", 5, 1, 0.5, 2.0, 55, ["#4a4048", "#c9bcc4", "#ffb84d"], "glow", 5, 5, "night", 0.6, "Its lantern is not for you."),
  fish("Lava Eel", 5, 1, 1.0, 4.5, 70, ["#8a3d24", "#f8dcc4", "#ffb84d"], "glow", 3, 3, "any", 0.8, "Warm to the touch. Somehow."),
  fish("Obsidian Shark", 5, 2, 3.0, 14.0, 95, ["#2e2a33", "#8a8296", "#e86a3d"], "plain", 4, 3, "night", 1.0, "Black glass with teeth."),
  fish("Ember Ray", 5, 2, 2.5, 10.0, 88, ["#6e3a2e", "#f4dcc8", "#ff8a3d"], "spots", 2, 4, "dusk", 0.9, "A coal that learned to fly."),
  fish("Magma Grouper", 5, 3, 3.5, 16.0, 120, ["#7d4034", "#f8e0cc", "#ffb84d"], "spots", 5, 3, "day", 1.0, "It sulks in the warm vents."),
  fish("Phoenix Koi", 5, 3, 1.2, 3.8, 180, ["#e86a3d", "#fff0d8", "#c92e4a"], "bands", 0, 7, "dawn", 0.9, "Reborn every sunrise, allegedly."),
  fish("Abyss Lantern", 5, 4, 0.4, 1.5, 260, ["#1e2a3d", "#bfe6f2", "#57e8d8"], "glow", 5, 5, "night", 0.7, "A star that fell the wrong way."),
  fish("Cinder Leviathan", 5, 4, 15.0, 55.0, 300, ["#3d2a24", "#e8c4a8", "#ff6a3d"], "glow", 4, 7, "night", 1.45, "The mountain's oldest tenant."),
];

export const SPOTS = [
  { name: "Willow Pond", biome: "pond", unlock: 1, depth: "2 m", fee: 0,
    sky: ["#8ec9e8", "#dff2f8"], water: ["#3d8a9e", "#175263"], land: "#5c8a4a",
    desc: "Gentle water, honest fish. Learn the line here.", best: "Dawn" },
  { name: "Misty River", biome: "river", unlock: 2, depth: "4 m", fee: 15,
    sky: ["#a8c4cc", "#e8f0ee"], water: ["#4a8a8a", "#1e4a4e"], land: "#4a6e52",
    desc: "Fast current, faster salmon. Watch the runs.", best: "Dawn" },
  { name: "Coral Lagoon", biome: "lagoon", unlock: 3, depth: "6 m", fee: 35,
    sky: ["#7fd0e8", "#fdf0d8"], water: ["#2ea8b8", "#0f5e73"], land: "#6fae8a",
    desc: "Glass-clear water over living colour.", best: "Day" },
  { name: "Mangrove Bay", biome: "mangrove", unlock: 4, depth: "5 m", fee: 60,
    sky: ["#f4c48a", "#fdeeda"], water: ["#3d9484", "#14524a"], land: "#3d6e3d",
    desc: "Roots, tarpon, and things with hammers.", best: "Dusk" },
  { name: "Frozen Fjord", biome: "fjord", unlock: 6, depth: "14 m", fee: 110,
    sky: ["#b8d4e8", "#f4f8fc"], water: ["#4a7d9e", "#16324a"], land: "#e8f0f4",
    desc: "Through the ice, into the blue dark.", best: "Night" },
  { name: "Volcanic Deep", biome: "volcano", unlock: 8, depth: "30 m", fee: 200,
    sky: ["#5c4a5e", "#f4b48a"], water: ["#7d4a3d", "#2a1610"], land: "#3d2e2a",
    desc: "Warm vents, glowing fish, no refunds.", best: "Night" },
];

export const BAITS = [
  { name: "Garden Worm", price: 2, rare: 0.0, bite: 1.0, icon: "worm", desc: "The classic. Everything nibbles." },
  { name: "Sweet Corn", price: 3, rare: 0.1, bite: 0.95, icon: "corn", desc: "Carp cannot resist." },
  { name: "Cricket", price: 4, rare: 0.15, bite: 1.05, icon: "cricket", desc: "Trout hear it thinking." },
  { name: "Bay Shrimp", price: 6, rare: 0.25, bite: 1.1, icon: "shrimp", desc: "Saltwater candy." },
  { name: "Glow Minnow", price: 9, rare: 0.4, bite: 1.0, icon: "minnow", desc: "For fish that chase light." },
  { name: "Cheese Cube", price: 5, rare: 0.2, bite: 0.9, icon: "cheese", desc: "Catfish gossip travels fast." },
  { name: "Pearl Lure", price: 14, rare: 0.65, bite: 0.9, icon: "pearl", desc: "It winks at the rare ones." },
  { name: "Dragonfly", price: 18, rare: 0.85, bite: 1.0, icon: "dragonfly", desc: "Legends look up for this." },
];

export const RODS = [
  { name: "Bamboo Pole", price: 0, power: 1.0, control: 1.0, cast: 1.0, desc: "Grandpa's. It creaks with wisdom." },
  { name: "Fiberglass Rod", price: 120, power: 1.2, control: 1.15, cast: 1.1, desc: "Forgiving when the fish runs." },
  { name: "Carbon Rod", price: 320, power: 1.45, control: 1.35, cast: 1.25, desc: "Feather-light, stubborn-strong." },
  { name: "Tournament Rod", price: 750, power: 1.75, control: 1.6, cast: 1.4, desc: "Built for final-round fish." },
  { name: "Tideglass Rod", price: 1600, power: 2.1, control: 1.9, cast: 1.55, desc: "Blown from sea-glass and patience." },
  { name: "Leviathan Rod", price: 3500, power: 2.6, control: 2.3, cast: 1.75, desc: "Rated for fish with legends." },
];

export const UPGRADES = [
  { name: "Big Creel", price: 90, max: 3, desc: "+4 fish carried, per level." },
  { name: "Braided Line", price: 140, max: 3, desc: "Tension limit +18% per level." },
  { name: "Swift Reel", price: 160, max: 3, desc: "Reel speed +15% per level." },
  { name: "Lucky Charm", price: 220, max: 3, desc: "Rare fish +12% per level." },
  { name: "Dock Lantern", price: 180, max: 1, desc: "Night bites come twice as fast." },
  { name: "Fish Sonar", price: 260, max: 1, desc: "Names the shadows under your bobber." },
];

export const QUESTS = [
  { name: "First Light", goal: "Catch 3 fish in one day", kind: "dayCatch", need: 3, reward: 30 },
  { name: "Full Creel", goal: "Sell 6 fish at once", kind: "sellCount", need: 6, reward: 45 },
  { name: "Heavy Hand", goal: "Land a fish over 5 kg", kind: "weight", need: 5, reward: 60 },
  { name: "Species Hunter", goal: "Discover 10 species", kind: "species", need: 10, reward: 90 },
  { name: "Rare Air", goal: "Catch a Rare (3-star) fish", kind: "rarity", need: 2, reward: 80 },
  { name: "Day's Worth", goal: "Earn 250 coins in one day", kind: "dayEarn", need: 250, reward: 100 },
  { name: "Night Shift", goal: "Catch 2 fish after 19:00", kind: "nightCatch", need: 2, reward: 90 },
  { name: "Epic Tale", goal: "Catch an Epic (4-star) fish", kind: "rarity", need: 3, reward: 200 },
  { name: "Collector", goal: "Discover 24 species", kind: "species", need: 24, reward: 220 },
  { name: "Whale of a Tale", goal: "Land a fish over 15 kg", kind: "weight", need: 15, reward: 260 },
  { name: "Golden Day", goal: "Earn 800 coins in one day", kind: "dayEarn", need: 800, reward: 350 },
  { name: "Living Legend", goal: "Catch a Legendary fish", kind: "rarity", need: 4, reward: 600 },
];

export const WEATHERS = [
  { name: "Clear Skies", bite: 1.0, rare: 0.0, desc: "Honest fishing weather." },
  { name: "Breezy", bite: 1.15, rare: 0.1, desc: "Ripples hide your line." },
  { name: "Soft Rain", bite: 1.35, rare: 0.15, desc: "Fish rise to meet the rain." },
  { name: "Golden Calm", bite: 0.9, rare: 0.45, desc: "Rare fish drift close." },
];

export const TIME_NAMES = ["Dawn", "Morning", "Midday", "Afternoon", "Golden Hour", "Dusk", "Night"];
export function timeBand(hour) {
  if (hour < 7.5) return "dawn";
  if (hour < 11) return "day";
  if (hour < 16.5) return "day";
  if (hour < 19) return "dusk";
  return "night";
}
export function timeLabel(hour) {
  if (hour < 7.5) return "Dawn";
  if (hour < 11) return "Morning";
  if (hour < 14) return "Midday";
  if (hour < 16.5) return "Afternoon";
  if (hour < 18.5) return "Golden Hour";
  if (hour < 19.5) return "Dusk";
  return "Night";
}
export const CONTENT_COUNTS = {
  species: SPECIES.length, spots: SPOTS.length, baits: BAITS.length,
  rods: RODS.length, upgrades: UPGRADES.length, quests: QUESTS.length,
};
