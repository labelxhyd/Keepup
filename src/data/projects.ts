export interface ProjectListItem {
  id: string;
  name: string;
  meta: string;
  state: "done" | "next" | "empty" | "end";
  locked?: boolean;
  word?: { at: number; text: string };
}

export interface ProjectRecord {
  file: string;
  name: string;
  provocation?: string;
  distance: string;
  date: string;
  coords?: string;
  body: string[];
  films?: { src: string; name: string; caption?: string }[];
  space?: { title: string; subtitle: string; summary: string };
}

const ELIOT_WORDS =
  "and the end of all our exploring will be to arrive where we started and know the place for the first time".split(
    " "
  );

function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 1831565813) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), t | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function buildProjectList(): ProjectListItem[] {
  const rows: ProjectListItem[] = [
    { id: "KP1", name: "the-virgin-ultra", meta: "22.03.25", state: "done" },
    { id: "KP2", name: "5km-supreme", meta: "27.07.25", state: "done" },
    { id: "KP3", name: "the-long-commute", meta: "29.11.25", state: "done" },
    { id: "KP4", name: "the-treadmill-factory", meta: "30.05.26", state: "done", locked: true },
    { id: "KP5", name: "payday", meta: "26.11.26", state: "done", locked: true },
    { id: "KP6", name: "", meta: "up next", state: "next" },
  ];

  const rand = mulberry32(2026);
  const wordSlots = new Map<number, string>();
  ELIOT_WORDS.forEach((word, idx) => {
    const slot = Math.min(93, Math.round((idx / ELIOT_WORDS.length) * 94 + rand() * 2));
    wordSlots.set(slot, word);
  });

  for (let i = 7; i <= 100; i++) {
    const hidden = wordSlots.get(i - 7);
    let fill = "?".repeat(600);
    let word: { at: number; text: string } | undefined;
    if (hidden) {
      const at = 2 + Math.floor(rand() * 20);
      fill = fill.slice(0, at) + hidden + fill.slice(at + hidden.length);
      word = { at, text: hidden };
    }
    rows.push({ id: `KP${i}`, name: fill, meta: "", state: "empty", word });
  }

  rows.push({ id: "", name: "", meta: "", state: "end" });
  return rows;
}

export const PROJECT_LIST: ProjectListItem[] = buildProjectList();

export const EPITAPH_TEXT =
  "Death is the ultimate horizon. The ultimate proof that life has no inherent cosmic meaning. It is therefore our responsibility to create our own meaning in this meaningless world. So that at the end, when we look back, we are at peace with the knowledge that we made this life a vivid one.";

export const PROJECT_RECORDS: Record<string, ProjectRecord> = {
  kp1: {
    file: "KP1.txt",
    name: "the_virgin_ultra",
    provocation: "Can you change someone’s life by making them run an ultra marathon?",
    distance: "50km",
    date: "22.03.25",
    coords: "50.872720° N, 0.017412° E",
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
  },
  kp2: {
    file: "KP2.txt",
    name: "5KM_supreme",
    distance: "24 x 5km (+ hills -- sorry)",
    date: "27.07.25",
    coords: "51.605666° N, 0.127849° E",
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
      "It became KEEPUP PROJECTS' own Book Of Revelation™.",
      "Some exerts from that book help to illustrate the Keepup Projects philosophy IRL.",
      "EXHIBIT A:",
      "before: 'If my mind is a house, the goal is to explore rooms I have never before visited.'\nafter: 'The richest experience in my short life. I leave a wiser man.'\nFinn (19)",
      "EXHIBIT B:",
      "before: 'Probably see you at lap 5.'\nafter: '24 laps done. Note to self: the mind is capable of more.'\nLily (20)",
      "EXHIBIT C:",
      "before: 'Till the wheels fall off.'\nafter: 'Wheels fell off. Kept going.'\nSam (26)",
      "source: kp2_book_exerts.pdf",
    ],
  },
  kp3: {
    file: "KP3.txt",
    name: "the_long_commute",
    distance: "600KM (ENTIRE LDN TUBE NETWORK)",
    date: "29.11.25",
    coords: "51.513722° N, 0.099583° W",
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
      {
        src: "",
        name: "London_herd.mp4",
        caption: "ARCHIVE FOOTAGE // LONDON HERD",
      },
      {
        src: "",
        name: "NIHILISM_POV.MP4",
        caption: "ARCHIVE FOOTAGE // COMMUTE POV",
      },
    ],
    space: {
      title: "world's_most_complex_ultra.exe",
      subtitle: "600KM RELAY TOPOLOGY // 272 STATIONS // 11 LINES",
      summary: "200 RUNNERS • FULL NETWORK RELAY • LONDON 29.11.25",
    },
  },
  kp4: {
    file: "KP4.txt",
    name: "the_treadmill_factory",
    distance: "AS FAR AS POSSIBLE IN 24 HRS",
    date: "30.05.26",
    coords: "51.562500° N, 0.246900° W",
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
    space: {
      title: "dollhouse.html",
      subtitle: "48 HUMAN-POWERED TREADMILLS // 24H EXTERNALISED STAGE",
      summary: "ROOM 01: COME UP • ROOM 02: FRACTURE • ROOM 03: EGO DEATH • ROOM 04: RESURRECTION",
    },
  },
};
