import { useCallback, useEffect, useRef, useState } from "react";
import { siteConfig } from "../data/siteConfig";

const SEGMENTS = 28;
const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*!?+=~^";

function scramble(text: string) {
  return text
    .split("")
    .map((c) => (c === " " ? " " : SCRAMBLE_CHARS[(Math.random() * SCRAMBLE_CHARS.length) | 0]))
    .join("");
}

function useTimers() {
  const timeouts = useRef<number[]>([]);
  const intervals = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timeouts.current.forEach(clearTimeout);
      intervals.current.forEach(clearInterval);
    };
  }, []);

  const later = useCallback((fn: () => void, ms: number) => {
    timeouts.current.push(window.setTimeout(fn, ms));
  }, []);

  const repeat = useCallback((fn: () => void, ms: number) => {
    const id = window.setInterval(fn, ms);
    intervals.current.push(id);
    return id;
  }, []);

  return { later, repeat };
}

export function BootSequence({ onComplete }: { onComplete: () => void }) {
  const [progress, setProgress] = useState(0);
  const [boxRect, setBoxRect] = useState<{ left: number; top: number; width: number; height: number } | null>(null);
  const [dissolve, setDissolve] = useState(0);
  const [phase, setPhase] = useState<"mount" | "name">("mount");
  const [hidden, setHidden] = useState(false);

  const thresholds = useRef(Array.from({ length: SEGMENTS }, () => Math.random()));
  const { later, repeat } = useTimers();
  const doneRef = useRef(onComplete);
  doneRef.current = onComplete;

  const finish = useCallback(() => {
    doneRef.current();
    setHidden(true);
  }, []);

  useEffect(() => {
    const syncRect = () => {
      const el = document.querySelector(".ap-email-box");
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.width > 0) {
        setBoxRect({ left: r.left, top: r.top, width: r.width, height: r.height });
      }
    };
    syncRect();
    const id = window.setInterval(syncRect, 120);
    window.addEventListener("resize", syncRect);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("resize", syncRect);
    };
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const speed = reduced ? 0.25 : 1;
    const leadDelay = 450 * speed;
    const fillDur = 2200 * speed;
    const holdDur = 420 * speed;

    const start = performance.now();
    const fillTimer = repeat(() => {
      const elapsed = performance.now() - start;
      setProgress(Math.max(0, Math.min(1, (elapsed - leadDelay) / fillDur)));
      if (elapsed >= leadDelay + fillDur) {
        clearInterval(fillTimer);
        later(() => {
          const dStart = performance.now();
          const dTimer = repeat(() => {
            const u = Math.min(1, (performance.now() - dStart) / 480);
            setDissolve(u);
            if (u >= 1) {
              clearInterval(dTimer);
              setPhase("name");
            }
          }, 16);
        }, holdDur);
      }
    }, 16);
  }, [later, repeat]);

  const filled = Math.round(progress * SEGMENTS);
  const isOn = (i: number) => i < filled && !(dissolve > 0 && thresholds.current[i] < dissolve);
  const statuses = siteConfig.boot.statuses;
  const statusText = statuses[Math.min(statuses.length - 1, Math.floor(progress * statuses.length))];

  return (
    <div
      className="ap-boot"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "transparent",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "var(--ap-font-mono)",
        visibility: hidden ? "hidden" : "visible",
      }}
    >
      {phase === "mount" ? (
        <div
          className="ap-sec"
          aria-hidden="true"
          style={
            boxRect
              ? {
                  position: "absolute",
                  left: boxRect.left,
                  top: boxRect.top,
                  width: boxRect.width,
                  maxWidth: "none",
                }
              : undefined
          }
        >
          <div className="ap-sec-top">
            <span className="p">{siteConfig.shellUser}@{siteConfig.shellHost}:~$</span>{" "}
            {siteConfig.boot.promptCommand}
          </div>
          <div className="ap-sec-box" style={boxRect ? { height: boxRect.height } : undefined}>
            <div className="ap-sec-bar">
              {Array.from({ length: SEGMENTS }, (_, idx) => (
                <i key={idx} className={isOn(idx) ? "on" : ""} />
              ))}
            </div>
          </div>
          <div className="ap-sec-foot">
            <span>{statusText}</span>
          </div>
        </div>
      ) : (
        <NameReveal onDone={finish} />
      )}

      <style>{`
        .ap-name {
          text-align: center;
          font-size: 16px;
          letter-spacing: .14em;
          color: #4144F1;
          line-height: 1.8;
          text-transform: uppercase;
        }
        .ap-name > div { min-height: 1.8em; }
        .ap-sec {
          position: relative;
          width: 340px;
          max-width: 86vw;
          font-size: 11px;
          letter-spacing: .1em;
          color: #6E7080;
        }
        .ap-sec-top {
          position: absolute;
          left: 0;
          bottom: 100%;
          margin-bottom: 12px;
          white-space: nowrap;
          color: #fff;
          letter-spacing: .04em;
          text-transform: none;
          font-size: 12px;
        }
        .ap-sec-top .p { color: #4144F1; }
        .ap-sec-box {
          border: 1px solid #4144F1;
          height: 34px;
          padding: 5px;
        }
        .ap-sec-bar {
          display: flex;
          gap: 2px;
          height: 100%;
        }
        .ap-sec-bar i {
          flex: 1;
          background: #4144F126;
        }
        .ap-sec-bar i.on {
          background: #4144F1;
        }
        .ap-sec-foot {
          position: absolute;
          left: 0;
          right: 0;
          top: 100%;
          display: flex;
          justify-content: space-between;
          gap: 16px;
          margin-top: 12px;
          white-space: nowrap;
          text-transform: uppercase;
        }
        @media (max-width: 480px) {
          .ap-sec { width: 84vw; max-width: 84vw; }
          .ap-sec-box { height: 40px; }
        }
      `}</style>
    </div>
  );
}

function NameReveal({ onDone }: { onDone: () => void }) {
  const line1Target = siteConfig.boot.revealLine1;
  const line2Target = siteConfig.boot.revealLine2;
  const [line1, setLine1] = useState(() => scramble(line1Target));
  const [line2, setLine2] = useState(() => scramble(line2Target));
  const { later, repeat } = useTimers();
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    const s1 = repeat(() => setLine1(scramble(line1Target)), 50);
    const s2 = repeat(() => setLine2(scramble(line2Target)), 50);

    later(() => {
      clearInterval(s1);
      clearInterval(s2);
      let idx = 0;
      const maxLen = Math.max(line1Target.length, line2Target.length);
      const rev = repeat(() => {
        idx += 1;
        setLine1(line1Target.slice(0, idx) + scramble(line1Target.slice(idx)));
        setLine2(line2Target.slice(0, idx) + scramble(line2Target.slice(idx)));
        if (idx >= maxLen) {
          clearInterval(rev);
          setLine1(line1Target);
          setLine2(line2Target);
          later(() => {
            let cut = maxLen;
            const erase = repeat(() => {
              cut -= 1;
              setLine1(line1Target.slice(0, Math.max(0, Math.min(cut, line1Target.length))));
              setLine2(line2Target.slice(0, Math.max(0, Math.min(cut, line2Target.length))));
              if (cut <= 0) {
                clearInterval(erase);
                doneRef.current();
              }
            }, 18);
          }, 650);
        }
      }, 24);
    }, 260);
  }, [later, repeat, line1Target, line2Target]);

  return (
    <div className="ap-name">
      <div>{line1}</div>
      <div>{line2}</div>
    </div>
  );
}
