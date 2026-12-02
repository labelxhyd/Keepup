import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { siteConfig } from "../data/siteConfig";
import { isMobileViewport, type AnchorRect } from "../lib/windowUtils";
import { WindowFrame } from "./WindowFrame";

type FileEntry = string | { locked: true; body: string };

interface DirNode {
  dirs: string[];
  rootDirs?: string[];
  files: Record<string, FileEntry>;
}

const FS: Record<string, DirNode> = {
  "~": {
    dirs: ["projects", "library", "store", ".bin"],
    files: {},
  },
  "~/projects": {
    dirs: [],
    files: {
      "kp1.txt": "the virgin ultra\n50km through south downs\nmar 2025",
      "kp2.txt": "parkrun supreme\n24 in a row\njul 2025",
      "kp3.txt": "london's long commute\nworld's most complex ultra\nnov 2025",
      "kp4.txt": "the treadmill factory\n24h on 48 human-powered treadmills\nmay 2026",
      "kp5.txt": { locked: true, body: "KP5. The problem is, if you win the rat race, you are still a rat." },
    },
  },
  "~/library": {
    dirs: [],
    files: {
      "manifesto.txt": "the manifesto lives in the library folder.",
      "beauty-in-the-delta.txt": "hamish. draft in library.",
      "the-nausea.txt": "sonni. draft in library.",
      "kp5_hint.txt": { locked: true, body: "KP5. The problem is, if you win the rat race, you are still a rat." },
    },
  },
  "~/.bin": {
    dirs: [],
    files: {
      "shelved-keepup-projects": { locked: true, body: "WINDOW" },
    },
  },
  "/": {
    dirs: ["guest"],
    rootDirs: ["hamish", "sonni", "james", "kp5", "store"],
    files: {},
  },
  "/store": {
    dirs: [],
    files: {
      "gated.txt": "five items in the store are tagged kp4.\nthey want the finisher code, not this one.",
    },
  },
};

const RAT_ART = (() => {
  const w = 46;
  const h = 27;
  const grid = Array.from({ length: h }, () => new Array(w).fill(" "));
  const dot = (x: number, y: number, on = true) => {
    const rx = Math.round(x);
    const ry = Math.round(y);
    if (rx >= 0 && rx < w && ry >= 0 && ry < h) grid[ry][rx] = on ? "█" : " ";
  };
  const line = (x0: number, y0: number, x1: number, y1: number, thick = 1) => {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 3;
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      for (let g = 0; g < thick; g++) dot(x0 + (x1 - x0) * p + g, y0 + (y1 - y0) * p);
    }
  };
  const oval = (cx: number, cy: number, rx: number, ry: number, on = true) => {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) <= 1) dot(cx + dx, cy + dy, on);
      }
    }
  };

  oval(22, 13, 12, 6);
  oval(9, 13, 6, 4);
  oval(3, 14, 2, 1);
  oval(12, 8, 2, 1);
  dot(7, 12, false);
  line(0, 12, 2, 14);
  line(0, 16, 2, 14);
  line(15, 19, 14, 23, 2);
  line(19, 19, 19, 23, 2);
  line(26, 19, 27, 23, 2);
  line(31, 18, 33, 23, 2);
  line(13, 23, 17, 23);
  line(17, 23, 21, 23);
  line(25, 23, 29, 23);
  line(32, 23, 36, 23);
  for (let i = 0; i <= 80; i++) {
    const o = i / 80;
    dot(33 + o * 12, 14 + Math.sin(o * Math.PI) * 4 - o * o * 3);
  }
  const letters: Record<string, string[]> = {
    H: ["█ █", "█ █", "███", "█ █", "█ █"],
    I: ["███", " █ ", " █ ", " █ ", "███"],
    N: ["█  █", "██ █", "█ ██", "█  █", "█  █"],
    T: ["█████", "  █  ", "  █  ", "  █  ", "  █  "],
  };
  const hint = ["", "", "", "", ""];
  for (const ch of "HINT") {
    const g = letters[ch];
    for (let r = 0; r < 5; r++) hint[r] += (g ? g[r] : "     ") + "  ";
  }
  return grid.map((r) => r.join("").replace(/\s+$/, "")).concat([""], hint, [""]);
})();

const AP5_LINE = "KP5. The problem is, if you win the rat race, you are still a rat.";

function CodepadModal({
  label,
  onOk,
  onCancel,
}: {
  label: string;
  onOk: () => void;
  onCancel: () => void;
}) {
  const [val, setVal] = useState("");
  const [status, setStatus] = useState<"" | "ok" | "bad">("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  const handleChange = (raw: string) => {
    if (status) return;
    const digits = raw.replace(/\D/g, "").slice(0, 4);
    setVal(digits);
    if (digits.length === 4) {
      window.setTimeout(() => {
        if (digits === "0000") {
          setStatus("ok");
          window.setTimeout(onOk, 700);
        } else {
          setStatus("bad");
          window.setTimeout(() => {
            setVal("");
            setStatus("");
          }, 600);
        }
      }, 160);
    }
  };

  return createPortal(
    <div
      className="ap-scrim"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="ap-dlg" role="dialog" aria-modal="true" aria-label="code required">
        <div className="ap-tbar">
          <span className="ap-t">authorisation required</span>
          <button type="button" className="ap-tbtn" onClick={onCancel} aria-label="close">
            ×
          </button>
        </div>
        <div className="ap-dlg-b">
          <p className="ap-dlg-p">{label} requires a code.</p>
          <div className="ap-row">
            <div className={`ap-pad ${status}`} onClick={() => inputRef.current?.focus()}>
              <input
                ref={inputRef}
                inputMode="numeric"
                autoComplete="off"
                aria-label="code"
                value={val}
                onChange={(e) => handleChange(e.target.value)}
              />
              {[0, 1, 2, 3].map((idx) => (
                <span
                  key={idx}
                  className={`ap-cell${val[idx] ? " on" : ""}${
                    idx === val.length && val.length < 4 ? " next" : ""
                  }`}
                >
                  {val[idx] || ""}
                </span>
              ))}
            </div>
            <button type="button" className="ap-act" onClick={onCancel}>
              cancel
            </button>
          </div>
          <div className={`ap-dlg-m ${status}`}>
            {status === "bad" ? "> access denied" : status === "ok" ? "> password successful" : ""}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

interface TermLine {
  text: string;
  cls?: string;
}

export function TerminalWindow({
  anchor,
  seed,
  root,
  onClose,
  onOpen,
  onGaolbreak,
  onLock,
}: {
  anchor: AnchorRect | null;
  seed?: string;
  root: boolean;
  onClose: () => void;
  onOpen: (what: "projects" | "library" | "store" | "bin" | "admin") => void;
  onGaolbreak: () => void;
  onLock: () => void;
}) {
  const [dir, setDir] = useState("~");
  const [lines, setLines] = useState<TermLine[]>([
    { text: `${siteConfig.systemTag} [guest shell]` },
    { text: "type help", cls: "hot" },
  ]);
  const [codePrompt, setCodePrompt] = useState<{ label: string; reveal: string; body: string } | null>(null);
  const [animating, setAnimating] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [lines]);

  useEffect(() => {
    if (seed && inputRef.current) inputRef.current.value = seed;
    inputRef.current?.focus();
  }, [seed]);

  const append = useCallback((items: TermLine[]) => {
    setLines((prev) => prev.concat(items));
  }, []);

  const playRat = useCallback(() => {
    setAnimating(true);
    let idx = 0;
    const id = window.setInterval(() => {
      if (idx < RAT_ART.length) {
        append([{ text: RAT_ART[idx++], cls: "fig" }]);
        return;
      }
      window.clearInterval(id);
      let c = 0;
      const tId = window.setInterval(() => {
        c++;
        setLines((prev) => {
          const copy = prev.slice();
          const last = copy[copy.length - 1];
          if (last && last.cls === "typing") {
            copy[copy.length - 1] = { text: AP5_LINE.slice(0, c), cls: "typing" };
          } else {
            copy.push({ text: AP5_LINE.slice(0, c), cls: "typing" });
          }
          return copy;
        });
        if (c >= AP5_LINE.length) {
          window.clearInterval(tId);
          setAnimating(false);
        }
      }, 34);
    }, 40);
  }, [append]);

  const promptStr = `${root ? "root" : siteConfig.shellUser}@${siteConfig.shellHost}:${dir}$`;

  const runCmd = () => {
    const input = inputRef.current;
    if (!input || animating) return;
    const raw = input.value.trim();
    input.value = "";
    if (!raw) return;

    append([{ text: `${promptStr} ${raw}`, cls: "in" }]);
    const parts = raw.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);
    const node = FS[dir];

    switch (cmd) {
      case "help":
        append([
          { text: "kp5   hack   bin   admin   ls   cd   cat   exit" },
          { text: "" },
          { text: "not every command is listed.", cls: "hot" },
        ]);
        break;
      case "pwd":
        append([{ text: dir }]);
        break;
      case "ls": {
        const showAll = args[0] === "-a";
        let dirs = node.dirs.slice();
        if (root && node.rootDirs) dirs = dirs.concat(node.rootDirs);
        if (!showAll) dirs = dirs.filter((d) => d[0] !== ".");
        const files = Object.keys(node.files)
          .filter((f) => showAll || f[0] !== ".")
          .map((f) => (typeof node.files[f] !== "string" ? `${f} [locked]` : f));
        const list = dirs.map((d) => `${d}/`).concat(files);
        append([{ text: list.length ? list.join("   ") : "(empty)" }]);
        if (dir === "/" && !root) {
          append([{ text: "four entries hidden. you are a guest.", cls: "bad" }]);
        }
        break;
      }
      case "cd": {
        const target = (args[0] || "~").replace(/\/$/, "");
        if (target === "~" || target === "") {
          setDir("~");
          break;
        }
        if (target === "..") {
          if (dir === "/") append([{ text: "cd: already at the top", cls: "bad" }]);
          else setDir(dir === "~" ? "/" : dir.startsWith("~/") ? "~" : "/");
          break;
        }
        const allowed = node.dirs.concat(root && node.rootDirs ? node.rootDirs : []);
        if (!allowed.includes(target)) {
          append([{ text: `cd: ${target}: no such directory`, cls: "bad" }]);
          break;
        }
        const nextPath = dir === "/" ? `/${target}` : dir === "~" ? `~/${target}` : `${dir}/${target}`;
        if (!FS[nextPath]) {
          append([{ text: `cd: ${target}: permission denied`, cls: "bad" }]);
          if (!root) append([{ text: "you would need root for that.", cls: "hot" }]);
          break;
        }
        setDir(nextPath);
        break;
      }
      case "cat": {
        const file = args[0];
        if (!file) {
          append([{ text: "usage: cat FILE" }]);
          break;
        }
        const entry = node.files[file];
        if (entry === undefined) {
          append([{ text: `cat: ${file}: no such file`, cls: "bad" }]);
          break;
        }
        if (typeof entry !== "string") {
          if (entry.body === "WINDOW") {
            append([
              { text: `[${file}] locked. this one wants a password, not a code.`, cls: "bad" },
              { text: "bin", cls: "hot" },
            ]);
            break;
          }
          append([{ text: `[${file}] locked. code required.` }]);
          setCodePrompt({
            label: file,
            reveal: /kp5|ap5/.test(file) ? "ap5" : "text",
            body: entry.body,
          });
          break;
        }
        entry.split("\n").forEach((l) => append([{ text: l, cls: "hot" }]));
        break;
      }
      case "whoami":
        append([
          { text: root ? "root" : siteConfig.shellUser },
          {
            text: root ? "you should not be here." : "guest. read only. mostly.",
            cls: root ? "hot" : "out",
          },
        ]);
        break;
      case "bin":
        append([{ text: "opening bin …", cls: "hot" }]);
        onOpen("bin");
        break;
      case "admin":
        append([{ text: "opening database admin …", cls: "hot" }]);
        onOpen("admin");
        break;
      case "open": {
        const rawTarget = (args[0] || "").replace(/\/$/, "");
        const target = rawTarget === "shop" || rawTarget === "supply" ? "store" : rawTarget;
        if (
          target === "projects" ||
          target === "library" ||
          target === "store" ||
          target === "bin" ||
          target === "admin"
        ) {
          append([{ text: `opening ${target} …`, cls: "hot" }]);
          if (target === "store") {
            append([{ text: "five of its items are tagged kp4. they want the finisher code." }]);
          }
          onOpen(target);
        } else {
          append([{ text: "open: what? try projects, library, store, bin, admin", cls: "bad" }]);
        }
        break;
      }
      case "kp5":
      case "ap5":
        playRat();
        break;
      case "hack":
      case "sudo":
        if (root) append([{ text: "already in.", cls: "hot" }]);
        else onGaolbreak();
        break;
      case "lock":
        if (!root) append([{ text: "already a guest." }]);
        else {
          onLock();
          append([{ text: "back to guest. wallpaper restored.", cls: "hot" }]);
        }
        break;
      case "exit":
        onClose();
        break;
      default:
        append([{ text: `${cmd}: command not found. try help.`, cls: "bad" }]);
    }
  };

  return (
    <WindowFrame
      ariaLabel="prompt"
      anchor={anchor}
      onClose={onClose}
      noBodyWrapper
      geometryOptions={{
        width: "min(92vw, 500px)",
        top: "max(22px, env(safe-area-inset-top))",
        height: isMobileViewport() ? "calc(100dvh - 64px)" : "min(calc(100dvh - 120px), 330px)",
        centre: true,
      }}
    >
      <div className="ap-term">
        <div
          className="ap-scroll"
          ref={scrollRef}
          onClick={() => inputRef.current?.focus()}
        >
          {lines.map((l, idx) => (
            <div key={idx} className={`ap-line ${l.cls || "out"}`}>
              {l.text || "\u00a0"}
            </div>
          ))}
        </div>
        <div className="ap-cmdline">
          <span>{promptStr}</span>
          <input
            ref={inputRef}
            autoComplete="off"
            spellCheck={false}
            autoCapitalize="none"
            aria-label="command"
            onKeyDown={(e) => {
              if (e.key === "Enter") runCmd();
            }}
          />
        </div>
      </div>

      {codePrompt && (
        <CodepadModal
          label={codePrompt.label}
          onCancel={() => setCodePrompt(null)}
          onOk={() => {
            const p = codePrompt;
            setCodePrompt(null);
            if (p.reveal === "ap5") playRat();
            else if (p.body) {
              append(p.body.split("\n").map((t) => ({ text: t, cls: "hot" })));
            }
          }}
        />
      )}
    </WindowFrame>
  );
}
