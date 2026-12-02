import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { siteConfig } from "../data/siteConfig";
import { WindowFrame } from "./WindowFrame";

const MARQUEE_IGNORE =
  '.ap-win, .ap-tbar, button, a, input, textarea, [role="button"], [role="dialog"], .ap-folder, .ap-bin, .ap-file, iframe, .ap-boot';

export function MarqueeSelect() {
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const originRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const clearSel = () =>
      document.querySelectorAll("[data-sel]").forEach((el) => el.removeAttribute("data-sel"));

    const selectHits = (r: { x: number; y: number; w: number; h: number }) => {
      clearSel();
      document.querySelectorAll(".ap-folder, .ap-bin, .ap-file").forEach((el) => {
        const b = el.getBoundingClientRect();
        if (b.left < r.x + r.w && b.right > r.x && b.top < r.y + r.h && b.bottom > r.y) {
          el.setAttribute("data-sel", "");
        }
      });
    };

    const onMove = (e: PointerEvent) => {
      const o = originRef.current;
      if (!o) return;
      const rect = {
        x: Math.min(o.x, e.clientX),
        y: Math.min(o.y, e.clientY),
        w: Math.abs(e.clientX - o.x),
        h: Math.abs(e.clientY - o.y),
      };
      if (rect.w < 4 && rect.h < 4) return;
      setBox(rect);
      selectHits(rect);
    };

    const onUp = () => {
      originRef.current = null;
      setBox(null);
      document.body.classList.remove("ap-marquee");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const target = e.target as HTMLElement | null;
      if (!target || target.closest(MARQUEE_IGNORE) || !target.closest(".ap-home")) return;
      clearSel();
      originRef.current = { x: e.clientX, y: e.clientY };
      document.body.classList.add("ap-marquee");
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") clearSel();
    };

    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
      onUp();
      clearSel();
    };
  }, []);

  if (!box) return null;
  return (
    <div
      className="ap-sel"
      aria-hidden="true"
      style={{ left: box.x, top: box.y, width: box.w, height: box.h }}
    />
  );
}

export function BinRefusalDialog({
  said,
  onClose,
}: {
  said: string | null;
  onClose: () => void;
}) {
  if (!said) return null;
  const m = /^(error:)\s*(.*)$/i.exec(said);
  return (
    <div className="ap-binsay" role="alertdialog" aria-live="assertive">
      <div className="ap-binsay-t">
        <span>{siteConfig.desktop.binLabel}</span>
        <button type="button" onClick={onClose} aria-label="close">
          ×
        </button>
      </div>
      <div className="ap-binsay-b">
        {m ? (
          <>
            <span className="ap-binsay-e">{m[1]}</span> {m[2]}
          </>
        ) : (
          said
        )}
      </div>
      <div className="ap-binsay-f">
        <button type="button" onClick={onClose}>
          ok
        </button>
      </div>
    </div>
  );
}

export function ContextMenu({
  at,
  onClose,
  onPrompt,
  onAdmin,
  onAbout,
}: {
  at: { x: number; y: number };
  onClose: () => void;
  onPrompt: () => void;
  onAdmin: () => void;
  onAbout: () => void;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return createPortal(
    <div
      ref={ref}
      className="ap-ctx"
      role="menu"
      style={{
        left: Math.min(at.x, (window.innerWidth || 1024) - 210),
        top: Math.min(at.y, (window.innerHeight || 768) - 170),
      }}
    >
      <button
        type="button"
        onClick={() => {
          onClose();
          onPrompt();
        }}
      >
        open a prompt
      </button>
      <button
        type="button"
        onClick={() => {
          onClose();
          onAdmin();
        }}
      >
        database / admin
      </button>
      <button type="button" disabled>
        new folder
      </button>
      <button type="button" disabled>
        empty the bin
      </button>
      <hr />
      <button
        type="button"
        onClick={() => {
          onClose();
          onAbout();
        }}
      >
        about this mainframe
      </button>
    </div>,
    document.body
  );
}

export function SkyfallOverlay({ onDone }: { onDone: () => void }) {
  const [text, setText] = useState("");
  const [faded, setFaded] = useState(false);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    const pre = document.createElement("pre");
    pre.style.cssText =
      "position:absolute;visibility:hidden;margin:0;font-family:'Sometype Mono',monospace;font-size:13px;line-height:1.05;white-space:pre";
    pre.textContent = "X".repeat(100) + "\nX";
    document.body.appendChild(pre);
    const cw = pre.getBoundingClientRect().width / 100 || 7.8;
    const ch = pre.getBoundingClientRect().height / 2 || 13.7;
    pre.remove();

    const cols = Math.ceil((window.innerWidth || 1024) / cw) + 1;
    const rows = Math.ceil((window.innerHeight || 768) / ch) + 1;
    const hex = "0123456789ABCDEF";
    let step = 0;

    const id = window.setInterval(() => {
      step++;
      let out = "";
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          out += Math.random() < 0.14 ? " " : hex[(Math.random() * 16) | 0];
        }
        out += "\n";
      }
      setText(out);
      document.body.style.filter = step % 7 === 0 ? "invert(1)" : "";
      if (step >= 15) {
        window.clearInterval(id);
        document.body.style.filter = "";
        setFaded(true);
        window.setTimeout(() => doneRef.current(), 260);
      }
    }, 95);

    return () => {
      window.clearInterval(id);
      document.body.style.filter = "";
    };
  }, []);

  return createPortal(
    <div className="ap-sky" aria-hidden="true">
      <pre className={faded ? "faded" : undefined}>{text}</pre>
    </div>,
    document.body
  );
}

export function Ap5Window({ onClose }: { onClose: () => void }) {
  return (
    <WindowFrame
      title='KP5: "Payday" archive'
      ariaLabel="KP5 Payday"
      onClose={onClose}
      geometryOptions={{
        width: "min(92vw, 680px)",
        top: "max(22px, env(safe-area-inset-top))",
        height: "min(calc(100dvh - 90px), 560px)",
        centre: true,
      }}
    >
      <div className="text-xs text-[#6E7080] pb-3 border-b border-[#22232B]">
        <div>{siteConfig.systemTag} — KP5</div>
        <div className="text-white mt-1">
          <span className="text-[#8A8B96]">{siteConfig.shellUser}@{siteConfig.shellHost}:~/projects</span>$ cat kp5_payday.txt
        </div>
      </div>

      <h1 className="text-2xl font-bold uppercase tracking-[0.06em] text-white mt-5">
        <span className="text-[#4144F1]">KP5:</span> PAYDAY
      </h1>
      <div className="mt-3 text-xs text-[#8A8B96] uppercase tracking-[0.1em]">
        26.11.26 · CITY OF LONDON · APPLICATIONS CLOSED
      </div>
      <div className="mt-5 pt-5 border-t border-[#22232B] text-[13px] leading-[1.85] text-[#C9CAD2] space-y-4 max-w-[62ch]">
        <p>
          An unsanctioned night street race through the City of London, starting from the Millennium Bridge, run in full working attire.
        </p>
        <p className="text-[#4144F1]">
          &gt; The problem is, if you win the rat race, you are still a rat.
        </p>
      </div>
    </WindowFrame>
  );
}

export function EducationWindow({ onClose }: { onClose: () => void }) {
  return (
    <WindowFrame
      title="WHAT_IS_KEEPUP_PROJECTS"
      ariaLabel="what_is_keepup_projects"
      onClose={onClose}
      geometryOptions={{
        width: "min(92vw, 720px)",
        top: "max(22px, env(safe-area-inset-top))",
        height: "min(calc(100dvh - 80px), 580px)",
        centre: true,
      }}
    >
      <div className="text-xs text-[#6E7080] pb-3 border-b border-[#22232B]">
        <div>{siteConfig.systemTag} — an_education</div>
        <div className="text-white mt-1">
          <span className="text-[#8A8B96]">{siteConfig.shellUser}@{siteConfig.shellHost}:~/education</span>$ ./what_is_keepup_projects.exe
        </div>
      </div>

      <div className="mt-5 space-y-4 text-[13px] leading-[1.9] text-[#C9CAD2] max-w-[64ch]">
        <h1 className="text-xl font-bold text-white uppercase tracking-[0.06em]">
          <span className="text-[#4144F1]">01 //</span> REBEL AGAINST THE GREYNESS
        </h1>
        <p>
          Modern comfort optimises away friction, leaving cheap dopamine and shallow routine. Keepup Projects stages intentionally absurd ultra-endurance interruptions to force colour back into real life.
        </p>
        <p>
          Once you prove to yourself that one impossible boundary was arbitrary, the rest fall like dominos.
        </p>
      </div>
    </WindowFrame>
  );
}

export function UltraWindow({ onClose }: { onClose: () => void }) {
  return (
    <WindowFrame
      title="HOW_TO_RUN_AN_ULTRA.EXE"
      ariaLabel="how to run an ultra"
      onClose={onClose}
      geometryOptions={{
        width: "min(92vw, 680px)",
        top: "max(22px, env(safe-area-inset-top))",
        height: "min(calc(100dvh - 80px), 580px)",
        centre: true,
      }}
    >
      <div className="text-xs text-[#6E7080] pb-3 border-b border-[#22232B]">
        <div>{siteConfig.systemTag} — field manual</div>
        <div className="text-white mt-1">
          <span className="text-[#8A8B96]">{siteConfig.shellUser}@{siteConfig.shellHost}:~/ultra</span>$ ./how_to_run_an_ultra.exe
        </div>
      </div>

      <div className="mt-5 space-y-4 text-[13px] leading-[1.9] text-[#C9CAD2] max-w-[64ch]">
        <h1 className="text-xl font-bold text-white uppercase tracking-[0.06em]">
          <span className="text-[#4144F1]">FIELD PROTOCOL //</span> 50KM+
        </h1>
        <p>1. Pick a distance that scares your current self.</p>
        <p>2. Put a date on the calendar before you feel ready.</p>
        <p>3. Run slow enough to keep moving when the mind negotiates to stop.</p>
        <p className="text-[#4144F1]">
          4. Steal one vivid day back from the clutches of routine.
        </p>
      </div>
    </WindowFrame>
  );
}
