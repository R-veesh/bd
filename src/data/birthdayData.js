// ============================================================================
// BIRTHDAY CONFIGURATION FOR KAVINTHA
// ============================================================================
// Passe images denna puluwan widiyata me file eka hadala thiyenne:
// 1. Oyage photos tika `public/images/` folder ekata danna (e.g., photo1.jpg, photo2.jpg).
// 2. Pahala `MEMORIES` array eke `image` path eka `./images/photo1.jpg` widiyata wenas karanna.
//    (GitHub Pages walata `./images/...` relative path eka hodatama wada karanawa!)
// ============================================================================

export const BIRTHDAY_PERSON = {
  name: "Kavintha",
  subtitle: "Celebrating another amazing year of your life",
  heroMessage:
    "Wishing you a day filled with laughter, unforgettable moments, and all the happiness you bring to everyone around you.",
  letterTitle: "A Special Note for You, Kavintha",
  letterBody: [
    "Happy Birthday, Kavintha! Today is all about celebrating the incredible person you are. Your kindness, energy, and the way you brighten up every room make you truly one of a kind.",
    "May this new chapter bring you endless opportunities, good health, and dreams that turn into reality. Keep shining and being your amazing self!",
  ],
  letterSignOff: "With warmest wishes,",
  senderName: "Your Friends & Family",
};

// Replace `image` with `./images/your-photo.jpg` once you add photos to `public/images/`
export const MEMORIES = [
  {
    id: 1,
    title: "Unforgettable Smiles",
    caption: "Always bringing the best vibes wherever you go.",
    date: "Best Moments",
    image: null, // Example: "./images/photo1.jpg"
    accent: "from-amber-400/30 to-rose-500/30",
  },
  {
    id: 2,
    title: "Adventures Together",
    caption: "Every trip and hangout is better with you around.",
    date: "Good Times",
    image: null, // Example: "./images/photo2.jpg"
    accent: "from-violet-500/30 to-fuchsia-500/30",
  },
  {
    id: 3,
    title: "Pure Joy",
    caption: "Here is to many more laughs and late-night talks.",
    date: "Memories",
    image: null, // Example: "./images/photo3.jpg"
    accent: "from-cyan-400/30 to-indigo-500/30",
  },
  {
    id: 4,
    title: "Golden Days",
    caption: "May your year ahead be as bright as this moment.",
    date: "Celebration",
    image: null, // Example: "./images/photo4.jpg"
    accent: "from-emerald-400/30 to-teal-500/30",
  },
];

export const WISH_CARDS = [
  {
    emoji: "✨",
    title: "Endless Joy",
    text: "May every single day of this year give you a new reason to smile.",
  },
  {
    emoji: "🚀",
    title: "Big Success",
    text: "Wishing you breakthroughs in everything you dream of and work toward.",
  },
  {
    emoji: "💛",
    title: "True Happiness",
    text: "Surrounded by people who love, appreciate, and celebrate you.",
  },
];
