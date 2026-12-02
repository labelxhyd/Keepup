import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useSiteData } from "../context/SiteDataContext";
import { siteConfig } from "../data/siteConfig";
import { isMobileViewport, type AnchorRect } from "../lib/windowUtils";
import { WindowFrame } from "./WindowFrame";

const CHURN_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*!?+=~^";

export function FileLoadOverlay({ file, onDone }: { file: string; onDone: () => void }) {
  const label = file.replace(/\.[^.]+$/, "").toUpperCase();
  const lines = useMemo(() => ["> MOUNT /VOL/KP", `> LOAD ${label}`, "> RUN"], [label]);
  const total = lines.reduce((sum, l) => sum + l.length, 0);
  const [typed, setTyped] = useState(0);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  const firedRef = useRef(false);

  const finishOnce = () => {
    if (firedRef.current) return;
    firedRef.current = true;
    doneRef.current();
  };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finishOnce();
      return;
    }
    const schedule: number[] = [];
    let t = 220;
    lines.forEach((line, idx) => {
      if (idx > 0) t += 140;
      for (let i = 0; i < line.length; i++) {
        t += 26;
        schedule.push(t);
      }
    });

    const start = performance.now();
    let endTimer = 0;
    const id = window.setInterval(() => {
      const elapsed = performance.now() - start;
      let count = 0;
      while (count < schedule.length && schedule[count] <= elapsed) count++;
      setTyped(count);
      if (count >= schedule.length) {
        window.clearInterval(id);
        endTimer = window.setTimeout(finishOnce, 550);
      }
    }, 16);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(endTimer);
    };
  }, [lines]);

  useEffect(() => {
    const skip = () => finishOnce();
    let active = true;
    const raf = requestAnimationFrame(() => {
      if (!active) return;
      window.addEventListener("keydown", skip);
      window.addEventListener("pointerdown", skip);
    });
    return () => {
      active = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, []);

  let rem = typed;
  let lineIdx = 0;
  while (lineIdx < lines.length - 1 && rem > lines[lineIdx].length) {
    rem -= lines[lineIdx].length;
    lineIdx++;
  }
  const blinking = typed === 0 || typed >= total;

  return createPortal(
    <div className="ap-bd" role="status" aria-label={`loading ${file}`}>
      <div className="ap-bd-w">
        <div className="ap-bd-bar">
          <span>{file}</span>
          <i aria-hidden="true" />
        </div>
        <div className="ap-bd-b">
          {lines.map((line, i) => (
            <div key={line} className="ap-bd-l">
              {i < lineIdx ? line : i === lineIdx ? line.slice(0, rem) : ""}
              {i === lineIdx && <span className={`ap-bd-c${blinking ? " blink" : ""}`} aria-hidden="true" />}
            </div>
          ))}
        </div>
      </div>
    </div>,
    document.body
  );
}

function GraphSvg() {
  return (
    <div className="ap-graph">
      <svg
        viewBox="0 0 210 186"
        role="img"
        aria-label="Rich IRL experiences plotted against colour: a straight decline from high to nothing"
      >
        <defs>
          <filter id="ap-pencil" x="-15%" y="-15%" width="130%" height="130%">
            <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="5" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="1.2" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
        <g filter="url(#ap-pencil)" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path
            pathLength={1}
            style={{ animationDelay: "0s" }}
            d="M36.2 9 L35.3 31 L36.6 53 L35.2 75 L36.5 97 L35 119 L36.3 141 L35.6 159"
            stroke="#8A8C99"
            strokeWidth="1.7"
          />
          <path
            pathLength={1}
            style={{ animationDelay: ".3s" }}
            d="M27 152.7 L53 153.7 L79 152.1 L105 153.5 L131 152 L157 153.3 L183 152.3 L203 153.1"
            stroke="#8A8C99"
            strokeWidth="1.7"
          />
          <path
            pathLength={1}
            style={{ animationDelay: ".6s" }}
            d="M52 30 L76 52.2 L100 72.6 L124 95.4 L148 115.8 L172 138"
            stroke="#4144F1"
            strokeWidth="2.2"
          />
          <path
            pathLength={1}
            style={{ animationDelay: ".78s" }}
            d="M52.8 31.4 L77 53.4 L101 74 L125 96.2 L149 117 L171.4 136.8"
            stroke="#4144F1"
            strokeWidth="1.1"
            opacity=".5"
          />
        </g>
        <g
          className="ap-ink"
          style={{ animationDelay: ".9s" }}
          fill="#6E7080"
          fontFamily="var(--ap-font-mono)"
          fontSize="8.5"
          letterSpacing="0.12em"
        >
          <text transform="translate(25 84) rotate(-90)" textAnchor="middle">
            RICH IRL EXPERIENCES
          </text>
          <text x="115" y="174" textAnchor="middle">
            COLOUR
          </text>
        </g>
      </svg>
    </div>
  );
}

function RodSvg() {
  return (
    <div className="ap-rod">
      <svg viewBox="0 0 130 150" role="img" aria-label="Rod">
        <defs>
          <filter id="ap-pencil-r" x="-15%" y="-15%" width="130%" height="130%">
            <feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="2" seed="19" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="1.3" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
        <g filter="url(#ap-pencil-r)" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path
            pathLength={1}
            style={{ animationDelay: "0s" }}
            d="M53.6 21.4 C 54.4 13.4, 47.6 11.4, 42.2 11.8 C 34.6 12.2, 29.4 17.4, 30.2 24.8 C 30.9 32.2, 36.4 36.4, 42.6 36.2 C 49.4 36, 53.8 31.4, 53.4 24.2"
          />
          <path pathLength={1} style={{ animationDelay: ".26s" }} d="M42.6 37 L41.6 50 L42.8 64 L41.8 78 L42.4 92" />
          <path pathLength={1} style={{ animationDelay: ".42s" }} d="M42 50.4 L31 59.6 L20.4 68.2" />
          <path pathLength={1} style={{ animationDelay: ".54s" }} d="M42 50 L53 59.2 L64.4 67.6" />
          <path pathLength={1} style={{ animationDelay: ".66s" }} d="M42 92 L34 115 L26.4 138.4" />
          <path pathLength={1} style={{ animationDelay: ".78s" }} d="M42 92 L50.4 115 L58 138.2" />
        </g>
        <g filter="url(#ap-pencil-r)" stroke="#4144F1" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path pathLength={1} style={{ animationDelay: ".9s" }} d="M96 26.4 L78 25.2 L60.4 24.2" />
          <path pathLength={1} style={{ animationDelay: ".9s" }} d="M60 24 l8.4 -4.2 M60 24 l8.2 4.4" />
        </g>
        <text
          className="ap-ink"
          style={{ animationDelay: "1s" }}
          x="100"
          y="30"
          fill="#4144F1"
          fontFamily="var(--ap-font-mono)"
          fontSize="13"
          fontWeight="700"
          letterSpacing="0.1em"
        >
          ROD
        </text>
      </svg>
    </div>
  );
}

const DIGIT_STROKES: Record<string, string[]> = {
  "0": ["M5.2 1.6 C 8.4 1.4, 8.8 6, 8.4 9.4 C 8 13, 6.4 14.2, 4.8 13.8 C 1.6 13.2, 1.6 8.6, 2 5.6 C 2.4 2.8, 3.6 1.7, 5.2 1.6"],
  "1": ["M2.6 4.2 C 3.8 3.4, 4.8 2.4, 5.4 1.6 L 5.2 13.9"],
  "6": ["M7.8 2.2 C 4.6 2.4, 2.2 6, 2.2 9.6 C 2.2 12.6, 4.2 14, 5.6 13.8 C 8.4 13.4, 8.6 8.2, 5.8 7.8 C 4 7.6, 2.6 8.8, 2.4 10"],
  "7": ["M2 2 L 8.6 1.8 C 6.6 5.4, 4.8 9.6, 4.2 14"],
  "8": ["M5 7.4 C 2.4 7.2, 2 2, 5.2 1.8 C 8.4 1.6, 8 7.2, 5 7.4 C 1.6 7.8, 1.4 14.2, 5.2 14 C 9 13.8, 8.4 7.6, 5 7.4"],
  "-": ["M2 8.2 L 8.4 7.8"],
  "=": ["M2 6.4 L 8.6 6.1", "M2 9.8 L 8.6 9.5"],
  "/": ["M8.4 1.8 L 2.2 14.2"],
  x: ["M2.2 4.4 L 8.2 12", "M8.2 4.2 L 2.4 12.2"],
  "%": [
    "M2.2 3.6 C 2 1.8, 4.6 1.8, 4.4 3.6 C 4.2 5.4, 2.4 5.4, 2.2 3.6",
    "M8.6 1.6 L 1.8 14.2",
    "M6 12.2 C 5.8 10.4, 8.4 10.4, 8.2 12.2 C 8 14, 6.2 14, 6 12.2",
  ],
  " ": [],
};

function drawHandText(text: string, x: number, y: number, scale: number, delayStart: number, stroke: string, width: number) {
  const nodes: React.ReactNode[] = [];
  let delay = delayStart;
  let cx = x;
  for (const ch of text) {
    const paths = DIGIT_STROKES[ch] ?? [];
    for (const d of paths) {
      nodes.push(
        <path
          key={`${x}-${y}-${cx}-${nodes.length}`}
          pathLength={1}
          d={d}
          stroke={stroke}
          strokeWidth={width / scale}
          transform={`translate(${cx} ${y}) scale(${scale})`}
          style={{ animationDelay: `${delay.toFixed(2)}s` }}
        />
      );
      delay += 0.11;
    }
    cx += (ch === " " ? 6 : 10.5) * scale;
    if (paths.length) delay += 0.04;
  }
  return { nodes, end: delay, right: cx };
}

function SumSvg() {
  const r1 = drawHandText("100 - 12 = 88", 14, 12, 1.5, 0, "#C4C6D2", 1.7);
  const d1 = r1.end + 0.1;
  const r2 = drawHandText("76 / 88 x 100 =", 14, 54, 1.5, d1 + 0.3, "#C4C6D2", 1.7);
  const r3 = drawHandText("86%", r2.right + 8, 51, 1.9, r2.end + 0.2, "#4144F1", 2.2);
  const d2 = r3.end + 0.15;
  const x0 = r2.right + 2;
  const w = r3.right - x0 + 6;

  return (
    <div className="ap-graph ap-sum">
      <svg viewBox="0 0 310 100" role="img" aria-label="100 minus 12 is 88. 76 over 88, times 100, is 86 per cent.">
        <defs>
          <filter id="ap-pencil-s" x="-15%" y="-15%" width="130%" height="130%">
            <feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="2" seed="11" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="1.4" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
        <g filter="url(#ap-pencil-s)" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {r1.nodes}
          <path
            pathLength={1}
            d={`M${r1.right - 31} 36 C ${r1.right - 20} 34.6, ${r1.right - 10} 36.4, ${r1.right - 2} 35.2`}
            stroke="#8A8C99"
            strokeWidth="1.4"
            style={{ animationDelay: `${d1.toFixed(2)}s` }}
          />
          {r2.nodes}
          {r3.nodes}
          <path
            pathLength={1}
            stroke="#4144F1"
            strokeWidth="1.6"
            style={{ animationDelay: `${d2.toFixed(2)}s` }}
            d={`M${x0 + w * 0.55} 42 C ${x0 + w * 1.02} 41, ${x0 + w * 1.1} 68, ${x0 + w * 0.6} 82 C ${x0 + w * 0.1} 90, ${x0 - 8} 70, ${x0 + 2} 54 C ${x0 + 8} 44, ${x0 + w * 0.5} 41, ${x0 + w * 0.8} 44`}
          />
          <path
            pathLength={1}
            stroke="#4144F1"
            strokeWidth="1"
            opacity=".55"
            style={{ animationDelay: `${(d2 + 0.3).toFixed(2)}s` }}
            d={`M${x0 + w * 0.8} 44 C ${x0 + w * 1.12} 52, ${x0 + w * 1.02} 78, ${x0 + w * 0.5} 84 C ${x0 + w * 0.05} 88, ${x0 - 6} 64, ${x0 + 6} 52`}
          />
        </g>
      </svg>
    </div>
  );
}

function RunnerGlyph() {
  const Body = ({ legs }: { legs: "a" | "b" }) => (
    <g fill="#fff">
      <rect x="11" y="1" width="3" height="3" />
      <rect x="10" y="4" width="4" height="4" />
      <rect x="14" y="5" width="3" height="1" />
      <rect x="8" y="5" width="2" height="1" />
      {legs === "a" ? (
        <>
          <rect x="9" y="8" width="2" height="2" />
          <rect x="7" y="10" width="2" height="2" />
          <rect x="13" y="8" width="2" height="2" />
          <rect x="15" y="10" width="2" height="2" />
        </>
      ) : (
        <>
          <rect x="11" y="8" width="2" height="4" />
          <rect x="13" y="8" width="2" height="1" />
          <rect x="15" y="9" width="2" height="1" />
          <rect x="17" y="10" width="1" height="2" />
        </>
      )}
    </g>
  );

  return (
    <svg className="ap-runner" viewBox="0 0 24 16" width="24" height="16" shapeRendering="crispEdges" aria-label="a runner on a treadmill" role="img">
      <g fill="#4144F1">
        <rect x="2" y="13" width="20" height="2" />
        <rect x="1" y="12" width="1" height="1" />
        <rect x="22" y="12" width="1" height="1" />
      </g>
      <g className="ap-runner-a"><Body legs="a" /></g>
      <g className="ap-runner-b"><Body legs="b" /></g>
    </svg>
  );
}

interface TextMark {
  from: number;
  to: number;
  b: boolean;
  i: boolean;
  z: number;
  to_?: string;
  href?: string;
  glyph?: "runner";
}

function parseRichText(raw: string): { plain: string; marks: TextMark[] } {
  let plain = "";
  const marks: TextMark[] = [];
  let b = false;
  let i = false;
  let start = 0;
  let to_: string | undefined;
  let href: string | undefined;
  const zStack: number[] = [];
  const curZ = () => (zStack.length ? zStack[zStack.length - 1] : 100);

  const flush = () => {
    if (plain.length > start) {
      marks.push({ from: start, to: plain.length, b, i, z: curZ(), to_, href });
    }
    start = plain.length;
  };

  for (let idx = 0; idx < raw.length; ) {
    const rest = raw.slice(idx);
    if (rest.startsWith("<b>")) { flush(); b = true; idx += 3; continue; }
    if (rest.startsWith("</b>")) { flush(); b = false; idx += 4; continue; }
    if (rest.startsWith("<i>")) { flush(); i = true; idx += 3; continue; }
    if (rest.startsWith("</i>")) { flush(); i = false; idx += 4; continue; }
    const zm = /^<z=(\d{2,3})>/.exec(rest);
    if (zm) { flush(); zStack.push(Number(zm[1])); idx += zm[0].length; continue; }
    if (rest.startsWith("</z>")) { flush(); zStack.pop(); idx += 4; continue; }
    const am = /^<a=([a-z0-9_-]+)>/i.exec(rest);
    if (am) { flush(); to_ = am[1]; idx += am[0].length; continue; }
    if (rest.startsWith("</a>")) { flush(); to_ = undefined; idx += 4; continue; }
    const lm = /^<l=(https?:\/\/[^>\s]+)>/.exec(rest);
    if (lm) { flush(); href = lm[1]; idx += lm[0].length; continue; }
    if (rest.startsWith("</l>")) { flush(); href = undefined; idx += 4; continue; }
    if (rest.startsWith("<r>")) {
      flush();
      marks.push({ from: plain.length, to: plain.length + 1, b, i, z: curZ(), glyph: "runner" });
      plain += "\u00a0";
      start = plain.length;
      idx += 3;
      continue;
    }
    plain += raw[idx];
    idx++;
  }
  flush();
  return { plain, marks };
}

function ChurnText({ text, at, seed }: { text: string; at: number; seed: number }) {
  if (at >= text.length) return <>{text}</>;
  const tail = text.slice(at, at + 7);
  let churned = "";
  for (let i = 0; i < tail.length; i++) {
    churned += /\s/.test(tail[i]) ? tail[i] : CHURN_CHARS[(seed * 7 + i * 31 + at) % CHURN_CHARS.length];
  }
  return (
    <>
      {text.slice(0, at)}
      <span className="ap-churn" aria-hidden="true">{churned}</span>
    </>
  );
}

function mapsUrl(coords: string): string | undefined {
  const m = coords.match(/([\d.]+)\s*\u00b0?\s*([NS])\s*,\s*([\d.]+)\s*\u00b0?\s*([EW])/i);
  if (!m) return undefined;
  const lat = Number(m[1]) * (m[2].toUpperCase() === "S" ? -1 : 1);
  const lng = Number(m[3]) * (m[4].toUpperCase() === "W" ? -1 : 1);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return undefined;
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

export function ProjectDetailWindow({
  id,
  anchor,
  onClose,
  onOpenProject,
}: {
  id: string;
  anchor: AnchorRect | null;
  onClose: () => void;
  onOpenProject: (nextId: string) => void;
}) {
  const { events, settings } = useSiteData();
  const rec = events.find((e) => e.id === id) ?? events[0];
  const specs = useMemo(
    () => [
      ...(rec.provocation ? [{ k: "provocation", v: rec.provocation, cls: "ap-prov" }] : []),
      { k: "category", v: rec.category.toUpperCase() },
      { k: "distance", v: rec.distance },
      { k: "date", v: rec.date },
      ...(rec.coords ? [{ k: "location", v: rec.coords, href: mapsUrl(rec.coords) }] : []),
    ],
    [rec]
  );

  const blocks = useMemo(() => {
    const kindMap: Record<string, string> = {
      "---": "break",
      "@figure": "figure",
      "@graph": "graph",
      "@sum": "sum",
      "@film": "film",
      "@space": "space",
    };
    return rec.body.map((raw) => {
      const kind = kindMap[raw] ?? "text";
      if (kind === "text") {
        const parsed = parseRichText(raw);
        return { kind, text: parsed.plain, marks: parsed.marks };
      }
      return { kind, text: raw, marks: [] as TextMark[] };
    });
  }, [rec]);

  const segments = useMemo(() => {
    const list: { kind: string; text: string; marks?: TextMark[]; lead?: number }[] = [
      { kind: "tid", text: `${rec.code || id.toUpperCase()}:` },
      { kind: "tname", text: ` ${rec.name}` },
      ...specs.map((s) => ({ kind: "row", text: s.v })),
    ];
    let pendingLead = 0;
    const leads: number[] = [];
    const leadMap: Record<string, number> = { figure: 1300, graph: 1200, sum: 5200 };
    for (const blk of blocks) {
      if (blk.kind === "text") {
        leads.push(pendingLead);
        pendingLead = 0;
      } else if (leadMap[blk.kind]) {
        pendingLead += leadMap[blk.kind] + 300;
      }
    }
    let pIdx = 0;
    for (const blk of blocks) {
      if (blk.kind === "text") {
        list.push({ kind: "p", text: blk.text, marks: blk.marks, lead: leads[pIdx++] });
      }
    }
    return list;
  }, [id, rec.name, specs, blocks]);

  const { offsets, timeline } = useMemo(() => {
    const offs: number[] = [];
    let charAcc = 0;
    const times: number[] = [];
    let ms = 0;
    segments.forEach((seg, sIdx) => {
      offs.push(charAcc);
      charAcc += seg.text.length;
      if (seg.kind !== "p") {
        for (let i = 0; i < seg.text.length; i++) {
          ms += 9;
          times.push(ms);
        }
        return;
      }
      if (sIdx > 0) ms += 450 + (seg.lead ?? 0);
      for (let i = 0; i < seg.text.length; i++) {
        const ch = seg.text[i];
        const prev = i > 0 ? seg.text[i - 1] : "";
        let step = 52 * (0.55 + (((i + 1) * 2654435761) % 1000) / 1000 * 0.9);
        if (prev === " ") step += 25;
        if (i % 37 === 36) step += 180;
        ms += step * 0.22;
        if (/[,;:]/.test(prev)) ms += 90;
        if (/[.!?]/.test(prev) && !/[.!?]/.test(ch)) ms += 300;
        times.push(ms);
      }
    });
    return { offsets: offs, timeline: times };
  }, [segments]);

  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [typedCount, setTypedCount] = useState(reduced ? timeline.length : 0);
  const [seed, setSeed] = useState(0);
  const [copied, setCopied] = useState("copy link");

  useEffect(() => {
    if (reduced || timeline.length === 0) {
      setTypedCount(timeline.length);
      return;
    }
    setTypedCount(0);
    let raf = 0;
    let t0 = 0;
    const tick = (now: number) => {
      if (!t0) t0 = now;
      const elapsed = now - t0;
      let n = 0;
      while (n < timeline.length && timeline[n] <= elapsed) n++;
      setTypedCount(n);
      setSeed((s) => s + 1);
      if (n < timeline.length) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    let active = true;
    const skip = () => {
      cancelAnimationFrame(raf);
      setTypedCount(timeline.length);
    };
    const skipRaf = requestAnimationFrame(() => {
      if (active) window.addEventListener("pointerdown", skip);
    });
    return () => {
      active = false;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(skipRaf);
      window.removeEventListener("pointerdown", skip);
    };
  }, [timeline, reduced]);

  const segChars = (idx: number) => Math.max(0, Math.min(segments[idx].text.length, typedCount - offsets[idx]));
  const segStarted = (idx: number) => typedCount > offsets[idx];
  const segDone = (idx: number) => segStarted(idx) && segChars(idx) >= segments[idx].text.length;
  const segActive = (idx: number) => segStarted(idx) && segChars(idx) < segments[idx].text.length;
  const allDone = typedCount >= timeline.length;

  const renderSegment = (idx: number) => {
    const seg = segments[idx];
    const n = segChars(idx);
    if (seg.kind !== "p") return <ChurnText text={seg.text} at={n} seed={seed} />;

    const hasMarks = seg.marks && seg.marks.some((m) => m.b || m.i || m.z !== 100 || m.to_ || m.href || m.glyph);
    if (!hasMarks) {
      return (
        <>
          {seg.text.slice(0, n)}
          {segActive(idx) && <span className="ap-caret" aria-hidden="true" />}
        </>
      );
    }

    return (
      <>
        {seg.marks!.map((m, mi) => {
          const slice = seg.text.slice(m.from, Math.min(m.to, n));
          if (!slice) return null;
          if (m.to_) {
            return n >= m.to ? (
              <button key={mi} type="button" className="ap-xref" onClick={() => onOpenProject(m.to_!)}>
                {slice}
              </button>
            ) : (
              <span key={mi}>{slice}</span>
            );
          }
          if (m.glyph === "runner") return <RunnerGlyph key={mi} />;
          if (m.href) {
            return n >= m.to ? (
              <a key={mi} className="ap-xref" href={m.href} target="_blank" rel="noreferrer">
                {slice}
              </a>
            ) : (
              <span key={mi}>{slice}</span>
            );
          }
          if (!m.b && !m.i && m.z === 100) return <span key={mi}>{slice}</span>;
          return (
            <span
              key={mi}
              style={{
                fontWeight: m.b ? 700 : undefined,
                fontStyle: m.i ? "italic" : undefined,
                fontSize: m.z === 100 ? undefined : `${m.z}%`,
              }}
            >
              {slice}
            </span>
          );
        })}
        {segActive(idx) && <span className="ap-caret" aria-hidden="true" />}
      </>
    );
  };

  let pCursor = 0;
  const pSegIndices = segments
    .map((s, i) => ({ s, i }))
    .filter((x) => x.s.kind === "p")
    .map((x) => x.i);
  const blockList = blocks.map((blk, idx) => ({
    ...blk,
    key: idx,
    segIdx: blk.kind === "text" ? pSegIndices[pCursor++] ?? -1 : -1,
  }));

  const rowSegments = segments.map((s, i) => ({ s, i })).filter((x) => x.s.kind === "row");

  const copyShare = async () => {
    const url = `${window.location.origin}/projects/${id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied("link copied");
    } catch {
      setCopied(url);
    }
  };

  return (
    <WindowFrame
      ariaLabel={rec.name}
      anchor={anchor}
      onClose={onClose}
      geometryOptions={{
        width: "min(92vw, 620px)",
        top: "max(22px, env(safe-area-inset-top))",
        height: isMobileViewport() ? "calc(100dvh - 64px)" : "min(calc(100dvh - 120px), 660px)",
        centre: true,
        square: true,
      }}
    >
      <div className="ap-head">
        <div>
          {settings.systemTag} — {rec.name}
        </div>
        <div className="ap-hpath">
          <span>{siteConfig.shellUser}@{siteConfig.shellHost}:~/projects</span>$ {rec.file}
          <span className="ap-cursor" aria-hidden="true" />
        </div>
      </div>

      <h1 className="ap-title">
        <span>{renderSegment(0)}</span>
        {renderSegment(1)}
      </h1>

      <dl className="ap-spec">
        {rowSegments
          .filter((r) => segStarted(r.i))
          .map((r, idx) => {
            const spec = specs[idx];
            return (
              <div key={spec.k}>
                <dt>{spec.k}</dt>
                <dd className={spec.cls}>
                  {spec.href ? (
                    <a className="ap-coord" href={spec.href} target="_blank" rel="noreferrer">
                      {renderSegment(r.i)}
                    </a>
                  ) : (
                    renderSegment(r.i)
                  )}
                </dd>
              </div>
            );
          })}
      </dl>

      {blockList.some((b) => b.segIdx >= 0 && segStarted(b.segIdx)) && (
        <div className="ap-body">
          {blockList.map((blk) => {
            if (blk.kind === "break") {
              const prev = blockList.filter((b) => b.key < blk.key && b.segIdx >= 0).pop();
              return prev && segStarted(prev.segIdx) ? <hr key={blk.key} /> : null;
            }
            if (["figure", "graph", "sum", "film", "space"].includes(blk.kind)) {
              const prev = blockList.filter((b) => b.key < blk.key && b.segIdx >= 0).pop();
              if (prev && !segDone(prev.segIdx)) return null;
              if (blk.kind === "figure") return <RodSvg key={blk.key} />;
              if (blk.kind === "graph") return <GraphSvg key={blk.key} />;
              if (blk.kind === "sum") return <SumSvg key={blk.key} />;
              if (blk.kind === "film") {
                const filmIdx = blockList.filter((b) => b.key < blk.key && b.kind === "film").length;
                const film = rec.films?.[filmIdx];
                if (!film) return null;
                return (
                  <div key={blk.key} className="ap-film">
                    <div className="ap-film-bar">
                      <span>{film.name}</span>
                      <span>archive</span>
                    </div>
                    <div className="ap-film-scr flex items-center justify-center p-4 text-center">
                      <div className="text-[11px] tracking-[0.14em] text-[#6E7080]">
                        {film.caption}
                      </div>
                    </div>
                  </div>
                );
              }
              if (blk.kind === "space" && rec.space) {
                return (
                  <div key={blk.key} className="ap-film ap-exe">
                    <div className="ap-film-bar">
                      <span>{rec.space.title}</span>
                      <span>running</span>
                    </div>
                    <div className="p-5 bg-black border-t border-[#22232B] text-center">
                      <div className="text-xs text-[#4144F1] tracking-[0.14em]">{rec.space.subtitle}</div>
                      <div className="text-[11px] text-[#8A8B96] mt-2 tracking-[0.08em]">
                        {rec.space.summary}
                      </div>
                    </div>
                  </div>
                );
              }
              return null;
            }
            return segStarted(blk.segIdx) ? <p key={blk.key}>{renderSegment(blk.segIdx)}</p> : null;
          })}
        </div>
      )}

      {allDone && (
        <div className="ap-share">
          <button type="button" className="ap-share-r" onClick={copyShare}>
            <span className="ap-share-n">{rec.file}</span>
            <span className="ap-share-f" aria-hidden="true">{"-".repeat(200)}</span>
            <span className="ap-share-a" data-done={copied !== "copy link" || undefined}>
              {copied}
            </span>
          </button>
        </div>
      )}

      {!allDone && <div aria-hidden="true" style={{ height: "60%", minHeight: 160 }} />}

      <style>{`
        .ap-head { font-size: 12px; line-height: 1.7; color: #6E7080; padding-bottom: 14px; border-bottom: 1px solid #22232B; }
        .ap-hpath { color: #fff; white-space: nowrap; overflow: hidden; margin-top: 2px; }
        .ap-hpath span { color: #8A8B96; }
        .ap-title {
          margin: 20px 0 0;
          font-size: clamp(19px, 3.4vw, 26px);
          font-weight: 700;
          letter-spacing: .05em;
          line-height: 1.15;
          text-transform: uppercase;
          color: #fff;
        }
        .ap-title span { color: #4144F1; }
        .ap-spec { margin: 22px 0 0; display: grid; gap: 7px 18px; font-size: 13px; }
        .ap-spec > div { display: grid; grid-template-columns: 13ch minmax(0, 1fr); gap: 18px; }
        .ap-spec dt { color: #6E7080; font-size: 11px; letter-spacing: .12em; text-transform: uppercase; line-height: 1.75; }
        .ap-spec dd { margin: 0; color: #fff; line-height: 1.75; overflow-wrap: anywhere; }
        .ap-prov { max-width: 44ch; text-transform: uppercase; }
        .ap-coord { color: #4144F1; text-decoration: underline; text-underline-offset: 3px; }
        .ap-coord:hover { color: #fff; }
        @media (max-width: 560px) {
          .ap-spec > div { grid-template-columns: 1fr; gap: 1px; }
          .ap-spec { gap: 14px; }
        }
        .ap-film { margin: 26px 0; border: 1px solid #22232B; background: #000; animation: ap-film-on .62s ease both; }
        @keyframes ap-film-on {
          0% { clip-path: inset(50% 0 50% 0); opacity: .35; }
          45% { clip-path: inset(50% 0 50% 0); opacity: 1; }
          100% { clip-path: inset(0 0 0 0); opacity: 1; }
        }
        .ap-film-bar {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          padding: 6px 9px;
          border-bottom: 1px solid #22232B;
          color: #6E7080;
          font-size: 11px;
          letter-spacing: .14em;
          text-transform: uppercase;
        }
        .ap-film-scr { position: relative; overflow: hidden; background: #000; aspect-ratio: 16 / 9; }
        .ap-film-scr::after {
          content: '';
          position: absolute;
          inset: 0;
          pointer-events: none;
          background: radial-gradient(120% 100% at 50% 50%, transparent 52%, rgba(0,0,0,.55) 100%),
            repeating-linear-gradient(to bottom, rgba(0,0,0,.3) 0 1px, transparent 1px 3px);
        }
        .ap-churn { color: #4144F1; opacity: .55; }
        .ap-caret { display: inline-block; width: 7px; height: 1.05em; background: #4144F1; vertical-align: text-bottom; margin-left: 1px; animation: ap-blink 1.05s steps(1) infinite; }
        .ap-body { margin-top: 26px; padding-top: 22px; border-top: 1px solid #22232B; max-width: 68ch; font-size: 13px; line-height: 1.9; color: #C9CAD2; }
        .ap-body p { margin: 0 0 16px; white-space: pre-line; }
        .ap-body p:last-child { margin-bottom: 0; }
        .ap-body hr { border: 0; border-top: 1px solid #22232B; margin: 26px 0 22px; width: 12ch; }
        .ap-xref { background: none; border: 0; padding: 0; font: inherit; color: #4144F1; text-decoration: none; }
        .ap-xref:hover, .ap-xref:focus-visible { background: #4144F1; color: #fff; outline: none; }
        .ap-rod { margin: 6px 0 20px; }
        .ap-rod svg { display: block; width: 104px; height: auto; }
        .ap-graph { margin: 10px 0 22px; }
        .ap-graph svg { display: block; width: 210px; max-width: 100%; height: auto; }
        .ap-sum svg { width: min(100%, 380px); }
        .ap-runner { display: inline-block; height: 1.05em; width: auto; vertical-align: -0.12em; margin-left: .2em; }
        .ap-runner-a { animation: ap-runner-a .5s steps(1, end) infinite; }
        .ap-runner-b { animation: ap-runner-b .5s steps(1, end) infinite; }
        @keyframes ap-runner-a { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
        @keyframes ap-runner-b { 0%, 49% { opacity: 0; } 50%, 100% { opacity: 1; } }
        @keyframes ap-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
        @keyframes ap-ink { from { opacity: 0; } to { opacity: 1; } }
        .ap-graph path, .ap-rod path { stroke-dasharray: 1; stroke-dashoffset: 1; animation: ap-draw .34s ease-out forwards; }
        .ap-ink { opacity: 0; animation: ap-ink .3s ease forwards; }
        .ap-share { margin-top: 30px; font-size: 13px; line-height: 1.9; max-width: 68ch; }
        .ap-share-r { display: flex; align-items: baseline; gap: 10px; width: calc(100% + 16px); margin: 0 -8px; padding: 4px 8px; background: none; border: 0; font: inherit; color: #fff; text-align: left; white-space: nowrap; }
        .ap-share-n { flex: none; }
        .ap-share-f { flex: 1; overflow: hidden; color: #3A3B45; }
        .ap-share-a { flex: none; color: #8A8B96; }
        .ap-share-a[data-done] { color: #4144F1; }
        .ap-share-r:hover { background: #fff; color: #000; }
        .ap-share-r:hover .ap-share-f, .ap-share-r:hover .ap-share-a { color: #000; }
      `}</style>
    </WindowFrame>
  );
}
