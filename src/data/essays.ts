export interface EssayEntry {
  slug: string;
  file: string;
  title?: string;
  author: string;
  byline?: string;
  draft?: boolean;
  paragraphs: (string | { linkText: string; action: "ultra" })[];
}

export const ESSAYS: EssayEntry[] = [
  {
    slug: "manifesto",
    file: "manifesto.txt",
    author: "keepup projects",
    paragraphs: [
      "The shallowness and distraction of the modern world has made our society sick.",
      "If we are not careful, it will reach into our lives and rob us of the deep, rich experiences that give colour to our existence.",
      "In its place it will leave only shallow interactions and cheap dopamine.",
      "Keepup Projects exists as a rebellion to this greyness.",
      "We use potent working material in the mundanity of the everyday to hold a mirror up to the absurdity of these accepted systems.",
      "With this material, we create intentionally absurd ultra endurance projects with the aim of forcibly interrupting the everyday of millions of viewers around the world.",
      "Our goal is simple: rebel against the greyness and give colour back to this world.",
    ],
  },
  {
    slug: "why-running",
    file: "why-running.txt",
    author: "james",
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
  },
  {
    slug: "sisyphus",
    file: "the-myth-of-sisyphus.txt",
    title: "the_myth_of_sisyphus",
    author: "camus",
    byline: "albert camus",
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
  },
  {
    slug: "beauty-in-the-delta",
    file: "beauty-in-the-delta.txt",
    author: "hamish",
    draft: true,
    paragraphs: [
      "We have conquered the world.",
      "---",
      "Our spoils:",
      "Gradually watch as your life descends into a hellscape characterised not by fire and fury--",
      "--but instead, by the fifty shades of grey corporate offices, suits and the cloudy sky (at least in the UK).",
    ],
  },
  {
    slug: "the-nausea",
    file: "the-nausea.txt",
    author: "sonni",
    draft: true,
    paragraphs: ["[DRAFT — the full essay lands here.]"],
  },
];

export const LIBRARY_LOCKED_FILE = {
  name: "future_keepup_projects.txt",
  author: "keepup projects",
  passcode: "0000",
  unlockedNote: "KP6 (UNDISCLOSED) — transmission pending.",
};
