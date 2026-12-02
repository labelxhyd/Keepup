import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

// Read when the database opens, because start.mjs sets the production default.
function dataDir() {
  return path.resolve((process.env.DATA_DIR || "data").replace(/^~(?=$|[\\/])/, os.homedir()));
}

let dbInstance = null;

const SEED_EVENTS = [
  {
    id: "kp1",
    code: "KP1",
    slug: "the-virgin-ultra",
    file_name: "KP1.txt",
    title: "the_virgin_ultra",
    category: "projects",
    status: "open",
    event_date: "22.03.25",
    distance: "50km",
    provocation: "Can you change someone’s life by making them run an ultra marathon?",
    coords: "50.872720° N, 0.017412° E",
    summary: "50km through South Downs National Park. Bringing colour back through hard IRL endurance.",
    body: [
      "What happened to the world? When did life become so grey?",
      "Where did all the colour go?",
      "Cheap dopamine and digital comfort has made our society sick --",
      "@graph",
      "It is no coincidence that colour vanished from our lives at the same time as deep, rich (often hard) IRL experiences.",
      "Our hypothesis: bring back these experiences to people's lives --> colour returns (and them some).",
      "---",
      "So, how do we test this hypothesis?",
      "Plan:",
      "1. Find someone who indulges in the comfort of modern society.\n2. Convince them to take on one of the richest, most difficult challenges humans voluntarily endure: an ultramarathon.\n3. See what happens.",
      "---",
      "So, who will do this?",
      "@figure",
      "This is Rod. One year ago, the furthest Rod have ever run was 3km.",
      "We proposed the idea he should run an ultra marathon in 12 weeks time. He said no. He argued it was not possible. He wasn't even a runner.",
      "After some strong convincing, Rod agreed to try, was enrolled into our experiment.",
      "---",
      "3 months later, we staged an ultra marathon (50km) in South Downs National Park. Rod arrived (unconfident).",
      "6 hours later, Rod finished the race, DFL 'Dead F**king Last'. Regardless, Rod was now an ultramarathon runner.",
      "Rod was tired, jubilant, but overwhelmingly--confused(?!).",
      "He had done it. But how? He had trained, but struggled in training. Had minimal sleep for the past week. Yet still, he had done it.",
      "The true revelation seemingly came on the Monday morning after the race.",
      "Rod called. Legs sore, but mind <--expanded--> --a cocktail of anger and curiosity had washed over him.",
      '" Why didn\'t I think I could do it??... I mean, what does that say about me? Have I just been holding myself back my whole life?... "',
      '" Are there other parts of my life I have done this to myself?... F**k probably so many... "',
      '" I know it was just a run... And this is going to sound extreme, but the world feels like it has opened up to me in strange way. "',
      "Dear Rod: COLOUR HAS RETURNED.",
      "---",
      "Exhibit A ^ - our hypothesis was..correct?! We didn't quite know. But alongside 25 others Rod had completed an ultra marathon.",
      "And in doing something ++ special happened.",
      "Rod had stolen a day back from the clutches of the mundanity of his everyday--an everyday that was attempting to steal his life from under him-- a life that optimised for grey comfort--rather than colourful (hard won) richness-- a day saved from the dead, now immortalised forever.",
      "<b>A day that would affect how he lived all 364 others.</b>",
      "---",
      "Our society has become sick with greyness: and maybe..just maybe..we have found a medicine.",
      "Keepup Projects was born.",
      "Next up <a=kp2>KP2</a>.",
    ],
    films: [],
    space: null,
    is_up_next: 0,
    sort_order: 1,
  },
  {
    id: "kp2",
    code: "KP2",
    slug: "5km-supreme",
    file_name: "KP2.txt",
    title: "5KM_supreme",
    category: "projects",
    status: "open",
    event_date: "27.07.25",
    distance: "24 x 5km (+ hills -- sorry)",
    provocation: "",
    coords: "51.605666° N, 0.127849° E",
    summary: "100 runners. 24 x 5km over 24 hours on a North London cycling track.",
    body: [
      "The 5KM -- a sacred ritual of running sameness.",
      "A completely arbitrary distance that has become an equally arbitrary barrier of how far most normal people are willing to push themselves.",
      "It is these arbitrary barriers that KEEPUP PROJECTS rejects.",
      "However, the 5km is a supremely accessible idea that reaches millions of people around the world.",
      "In our attempt to indoctrinate the entire world (--to lean into more rich IRL experiences and bring colour to their lives--); it is potent working material.",
      "---",
      "SO the question: how do we use this MIGHTY concept to evangelise the KEEPUP PROJECTS philosophy?",
      "?\n?\n?",
      "How about seeing whether a normal person could run 24 in a row over 24 hours.",
      "That sounds good.",
      "KP2: 5KM Supreme™ was born.",
      "---",
      "And so--we found an old cycling track in North London. Accepted 100 people--",
      "--and created an arena to see how far they can push themselves.",
      "---",
      "Of 100",
      "9 didn't show (important mundanity to attend to) & 3 dropped with injury. Conversely,...",
      "31 completed the entire 24 hours.",
      "76 ran further than they ever had before.",
      "@sum",
      "That's 86% of people running further than they ever had before.",
      "KEEPUP PROJECTS cinema.",
      "For 24 hours--an old forgotten cycling track in North London--became a theatre of revelation.",
      "Given the right arena--everyday people can push much further than anyone would think is reasonably possible.",
      "In doing so, you deliver people to a personal revelation: that they are capable of so much more than they allowed themselves to believe--",
      "--that life can be so much more colourful than the grey, comfortmaxxing modern world would have us think.",
      "Through staging a personal rebellion: by leaning into a rich (hard++) IRL experience, it is possible for the modern women&man to peek at this singularity.",
      "And see what life can be: bursting with colour.",
      "That's the future we see if we are successful in our mission to indoctrinate the entire world with the KEEPUP PROJECTS philosophy.",
      "But..if we are to achieve this ^^ , we must go BIGGER. MUCH BIGGER. And create projects that are so intentionally absurd that they draw millions of viewers around the world.",
      "Challenge accepted. Next up, <a=kp3>KP3</a>:_______",
      "---",
      "Appendix:",
      "We had people write in a book at KP2:",
      "A) once before they started the race\nB) and once when they finished their race",
      "It became KEEPUP PROJECTS's own Book Of Revelation™.",
      "Some exerts from that book help to illustrate the Keepup Projects philosophy IRL.",
      "EXHIBIT A:",
      "before: 'If my mind is a house, the goal is to explore rooms I have never before visited.'\nafter: 'The richest experience in my short life. I leave a wiser man.'\nFinn (19)",
      "EXHIBIT B:",
      "before: 'Probably see you at lap 5.'\nafter: '24 laps done. Note to self: the mind is capable of more.'\nLily (20)",
      "EXHIBIT C:",
      "before: 'Till the wheels fall off.'\nafter: 'Wheels fell off. Kept going.'\nSam (26)",
      "source: kp2_book_exerts.pdf",
    ],
    films: [],
    space: null,
    is_up_next: 0,
    sort_order: 2,
  },
  {
    id: "kp3",
    code: "KP3",
    slug: "the-long-commute",
    file_name: "KP3.txt",
    title: "the_long_commute",
    category: "projects",
    status: "open",
    event_date: "29.11.25",
    distance: "600KM (ENTIRE LDN TUBE NETWORK)",
    provocation: "",
    coords: "51.513722° N, 0.099583° W",
    summary: "200 runners turning the entire London Underground network into a 600km relay track.",
    body: [
      "The London Commute™: A <i>product</i> created by Corporate Modernity LLC.",
      "@film",
      "As you use this product, you may notice the soul being ripped directly from your being.",
      "And a compulsion to do everything in your power to distract yourself from the reality of this objectively terrible experience.",
      "---",
      "The Commute is perhaps the most notorious symbol of the soullessness of modern life.",
      "And at the top of this pyramid of modern misery: The London Underground (aka THE RAT KING).",
      "@film",
      "The London Underground is what KEEPUP PROJECTS call an 'absurd system'.",
      "We define this as a framework, institution, or set of rules that functions completely illogically or meaninglessly while demanding compliance as if it were rational.",
      "Absurd systems are the most potent working material for KEEPUP PROJECTS in our pursuit to forcibly interrupt the everyday of millions of people--",
      "--and rebel against the greyness that these systems create.",
      "---",
      "So, the challenge: how do interrupt the absurd system that is the London Underground at scale?",
      "Our idea: create the most complex ultra marathon in the world by turning the entire London Underground Network into an ultra relay race track.",
      "'How the **** do you do that?' I hear you say. Good question.",
      "Here is a pretty graphic to explain:",
      "@space",
      "---",
      "Result: 200 runners hurtling through tube stations, platforms and carriages. Across rammed London streets on the busiest shopping day of the year -- causing all sorts of chaos and mayhem.",
      "Every single line, every single station; from Cockfosters to Heathrow Terminal 4--",
      "--200 living and breathing billboards of the KEEPUP PROJECTS philosophy forcibly interrupting the lives of thousands of Londoners.",
      "The next day: <l=https://www.standard.co.uk/news/london/600km-ultramarathon-run-london-underground-network-tube-arc-project-b1260456.html>standalone feature</l> in the London Standard. 3M+ impressions on social media. Mission: success.",
      "Our rebellion is gaining <i>speeeeeeed.</i>\nBut we must go B<z=120>I</z><z=140>G</z><z=180>G</z><z=270>E</z><z=400>R</z>, wilder, more audacious<z=130>.</z>\nJust wait and see.",
      "Up next: KP4 <r>",
    ],
    films: [
      { src: "", name: "London_herd.mp4", caption: "ARCHIVE FOOTAGE // LONDON HERD" },
      { src: "", name: "NIHILISM_POV.MP4", caption: "ARCHIVE FOOTAGE // COMMUTE POV" },
    ],
    space: {
      title: "world's_most_complex_ultra.exe",
      subtitle: "600KM RELAY TOPOLOGY // 272 STATIONS // 11 LINES",
      summary: "200 RUNNERS • FULL NETWORK RELAY • LONDON 29.11.25",
    },
    is_up_next: 0,
    sort_order: 3,
  },
  {
    id: "kp4",
    code: "KP4",
    slug: "the-treadmill-factory",
    file_name: "KP4.txt",
    title: "the_treadmill_factory",
    category: "projects",
    status: "locked",
    event_date: "30.05.26",
    distance: "AS FAR AS POSSIBLE IN 24 HRS",
    provocation: "",
    coords: "51.562500° N, 0.246900° W",
    summary: "24h on 48 human-powered treadmills externalising the stages of ultra endurance.",
    body: [
      "Q: What do running and psychedelics have in common?",
      "A: Well, if you run for long enough--the stages look remarkably similar:",
      "First you have THE COME UP. Then THE FRACTURE. Eventually THE EGO DEATH. And finally THE RESURRECTION.",
      "---",
      "The 'problem' with both running an ultra marathon and taking psychedelics is that magic happens in your head, locked away, never for the outside world to see.",
      "But must it be this way? Has anyone ever tried to externalise this experience?",
      "We believed it was possible 'KP4: THE TREADMILL FACTORY' was born.",
      "---",
    ],
    films: [],
    space: {
      title: "dollhouse.html",
      subtitle: "48 HUMAN-POWERED TREADMILLS // 24H EXTERNALISED STAGE",
      summary: "ROOM 01: COME UP • ROOM 02: FRACTURE • ROOM 03: EGO DEATH • ROOM 04: RESURRECTION",
    },
    is_up_next: 0,
    sort_order: 4,
  },
  {
    id: "kp5",
    code: "KP5",
    slug: "payday",
    file_name: "KP5.txt",
    title: "PAYDAY",
    category: "projects",
    status: "locked",
    event_date: "26.11.26",
    distance: "CITY OF LONDON",
    provocation: "The problem is, if you win the rat race, you are still a rat.",
    coords: "51.510000° N, 0.098500° W",
    summary: "An unsanctioned night street race through the City of London in full working attire.",
    body: [
      "An unsanctioned night street race through the City of London, starting from the Millennium Bridge, run in full working attire.",
      "---",
      "> The problem is, if you win the rat race, you are still a rat.",
    ],
    films: [],
    space: null,
    is_up_next: 0,
    sort_order: 5,
  },
  {
    id: "kp6",
    code: "KP6",
    slug: "kp6",
    file_name: "KP6.txt",
    title: "(UNDISCLOSED)",
    category: "upcoming",
    status: "next",
    event_date: "up next",
    distance: "TBA",
    provocation: "",
    coords: "",
    summary: "(UNDISCLOSED)",
    body: ["Transmission pending."],
    films: [],
    space: null,
    is_up_next: 1,
    sort_order: 6,
  },
];

const SEED_ESSAYS = [
  {
    slug: "manifesto",
    file_name: "manifesto.txt",
    title: "manifesto",
    author: "keepup projects",
    byline: "keepup projects",
    category: "essays",
    draft: 0,
    paragraphs: [
      "The shallowness and distraction of the modern world has made our society sick.",
      "If we are not careful, it will reach into our lives and rob us of the deep, rich experiences that give colour to our existence.",
      "In its place it will leave only shallow interactions and cheap dopamine.",
      "Keepup Projects exists as a rebellion to this greyness.",
      "We use potent working material in the mundanity of the everyday to hold a mirror up to the absurdity of these accepted systems.",
      "With this material, we create intentionally absurd ultra endurance projects with the aim of forcibly interrupting the everyday of millions of viewers around the world.",
      "Our goal is simple: rebel against the greyness and give colour back to this world.",
    ],
    sort_order: 1,
  },
  {
    slug: "why-running",
    file_name: "why-running.txt",
    title: "why running",
    author: "james",
    byline: "james",
    category: "essays",
    draft: 0,
    paragraphs: [
      "RUNNING is not inherently linked to KEEPUP PROJECTS and KEEPUP PROJECTS is not inherently linked to RUNNING.",
      "Rather, running (in particular, ultra running), is the most reliable mechanism we have found to deliver people to the revelation that they are capable of FAR more than they think they are.",
      "If intense synchronised swimming induced a greater revelatory effect than ultra running, then KEEPUP PROJECTS would be doing that.",
      "---",
      "What is this revelation we speak of?",
      "There are thousands of areas of your life where you settle, simply because you do not BELIEVE you are capable of anything more.",
      "Self-limiting beliefs are a sickness and plight on humanity.",
      "Running long distances is a POTENT medicine.",
      "Running very far is not only a liberation from the belief that you cannot run very far--",
      "--but also from thousands of other self-limiting beliefs that you hold about yourself across every area of your life.",
      "It is remarkable insight that, like dominos, one falling knocks down all others.",
      "And on the other side is the most colourful and fulfilled version of your life.",
      "To stage a personal rebellion:",
      { linkText: "how_to_run_an_ultra.exe", action: "ultra" },
    ],
    sort_order: 2,
  },
  {
    slug: "sisyphus",
    file_name: "the-myth-of-sisyphus.txt",
    title: "the_myth_of_sisyphus",
    author: "camus",
    byline: "albert camus",
    category: "essays",
    draft: 0,
    paragraphs: [
      "The philosophical school of ABSURDISM is a foundational tenet of the KEEPUP PROJECTS philosophy.",
      "Absurdism posits that upon the revelation that life has no inherent cosmic meaning, there are only two rational conclusions:",
      "a) everything is meaningless and therefore, there is rationally no point in living (Nihilism).",
      "b) we stare at the void, accept the absurdity of our situation and radically, choose to ascribe our own meaning anyway (Absurdism).",
      "Option b is the root of the KEEPUP PROJECTS philosophy.",
      "In the following text, Camus gives this choice a face, Sisyphus, condemned to an eternity of pushing a boulder up a hill-- only to watch it roll back down - where he must start again.",
      "Camus tells us to imagine Sisyphus happy. For much like pushing the boulder, the cosmos bestows no inherent meaning on us.",
      "It is then our choice, to commit philosophical suicide--",
      "or to live radically in the opposite direction\n--and ascribe our own meaning anyway.",
    ],
    sort_order: 3,
  },
  {
    slug: "beauty-in-the-delta",
    file_name: "beauty-in-the-delta.txt",
    title: "beauty in the delta",
    author: "hamish",
    byline: "hamish",
    category: "essays",
    draft: 1,
    paragraphs: [
      "We have conquered the world.",
      "---",
      "Our spoils:",
      "Gradually watch as your life descends into a hellscape characterised not by fire and fury--",
      "--but instead, by the fifty shades of grey corporate offices, suits and the cloudy sky (at least in the UK).",
    ],
    sort_order: 4,
  },
  {
    slug: "the-nausea",
    file_name: "the-nausea.txt",
    title: "the nausea",
    author: "sonni",
    byline: "sonni",
    category: "essays",
    draft: 1,
    paragraphs: ["[DRAFT — the full essay lands here.]"],
    sort_order: 5,
  },
];

const SEED_SUPPLIES = [
  {
    id: "sup-01",
    code: "KP-01",
    name: "REBELLION HEAVY TEE",
    price: "£45",
    price_num: 45,
    tag: "OPEN ISSUE",
    category: "store",
    description: "280gsm combed cotton. Electric cobalt screenprint on washed carbon black.",
    sizes: ["S", "M", "L", "XL"],
    image_url: "/assets/products/rebellion-heavy-tee.jpg",
    hover_image_url: "/assets/products/rebellion-heavy-tee-alt.jpg",
    gated: 0,
    finisher_code: "0000",
    sort_order: 1,
  },
  {
    id: "sup-02",
    code: "KP-02",
    name: "KP3 TUBE MAP LONG SLEEVE",
    price: "£58",
    price_num: 58,
    tag: "ARCHIVE DROP",
    category: "store",
    description: "600km relay route schematic backprint. Built for night miles.",
    sizes: ["S", "M", "L", "XL"],
    image_url: "/assets/products/tube-map-long-sleeve.jpg",
    hover_image_url: "/assets/products/tube-map-long-sleeve-alt.jpg",
    gated: 0,
    finisher_code: "0000",
    sort_order: 2,
  },
  {
    id: "sup-03",
    code: "KP-03",
    name: "NO CHEAP DOPAMINE CAP",
    price: "£32",
    price_num: 32,
    tag: "OPEN ISSUE",
    description: "Unstructured 6-panel technical twill. Embroidered mainframe mark.",
    sizes: ["OS"],
    category: "store",
    image_url: "/assets/products/no-cheap-dopamine-cap.jpg",
    hover_image_url: "/assets/products/no-cheap-dopamine-cap-alt.jpg",
    gated: 0,
    finisher_code: "0000",
    sort_order: 3,
  },
  {
    id: "sup-04",
    code: "KP4-01",
    name: "TREADMILL FACTORY SHELL",
    price: "£140",
    price_num: 140,
    tag: "KP4 FINISHER",
    category: "store",
    description: "24-hour endurance windshell. Restricted to KP4 finishers.",
    sizes: ["S", "M", "L", "XL"],
    image_url: "/assets/products/treadmill-factory-shell.jpg",
    hover_image_url: "/assets/products/treadmill-factory-shell-alt.jpg",
    gated: 1,
    finisher_code: "0000",
    sort_order: 4,
  },
  {
    id: "sup-05",
    code: "KP4-02",
    name: "EGO DEATH TECH SINGLET",
    price: "£62",
    price_num: 62,
    tag: "KP4 FINISHER",
    category: "store",
    description: "Ultralight perforated mesh singlet. Restricted to KP4 finishers.",
    sizes: ["S", "M", "L", "XL"],
    image_url: "/assets/products/ego-death-singlet.jpg",
    hover_image_url: "/assets/products/ego-death-singlet-alt.jpg",
    gated: 1,
    finisher_code: "0000",
    sort_order: 5,
  },
  {
    id: "sup-06",
    code: "KP-06",
    name: "FIELD MANIFESTO ZINE (VOL. I)",
    price: "£18",
    price_num: 18,
    tag: "PRINT",
    category: "store",
    description: "64-page risograph booklet. Essays, field notes, and KP1–KP3 logs.",
    sizes: ["A5"],
    image_url: "/assets/products/field-manifesto-zine.jpg",
    hover_image_url: "/assets/products/field-manifesto-zine-alt.jpg",
    gated: 0,
    finisher_code: "0000",
    sort_order: 6,
  },
];

const SEED_SETTINGS = {
  brandName: "Keepup Projects",
  handle: "@keepupprojects",
  instagramUrl: "https://www.instagram.com/keepupprojects/",
  systemTag: "keepup projects mainframe",
  footerText: "© keepup projects® —",
  supplyTagline: "Buy more stuff. Get wilder projects.",
};

export function getDb() {
  if (dbInstance) return dbInstance;
  const dir = dataDir();
  fs.mkdirSync(dir, { recursive: true });
  const db = new DatabaseSync(path.join(dir, "keepup.db"));
  db.exec(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS events (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      slug TEXT NOT NULL,
      file_name TEXT NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'projects',
      status TEXT NOT NULL DEFAULT 'open',
      event_date TEXT NOT NULL DEFAULT '',
      distance TEXT NOT NULL DEFAULT '',
      provocation TEXT NOT NULL DEFAULT '',
      coords TEXT NOT NULL DEFAULT '',
      summary TEXT NOT NULL DEFAULT '',
      body_json TEXT NOT NULL DEFAULT '[]',
      films_json TEXT NOT NULL DEFAULT '[]',
      space_json TEXT,
      is_up_next INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS essays (
      slug TEXT PRIMARY KEY,
      file_name TEXT NOT NULL,
      title TEXT NOT NULL DEFAULT '',
      author TEXT NOT NULL DEFAULT '',
      byline TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'essays',
      draft INTEGER NOT NULL DEFAULT 0,
      paragraphs_json TEXT NOT NULL DEFAULT '[]',
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS supplies (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      name TEXT NOT NULL,
      price TEXT NOT NULL,
      price_num REAL NOT NULL DEFAULT 0,
      tag TEXT NOT NULL DEFAULT 'OPEN ISSUE',
      category TEXT NOT NULL DEFAULT 'store',
      description TEXT NOT NULL DEFAULT '',
      sizes_json TEXT NOT NULL DEFAULT '["OS"]',
      image_url TEXT NOT NULL DEFAULT '',
      hover_image_url TEXT NOT NULL DEFAULT '',
      gated INTEGER NOT NULL DEFAULT 0,
      finisher_code TEXT NOT NULL DEFAULT '0000',
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS email_signups (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  const supCols = db.prepare("PRAGMA table_info(supplies)").all().map((c) => c.name);
  if (!supCols.includes("image_url")) {
    db.exec("ALTER TABLE supplies ADD COLUMN image_url TEXT NOT NULL DEFAULT ''");
  }
  if (!supCols.includes("hover_image_url")) {
    db.exec("ALTER TABLE supplies ADD COLUMN hover_image_url TEXT NOT NULL DEFAULT ''");
  }

  seedIfEmpty(db);
  migrateArcToKeepup(db);
  dbInstance = db;
  return db;
}

function replaceBrandText(text) {
  if (!text) return text;
  return text
    .replace(/ARC PROJECT/g, "KEEPUP PROJECTS")
    .replace(/Arc Project/g, "Keepup Projects")
    .replace(/arc project/g, "keepup projects")
    .replace(/\bAP([1-6])\b/g, "KP$1")
    .replace(/\bap([1-6])\b/g, "kp$1");
}

function migrateArcToKeepup(db) {
  const now = new Date().toISOString();

  db.exec("BEGIN");
  try {
    for (let n = 1; n <= 6; n++) {
      const oldId = `ap${n}`;
      const newId = `kp${n}`;
      const hasOld = db.prepare("SELECT id FROM events WHERE id = ?").get(oldId);
      const hasNew = db.prepare("SELECT id FROM events WHERE id = ?").get(newId);
      if (hasOld && !hasNew) {
        const seedMatch = SEED_EVENTS.find((ev) => ev.id === newId);
        if (seedMatch) {
          db.prepare(`
            UPDATE events
            SET id = ?, code = ?, slug = ?, file_name = ?, body_json = ?, updated_at = ?
            WHERE id = ?
          `).run(
            seedMatch.id,
            seedMatch.code,
            n === 6 ? "kp6" : seedMatch.slug,
            seedMatch.file_name,
            JSON.stringify(seedMatch.body),
            now,
            oldId
          );
        }
      }
    }

    const allEvents = db.prepare("SELECT id, code, slug, file_name, title, summary, provocation, body_json FROM events").all();
    const updEv = db.prepare(`
      UPDATE events
      SET code = ?, slug = ?, file_name = ?, title = ?, summary = ?, provocation = ?, body_json = ?
      WHERE id = ?
    `);
    for (const row of allEvents) {
      const nCode = replaceBrandText(row.code);
      const nSlug = row.slug === "ap6" ? "kp6" : row.slug;
      const nFile = replaceBrandText(row.file_name);
      const nTitle = replaceBrandText(row.title);
      const nSummary = replaceBrandText(row.summary);
      const nProv = replaceBrandText(row.provocation);
      const nBody = replaceBrandText(row.body_json);
      if (
        nCode !== row.code ||
        nSlug !== row.slug ||
        nFile !== row.file_name ||
        nTitle !== row.title ||
        nSummary !== row.summary ||
        nProv !== row.provocation ||
        nBody !== row.body_json
      ) {
        updEv.run(nCode, nSlug, nFile, nTitle, nSummary, nProv, nBody, row.id);
      }
    }

    const allEssays = db.prepare("SELECT slug, author, byline, paragraphs_json FROM essays").all();
    const updEs = db.prepare("UPDATE essays SET author = ?, byline = ?, paragraphs_json = ? WHERE slug = ?");
    for (const row of allEssays) {
      const nAuthor = replaceBrandText(row.author);
      const nByline = replaceBrandText(row.byline);
      const nParas = replaceBrandText(row.paragraphs_json);
      if (nAuthor !== row.author || nByline !== row.byline || nParas !== row.paragraphs_json) {
        updEs.run(nAuthor, nByline, nParas, row.slug);
      }
    }

    const allSupplies = db.prepare("SELECT id, code, name, tag, description FROM supplies").all();
    const updSup = db.prepare("UPDATE supplies SET code = ?, name = ?, tag = ?, description = ? WHERE id = ?");
    for (const row of allSupplies) {
      const nCode = row.code.replace(/^ARC-/, "KP-").replace(/^AP4-/, "KP4-");
      const nName = replaceBrandText(row.name);
      const nTag = replaceBrandText(row.tag);
      const nDesc = replaceBrandText(row.description);
      if (nCode !== row.code || nName !== row.name || nTag !== row.tag || nDesc !== row.description) {
        updSup.run(nCode, nName, nTag, nDesc, row.id);
      }
    }

    const settingsMap = {
      brandName: { old: "Arc Project", next: SEED_SETTINGS.brandName },
      handle: { old: "@arcproject", next: SEED_SETTINGS.handle },
      instagramUrl: { old: "https://www.instagram.com/arcproject/", next: SEED_SETTINGS.instagramUrl },
      systemTag: { old: "arc project mainframe", next: SEED_SETTINGS.systemTag },
      footerText: { old: "© arc project® —", next: SEED_SETTINGS.footerText },
    };
    const updSet = db.prepare("UPDATE site_settings SET value = ? WHERE key = ? AND value = ?");
    for (const [k, cfg] of Object.entries(settingsMap)) {
      updSet.run(cfg.next, k, cfg.old);
    }

    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

function seedIfEmpty(db) {
  const now = new Date().toISOString();

  const evCount = db.prepare("SELECT COUNT(*) as c FROM events").get().c;
  if (evCount === 0) {
    const ins = db.prepare(`
      INSERT INTO events (
        id, code, slug, file_name, title, category, status, event_date, distance,
        provocation, coords, summary, body_json, films_json, space_json, is_up_next, sort_order, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const ev of SEED_EVENTS) {
      ins.run(
        ev.id,
        ev.code,
        ev.slug,
        ev.file_name,
        ev.title,
        ev.category,
        ev.status,
        ev.event_date,
        ev.distance,
        ev.provocation,
        ev.coords,
        ev.summary,
        JSON.stringify(ev.body),
        JSON.stringify(ev.films),
        ev.space ? JSON.stringify(ev.space) : null,
        ev.is_up_next,
        ev.sort_order,
        now
      );
    }
  }

  const esCount = db.prepare("SELECT COUNT(*) as c FROM essays").get().c;
  if (esCount === 0) {
    const ins = db.prepare(`
      INSERT INTO essays (
        slug, file_name, title, author, byline, category, draft, paragraphs_json, sort_order, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const es of SEED_ESSAYS) {
      ins.run(
        es.slug,
        es.file_name,
        es.title,
        es.author,
        es.byline,
        es.category,
        es.draft,
        JSON.stringify(es.paragraphs),
        es.sort_order,
        now
      );
    }
  }

  const supCount = db.prepare("SELECT COUNT(*) as c FROM supplies").get().c;
  if (supCount === 0) {
    const ins = db.prepare(`
      INSERT INTO supplies (
        id, code, name, price, price_num, tag, category, description, sizes_json, image_url, hover_image_url, gated, finisher_code, sort_order, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const s of SEED_SUPPLIES) {
      ins.run(
        s.id,
        s.code,
        s.name,
        s.price,
        s.price_num,
        s.tag,
        s.category,
        s.description,
        JSON.stringify(s.sizes),
        s.image_url,
        s.hover_image_url,
        s.gated,
        s.finisher_code,
        s.sort_order,
        now
      );
    }
  } else {
    const patchImg = db.prepare("UPDATE supplies SET image_url = ? WHERE id = ? AND (image_url IS NULL OR image_url = '')");
    const patchHover = db.prepare("UPDATE supplies SET hover_image_url = ? WHERE id = ? AND (hover_image_url IS NULL OR hover_image_url = '')");
    for (const s of SEED_SUPPLIES) {
      if (s.image_url) patchImg.run(s.image_url, s.id);
      if (s.hover_image_url) patchHover.run(s.hover_image_url, s.id);
    }
  }

  const setCount = db.prepare("SELECT COUNT(*) as c FROM site_settings").get().c;
  if (setCount === 0) {
    const ins = db.prepare("INSERT INTO site_settings (key, value) VALUES (?, ?)");
    for (const [k, v] of Object.entries(SEED_SETTINGS)) {
      ins.run(k, String(v));
    }
  }
}

function mapEventRow(r) {
  return {
    id: r.id,
    code: r.code,
    slug: r.slug,
    file: r.file_name,
    name: r.title,
    category: r.category,
    status: r.status,
    date: r.event_date,
    distance: r.distance,
    provocation: r.provocation || "",
    coords: r.coords || "",
    summary: r.summary || "",
    body: JSON.parse(r.body_json || "[]"),
    films: JSON.parse(r.films_json || "[]"),
    space: r.space_json ? JSON.parse(r.space_json) : null,
    isUpNext: Boolean(r.is_up_next),
    sortOrder: r.sort_order,
    updatedAt: r.updated_at,
  };
}

function mapEssayRow(r) {
  return {
    slug: r.slug,
    file: r.file_name,
    title: r.title || "",
    author: r.author,
    byline: r.byline || "",
    category: r.category,
    draft: Boolean(r.draft),
    paragraphs: JSON.parse(r.paragraphs_json || "[]"),
    sortOrder: r.sort_order,
    updatedAt: r.updated_at,
  };
}

function mapSupplyRow(r) {
  return {
    id: r.id,
    code: r.code,
    name: r.name,
    price: r.price,
    priceNum: r.price_num,
    tag: r.tag,
    category: r.category,
    description: r.description,
    sizes: JSON.parse(r.sizes_json || '["OS"]'),
    imageUrl: r.image_url || "",
    hoverImageUrl: r.hover_image_url || "",
    gated: Boolean(r.gated),
    finisherCode: r.finisher_code || "0000",
    sortOrder: r.sort_order,
    updatedAt: r.updated_at,
  };
}

export function getAllContent() {
  const db = getDb();
  const events = db.prepare("SELECT * FROM events ORDER BY sort_order ASC, id ASC").all().map(mapEventRow);
  const essays = db.prepare("SELECT * FROM essays ORDER BY sort_order ASC, slug ASC").all().map(mapEssayRow);
  const supplies = db.prepare("SELECT * FROM supplies ORDER BY sort_order ASC, id ASC").all().map(mapSupplyRow);
  const settingsRows = db.prepare("SELECT key, value FROM site_settings").all();
  const settings = {};
  for (const row of settingsRows) settings[row.key] = row.value;
  return { events, essays, supplies, settings };
}

export function upsertEvent(payload) {
  const db = getDb();
  const now = new Date().toISOString();
  const id = String(payload.id || "").trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
  if (!id) throw new Error("Event id is required");

  if (payload.isUpNext) {
    db.prepare("UPDATE events SET is_up_next = 0").run();
  }

  db.prepare(`
    INSERT INTO events (
      id, code, slug, file_name, title, category, status, event_date, distance,
      provocation, coords, summary, body_json, films_json, space_json, is_up_next, sort_order, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      code = excluded.code,
      slug = excluded.slug,
      file_name = excluded.file_name,
      title = excluded.title,
      category = excluded.category,
      status = excluded.status,
      event_date = excluded.event_date,
      distance = excluded.distance,
      provocation = excluded.provocation,
      coords = excluded.coords,
      summary = excluded.summary,
      body_json = excluded.body_json,
      films_json = excluded.films_json,
      space_json = excluded.space_json,
      is_up_next = excluded.is_up_next,
      sort_order = excluded.sort_order,
      updated_at = excluded.updated_at
  `).run(
    id,
    String(payload.code || id.toUpperCase()),
    String(payload.slug || id),
    String(payload.file || `${id.toUpperCase()}.txt`),
    String(payload.name || payload.title || id),
    String(payload.category || "projects"),
    String(payload.status || "open"),
    String(payload.date || ""),
    String(payload.distance || ""),
    String(payload.provocation || ""),
    String(payload.coords || ""),
    String(payload.summary || ""),
    JSON.stringify(Array.isArray(payload.body) ? payload.body : []),
    JSON.stringify(Array.isArray(payload.films) ? payload.films : []),
    payload.space ? JSON.stringify(payload.space) : null,
    payload.isUpNext ? 1 : 0,
    Number(payload.sortOrder ?? 99),
    now
  );

  return mapEventRow(db.prepare("SELECT * FROM events WHERE id = ?").get(id));
}

export function deleteEvent(id) {
  const db = getDb();
  db.prepare("DELETE FROM events WHERE id = ?").run(id);
}

export function upsertEssay(payload) {
  const db = getDb();
  const now = new Date().toISOString();
  const slug = String(payload.slug || "").trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
  if (!slug) throw new Error("Essay slug is required");

  db.prepare(`
    INSERT INTO essays (
      slug, file_name, title, author, byline, category, draft, paragraphs_json, sort_order, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      file_name = excluded.file_name,
      title = excluded.title,
      author = excluded.author,
      byline = excluded.byline,
      category = excluded.category,
      draft = excluded.draft,
      paragraphs_json = excluded.paragraphs_json,
      sort_order = excluded.sort_order,
      updated_at = excluded.updated_at
  `).run(
    slug,
    String(payload.file || `${slug}.txt`),
    String(payload.title || slug),
    String(payload.author || "keepup"),
    String(payload.byline || payload.author || "keepup"),
    String(payload.category || "essays"),
    payload.draft ? 1 : 0,
    JSON.stringify(Array.isArray(payload.paragraphs) ? payload.paragraphs : []),
    Number(payload.sortOrder ?? 99),
    now
  );

  return mapEssayRow(db.prepare("SELECT * FROM essays WHERE slug = ?").get(slug));
}

export function deleteEssay(slug) {
  const db = getDb();
  db.prepare("DELETE FROM essays WHERE slug = ?").run(slug);
}

export function upsertSupply(payload) {
  const db = getDb();
  const now = new Date().toISOString();
  const id = String(payload.id || "").trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
  if (!id) throw new Error("Supply id is required");

  db.prepare(`
    INSERT INTO supplies (
      id, code, name, price, price_num, tag, category, description, sizes_json, image_url, hover_image_url, gated, finisher_code, sort_order, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      code = excluded.code,
      name = excluded.name,
      price = excluded.price,
      price_num = excluded.price_num,
      tag = excluded.tag,
      category = excluded.category,
      description = excluded.description,
      sizes_json = excluded.sizes_json,
      image_url = excluded.image_url,
      hover_image_url = excluded.hover_image_url,
      gated = excluded.gated,
      finisher_code = excluded.finisher_code,
      sort_order = excluded.sort_order,
      updated_at = excluded.updated_at
  `).run(
    id,
    String(payload.code || id.toUpperCase()),
    String(payload.name || "UNTITLED ITEM"),
    String(payload.price || "£0"),
    Number(payload.priceNum ?? 0),
    String(payload.tag || "OPEN ISSUE"),
    String(payload.category || "store"),
    String(payload.description || ""),
    JSON.stringify(Array.isArray(payload.sizes) ? payload.sizes : ["OS"]),
    String(payload.imageUrl || ""),
    String(payload.hoverImageUrl || ""),
    payload.gated ? 1 : 0,
    String(payload.finisherCode || "0000"),
    Number(payload.sortOrder ?? 99),
    now
  );

  return mapSupplyRow(db.prepare("SELECT * FROM supplies WHERE id = ?").get(id));
}

export function deleteSupply(id) {
  const db = getDb();
  db.prepare("DELETE FROM supplies WHERE id = ?").run(id);
}

export function updateSettings(updates) {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO site_settings (key, value) VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `);
  for (const [k, v] of Object.entries(updates || {})) {
    stmt.run(String(k), String(v ?? ""));
  }
  return getAllContent().settings;
}

export function addEmailSignup(rawEmail) {
  const db = getDb();
  const email = String(rawEmail || "").trim().toUpperCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Invalid email address");
  }
  const existing = db.prepare("SELECT email FROM email_signups WHERE email = ?").get(email);
  if (existing) return { ok: true, duplicate: true };
  db.prepare("INSERT INTO email_signups (email, created_at) VALUES (?, ?)").run(
    email,
    new Date().toISOString()
  );
  return { ok: true, duplicate: false };
}

export function getSignups() {
  const db = getDb();
  return db.prepare("SELECT id, email, created_at FROM email_signups ORDER BY id DESC").all();
}
