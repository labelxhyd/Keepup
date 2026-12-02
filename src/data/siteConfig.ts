/**
 * CENTRAL SITE CONFIGURATION
 * Edit this file (along with src/data/projects.ts, essays.ts, store.ts)
 * to rebrand and customize all site text, links, and metadata.
 */
export const siteConfig = {
  brandName: "Keepup Projects",
  handle: "@keepupprojects",
  instagramUrl: "https://www.instagram.com/keepupprojects/",
  systemTag: "keepup projects mainframe",
  shellUser: "guest",
  shellHost: "keepupprojects",
  wordmarkSrc: "/assets/keepup-wordmark.webp",
  wordmarkAlt: "Keepup Projects",

  boot: {
    promptCommand: "mount /vol/kp",
    statuses: [
      "WAKING THE MACHINE...",
      "LOADING PHILOSOPHY...",
      "ADDING COLOUR...",
      "DE-BRAINWASHING SOCIETY...",
      "RUNNING...",
    ],
    revealLine1: "THE INTERSECTION OF",
    revealLine2: "ENDURANCE & PHILOSOPHY",
  },

  desktop: {
    emailPlaceholder: "EMAIL",
    emailActionLabel: "ENTER",
    emailHintSuffix: " for an education",
    upNextTitle: "UP NEXT: KP6",
    upNextSubtitle: "(UNDISCLOSED)",
    folders: {
      essays: "essays",
      projects: "projects",
      supplies: "store",
      education: "an_education",
      ultra: "how_to_run_an_ultra",
    },
    binLabel: "bin",
  },

  signupMessages: {
    firstTime: [
      { text: "YOU ARE NOW IN THE SYSTEM.", color: "rgba(255,255,255,0.85)", speed: 40, hold: 1150 },
      { text: "EXPECT AN EMAIL.", color: "rgba(255,255,255,0.85)", speed: 40, hold: 1150 },
      { text: "WHILE YOU WAIT", color: "rgba(255,255,255,0.85)", speed: 40, hold: 900 },
      { text: "HERE IS AN_EDUCATION", color: "rgba(255,255,255,0.85)", speed: 40, hold: 1150, accentFrom: 8 },
    ],
    duplicate: [
      { text: "YOU ARE ALREADY REGISTERED.", color: "rgba(255,255,255,0.85)", speed: 40, hold: 1150 },
      { text: "STAY TUNED FOR BROADCASTS.", color: "rgba(255,255,255,0.85)", speed: 40, hold: 1150 },
      { text: "WHILE YOU WAIT", color: "rgba(255,255,255,0.85)", speed: 40, hold: 900 },
      { text: "HERE IS AN_EDUCATION", color: "rgba(255,255,255,0.85)", speed: 40, hold: 1150, accentFrom: 8 },
    ],
  },

  bin: {
    lockedItemName: "shelved-keepup-projects",
    passcode: "07398984296",
    unlockedText:
      "Unlucky, this file was partially corrupted. However, one hint survived: it involves an island.",
    simulationLabel: "KP4_the_treadmill_factory_simulation",
    refusals: {
      projects: [
        "error: you cannot delete something that has already happened.",
        "error: it still happened.",
        "error: it will keep having happened.",
      ],
      essays: [
        "error: the library is not yours to burn.",
        "error: the library. really.",
        "error: somebody wrote those.",
      ],
      store: [
        "error: we need the money.",
        "error: we really need the money.",
        "error: sonni would notice.",
      ],
      supplies: [
        "error: we need the money.",
        "error: we really need the money.",
        "error: sonni would notice.",
      ],
      an_education: [
        "error: you asked for this.",
        "error: you gave us an address for it.",
        "error: no refunds.",
      ],
      how_to_run_an_ultra: [
        "error: you would only download it again.",
        "error: the running does not stop with the file.",
        "error: delete it. run anyway.",
      ],
      bin: [
        "error: the bin cannot eat itself.",
        "error: it really cannot.",
        "error: we tried this once. it was bad.",
      ],
      file: [
        "error: you cannot unread it.",
        "error: it is in your head now, not in the bin.",
        "error: ideas do not compress.",
      ],
      fallback: "error: go outside.",
    },
  },

  footerText: "© keepup projects® —",
};
