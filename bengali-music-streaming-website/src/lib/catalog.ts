// Curated Bangla music catalog. Every entry points at a real, publicly
// available YouTube video so the player can actually stream the song and the
// card can show its real thumbnail.

export type SeedGenre = {
  slug: string;
  name: string;
  nameEn: string;
  tagline: string;
  accentFrom: string;
  accentTo: string;
};

export type SeedSong = {
  youtubeId: string;
  title: string;
  titleBn?: string;
  artist: string;
  album?: string;
  genreSlug: string;
  mood: string;
  durationSec: number;
  year?: number;
  trending?: boolean;
  featured?: boolean;
};

export const GENRES: SeedGenre[] = [
  {
    slug: "adhunik",
    name: "আধুনিক গান",
    nameEn: "Adhunik",
    tagline: "রোমান্টিক ও হৃদয়ছোঁয়া আধুনিক বাংলা গান",
    accentFrom: "#ff2d6f",
    accentTo: "#ff9f1c",
  },
  {
    slug: "band",
    name: "ব্যান্ড ও রক",
    nameEn: "Band & Rock",
    tagline: "LRB থেকে Warfaze — বাংলা ব্যান্ডের শক্তি",
    accentFrom: "#7c3aed",
    accentTo: "#2563eb",
  },
  {
    slug: "folk",
    name: "লোকগীতি",
    nameEn: "Folk & Baul",
    tagline: "লালন, বাউল ও চিরায়ত বাংলার সুর",
    accentFrom: "#f59e0b",
    accentTo: "#84cc16",
  },
  {
    slug: "rabindra",
    name: "রবীন্দ্রসংগীত",
    nameEn: "Rabindra Sangeet",
    tagline: "রবীন্দ্রনাথের অমর সুরেরা",
    accentFrom: "#f97316",
    accentTo: "#facc15",
  },
  {
    slug: "nazrul",
    name: "নজরুলগীতি",
    nameEn: "Nazrul Geeti",
    tagline: "বিদ্রোহ ও প্রেমের কবি কাজী নজরুল ইসলাম",
    accentFrom: "#0ea5e9",
    accentTo: "#22d3ee",
  },
  {
    slug: "hiphop",
    name: "হিপ-হপ",
    nameEn: "Hip-Hop & Rap",
    tagline: "ঢাকার রাস্তা থেকে উঠে আসা র‍্যাপ",
    accentFrom: "#ef4444",
    accentTo: "#f97316",
  },
  {
    slug: "pop",
    name: "পপ ও ইন্ডি",
    nameEn: "Pop & Indie",
    tagline: "নতুন প্রজন্মের পপ ও ইন্ডি ধ্বনি",
    accentFrom: "#ec4899",
    accentTo: "#8b5cf6",
  },
  {
    slug: "film",
    name: "চলচ্চিত্রের গান",
    nameEn: "Film Songs",
    tagline: "রুপালি পর্দার স্মরণীয় গান",
    accentFrom: "#14b8a6",
    accentTo: "#0ea5e9",
  },
  {
    slug: "desh",
    name: "দেশাত্মবোধক",
    nameEn: "Patriotic",
    tagline: "মনের গভীরে দেশের গান",
    accentFrom: "#16a34a",
    accentTo: "#065f46",
  },
];

export const MOODS: { slug: string; name: string }[] = [
  { slug: "romantic", name: "রোমান্টিক" },
  { slug: "sad", name: "মন খারাপ" },
  { slug: "energetic", name: "এনার্জেটিক" },
  { slug: "devotional", name: "ভক্তিমূলক" },
  { slug: "classic", name: "ক্লাসিক" },
  { slug: "patriotic", name: "দেশপ্রেম" },
  { slug: "party", name: "পার্টি" },
  { slug: "chill", name: "চিল" },
];

export const SONGS: SeedSong[] = [
  // ── আধুনিক ────────────────────────────────────────────────────────────────
  { youtubeId: "UghMf59vDJM", title: "Moha Jadu", titleBn: "মোহ জাদু", artist: "Habib Wahid", album: "Coke Studio Bangla", genreSlug: "adhunik", mood: "romantic", durationSec: 254, year: 2024, trending: true, featured: true },
  { youtubeId: "O_xFSe4fZuA", title: "Prithibir Joto Sukh", titleBn: "পৃথিবীর যত সুখ", artist: "Habib Wahid & Nancy", genreSlug: "adhunik", mood: "romantic", durationSec: 337, year: 2019, trending: true },
  { youtubeId: "guv_YlxJIHo", title: "Khawne Gorachand, Khawne Kaalaa", artist: "Arijit Singh", genreSlug: "adhunik", mood: "devotional", durationSec: 256, year: 2023 },
  { youtubeId: "0x0_rLGId3Y", title: "Jiya Tui Chara", titleBn: "জিয়া তুই ছাড়া", artist: "Arijit Singh", album: "Biye Bibhrat", genreSlug: "adhunik", mood: "sad", durationSec: 160, year: 2023, trending: true },
  { youtubeId: "rM1GO9FHM2s", title: "Emon Ami Ghar Bendhechhi", titleBn: "এমন আমি ঘর বেঁধেছি", artist: "Hemanta Mukherjee", album: "Natun Jiban", genreSlug: "adhunik", mood: "classic", durationSec: 184, year: 1956 },
  { youtubeId: "7lLthMrhj2s", title: "Taare Bole Diyo", titleBn: "তারেবলে দিয়ো", artist: "Hemanta Mukherjee", album: "Dui Bhai", genreSlug: "adhunik", mood: "classic", durationSec: 155, year: 1957 },
  { youtubeId: "AULMibmISpY", title: "Tumi Ar Dekona", titleBn: "তুমি আর ডেকো না", artist: "Manna Dey", genreSlug: "adhunik", mood: "sad", durationSec: 294, year: 1970 },
  { youtubeId: "WOdduYQnJDM", title: "Abar Hobe To Dekha", titleBn: "আবার হবে তো দেখা", artist: "Sarojini Ghosh", genreSlug: "adhunik", mood: "sad", durationSec: 251, year: 2021 },
  { youtubeId: "bZsEIzEDbIs", title: "Din Bari Jay", titleBn: "দিন বাড়ি যায়", artist: "Bappa Mazumder", genreSlug: "adhunik", mood: "chill", durationSec: 318, year: 2005, trending: true },
  { youtubeId: "WWKAMMjeYm0", title: "Koto Je Khujechhi Tomay", titleBn: "কত যে খুঁজেছি তোমায়", artist: "Bappa Mazumder", genreSlug: "adhunik", mood: "romantic", durationSec: 333, year: 2008 },
  { youtubeId: "Q5pATVKRZiY", title: "Ek Din Pakhi Ure Jabe", titleBn: "এক দিন পাখি উড়ে যাবে", artist: "Kishore Kumar", genreSlug: "adhunik", mood: "sad", durationSec: 212, year: 1975 },
  { youtubeId: "Og08DPmx-14", title: "Ki Ashai Bandhi Khelaghar", titleBn: "কি আশায় বাঁধি খেলাঘর", artist: "Kishore Kumar", album: "Amanush", genreSlug: "adhunik", mood: "classic", durationSec: 246, year: 1975 },
  { youtubeId: "HnXDcpUAiAQ", title: "Eto Prem Eto Maya", titleBn: "এত প্রেম এত মায়া", artist: "Rehaan Rasul", album: "Mon Duari", genreSlug: "adhunik", mood: "romantic", durationSec: 333, year: 2022 },
  { youtubeId: "rqTWSBBuKWU", title: "Duti Mon Aar Nei", titleBn: "দুটি মন আর নেই", artist: "Liza", genreSlug: "adhunik", mood: "romantic", durationSec: 234, year: 2023 },
  { youtubeId: "VhEPJkhXR1E", title: "Brishti Tomake Dilam", titleBn: "বৃষ্টি তোমাকে দিলাম", artist: "Srikanta Acharya", genreSlug: "adhunik", mood: "romantic", durationSec: 245, year: 2015 },
  { youtubeId: "D8YEkMjNumE", title: "Alo", titleBn: "আলো", artist: "Tahsan", album: "Ecche", genreSlug: "adhunik", mood: "chill", durationSec: 181, year: 2013 },

  // ── রবীন্দ্রসংগীত ────────────────────────────────────────────────────────
  { youtubeId: "NUGGTsrUnVM", title: "Ekla Cholo Re", titleBn: "একলা চলো রে", artist: "Nandita Sarker", genreSlug: "rabindra", mood: "energetic", durationSec: 365, year: 2020, trending: true, featured: true },
  { youtubeId: "bX4iUZb3w78", title: "Jodi Tor Dak Shune Keu", titleBn: "যদি তোর ডাক শুনে কেউ", artist: "Shreya Ghoshal", genreSlug: "rabindra", mood: "energetic", durationSec: 304, year: 2018 },
  { youtubeId: "Q2aPJT1Ex0k", title: "Purano Sei Diner Katha", titleBn: "পুরানো সেই দিনের কথা", artist: "Hemanta Mukherjee", genreSlug: "rabindra", mood: "classic", durationSec: 242, year: 1965, trending: true },
  { youtubeId: "SYE4cxxVvco", title: "Amar Hiyar Majhe", titleBn: "আমার হিয়ার মাঝে", artist: "Debabrata Biswas", genreSlug: "rabindra", mood: "classic", durationSec: 225, year: 1970 },
  { youtubeId: "uLgf9qDCJMA", title: "Pagla Hawar Badal Dine", titleBn: "পাগলা হাওয়ার বাদল দিনে", artist: "Ankita Bhattacharyya", genreSlug: "rabindra", mood: "chill", durationSec: 269, year: 2021 },
  { youtubeId: "rrBDK4If09E", title: "Anondoloke", titleBn: "আনন্দলোকে মঙ্গলালোকে", artist: "Rezwana Choudhury Bannya", genreSlug: "rabindra", mood: "devotional", durationSec: 359, year: 2018 },
  { youtubeId: "XOuc-oVSOnw", title: "Majhe Majhe Tobo", titleBn: "মাঝে মাঝে তব", artist: "Prashmita Paul", genreSlug: "rabindra", mood: "devotional", durationSec: 427, year: 2022 },

  // ── নজরুলগীতি ────────────────────────────────────────────────────────────
  { youtubeId: "xiaOc4l9yL8", title: "Karar Oi Louho Kopat", titleBn: "কারার ঐ লৌহকপাট", artist: "NobleMan", genreSlug: "nazrul", mood: "energetic", durationSec: 246, year: 2015, trending: true },
  { youtubeId: "lArX_cnBMlo", title: "Jhornar Moto Chonchol", titleBn: "ঝরনার মতো চঞ্চল", artist: "Dreek", genreSlug: "nazrul", mood: "energetic", durationSec: 304, year: 2021 },
  { youtubeId: "wl3oPo2i7B0", title: "Mora Jhonjhar Moto Uddam", titleBn: "মোরা ঝঞ্ঝার মতো উদ্দাম", artist: "Somobeto", genreSlug: "nazrul", mood: "energetic", durationSec: 211, year: 2019 },
  { youtubeId: "3r54YUD8RAk", title: "Amay Nohe Go", titleBn: "আমায় নহে গো", artist: "Dola Banerjee", genreSlug: "nazrul", mood: "classic", durationSec: 453, year: 2017 },
  { youtubeId: "lj6xHhIyojY", title: "Khodar Premer Sharab Piye", titleBn: "খোদার প্রেমের শরাব পিয়ে", artist: "Angel Noor", genreSlug: "nazrul", mood: "devotional", durationSec: 239, year: 2020 },
  { youtubeId: "i87BzWtOWEs", title: "Amar Aponar Cheye Apon Je Jon", titleBn: "আমার আপনারের চেয়ে আপন যে জন", artist: "Kaushiki Chakraborty", genreSlug: "nazrul", mood: "devotional", durationSec: 304, year: 2019 },
  { youtubeId: "PsFdCtZufEQ", title: "Priyo Jai Jai Bolona", titleBn: "প্রিয় যাই যাই বলো না", artist: "Nijhum", genreSlug: "nazrul", mood: "romantic", durationSec: 238, year: 2023 },

  // ── লোকগীতি ──────────────────────────────────────────────────────────────
  { youtubeId: "BcgZ4An0g_c", title: "Khachar Bhitor Ochin Pakhi", titleBn: "খাচার ভিতর অচিন পাখি", artist: "Farida Parveen", genreSlug: "folk", mood: "devotional", durationSec: 299, year: 2001, trending: true, featured: true },
  { youtubeId: "3DZURGLGpXU", title: "Moner Manush", titleBn: "মনের মানুষ", artist: "Anupam Roy", genreSlug: "folk", mood: "devotional", durationSec: 516, year: 2019 },
  { youtubeId: "wKH4VJnmWhM", title: "Barir Kachhe Arshi Nagar", titleBn: "বাড়ির কাছে আরশী নগর", artist: "Farida Parveen", genreSlug: "folk", mood: "devotional", durationSec: 387, year: 2016 },
  { youtubeId: "IRGfhehHJxM", title: "Allah Megh De, Pani De", titleBn: "আল্লাহ মেঘ দে, পানি দে", artist: "JK Majlish", genreSlug: "folk", mood: "devotional", durationSec: 337, year: 2022 },
  { youtubeId: "lYg7gzSF434", title: "Tomar Ghore Bosot Kore Koyjona", titleBn: "তোমার ঘরে বসত করে কয়জনা", artist: "Anirban Sur", genreSlug: "folk", mood: "chill", durationSec: 155, year: 2020 },
  { youtubeId: "kFw_jamBejk", title: "Tomar Ghore Boshot Kore Koyjona", titleBn: "তোমার ঘরে বসত করে কয়জনা", artist: "Zahid Ahmed", genreSlug: "folk", mood: "chill", durationSec: 334, year: 2018 },
  { youtubeId: "RA1kd_S52Hw", title: "Bhromor Koio Giya", titleBn: "ভ্রমর কইও গিয়া", artist: "Fuad", genreSlug: "folk", mood: "romantic", durationSec: 311, year: 2014 },
  { youtubeId: "k51d-szCwI4", title: "Bolbona Go Ar Kono Din", titleBn: "বলবোনা গো আর কোনদিন", artist: "Baul Sukumar", genreSlug: "folk", mood: "devotional", durationSec: 315, year: 2019 },

  // ── ব্যান্ড ও রক ─────────────────────────────────────────────────────────
  { youtubeId: "U5TDBu_hsbQ", title: "Cholo Bodle Jai", titleBn: "চলো বদলে যাই", artist: "LRB", genreSlug: "band", mood: "energetic", durationSec: 328, year: 1998, trending: true, featured: true },
  { youtubeId: "XfaX69epJcI", title: "Ekta Chhele", titleBn: "একটা ছেলে", artist: "Release", genreSlug: "band", mood: "chill", durationSec: 218, year: 2016 },
  { youtubeId: "E17IF68WoPc", title: "Meye", titleBn: "মেয়ে", artist: "Ayub Bachchu", genreSlug: "band", mood: "romantic", durationSec: 354, year: 2006, trending: true },
  { youtubeId: "_nujnZ-osDA", title: "Barud Samudro", titleBn: "বারুদ সমুদ্র", artist: "Shironamhin", genreSlug: "band", mood: "energetic", durationSec: 297, year: 2008 },
  { youtubeId: "kgvbLiv5pas", title: "Ei Obelay", titleBn: "এই অবেলায়", artist: "Shironamhin", genreSlug: "band", mood: "sad", durationSec: 387, year: 2012 },
  { youtubeId: "B0ECFWqrJSQ", title: "Bhindeshi Tara", titleBn: "ভিনদেশী তারা", artist: "Chandrabindoo", genreSlug: "band", mood: "romantic", durationSec: 277, year: 2002 },
  { youtubeId: "lOLo2WokugA", title: "Boshe Achi", titleBn: "বসে আছি", artist: "Warfaze", genreSlug: "band", mood: "energetic", durationSec: 398, year: 2001 },
  { youtubeId: "uB2rhjulY4Q", title: "Purnota", titleBn: "পূর্ণতা", artist: "Warfaze", genreSlug: "band", mood: "energetic", durationSec: 360, year: 2010 },
  { youtubeId: "owGKcbU4x_s", title: "Dukkho Bilash", titleBn: "দুঃখ বিলাস", artist: "Artcell", genreSlug: "band", mood: "energetic", durationSec: 398, year: 2010, trending: true },
  { youtubeId: "pUUZuINHba0", title: "Oniket Prantor", titleBn: "অনিকেত প্রান্তর", artist: "Artcell", genreSlug: "band", mood: "sad", durationSec: 228, year: 2010 },
  { youtubeId: "t-_SbDuqxQc", title: "Kobe", titleBn: "কবে", artist: "Nemesis", genreSlug: "band", mood: "sad", durationSec: 264, year: 2018 },
  { youtubeId: "URT7m-fJZ5Q", title: "Hey", titleBn: "হেই", artist: "Averse", genreSlug: "band", mood: "energetic", durationSec: 353, year: 2019 },
  { youtubeId: "cnEjFb6uv_o", title: "Ovinoy", titleBn: "অভিনয়", artist: "Noble Man", genreSlug: "band", mood: "energetic", durationSec: 308, year: 2023 },

  // ── হিপ-হপ ───────────────────────────────────────────────────────────────
  { youtubeId: "7M1ZWz6OT-s", title: "Shen", titleBn: "সেন", artist: "Akib Bro, Shezan, Hannan", genreSlug: "hiphop", mood: "energetic", durationSec: 181, year: 2023, trending: true },
  { youtubeId: "RqwsdR1XSiU", title: "Ustha Pickup", artist: "Mc Mugz", genreSlug: "hiphop", mood: "party", durationSec: 299, year: 2021 },
  { youtubeId: "S83VRfXPiqU", title: "Bhalo Koriya", titleBn: "ভালো কইর্যা", artist: "Master-D & Xefer", genreSlug: "hiphop", mood: "party", durationSec: 211, year: 2019, trending: true },
  { youtubeId: "jeFHUjrrb_I", title: "Made in Bangladesh", artist: "Bhanga Bangla", genreSlug: "hiphop", mood: "energetic", durationSec: 307, year: 2022 },
  { youtubeId: "thwyAoLd1UY", title: "Etai Hip Hop", titleBn: "এটাই হিপ হপ", artist: "Cfu36", genreSlug: "hiphop", mood: "energetic", durationSec: 153, year: 2021 },
  { youtubeId: "ZQ5RCASdpuE", title: "Tumi Jaio Na", titleBn: "তুমি যাইও না", artist: "Master-D & Mumzy Stranger", genreSlug: "hiphop", mood: "romantic", durationSec: 205, year: 2018 },
  { youtubeId: "BHvD1djpxTE", title: "Bazar Gorom", titleBn: "বাজার গরম", artist: "Aly Hasan", genreSlug: "hiphop", mood: "party", durationSec: 365, year: 2020, trending: true },
  { youtubeId: "eu2Gw64ekac", title: "Dboy Bangali", artist: "Ikky Gaa", genreSlug: "hiphop", mood: "party", durationSec: 191, year: 2023 },
  { youtubeId: "cdYwlAXoXzA", title: "Khara Tan", artist: "Sawon Db", genreSlug: "hiphop", mood: "energetic", durationSec: 184, year: 2025 },

  // ── পপ ও ইন্ডি ───────────────────────────────────────────────────────────
  { youtubeId: "RWnFowWtT78", title: "Jhoom", titleBn: "ঝুম", artist: "Minar Rahman", genreSlug: "pop", mood: "party", durationSec: 273, year: 2019, trending: true },
  { youtubeId: "eBs3yDYzGHE", title: "Bagan Bilash", titleBn: "বাগান বিলাস", artist: "Pritom Hasan", genreSlug: "pop", mood: "romantic", durationSec: 354, year: 2022, trending: true },
  { youtubeId: "V3Nbj2TA86c", title: "Ichhe", titleBn: "ইচ্ছে", artist: "Kittu", genreSlug: "pop", mood: "chill", durationSec: 238, year: 2021 },
  { youtubeId: "t99Z5ym-nJY", title: "Jodi Abar", titleBn: "যদি আবার", artist: "Angel Noor", genreSlug: "pop", mood: "romantic", durationSec: 284, year: 2024 },
  { youtubeId: "oCAj84fs1bA", title: "Kalachan", titleBn: "কালাচান", artist: "FA Pritom & Tosiba", genreSlug: "pop", mood: "party", durationSec: 198, year: 2023 },
  { youtubeId: "qbN7DtPAKQo", title: "Oporadhi", titleBn: "অপরাধী", artist: "Ankur Mahamud & Arman Alif", genreSlug: "pop", mood: "sad", durationSec: 328, year: 2018, trending: true },
  { youtubeId: "4PgCdzB6xSs", title: "Prem Re", titleBn: "প্রেম রে", artist: "MUZA", genreSlug: "pop", mood: "romantic", durationSec: 196, year: 2024 },

  // ── চলচ্চিত্রের গান ──────────────────────────────────────────────────────
  { youtubeId: "t33M1Rj83nU", title: "Duti Mone", titleBn: "দুটি মনে", artist: "Andrew Kishore & Kanak Chapa", genreSlug: "film", mood: "romantic", durationSec: 320, year: 1997 },
  { youtubeId: "Ycp2mPIqPto", title: "Shotojonomer", titleBn: "শতজনমের স্বপ্ন", artist: "Sabina Yasmin", genreSlug: "film", mood: "sad", durationSec: 320, year: 1988 },
  { youtubeId: "qirmxof-Q4c", title: "Prithibi Ghumiye Ache", titleBn: "পৃথিবী ঘুমিয়ে আছে", artist: "Sabina Yasmin", genreSlug: "film", mood: "sad", durationSec: 269, year: 1985 },
  { youtubeId: "GHj7cq5vs9U", title: "Bhalobasha Bhalobasha Thako Tumi Dure", titleBn: "ভালোবাসা ভালোবাসা থাকো তুমি দূরে", artist: "Kanak Chapa", genreSlug: "film", mood: "romantic", durationSec: 272, year: 1995 },
  { youtubeId: "KIkfubSfYIk", title: "Jokhon Thambe Kolahol", titleBn: "যখন থামবে কোলাহল", artist: "Runa Laila", genreSlug: "film", mood: "classic", durationSec: 180, year: 1982 },
  { youtubeId: "VMXDb43cs4s", title: "Jhapsha Shohor", titleBn: "ঝাপসা শহর", artist: "Rupam Islam", album: "Chaalchitro", genreSlug: "film", mood: "sad", durationSec: 197, year: 2024, trending: true },
  { youtubeId: "W4qpT0nX_Rw", title: "Milestone", artist: "Nachiketa Chakraborty", album: "Nilanjana 2.0", genreSlug: "film", mood: "chill", durationSec: 242, year: 2024 },

  // ── দেশাত্মবোধক ──────────────────────────────────────────────────────────
  { youtubeId: "_r58G5iM_NU", title: "Amar Sonar Bangla", titleBn: "আমার সোনার বাংলা", artist: "Rabindranath Tagore", genreSlug: "desh", mood: "patriotic", durationSec: 221, year: 1905, featured: true },
  { youtubeId: "5gMHO9JxZTM", title: "Ami Banglay Gaan Gai", titleBn: "আমি বাংলায় গান গাই", artist: "Pratul Mukhopadhyay", genreSlug: "desh", mood: "patriotic", durationSec: 394, year: 1982, trending: true },
  { youtubeId: "YQPrIIRqW7s", title: "Prothom Bangladesh", titleBn: "প্রথম বাংলাদেশ", artist: "United Artists of Bangladesh", genreSlug: "desh", mood: "patriotic", durationSec: 308, year: 2022 },
  { youtubeId: "H_aP5iKwk8g", title: "Protidin Tomay Dekhi Surjo Rage", titleBn: "প্রতিদিন তোমায় দেখি সূর্য রাগে", artist: "Kanak Chapa", genreSlug: "desh", mood: "patriotic", durationSec: 333, year: 2000 },
];
