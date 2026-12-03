export interface GameEntry {
  name: string;
  genre: string;
  cat: string;
  color: string;
  blurb: string;
  embed?: string;
  embedUrl?: string;
  url?: string;
  customHtml?: string;
  isCustom?: boolean;
  art: string;
  gpu?: boolean;
  gl?: number;
  fallback?: string;
}

export interface HowToEntry {
  sum: string;
  c: [string, string][];
  tips: string[];
}

export const GAMES: GameEntry[] = [
  {
    "name": "ARCADE HOOPS",
    "genre": "Basketball",
    "cat": "Arcade",
    "color": "#ff9d3d",
    "blurb": "3-on-3 arcade basketball. 175 squads from the NBA to the national teams — hold to shoot, release in the green window.",
    "embed": "hoops",
    "art": "<circle cx=\"44\" cy=\"56\" r=\"27\" fill=\"#ff9d3d\"/><path d=\"M17 56h54M44 29v54M28 36q17 20 0 40M60 36q-17 20 0 40\" stroke=\"#6d3308\" stroke-width=\"3\" fill=\"none\"/><path d=\"M72 14v24h-20\" stroke=\"#eef1ff\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M52 38h20v11\" stroke=\"#ff9d3d\" stroke-width=\"4\" fill=\"none\"/>"
  },
  {
    "name": "ERASURE",
    "genre": "Arena fighter",
    "cat": "Survival",
    "color": "#7ef0ff",
    "blurb": "Anything that touches you stops existing. Dash through the swarm to erase for free — get caught and it costs a life.",
    "embed": "eraser",
    "art": "<rect x=\"13\" y=\"13\" width=\"74\" height=\"74\" rx=\"7\" fill=\"none\" stroke=\"#7ef0ff\" stroke-opacity=\".3\" stroke-width=\"2\"/><path d=\"M50 24l15 27-15-6-15 6z\" fill=\"#eafcff\"/><circle cx=\"50\" cy=\"60\" r=\"9\" fill=\"none\" stroke=\"#ff4d6d\" stroke-width=\"3\"/><path d=\"M28 79h44\" stroke=\"#7ef0ff\" stroke-width=\"3\" stroke-dasharray=\"6 6\"/>"
  },
  {
    "name": "OVERKILL",
    "genre": "Idle shooter",
    "cat": "Survival",
    "color": "#ffd24a",
    "blurb": "Eight guns auto-fire while armor-plated hordes close on your core. Spend the gold, stack upgrades, survive the boss every fifth wave.",
    "embed": "overkill",
    "art": "<circle cx=\"50\" cy=\"52\" r=\"17\" fill=\"#0b1620\" stroke=\"#ffd24a\" stroke-width=\"3\"/><circle cx=\"50\" cy=\"52\" r=\"7\" fill=\"#ffd24a\"/><path d=\"M50 52 L86 26 M50 52 L20 24 M50 52 L88 70 M50 52 L14 74\" stroke=\"#ffd24a\" stroke-width=\"3\" stroke-linecap=\"round\" opacity=\".85\"/><circle cx=\"86\" cy=\"26\" r=\"4\" fill=\"#ff5a6e\"/><circle cx=\"20\" cy=\"24\" r=\"4\" fill=\"#7dff4d\"/><circle cx=\"88\" cy=\"70\" r=\"4\" fill=\"#8fe3ff\"/><path d=\"M30 90h40\" stroke=\"#ffd24a\" stroke-width=\"2\" opacity=\".4\"/>"
  },
  {
    "name": "TURBO TANGLE",
    "genre": "Kart racing",
    "cat": "Arcade",
    "color": "#ff2fd0",
    "blurb": "Two players, one keyboard. Tiny karts on twisty tracks — drift the corners, fire items, and take the inside line.",
    "embed": "turbo",
    "art": "<path d=\"M50 16c9 0 15 9 17 19l7 11c2 4-1 8-5 9H31c-4-1-7-5-5-9l7-11c2-10 8-19 17-19z\" fill=\"#242838\" stroke=\"#ff2fd0\" stroke-width=\"3\"/><circle cx=\"50\" cy=\"34\" r=\"6.5\" fill=\"#ff2fd0\"/><rect x=\"33\" y=\"57\" width=\"34\" height=\"12\" rx=\"4\" fill=\"#151824\" stroke=\"#ff2fd0\" stroke-width=\"2.5\"/><circle cx=\"37\" cy=\"76\" r=\"7\" fill=\"#0c0e16\" stroke=\"#7fb6ff\" stroke-width=\"2.5\"/><circle cx=\"63\" cy=\"76\" r=\"7\" fill=\"#0c0e16\" stroke=\"#7fb6ff\" stroke-width=\"2.5\"/><path d=\"M16 28h13M11 42h15M71 24h14M71 38h17\" stroke=\"#ff2fd0\" stroke-width=\"2.5\" stroke-linecap=\"round\" opacity=\".55\"/>"
  },
  {
    "name": "HARVEST CHRONICLES",
    "genre": "Fighter",
    "cat": "Arcade",
    "color": "#8fd14f",
    "blurb": "Twenty produce guardians, four specials each, one-on-one. Pick your fighter, time the sweetspot, and settle the harvest.",
    "embed": "harvest",
    "art": "<path d=\"M50 10l26 9v24c0 18-12 30-26 39-14-9-26-21-26-39V19z\" fill=\"#121a10\" stroke=\"#8fd14f\" stroke-width=\"3\"/><path d=\"M50 26c-9 0-15 7-15 16s6 15 15 15 15-6 15-15-6-16-15-16z\" fill=\"#8fd14f\" opacity=\".9\"/><path d=\"M50 26c0-7 4-11 10-13-3 6-4 9-10 13z\" fill=\"#5f9e3a\"/><path d=\"M28 74l16-16M44 74l16-16\" stroke=\"#eafce0\" stroke-width=\"2.5\" stroke-linecap=\"round\" opacity=\".5\"/>"
  },
  {
    "name": "FLOW",
    "genre": "Puzzle",
    "cat": "Puzzle",
    "color": "#4de2a0",
    "blurb": "Connect every pair, fill every square, never cross a line. A clean numberlink puzzle with a timer and a fresh board on demand.",
    "embed": "flow",
    "art": "<circle cx=\"26\" cy=\"26\" r=\"11\" fill=\"#4de2a0\"/><circle cx=\"26\" cy=\"26\" r=\"4\" fill=\"#06231a\"/><circle cx=\"74\" cy=\"74\" r=\"11\" fill=\"#4de2a0\"/><circle cx=\"74\" cy=\"74\" r=\"4\" fill=\"#06231a\"/><path d=\"M26 37v18a10 10 0 0 0 10 10h18\" stroke=\"#4de2a0\" stroke-width=\"6\" fill=\"none\" stroke-linecap=\"round\"/><circle cx=\"74\" cy=\"26\" r=\"8\" fill=\"#ff7bd0\"/><circle cx=\"74\" cy=\"26\" r=\"3\" fill=\"#2a0a22\"/><path d=\"M63 26h-14a10 10 0 0 0-10 10v0\" stroke=\"#ff7bd0\" stroke-width=\"5\" fill=\"none\" stroke-linecap=\"round\"/><rect x=\"16\" y=\"16\" width=\"68\" height=\"68\" rx=\"8\" fill=\"none\" stroke=\"#4de2a0\" stroke-opacity=\".22\" stroke-width=\"2\"/>"
  },
  {
    "name": "Blade of the Orchard",
    "genre": "Slicing",
    "cat": "Arcade",
    "color": "#8bf04a",
    "blurb": "You are the sword. Slice flying fruit, dodge the bombs, forge upgrades between runs.",
    "embed": "blade",
    "art": "<path d=\"M84 12 L96 40 L88 44 L76 18 Z\" fill=\"#e9ffe0\"/><path d=\"M60 92 C40 92 26 78 26 60 c0-20 16-34 34-34 14 0 24 8 30 18\" fill=\"none\" stroke=\"#8bf04a\" stroke-width=\"7\" stroke-linecap=\"round\"/><path d=\"M56 34 q6 -12 16 -14\" stroke=\"#4caf50\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\"/>"
  },
  {
    "name": "Flappy Bird",
    "genre": "One button",
    "cat": "Arcade",
    "color": "#4ec3f7",
    "blurb": "Tap to flap. Infinite pipes, zero mercy. Beat your best and never speak of it again.",
    "embed": "flappy",
    "art": "<rect x=\"18\" y=\"6\" width=\"16\" height=\"46\" rx=\"4\" fill=\"#4ec3f7\" opacity=\".8\"/><rect x=\"66\" y=\"50\" width=\"16\" height=\"46\" rx=\"4\" fill=\"#4ec3f7\" opacity=\".8\"/><circle cx=\"52\" cy=\"46\" r=\"13\" fill=\"#ffd93d\"/><path d=\"M62 44 l9 4 -9 4z\" fill=\"#ff9f1c\"/><circle cx=\"56\" cy=\"41\" r=\"2.4\" fill=\"#101322\"/><path d=\"M42 46 q-10 -3 -12 5 q10 2 12 -5z\" fill=\"#fff\" opacity=\".9\"/>"
  },
  {
    "name": "Sword vs. Zombies",
    "genre": "Survival",
    "cat": "Survival",
    "color": "#ff4d6d",
    "blurb": "Reforged top-down arena. Swing steel, charge the laser, shop between endless waves.",
    "embed": "zombies",
    "art": "<path d=\"M74 10 L86 22 L44 64 L32 52 Z\" fill=\"#f2f5ff\"/><path d=\"M28 56 L44 72 L34 82 L18 66 Z\" fill=\"#ffb35c\"/><path d=\"M22 76 L32 86 L14 96 Z\" fill=\"#8b93b5\"/><circle cx=\"40\" cy=\"34\" r=\"9\" fill=\"#7ee787\" opacity=\".85\"/><circle cx=\"58\" cy=\"24\" r=\"6\" fill=\"#7ee787\" opacity=\".5\"/>"
  },
  {
    "name": "Dock Life",
    "genre": "Fishing",
    "cat": "Chill",
    "color": "#3ddcC0",
    "blurb": "Cast, hold to reel, sell by the kilo. One in fifty catches is a trophy.",
    "embed": "dock",
    "art": "<path d=\"M26 12 L74 66\" stroke=\"#e8f4ff\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M74 66 q10 14 -2 20\" stroke=\"#9fb4cc\" stroke-width=\"3\" fill=\"none\"/><path d=\"M60 78 q10 -6 20 0 q-10 6 -20 0z\" fill=\"#3ddcc0\"/><circle cx=\"70\" cy=\"76\" r=\"1.8\" fill=\"#06231f\"/><path d=\"M20 22 q-10 8 0 16\" stroke=\"#3ddcc0\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\"/>"
  },
  {
    "name": "DEAD SECTOR",
    "genre": "Idle shooter",
    "cat": "Survival",
    "color": "#a97bff",
    "blurb": "Auto-firing survival shooter. Eight guns, CPU drones, armoured hordes, medkits on the floor.",
    "embed": "dead",
    "art": "<rect x=\"18\" y=\"40\" width=\"52\" height=\"14\" rx=\"3\" fill=\"#e6dcff\"/><rect x=\"18\" y=\"44\" width=\"16\" height=\"20\" rx=\"3\" fill=\"#8b6bd6\"/><path d=\"M70 40 h16 v6 h-16z\" fill=\"#a97bff\"/><circle cx=\"52\" cy=\"26\" r=\"11\" fill=\"#ff5d5d\" opacity=\".9\"/><circle cx=\"48\" cy=\"23\" r=\"2.5\" fill=\"#1a0d16\"/><circle cx=\"56\" cy=\"23\" r=\"2.5\" fill=\"#1a0d16\"/><rect x=\"30\" y=\"20\" width=\"14\" height=\"4\" rx=\"2\" fill=\"#a97bff\" opacity=\".7\"/>"
  },
  {
    "name": "STRAIGHTAWAY",
    "genre": "Racing",
    "cat": "Arcade",
    "color": "#ffa63d",
    "blurb": "A motorcycle, three lanes, one perfectly straight road. The throttle does not stop.",
    "embed": "straight",
    "art": "<path d=\"M50 96 L20 96 L36 40 L64 40 L80 96 Z\" fill=\"#2b2f45\"/><path d=\"M50 96 L38 96 L44 40 L56 40 L62 96 Z\" fill=\"#3c4160\"/><path d=\"M50 88 L47 46 M50 88 L53 46\" stroke=\"#ffa63d\" stroke-width=\"3\" stroke-dasharray=\"6 8\"/><circle cx=\"42\" cy=\"76\" r=\"8\" fill=\"#111524\" stroke=\"#ffa63d\" stroke-width=\"3\"/><circle cx=\"60\" cy=\"34\" r=\"6\" fill=\"#ffa63d\"/>"
  },
  {
    "name": "SKYLINE RUN",
    "genre": "Flight sim",
    "cat": "Chill",
    "color": "#5ce1e6",
    "blurb": "Take the stick, press up to lift off, and keep the skyline under your wings.",
    "embed": "skyline",
    "art": "<path d=\"M50 18 L62 58 L96 68 L62 64 L54 88 L46 88 L38 64 L4 68 L38 58 Z\" fill=\"#e9feff\"/><path d=\"M50 18 L58 52 L50 58 L42 52 Z\" fill=\"#5ce1e6\"/><path d=\"M4 88 q40 -12 92 0\" stroke=\"#5ce1e6\" stroke-width=\"3\" fill=\"none\" opacity=\".55\"/>"
  },
  {
    "name": "FC BANANA",
    "genre": "Football",
    "cat": "Arcade",
    "color": "#ffe14d",
    "blurb": "The beautiful game, peeled. Pick your team, kick off against the CPU and bury it top corner — while a pitch full of bananas tries to trip you.",
    "embed": "fcbanana",
    "art": "<path d=\"M30 84 q-6 -34 20 -56 q26 -22 46 -18 q-4 42 -30 62 q-18 14 -36 12z\" fill=\"#ffe14d\"/><path d=\"M38 78 q4 -26 22 -42 q18 -16 30 -14\" stroke=\"#c9962a\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\"/><circle cx=\"50\" cy=\"44\" r=\"10\" fill=\"#fff\" stroke=\"#101322\" stroke-width=\"2\"/><path d=\"M50 36 l5 4 -2 6 h-6 l-2 -6z\" fill=\"#101322\"/>"
  },
  {
    "name": "HEAT CITY",
    "genre": "Open world",
    "cat": "Arcade",
    "color": "#ff5cc8",
    "blurb": "The mystery cabinet, unboxed — a neon night city you can carjack, drift, run over, shoot up and outrun. Bloom, rain, wet asphalt, five wanted stars.",
    "embed": "bonus",
    "gpu": true,
    "fallback": "bonus2d",
    "art": "<path d=\"M8 76h84\" stroke=\"#5b6480\" stroke-width=\"3\" stroke-linecap=\"round\"/><rect x=\"14\" y=\"46\" width=\"15\" height=\"30\" fill=\"#2b2f45\"/><rect x=\"32\" y=\"30\" width=\"18\" height=\"46\" fill=\"#3c4160\"/><rect x=\"54\" y=\"52\" width=\"14\" height=\"24\" fill=\"#2b2f45\"/><rect x=\"72\" y=\"40\" width=\"14\" height=\"36\" fill=\"#3c4160\"/><path d=\"M39 38h4M35 46h12M35 54h12M78 48h4M78 56h4\" stroke=\"#ffd34d\" stroke-width=\"2\" stroke-linecap=\"round\" opacity=\".85\"/><path d=\"M60 22l2.2 6.2 6.4-.9-4.6 4.6 2.6 5.9-6.6-2.4-6.6 2.4 2.6-5.9-4.6-4.6 6.4.9z\" fill=\"#ff5cc8\"/><rect x=\"22\" y=\"66\" width=\"26\" height=\"9\" rx=\"3\" fill=\"#ff3860\" stroke=\"#fff\" stroke-width=\"1.5\"/><path d=\"M26 70h6\" stroke=\"#0a0d18\" stroke-width=\"2\" opacity=\".6\"/>"
  },
  {
    "name": "LUCKERING",
    "genre": "Clicker",
    "cat": "Arcade",
    "color": "#7dff8a",
    "blurb": "One button, endless luck. Smash it, stack your streak and see how far fortune takes you.",
    "embed": "luckering",
    "art": "<circle cx=\"50\" cy=\"58\" r=\"30\" fill=\"#2b2f45\" stroke=\"#7dff8a\" stroke-width=\"4\"/><circle cx=\"50\" cy=\"54\" r=\"20\" fill=\"#7dff8a\"/><circle cx=\"44\" cy=\"48\" r=\"6\" fill=\"#101322\" opacity=\".25\"/><path d=\"M50 18 q-8 -8 -14 0 q6 6 14 0 q8 -8 14 0 q-6 6 -14 0z\" fill=\"#7dff8a\"/><path d=\"M50 18 v-8\" stroke=\"#7dff8a\" stroke-width=\"3\" stroke-linecap=\"round\"/>"
  },
  {
    "name": "SPACE WAVES",
    "genre": "Endless",
    "cat": "Arcade",
    "color": "#5cecff",
    "blurb": "Hard mode, no mercy. Hold to rise, release to dive and thread your wave through ever-tighter neon gates.",
    "embed": "spacewaves",
    "art": "<rect x=\"62\" y=\"10\" width=\"16\" height=\"30\" fill=\"#c04cff\"/><rect x=\"62\" y=\"64\" width=\"16\" height=\"26\" fill=\"#c04cff\"/><path d=\"M12 70 L26 52 L40 70 L54 52\" stroke=\"#5cecff\" stroke-width=\"5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M66 52 l-14 -8 4 8 -4 8z\" fill=\"#5cecff\" stroke=\"#fff\" stroke-width=\"2\" stroke-linejoin=\"round\"/>"
  },
  {
    "name": "PIANO RUSH",
    "genre": "Rhythm",
    "cat": "Arcade",
    "color": "#b49aff",
    "blurb": "Four lanes, falling notes, tempo that keeps climbing. Hit A D J L on the line — ten misses and the song ends.",
    "embed": "pianorush",
    "art": "<rect x=\"16\" y=\"52\" width=\"68\" height=\"32\" rx=\"3\" fill=\"#efe9ff\"/><rect x=\"16\" y=\"52\" width=\"68\" height=\"9\" fill=\"#b49aff\"/><path d=\"M27 61 v23 M38 61 v23 M49 61 v23 M60 61 v23 M71 61 v23\" stroke=\"#2b2450\" stroke-width=\"2.5\"/><path d=\"M34 10 v26 a9 9 0 1 0 7 0 V20 l20 -6 v16 a9 9 0 1 0 7 0 V6 z\" fill=\"#b49aff\"/><path d=\"M40 36 h4 M67 30 h4\" stroke=\"#efe9ff\" stroke-width=\"2\"/>"
  },
  {
    "name": "QUADRANT",
    "genre": "Sports",
    "cat": "Arcade",
    "color": "#39e6ff",
    "blurb": "Pong with teeth. Slide your paddle with the mouse, first to seven wins, and every rally gets faster.",
    "embed": "quadrant",
    "art": "<path d=\"M50 10 v80\" stroke=\"#3a4a5e\" stroke-width=\"3\" stroke-dasharray=\"7 8\"/><rect x=\"17\" y=\"30\" width=\"8\" height=\"40\" rx=\"4\" fill=\"#39e6ff\"/><rect x=\"75\" y=\"40\" width=\"8\" height=\"40\" rx=\"4\" fill=\"#ff3d6e\"/><circle cx=\"60\" cy=\"48\" r=\"7\" fill=\"#fff\"/><circle cx=\"60\" cy=\"48\" r=\"3\" fill=\"#9fd8ff\"/><circle cx=\"30\" cy=\"20\" r=\"1.8\" fill=\"#39e6ff\" opacity=\".7\"/><circle cx=\"68\" cy=\"76\" r=\"1.8\" fill=\"#ff3d6e\" opacity=\".7\"/>"
  },
  {
    "name": "NEZA BAZI",
    "genre": "Tent pegging",
    "cat": "Sports",
    "color": "#ffb45e",
    "blurb": "Ride the line at a full gallop. Drop your lance tip onto the peg as it hits the strike mark — perfect strikes build the chain, and every run pays coins for fresh riders, steel and stable upgrades.",
    "embed": "neza",
    "art": "<path d=\"M16 86 L74 22\" stroke=\"#f5d9a8\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M74 22 l10 -6 -3 12z\" fill=\"#fff4dd\"/><circle cx=\"34\" cy=\"64\" r=\"15\" fill=\"none\" stroke=\"#ffb45e\" stroke-width=\"3\" opacity=\".65\"/><path d=\"M60 84 h14 M67 84 v-9\" stroke=\"#c47bff\" stroke-width=\"4\" stroke-linecap=\"round\"/><path d=\"M12 84 h22\" stroke=\"#8b93b5\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M84 40 q8 6 0 14\" stroke=\"#ffb45e\" stroke-width=\"3\" fill=\"none\" opacity=\".55\"/>"
  },
  {
    "name": "TURBO KART 3D",
    "genre": "Kart racing",
    "cat": "Arcade",
    "color": "#ff5d4a",
    "blurb": "Three laps, four CPU karts, one 3D track. Hold W to the floor, clip the orange boost pads and keep it on the tarmac — Easy, Medium or Hard.",
    "embed": "kart",
    "gpu": true,
    "art": "<rect x=\"30\" y=\"60\" width=\"40\" height=\"9\" rx=\"4\" fill=\"#2b2f45\"/><rect x=\"22\" y=\"44\" width=\"56\" height=\"26\" rx=\"9\" fill=\"#ff5d4a\"/><circle cx=\"50\" cy=\"36\" r=\"11\" fill=\"#f2f5ff\"/><circle cx=\"28\" cy=\"32\" r=\"9\" fill=\"#151824\" stroke=\"#8b93b5\" stroke-width=\"3\"/><circle cx=\"72\" cy=\"32\" r=\"9\" fill=\"#151824\" stroke=\"#8b93b5\" stroke-width=\"3\"/><circle cx=\"28\" cy=\"80\" r=\"9\" fill=\"#151824\" stroke=\"#8b93b5\" stroke-width=\"3\"/><circle cx=\"72\" cy=\"80\" r=\"9\" fill=\"#151824\" stroke=\"#8b93b5\" stroke-width=\"3\"/><path d=\"M12 72 h-6 M88 72 h6\" stroke=\"#ff8a3d\" stroke-width=\"4\" stroke-linecap=\"round\"/><path d=\"M40 48 h20\" stroke=\"#ffd0c8\" stroke-width=\"3\" stroke-linecap=\"round\" opacity=\".55\"/>"
  },
  {
    "name": "SUNMEADOW HARVEST",
    "genre": "Farming",
    "cat": "Chill",
    "color": "#7ccf6a",
    "blurb": "Cozy farm sim: plant, water and harvest 100 crops, raise livestock, run machines and time the market — prices drift every day while village orders wait.",
    "embed": "sunmeadow",
    "art": "<circle cx=\"50\" cy=\"28\" r=\"13\" fill=\"#ffd34d\" opacity=\".9\"/><circle cx=\"50\" cy=\"28\" r=\"21\" fill=\"#ffd34d\" opacity=\".16\"/><path d=\"M12 78h76\" stroke=\"#3f6b35\" stroke-width=\"4\" stroke-linecap=\"round\"/><path d=\"M26 74V52\" stroke=\"#7ccf6a\" stroke-width=\"4\" stroke-linecap=\"round\"/><path d=\"M26 60q-11-3-13-14 13 2 13 14zm0-6q11-3 13-14-13 2-13 14z\" fill=\"#7ccf6a\"/><path d=\"M50 74V46\" stroke=\"#7ccf6a\" stroke-width=\"4\" stroke-linecap=\"round\"/><circle cx=\"50\" cy=\"42\" r=\"6\" fill=\"#c8503a\"/><path d=\"M72 74V56\" stroke=\"#7ccf6a\" stroke-width=\"4\" stroke-linecap=\"round\"/><path d=\"M72 56q-8-2-10-10 10 1 10 10z\" fill=\"#a8e08a\"/>"
  },
  {
    "name": "HIT THE DUMMY",
    "genre": "Physics toy",
    "cat": "Arcade",
    "color": "#e4572e",
    "blurb": "Punch a ragdoll, bank the coins, then spend them in the shop — anvil, rocket, black hole, flip gravity, brawl mode, 25+ toys and a very patient dummy.",
    "embed": "dummy",
    "art": "<circle cx=\"50\" cy=\"30\" r=\"12\" fill=\"#ffd9b3\" stroke=\"#2b2320\" stroke-width=\"2\"/><path d=\"M50 42v22M50 50l-14 8M50 50l14 8M50 64l-9 16M50 64l9 16\" stroke=\"#e4572e\" stroke-width=\"6\" stroke-linecap=\"round\"/><path d=\"M18 18l7 7M82 18l-7 7M14 42l9-2M86 42l-9-2\" stroke=\"#ffb35c\" stroke-width=\"3\" stroke-linecap=\"round\"/><circle cx=\"46\" cy=\"29\" r=\"2.2\" fill=\"#2b2320\"/><circle cx=\"54\" cy=\"29\" r=\"2.2\" fill=\"#2b2320\"/><path d=\"M44 34q6 5 12 0\" stroke=\"#2b2320\" stroke-width=\"2\" fill=\"none\"/>"
  },
  {
    "name": "LARP LEGENDS",
    "genre": "Minigames",
    "cat": "Arcade",
    "color": "#ff4fd8",
    "blurb": "Eleven legends, eleven playable modes — including Harustat, who farms aura by standing very still and clicking glowing orbs.",
    "embed": "larp",
    "art": "<path d=\"M20 78 L70 20\" stroke=\"#e9f4ff\" stroke-width=\"9\" stroke-linecap=\"round\"/><path d=\"M70 20 l8 4 -4 8z\" fill=\"#ff4fd8\"/><path d=\"M80 78 L30 20\" stroke=\"#cfd8f5\" stroke-width=\"9\" stroke-linecap=\"round\"/><path d=\"M30 20 l-8 4 4 8z\" fill=\"#ff4fd8\"/><circle cx=\"50\" cy=\"50\" r=\"7\" fill=\"#101322\"/><path d=\"M50 38 l5 8 h-10z\" fill=\"#ffe14d\"/><path d=\"M40 96 q10 -8 20 0\" stroke=\"#ff4fd8\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\" opacity=\".7\"/>"
  },
  {
    "name": "TERRAVERSE",
    "genre": "Open world",
    "cat": "Chill",
    "color": "#6bffd6",
    "blurb": "Endless terrain in five biomes. Cruise until a rival shows up, then hit E and race them for a permanent speed boost.",
    "embed": "terra",
    "art": "<path d=\"M4 56 L26 26 L44 56 Z\" fill=\"#20463f\"/><path d=\"M4 56 L26 26 L26 56 Z\" fill=\"#6bffd6\" opacity=\".45\"/><path d=\"M40 56 L60 34 L80 56 Z\" fill=\"#1a3a36\"/><rect x=\"0\" y=\"56\" width=\"100\" height=\"6\" fill=\"#6bffd6\" opacity=\".5\"/><path d=\"M18 80 L22 64 H60 L64 80 Z\" fill=\"#e9f4ff\"/><path d=\"M26 64 L28 56 H52 L54 64 Z\" fill=\"#6bffd6\"/><circle cx=\"26\" cy=\"82\" r=\"6\" fill=\"#101322\"/><circle cx=\"58\" cy=\"82\" r=\"6\" fill=\"#101322\"/><path d=\"M6 70 h10 M66 70 h10\" stroke=\"#6bffd6\" stroke-width=\"3\" stroke-linecap=\"round\"/>"
  },
  {
    "name": "CREST CLICKER",
    "genre": "Clicker",
    "cat": "Chill",
    "color": "#ff8fa3",
    "blurb": "Click the ball, bank the clicks, collect eight giant clubs. Sponsors and academies do the heavy lifting.",
    "embed": "crest",
    "art": "<circle cx=\"46\" cy=\"56\" r=\"26\" fill=\"#f7f9ff\"/><path d=\"M46 38 l9 6 -3 11 h-12 l-3 -11z\" fill=\"#101322\"/><path d=\"M24 44 q10 4 4 14 M68 44 q-10 4 -4 14\" stroke=\"#101322\" stroke-width=\"3\" fill=\"none\"/><path d=\"M34 76 q12 6 24 0\" stroke=\"#101322\" stroke-width=\"3\" fill=\"none\"/><path d=\"M74 16 l6 4 v10 q0 10 -6 14 q-6 -4 -6 -14 v-10z\" fill=\"#ff8fa3\" stroke=\"#101322\" stroke-width=\"2.5\"/><circle cx=\"74\" cy=\"26\" r=\"3.4\" fill=\"#101322\"/><path d=\"M12 30 q6 -8 12 -2\" stroke=\"#ff8fa3\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\"/>"
  },
  {
    "name": "PIXEL SIMULATOR",
    "genre": "Sandbox physics",
    "cat": "Sandbox",
    "color": "#ffcf4a",
    "blurb": "Falling-sand chemistry set: 200+ elements, brush tools, weather, wind and quakes — drop sand on water, set it on fire, freeze it, blow it up.",
    "embed": "pixel",
    "art": "<rect x=\"12\" y=\"18\" width=\"76\" height=\"64\" rx=\"5\" fill=\"#0c0f16\" stroke=\"#2a3140\" stroke-width=\"2\"/><path d=\"M12 30h76M12 42h76M12 54h76M12 66h76M24 18v64M36 18v64M48 18v64M60 18v64M72 18v64\" stroke=\"#1b2331\" stroke-width=\"1\"/><rect x=\"28\" y=\"58\" width=\"9\" height=\"9\" fill=\"#ffd34d\"/><rect x=\"37\" y=\"58\" width=\"9\" height=\"9\" fill=\"#ffcf4a\"/><rect x=\"32\" y=\"49\" width=\"9\" height=\"9\" fill=\"#ffe066\"/><rect x=\"58\" y=\"26\" width=\"7\" height=\"7\" fill=\"#7fd4ff\"/><rect x=\"65\" y=\"33\" width=\"7\" height=\"7\" fill=\"#7fd4ff\"/><rect x=\"51\" y=\"26\" width=\"7\" height=\"7\" fill=\"#ff8a3d\"/><path d=\"M20 38q10-10 18-2 6 7-4 12-11 5-14-10z\" fill=\"#8be04e\"/>"
  },
  {
    "name": "VERDANT SIEGE",
    "genre": "Tower defense",
    "cat": "Strategy",
    "color": "#8fe36a",
    "blurb": "Place towers on the grass beside the road and hold it for 30 waves. Eight tower families with upgrade paths, spells on Q/W/E, a workshop, a forge and a tower codex.",
    "embed": "verdant",
    "art": "<path d=\"M34 78V36l16-12 16 12v42z\" fill=\"#1d3a28\" stroke=\"#8fe36a\" stroke-width=\"3\"/><circle cx=\"50\" cy=\"48\" r=\"7\" fill=\"#f4c542\"/><path d=\"M50 41V27h11l-11-6z\" fill=\"#f4c542\"/><path d=\"M22 79h56\" stroke=\"#8fe36a\" stroke-width=\"3\" stroke-dasharray=\"6 6\" opacity=\".7\"/><circle cx=\"24\" cy=\"28\" r=\"5\" fill=\"#ff6b6b\" opacity=\".9\"/><circle cx=\"78\" cy=\"40\" r=\"4\" fill=\"#ff6b6b\" opacity=\".7\"/><path d=\"M18 62q8-10 14 0\" stroke=\"#8fe36a\" stroke-width=\"3\" fill=\"none\" opacity=\".5\"/>"
  },
  {
    "name": "NEON CHESS",
    "genre": "Chess",
    "cat": "Strategy",
    "color": "#5cecff",
    "blurb": "A neon board with full rules and an engine at four levels — easy to insane. Play white, black or random; hints, undo, move list, promotion picker and board flip.",
    "embed": "chess",
    "art": "<rect x=\"13\" y=\"13\" width=\"74\" height=\"74\" rx=\"9\" fill=\"none\" stroke=\"#5cecff\" stroke-opacity=\".32\" stroke-width=\"2\"/><path d=\"M37 76h26l-3-8H40z\" fill=\"#5cecff\"/><path d=\"M43 66c-2-10 1-15 5-20l-10 3-3-8 12-8 4 5 8-3 4 9c-9 4-13 10-13 22z\" fill=\"#eafcff\" stroke=\"#5cecff\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/><circle cx=\"53\" cy=\"36\" r=\"2.2\" fill=\"#05060d\"/>"
  },
  {
    "name": "ORBITAL",
    "genre": "Orbit dodger",
    "cat": "Arcade",
    "color": "#b28dff",
    "blurb": "One button, one orbit. Hold to dive toward the core, release to drift back out — and thread the gap in every blade. Sparks are points; the planet does not forgive.",
    "embed": "orbital",
    "art": "<circle cx=\"50\" cy=\"52\" r=\"31\" fill=\"none\" stroke=\"#b28dff\" stroke-opacity=\".32\" stroke-width=\"2\"/><path d=\"M50 21a31 31 0 0 1 26 14\" stroke=\"#ff2e6b\" stroke-width=\"4.5\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M50 83a31 31 0 0 1-21-8\" stroke=\"#ff2e6b\" stroke-width=\"4.5\" fill=\"none\" stroke-linecap=\"round\" opacity=\".7\"/><circle cx=\"50\" cy=\"52\" r=\"15\" fill=\"#151a33\" stroke=\"#b28dff\" stroke-width=\"2.6\"/><circle cx=\"50\" cy=\"52\" r=\"6.5\" fill=\"#7ef0ff\"/><circle cx=\"81\" cy=\"35\" r=\"4\" fill=\"#ffd24a\"/>"
  },
  {
    "name": "STICKMAN CLASH",
    "genre": "Arena brawler",
    "cat": "Fighting",
    "color": "#e11d48",
    "blurb": "Ragdoll stickman duels with 9 weapon classes, specials and combos. Quick duel vs the CPU, local 2-player, a 10-level campaign, tournaments and 5-player party clash.",
    "embed": "clash",
    "art": "<circle cx=\"50\" cy=\"24\" r=\"8\" fill=\"none\" stroke=\"#e11d48\" stroke-width=\"4\"/><path d=\"M50 33v20M50 38l-15 9M50 38l16-6M50 53l-11 17M50 53l12 16\" stroke=\"#e11d48\" stroke-width=\"4.5\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"M66 26l14-9\" stroke=\"#f5b301\" stroke-width=\"3.4\" stroke-linecap=\"round\"/><path d=\"M76 12l8 6-6 8z\" fill=\"#f5b301\"/><path d=\"M20 84h60\" stroke=\"#e11d48\" stroke-width=\"3\" stroke-dasharray=\"6 6\" opacity=\".55\"/>"
  },
  {
    "name": "RAGDOLL RUMBLE",
    "genre": "Ragdoll fighter",
    "cat": "Fighting",
    "color": "#ffd34d",
    "blurb": "Six weapons, specials and combo multipliers. Ink-outlined stickmen with flopping K.O. ragdolls, three stages, 1P vs CPU at three skill levels or 2P on one keyboard.",
    "embed": "rumble",
    "art": "<circle cx=\"50\" cy=\"22\" r=\"8.5\" fill=\"#ffd34d\" stroke=\"#14161f\" stroke-width=\"2.5\"/><path d=\"M50 31v26M50 37l-14 10M50 37l15 8M50 57l-11 20M50 57l12 19\" stroke=\"#e11d48\" stroke-width=\"5\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"M63 30l16-8\" stroke=\"#8fe3ff\" stroke-width=\"3.5\" stroke-linecap=\"round\"/><path d=\"M79 21l10 7-7 9z\" fill=\"#8fe3ff\"/><path d=\"M18 84h64\" stroke=\"#ffd34d\" stroke-width=\"3\" stroke-dasharray=\"6 6\" opacity=\".7\"/>"
  },
  {
    "name": "TURBO BOOST",
    "genre": "3D car soccer",
    "cat": "Sports",
    "color": "#7ef0ff",
    "blurb": "3D rocket-powered car soccer in a curved stadium — aerial dodge flips, ball cam, boost pads, and smart AI teammates.",
    "embedUrl": "https://turbo-strike-3d-rocket-soccer.ai.studio",
    "art": "<path d=\"M12 63h76\" stroke=\"#5ee08a\" stroke-width=\"3\" stroke-linecap=\"round\" opacity=\".65\"/><path d=\"M10 52h16M14 57h11\" stroke=\"#ff9d3d\" stroke-width=\"3.5\" stroke-linecap=\"round\"/><path d=\"M24 55l6-11h18l9 7h7c3 0 5 2 5 5v4H24z\" fill=\"#0c1526\" stroke=\"#7ef0ff\" stroke-width=\"3\" stroke-linejoin=\"round\"/><circle cx=\"33\" cy=\"61\" r=\"5.5\" fill=\"#080b14\" stroke=\"#7ef0ff\" stroke-width=\"2.5\"/><circle cx=\"56\" cy=\"61\" r=\"5.5\" fill=\"#080b14\" stroke=\"#7ef0ff\" stroke-width=\"2.5\"/><circle cx=\"77\" cy=\"39\" r=\"11\" fill=\"#ffffff\" stroke=\"#12162a\" stroke-width=\"2.5\"/><path d=\"M77 32l4 3-1.5 5h-5L73 35z\" fill=\"#12162a\"/>"
  },
  {
    "name": "PRISM BREAKER",
    "genre": "Brick breaker",
    "cat": "Arcade",
    "color": "#ff6ec7",
    "blurb": "All-ages rainbow brick breaker. Bounce glowing orbs through crystal stages, catch Wide, Multi-ball, Slow and Bottom Shield power-ups, and stack combos.",
    "embed": "prism",
    "art": "<rect x=\"14\" y=\"18\" width=\"22\" height=\"10\" rx=\"3\" fill=\"#ff6ec7\"/><rect x=\"39\" y=\"18\" width=\"22\" height=\"10\" rx=\"3\" fill=\"#ffd24a\"/><rect x=\"64\" y=\"18\" width=\"22\" height=\"10\" rx=\"3\" fill=\"#5cecff\"/><rect x=\"24\" y=\"32\" width=\"22\" height=\"10\" rx=\"3\" fill=\"#5ee08a\"/><rect x=\"50\" y=\"32\" width=\"26\" height=\"10\" rx=\"3\" fill=\"#a78bfa\"/><circle cx=\"56\" cy=\"58\" r=\"6.5\" fill=\"#ffffff\" stroke=\"#5cecff\" stroke-width=\"2\"/><rect x=\"27\" y=\"76\" width=\"46\" height=\"8\" rx=\"4\" fill=\"#5cecff\"/>"
  },
  {
    "name": "STARPOP",
    "genre": "Match-3",
    "cat": "Puzzle",
    "color": "#a78bfa",
    "blurb": "All-ages crystal match-3 puzzle with colorblind-friendly gem shapes, Star Blasters, Rainbow Novas, 30-Move Challenge, and timer-free Zen mode.",
    "embed": "starpop",
    "art": "<rect x=\"15\" y=\"15\" width=\"70\" height=\"70\" rx=\"12\" fill=\"#121633\" stroke=\"#a78bfa\" stroke-opacity=\".45\" stroke-width=\"2\"/><polygon points=\"50,22 55,34 68,35 58,44 61,57 50,50 39,57 42,44 32,35 45,34\" fill=\"#ffd24a\"/><circle cx=\"30\" cy=\"70\" r=\"8\" fill=\"#ff5c8a\"/><polygon points=\"50,62 58,70 50,78 42,70\" fill=\"#5cecff\"/><polygon points=\"70,62 78,76 62,76\" fill=\"#5ee08a\"/>"
  },
  {
    "name": "CUBE SNAP",
    "genre": "Grid puzzle",
    "cat": "Puzzle",
    "color": "#5cecff",
    "blurb": "Drag-and-drop grid puzzle for all ages on 6x6 to 12x12 boards. Fit three polyomino shapes, clear rows and columns, and build streak multipliers.",
    "embed": "cubesnap",
    "art": "<rect x=\"14\" y=\"14\" width=\"72\" height=\"72\" rx=\"10\" fill=\"#0d142e\" stroke=\"#5cecff\" stroke-opacity=\".4\" stroke-width=\"2\"/><rect x=\"22\" y=\"22\" width=\"16\" height=\"16\" rx=\"3\" fill=\"#5cecff\"/><rect x=\"41\" y=\"22\" width=\"16\" height=\"16\" rx=\"3\" fill=\"#5cecff\"/><rect x=\"60\" y=\"22\" width=\"16\" height=\"16\" rx=\"3\" fill=\"#ffd24a\"/><rect x=\"22\" y=\"41\" width=\"16\" height=\"16\" rx=\"3\" fill=\"#5cecff\"/><rect x=\"41\" y=\"41\" width=\"16\" height=\"16\" rx=\"3\" fill=\"#ff6ec7\"/><rect x=\"60\" y=\"41\" width=\"16\" height=\"16\" rx=\"3\" fill=\"#5ee08a\"/><rect x=\"41\" y=\"60\" width=\"16\" height=\"16\" rx=\"3\" fill=\"#ff6ec7\"/><rect x=\"60\" y=\"60\" width=\"16\" height=\"16\" rx=\"3\" fill=\"#5ee08a\"/>"
  },
  {
    "name": "TETRIS",
    "genre": "Falling blocks",
    "cat": "Puzzle",
    "color": "#ffd24a",
    "blurb": "Classic falling-block puzzle with a 7-bag randomizer, Hold slot, Next-3 queue, ghost preview, hard drop, wall kicks, and climbing levels.",
    "embed": "tetris",
    "art": "<rect x=\"16\" y=\"14\" width=\"68\" height=\"72\" rx=\"8\" fill=\"#0b1026\" stroke=\"#ffd24a\" stroke-opacity=\".35\" stroke-width=\"2\"/><rect x=\"26\" y=\"26\" width=\"12\" height=\"12\" rx=\"2.5\" fill=\"#c084fc\"/><rect x=\"39\" y=\"26\" width=\"12\" height=\"12\" rx=\"2.5\" fill=\"#c084fc\"/><rect x=\"52\" y=\"26\" width=\"12\" height=\"12\" rx=\"2.5\" fill=\"#c084fc\"/><rect x=\"39\" y=\"39\" width=\"12\" height=\"12\" rx=\"2.5\" fill=\"#c084fc\"/><rect x=\"24\" y=\"64\" width=\"12\" height=\"12\" rx=\"2.5\" fill=\"#5cecff\"/><rect x=\"37\" y=\"64\" width=\"12\" height=\"12\" rx=\"2.5\" fill=\"#5cecff\"/><rect x=\"50\" y=\"64\" width=\"12\" height=\"12\" rx=\"2.5\" fill=\"#ffd24a\"/><rect x=\"63\" y=\"64\" width=\"12\" height=\"12\" rx=\"2.5\" fill=\"#ff5c8a\"/>"
  },
  {
    "name": "COSMIC PINBALL",
    "genre": "Pinball",
    "cat": "Arcade",
    "color": "#ff5c8a",
    "blurb": "Neon physics pinball table with pop bumpers, slingshots, 3 Star Targets that unlock Multiball, ball saver, and 2x-8x score multipliers.",
    "embed": "pinball",
    "art": "<rect x=\"18\" y=\"10\" width=\"64\" height=\"80\" rx=\"26\" fill=\"#0e1230\" stroke=\"#ff5c8a\" stroke-opacity=\".5\" stroke-width=\"2.5\"/><circle cx=\"38\" cy=\"34\" r=\"7\" fill=\"#ff5c8a\"/><circle cx=\"62\" cy=\"34\" r=\"7\" fill=\"#5cecff\"/><circle cx=\"50\" cy=\"48\" r=\"7.5\" fill=\"#ffd24a\"/><line x1=\"28\" y1=\"72\" x2=\"44\" y2=\"80\" stroke=\"#5cecff\" stroke-width=\"4\" stroke-linecap=\"round\"/><line x1=\"72\" y1=\"72\" x2=\"56\" y2=\"80\" stroke=\"#5cecff\" stroke-width=\"4\" stroke-linecap=\"round\"/><circle cx=\"54\" cy=\"64\" r=\"4.5\" fill=\"#ffffff\"/>"
  },
  {
    "name": "BANANA CLICKER",
    "genre": "Clicker",
    "cat": "Chill",
    "color": "#ffe14d",
    "blurb": "Peel, click, and harvest your way to a potassium empire! Charge Potassium Fever, catch drifting Golden Bananas, unlock badges, and ascend for Golden Peels.",
    "embed": "bananaclicker",
    "art": "<defs><linearGradient id=\"bcCardG\" x1=\"15%\" y1=\"15%\" x2=\"88%\" y2=\"88%\"><stop offset=\"0%\" stop-color=\"#fff49c\"/><stop offset=\"45%\" stop-color=\"#fde047\"/><stop offset=\"100%\" stop-color=\"#ca8a04\"/></linearGradient></defs><path d=\"M20 82 C13 70, 15 50, 29 33 C43 16, 63 11, 79 13 C80 18, 79 25, 76 34 C70 54, 56 76, 36 85 C28 88, 23 86, 20 82 Z\" fill=\"url(#bcCardG)\" stroke=\"#713f12\" stroke-width=\"2.6\" stroke-linejoin=\"round\"/><path d=\"M23 79 C26 62, 37 42, 54 27 C63 20, 72 17, 78 17\" stroke=\"#fffef0\" stroke-width=\"2.8\" stroke-linecap=\"round\" fill=\"none\" opacity=\".7\"/><path d=\"M25 81 C29 64, 40 44, 57 29 C66 22, 73 19, 78 19\" stroke=\"#a16207\" stroke-width=\"1.4\" stroke-linecap=\"round\" fill=\"none\" opacity=\".4\"/><path d=\"M75 13 L84 8 L88 13 L79 18 Z\" fill=\"#5c3d12\" stroke=\"#3b1f0b\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/><path d=\"M19 82 L15 86\" stroke=\"#3b1f0b\" stroke-width=\"3\" stroke-linecap=\"round\"/><circle cx=\"48\" cy=\"54\" r=\"1.4\" fill=\"#78350f\" opacity=\".45\"/><circle cx=\"56\" cy=\"44\" r=\"1.1\" fill=\"#78350f\" opacity=\".4\"/><circle cx=\"40\" cy=\"63\" r=\"1.2\" fill=\"#78350f\" opacity=\".4\"/><circle cx=\"75\" cy=\"26\" r=\"5\" fill=\"#5ee08a\"/><path d=\"M75 18v16M67 26h16\" stroke=\"#5ee08a\" stroke-width=\"2.5\" stroke-linecap=\"round\" opacity=\".7\"/>"
  }
];

export const HOWTO: Record<string, HowToEntry> = {
  "hoops": {
    "sum": "3-on-3 streetball. Pick two squads, then run the floor for a 60-second quarter.",
    "c": [
      [
        "WASD",
        "move"
      ],
      [
        "Shift",
        "turbo"
      ],
      [
        "Q",
        "shoot (hold & release) / block"
      ],
      [
        "E",
        "pass / steal"
      ]
    ],
    "tips": [
      "Release Q when the shot meter hits the green window — early or late bricks it.",
      "On defence Q blocks and E pokes the ball loose."
    ]
  },
  "eraser": {
    "sum": "Anything that touches you stops existing. The catch: you have to decide what you can afford to touch.",
    "c": [
      [
        "WASD / arrows",
        "move"
      ],
      [
        "Space",
        "dash"
      ]
    ],
    "tips": [
      "Dashing through an enemy erases it for free; getting caught costs a life.",
      "Dash has a cooldown — save it for the thick part of the swarm."
    ]
  },
  "overkill": {
    "sum": "Idle survival shooter: eight guns fire on their own while armoured hordes walk into your core.",
    "c": [
      [
        "Click / tap",
        "field: call an airstrike"
      ],
      [
        "Click",
        "med kits: heal"
      ],
      [
        "Gold",
        "spend on upgrades"
      ]
    ],
    "tips": [
      "A boss arrives every fifth wave — bank gold before then.",
      "Armour soaks small calibres; upgrade penetration first."
    ]
  },
  "turbo": {
    "sum": "Two players, one keyboard, split-screen kart racing. Drift the corners and fire items at your friend.",
    "c": [
      [
        "P1: WASD",
        "drive · Shift/Q drift · E/Space item"
      ],
      [
        "P2: arrows",
        "drive · / drift · Enter item"
      ]
    ],
    "tips": [
      "Hold accelerate as “GO!” appears for a rocket start.",
      "Drift through a corner to bank a mini-boost on exit."
    ]
  },
  "harvest": {
    "sum": "Arena fighter with a roster of fruit-and-veg guardians. Two players, or one against the CPU.",
    "c": [
      [
        "P1: WASD",
        "move · Q/E/Shift/R attack"
      ],
      [
        "P2: arrows",
        "move · , . / ; attack"
      ],
      [
        "Q",
        "lock your fighter at select"
      ]
    ],
    "tips": [
      "Best of three rounds, 75 seconds each.",
      "Crouch and jump change which attacks actually connect."
    ]
  },
  "flow": {
    "sum": "Connect each pair of dots and fill every square on the grid, without letting two lines cross.",
    "c": [
      [
        "Drag",
        "from a dot to its twin"
      ]
    ],
    "tips": [
      "Fill the whole board, not just the pairs — every square counts.",
      "Start with the dots that only have one possible route."
    ]
  },
  "blade": {
    "sum": "You are the sword. Swipe to cut the falling fruit; three misses ends the run.",
    "c": [
      [
        "Drag / swipe",
        "cut"
      ],
      [
        "R or Space",
        "back to the forge"
      ],
      [
        "Shards",
        "spend on upgrades"
      ]
    ],
    "tips": [
      "One long slice through several fruit pays more than single taps.",
      "Spend shards on arm and shield before raw score."
    ]
  },
  "flappy": {
    "sum": "One button, infinite pipes, zero mercy.",
    "c": [
      [
        "Space / W / ↑ / click",
        "flap"
      ]
    ],
    "tips": [
      "Small taps beat big ones — stay low and steady.",
      "The gap tightens as your score climbs."
    ]
  },
  "zombies": {
    "sum": "Survive the horde with a sword and a shop. The upgrades you buy between waves decide how long you last.",
    "c": [
      [
        "Mouse",
        "aim"
      ],
      [
        "Click / Shift",
        "swing"
      ],
      [
        "Hold J",
        "charge laser"
      ],
      [
        "Space",
        "dash"
      ]
    ],
    "tips": [
      "Dash through a crowd instead of backing away from it.",
      "Lifesteal compounds — buy it early."
    ]
  },
  "dock": {
    "sum": "Cast, wait for the bite, then reel without snapping the line.",
    "c": [
      [
        "Click / tap",
        "cast"
      ],
      [
        "Hold Space",
        "reel in"
      ],
      [
        "B",
        "shop"
      ],
      [
        "I",
        "inventory"
      ]
    ],
    "tips": [
      "Let go when the line strains red, then reel again.",
      "Trophy fish are roughly one in fifty casts."
    ]
  },
  "dead": {
    "sum": "Idle shooter: you move, the guns do the rest, and the sector keeps sending more.",
    "c": [
      [
        "WASD",
        "move"
      ],
      [
        "1–8",
        "switch weapon"
      ],
      [
        "—",
        "guns auto-fire"
      ]
    ],
    "tips": [
      "Keep circling; standing still is how runs end.",
      "Match the weapon to what the wave is armoured against."
    ]
  },
  "straight": {
    "sum": "Three lanes, no brakes, and traffic that never runs out.",
    "c": [
      [
        "← / →",
        "change lane"
      ],
      [
        "Click / tap",
        "lane (touch)"
      ]
    ],
    "tips": [
      "Speed only ever climbs — read the road two cars ahead.",
      "Weaving scores more than hugging one lane."
    ]
  },
  "skyline": {
    "sum": "A flight simulator in one loop: take off, fly the pattern, and put it back down on the runway.",
    "c": [
      [
        "↑",
        "climb / throttle"
      ],
      [
        "← / →",
        "bank and steer"
      ],
      [
        "Space",
        "air brake"
      ]
    ],
    "tips": [
      "Line up with the runway early — the last hundred feet are the hard part.",
      "Watch vertical speed on touchdown: float it, don't drop it."
    ]
  },
  "fcbanana": {
    "sum": "Arcade 3-vs-3 football with banana players. One minute, one ball.",
    "c": [
      [
        "WASD / arrows",
        "move"
      ],
      [
        "Space",
        "shoot"
      ],
      [
        "Shift",
        "switch player"
      ]
    ],
    "tips": [
      "Passing moves the ball faster than dribbling.",
      "Shoot early — the keeper covers the near post."
    ]
  },
  "bonus": {
    "sum": "Steal a car, shake the cops, survive the city — on foot or behind the wheel.",
    "c": [
      [
        "WASD",
        "move / drive"
      ],
      [
        "E",
        "enter / exit car"
      ],
      [
        "Space",
        "shoot"
      ],
      [
        "Shift",
        "sprint / handbrake"
      ]
    ],
    "tips": [
      "Handbrake turns are the fastest way round a corner.",
      "Stars mean heat; losing the cops takes distance, not speed."
    ]
  },
  "luckering": {
    "sum": "A roll-for-rarity clicker where every roll could be one in ten thousand.",
    "c": [
      [
        "Click",
        "Roll"
      ],
      [
        "—",
        "rarer pulls are worth more points"
      ]
    ],
    "tips": [
      "Chase the tail of the table — a Void is worth fifty Commons.",
      "Your best roll is saved between sessions."
    ]
  },
  "spacewaves": {
    "sum": "Endless hard-mode flier: narrower gaps, faster scroll, one life.",
    "c": [
      [
        "Space / ↑",
        "rise"
      ],
      [
        "Release",
        "fall"
      ],
      [
        "R",
        "restart"
      ]
    ],
    "tips": [
      "Tap rather than hold — momentum is the enemy.",
      "Aim for the middle of a gap, never its edge."
    ]
  },
  "pianorush": {
    "sum": "Four lanes of falling notes. Hit each one as it crosses the glowing line.",
    "c": [
      [
        "A D J L",
        "hit lanes 1–4"
      ],
      [
        "Click / tap",
        "lanes on touch"
      ]
    ],
    "tips": [
      "Ten misses ends the run; combo multiplies the score.",
      "Watch the line, not the top of the screen."
    ]
  },
  "quadrant": {
    "sum": "Pong, split into quadrants, with a ball that does not forgive a lazy paddle.",
    "c": [
      [
        "Mouse / ↑↓",
        "move paddle"
      ],
      [
        "Space",
        "pause"
      ],
      [
        "1 2 3",
        "difficulty"
      ]
    ],
    "tips": [
      "Angle returns with the edge of the paddle.",
      "Higher difficulty speeds up the ball, not your paddle."
    ]
  },
  "neza": {
    "sum": "Tent pegging: ride the line, aim the lance, and strike the target at a gallop.",
    "c": [
      [
        "Mouse",
        "aim"
      ],
      [
        "Space / click",
        "strike"
      ],
      [
        "Shift",
        "ability"
      ],
      [
        "← / →",
        "pace"
      ]
    ],
    "tips": [
      "Strike late — the lance only counts close to the target.",
      "Three lances per run; a clean hit scores far more."
    ]
  },
  "kart": {
    "sum": "3D kart racing against four CPU drivers over three laps.",
    "c": [
      [
        "WASD / arrows",
        "drive"
      ],
      [
        "Space",
        "hop / drift"
      ]
    ],
    "tips": [
      "Orange pads give a speed burst — line them up early.",
      "Staying on the road keeps your speed; grass kills it."
    ]
  },
  "sunmeadow": {
    "sum": "Cozy farming with a market that moves: plant, water, harvest, then decide when to sell.",
    "c": [
      [
        "Click / tap",
        "plots, tools, market"
      ],
      [
        "—",
        "16 unlockable crops"
      ]
    ],
    "tips": [
      "Village orders pay better than the open market.",
      "Hold stock when prices dip and sell into the spike."
    ]
  },
  "dummy": {
    "sum": "A physics punching bag. Pick a tool and take the day out on the dummy.",
    "c": [
      [
        "Pick a tool",
        "then click the dummy"
      ],
      [
        "Drag",
        "throw items around"
      ]
    ],
    "tips": [
      "Coins come from hits — heavier tools pay better.",
      "Some tools launch the dummy; some just hurt."
    ]
  },
  "larp": {
    "sum": "Ten bodies, ten jobs, and a horde that does not care which one you picked.",
    "c": [
      [
        "WASD",
        "move"
      ],
      [
        "Space",
        "auto-aim shot"
      ],
      [
        "Click",
        "aimed shot"
      ],
      [
        "Shift",
        "dash"
      ]
    ],
    "tips": [
      "Click-shots hit harder; Space-shots keep you moving.",
      "Pick a job whose range suits you — they play very differently."
    ]
  },
  "terra": {
    "sum": "Endless 3D driving across an infinite plain. Chase the horizon and beat the clock.",
    "c": [
      [
        "WASD",
        "drive"
      ],
      [
        "Shift",
        "boost"
      ],
      [
        "E",
        "race"
      ],
      [
        "M",
        "mute"
      ]
    ],
    "tips": [
      "Boost on the straights, never into a corner.",
      "The scanner sees the next checkpoint before you do."
    ]
  },
  "crest": {
    "sum": "A football clicker: tap the ball, collect crests, chase eight badges.",
    "c": [
      [
        "Click / tap",
        "kick the ball"
      ]
    ],
    "tips": [
      "Upgrades come before raw taps — they compound.",
      "Crests drop from streaks, so keep the ball moving."
    ]
  },
  "pixel": {
    "sum": "A falling-sand physics toy: pick an element and paint it into the world.",
    "c": [
      [
        "Click / drag",
        "paint the selected element"
      ],
      [
        "Toolbar",
        "element, pause, step, speed"
      ]
    ],
    "tips": [
      "Water plus lava makes stone; fire races through oil.",
      "Pause and step to build something precise."
    ]
  },
  "verdant": {
    "sum": "Tower defense: hold the road for 30 waves with eight families of tower.",
    "c": [
      [
        "Click",
        "place a tower on the grass"
      ],
      [
        "Q / W / E",
        "spells"
      ],
      [
        "Gold",
        "upgrade towers"
      ]
    ],
    "tips": [
      "Towers go on grass beside the road, never on it.",
      "Frost plus one heavy hitter handles the early waves."
    ]
  },
  "chess": {
    "sum": "Full-rules chess against an engine at four strengths.",
    "c": [
      [
        "Click",
        "piece, then a highlighted square"
      ],
      [
        "U / N",
        "undo / new game"
      ],
      [
        "H",
        "hint"
      ]
    ],
    "tips": [
      "Easy to insane — insane punishes loose pawns.",
      "Use hints to learn the engine's ideas, not just the move."
    ]
  },
  "rumble": {
    "sum": "Ink-outlined stickmen with real ragdoll K.O.s. Pick a weapon, close the distance, and chain hits before the combo timer runs out.",
    "c": [
      [
        "A / D",
        "move · W jump"
      ],
      [
        "F / Space",
        "attack"
      ],
      [
        "G",
        "weapon special"
      ],
      [
        "K / L",
        "P2 attack / special"
      ]
    ],
    "tips": [
      "Every hit inside 1.4s stacks your combo multiplier — keep the pressure on.",
      "Specials have their own cooldown ring: hammer slams, katanas dash, spears lunge, chains hook.",
      "Falling off the platform loses the round, so fight away from the edges."
    ]
  },
  "clash": {
    "sum": "Ragdoll weapon duels: pick a fighter and a weapon, then brawl across floating arenas until someone takes three rounds.",
    "c": [
      [
        "WASD",
        "move · jump"
      ],
      [
        "F / Space",
        "attack"
      ],
      [
        "G",
        "special"
      ],
      [
        "Esc",
        "pause"
      ]
    ],
    "tips": [
      "Player 2 (local versus) uses the arrow keys with K or Enter to attack and L for the special.",
      "Land hits in quick succession for combo damage — the counter multiplies it.",
      "Ring-outs count: knock them off the edge and the round is yours."
    ]
  },
  "orbital": {
    "sum": "One-button orbit dodging: dive in, drift out, and thread the gap in every blade.",
    "c": [
      [
        "Hold Space / touch",
        "dive toward the core"
      ],
      [
        "Release",
        "drift back out"
      ],
      [
        "P / M",
        "pause / mute"
      ]
    ],
    "tips": [
      "Sparks are +30 and bait — only chase the safe ones.",
      "Blades patrol in and out, so no radius stays safe for long."
    ]
  },
  "TURBO BOOST": {
    "sum": "3D rocket-powered car soccer inside a curved arena with boost pads, aerial dodge flips, ball cam, and AI teammates.",
    "c": [
      ["WASD / arrows", "drive & steer"],
      ["Boost / Jump", "rocket boost & aerial dodge flips"],
      ["Back to lobby", "return to the arcade floor"]
    ],
    "tips": [
      "Collect boost pads around the curved arena walls before going aerial.",
      "Use ball cam to track rebounds off the corners and set up clean shots."
    ]
  },
  "prism": {
    "sum": "All-ages arcade brick breaker. Bounce crystal orbs to shatter colorful formations and catch power-up capsules.",
    "c": [
      ["Mouse / Touch / A-D / ←→", "slide paddle"],
      ["Click / Space", "launch orb"],
      ["P", "pause"]
    ],
    "tips": [
      "Hit the edge of the paddle for sharp angles into tight corners.",
      "Catch Multi-Ball and Bottom Shield drops to clear armored stages fast."
    ]
  },
  "starpop": {
    "sum": "All-ages gem match-3 puzzle with Challenge and timer-free Zen modes.",
    "c": [
      ["Click or drag", "swap adjacent gems"],
      ["H", "show a valid move hint"]
    ],
    "tips": [
      "Match 4 in a row to forge a Star Blaster that clears a whole row and column.",
      "Match 5 to craft a Rainbow Nova — swap it with any gem to pop all of that shape."
    ]
  },
  "cubesnap": {
    "sum": "Drag-and-drop cube puzzle with selectable 6x6, 8x8, 10x10, or 12x12 grids. Fit shapes onto the board to complete full rows and columns.",
    "c": [
      ["Drag & drop", "place a piece onto the grid"],
      ["Click piece, then board", "tap-to-place mode"],
      ["Grid selector", "switch between 6×6, 8×8, 10×10, or 12×12"]
    ],
    "tips": [
      "Rows and columns glow gold before you drop whenever a placement will clear them.",
      "Clear at least one line on consecutive turns to stack your streak multiplier."
    ]
  },
  "tetris": {
    "sum": "Classic falling-block puzzle with 7-bag pieces, Hold slot, ghost drop outline, and wall kicks.",
    "c": [
      ["← / → or A / D", "move left / right"],
      ["↑ / W / X · Z", "rotate clockwise · counter-clockwise"],
      ["↓ · Space", "soft drop · hard drop"],
      ["C / Shift · P", "hold piece · pause"]
    ],
    "tips": [
      "Keep one column open on the side to drop the long I-piece for a 4-line Tetris bonus.",
      "Back-to-back Tetris clears award 1.5x points."
    ]
  },
  "pinball": {
    "sum": "Neon physics pinball table with pop bumpers, slingshots, Star Targets, and Multiball.",
    "c": [
      ["Hold Space / Launch", "pull plunger and release to shoot"],
      ["← / A / Z · → / D / /", "left & right flippers"],
      ["Tap left / right half", "touch flipper controls"]
    ],
    "tips": [
      "Hit all 3 Star Targets to launch Multiball and increase your score multiplier.",
      "Catch the ball on a held flipper to line up clean shots at the top bumpers."
    ]
  },
  "bananaclicker": {
    "sum": "All-ages banana clicker with 10 upgrade tiers, Potassium Fever, Golden Bananas, Badges, and Golden Peel ascension.",
    "c": [
      ["Click / Tap / Space", "harvest bananas & charge Fever"],
      ["Shop (1x / 10x / Max)", "buy click & auto-harvest upgrades"],
      ["Golden Banana", "click drifting golden bananas for 3x rush"]
    ],
    "tips": [
      "Click rapidly to fill the Potassium Fever bar for a 2.5x harvest boost.",
      "Every unlocked badge adds +10% permanent production across all tiers."
    ]
  }
};

export function bestKey(g: GameEntry): string {
  return g.embed || g.name;
}

export function safeUrl(u?: string): string | null {
  if (!u) return null;
  try {
    const parsed = new URL(u, typeof window !== "undefined" ? document.baseURI : "http://localhost");
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : null;
  } catch {
    return null;
  }
}

export function isPlayableInLobby(g: GameEntry): boolean {
  return !!(g.embed || g.customHtml || safeUrl(g.embedUrl));
}

export function externalLinkOf(g: GameEntry): string | null {
  if (isPlayableInLobby(g)) return null;
  return safeUrl(g.url);
}

export function fmtScore(n: number | string): string {
  const v = Number(n) || 0;
  return v >= 1000 ? v.toLocaleString("en-US") : String(v);
}
