import { useEffect, useRef, useState } from "react";
import { useSiteData } from "../context/SiteDataContext";
import { siteConfig } from "../data/siteConfig";
import type { AnchorRect } from "../lib/windowUtils";
import { PadlockSvg } from "./DesktopIcons";
import { WindowFrame } from "./WindowFrame";

const SCRAMBLE = "#%@&$*?!/\\|=+~^<>";

const REFUSAL_LINES = [
  "> access denied. no.",
  "> access denied. still no.",
  "> access denied. you are guessing.",
  "> access denied. obviously guessing.",
  "> access denied. warmer. that was a lie.",
  "> hint: it is eleven digits.",
  "> hint: that hint was not true either.",
  "> access denied. this is the bin. think about that.",
  "> access denied. whatever was in here, we threw away.",
  "> accepted — no. denied. we wanted to see your face.",
  "> access denied. james would have got it by now.",
  "> access denied. he would not. we are being unkind.",
  "> access denied. you have better things to do.",
  "> access denied. demonstrably you do not.",
  "> access denied. there is nothing in here.",
  "> access denied. go outside.",
];

function RecoveredText({ text }: { text: string }) {
  const [shown, setShown] = useState("");

  useEffect(() => {
    let i = 0;
    const id = window.setInterval(() => {
      i++;
      if (i > text.length) {
        window.clearInterval(id);
        setShown(text);
        return;
      }
      setShown(
        text.slice(0, i) +
          text.slice(i).replace(/\S/g, () => SCRAMBLE[Math.floor(Math.random() * SCRAMBLE.length)])
      );
    }, 30);
    return () => window.clearInterval(id);
  }, [text]);

  return <span className="ap-recovered">{shown}</span>;
}

function ShelfGate({ onOk }: { onOk: () => void }) {
  const [val, setVal] = useState("");
  const [bad, setBad] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const target = siteConfig.bin.passcode;

  const submit = (code: string) => {
    if (code === target) {
      onOk();
      return;
    }
    setAttempts((a) => a + 1);
    setBad(true);
    window.setTimeout(() => {
      setBad(false);
      setVal("");
    }, 600);
  };

  return (
    <div className="ap-gate">
      <div className="ap-gate-h">{siteConfig.bin.lockedItemName} — [LOCKED]</div>
      <div className={`ap-gate-r${bad ? " bad" : ""}`}>
        <input
          ref={inputRef}
          type="password"
          inputMode="numeric"
          autoComplete="off"
          aria-label="passcode"
          placeholder={"·".repeat(target.length)}
          value={val}
          onChange={(e) => {
            if (bad) return;
            const digits = e.target.value.replace(/\D/g, "").slice(0, target.length);
            setVal(digits);
            if (digits.length === target.length) submit(digits);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") submit(val);
          }}
        />
        <button type="button" className="ap-act" onClick={() => submit(val)}>
          enter
        </button>
      </div>
      <div className={`ap-gate-m${bad ? " bad" : ""}`} role="status">
        {attempts ? REFUSAL_LINES[Math.min(attempts, REFUSAL_LINES.length) - 1] : ""}
      </div>
    </div>
  );
}

export function BinWindow({
  anchor,
  onClose,
  onPlay,
  onOpenProject,
}: {
  anchor: AnchorRect | null;
  onClose: () => void;
  onPlay: () => void;
  onOpenProject?: (id: string) => void;
}) {
  const { events, settings } = useSiteData();
  const binEvents = events.filter((ev) => ev.category === "bin" && ev.status !== "draft");
  const [gateOpen, setGateOpen] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  return (
    <WindowFrame
      ariaLabel="bin"
      anchor={anchor}
      onClose={onClose}
      geometryOptions={{
        width: "min(90vw, 560px)",
        top: "max(22px, env(safe-area-inset-top))",
        maxHeight: "calc(100dvh - 130px)",
        centre: true,
      }}
    >
      <div className="text-[12px] sm:text-[13px]" style={{ color: "#6E7080" }}>
        <div>{settings.systemTag} — bin</div>
        <div className="whitespace-nowrap overflow-hidden" style={{ color: "#fff", marginTop: 4 }}>
          <span style={{ color: "#8A8B96" }}>
            {siteConfig.shellUser}@{siteConfig.shellHost}:~/.bin
          </span>
          $ ls -a
          <span className="ap-cursor" aria-hidden="true" />
        </div>
      </div>

      <div className="ap-tls">
        <button
          type="button"
          className={`ap-trow${unlocked ? "" : " locked"}`}
          onClick={() => {
            if (!unlocked) setGateOpen(true);
          }}
        >
          <span className="ap-tf">
            <PadlockSvg />
            {siteConfig.bin.lockedItemName}
          </span>
          <span className="ap-tdot">·</span>
          <span className="ap-tau">{unlocked ? "open" : "locked"}</span>
          <span className="ap-tdash" aria-hidden="true">{"-".repeat(200)}</span>
        </button>

        {gateOpen && !unlocked && (
          <ShelfGate
            onOk={() => {
              setUnlocked(true);
              setGateOpen(false);
            }}
          />
        )}

        <button type="button" className="ap-trow" onClick={onPlay}>
          <span className="ap-tf">{siteConfig.bin.simulationLabel}</span>
          <span className="ap-tdash" aria-hidden="true">{"-".repeat(200)}</span>
        </button>

        {binEvents.map((ev) => (
          <button
            key={ev.id}
            type="button"
            className="ap-trow"
            onClick={() => onOpenProject?.(ev.id)}
          >
            <span className="ap-tf">
              {ev.code}: {ev.slug || ev.name}
            </span>
            <span className="ap-tdot">·</span>
            <span className="ap-tau">{ev.date || "shelved"}</span>
            <span className="ap-tdash" aria-hidden="true">{"-".repeat(200)}</span>
          </button>
        ))}
      </div>

      {unlocked && (
        <div className="ap-undel">
          <div className="ap-undel-h">$ cat {siteConfig.bin.lockedItemName}</div>
          <pre className="ap-undel-b">
            <RecoveredText text={siteConfig.bin.unlockedText} />
          </pre>
        </div>
      )}

      <style>{`
        .ap-tls { padding-top: 20px; font-size: 14px; line-height: 1.7; }
        .ap-trow {
          display: flex; align-items: baseline; gap: 10px; width: 100%;
          padding: 6px 8px; margin: 0 -8px; background: none; border: 0;
          font: inherit; color: #fff; text-align: left; white-space: nowrap;
        }
        .ap-trow:hover, .ap-trow:focus-visible { background: #fff; color: #000; outline: none; }
        .ap-trow:hover .ap-tau, .ap-trow:hover .ap-tdash { color: #000; }
        .ap-tf { flex: none; }
        .ap-tdot, .ap-tau { color: #6E7080; flex: none; }
        .ap-tdash { flex: 1; min-width: 0; overflow: hidden; color: #3A3B45; }
        .ap-undel { margin-top: 24px; border-top: 1px solid #22232B; padding-top: 16px; font-size: 13px; }
        .ap-undel-h { color: #6E7080; }
        .ap-undel-b { margin: 10px 0 0; font-family: inherit; font-size: 13px; line-height: 1.7; color: #4144F1; white-space: pre-wrap; }
        .ap-recovered { overflow-wrap: anywhere; }
        .ap-gate { margin: 8px 0 14px; padding: 2px 0 2px 14px; border-left: 1px solid #22232B; }
        .ap-gate-h { font-size: 13px; color: #8A8B96; }
        .ap-gate-r { display: flex; gap: 10px; margin-top: 10px; max-width: 340px; }
        .ap-gate-r input {
          flex: 1; min-width: 0; background: rgba(0,0,0,.6); border: 1px solid #4144F1; color: #fff;
          font-family: inherit; font-size: 13px; padding: 8px 11px; letter-spacing: .18em; outline: none;
          font-variant-numeric: tabular-nums;
        }
        .ap-gate-r input::placeholder { color: #3A3B45; letter-spacing: .18em; }
        .ap-gate-r.bad input { border-color: #ff4444; color: #ff4444; animation: ap-shake .32s; }
        .ap-gate-m { margin-top: 10px; min-height: 1.5em; font-size: 12px; color: #6E7080; }
        .ap-gate-m.bad { color: #ff4444; }
      `}</style>
    </WindowFrame>
  );
}
