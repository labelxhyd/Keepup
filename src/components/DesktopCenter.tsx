import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSiteData } from "../context/SiteDataContext";
import { siteConfig } from "../data/siteConfig";
import { getElementRect, useIconDrag, type AnchorRect } from "../lib/windowUtils";
import { FloppySvg, FolderSvg } from "./DesktopIcons";

const DISCS_KEY = "ap_discs";
const REGISTERED_KEY = "ap_run";
const EMAIL_KEY = "ap_registered_email";

function readEarnedDiscs(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(DISCS_KEY) || "[]");
    const list = Array.isArray(raw)
      ? raw.filter((x) => x === "education" || x === "ultra")
      : [];
    if (!list.includes("education") && localStorage.getItem(REGISTERED_KEY) === "1") {
      list.unshift("education");
    }
    return list;
  } catch {
    return [];
  }
}

export interface DesktopCenterProps {
  root: boolean;
  onRefuse: (key: string) => boolean;
  onOpenProjects: (rect: AnchorRect) => void;
  onOpenEssays: (rect: AnchorRect) => void;
  onOpenSupplies: (rect: AnchorRect) => void;
  onOpenEducation: (rect: AnchorRect) => void;
  onOpenUltra: (rect: AnchorRect) => void;
}

export function DesktopCenter({
  root,
  onRefuse,
  onOpenProjects,
  onOpenEssays,
  onOpenSupplies,
  onOpenEducation,
  onOpenUltra,
}: DesktopCenterProps) {
  const { events } = useSiteData();
  const upNextEvent = events.find((e) => e.isUpNext && e.status !== "draft");
  const upNextTitle = upNextEvent ? `UP NEXT: ${upNextEvent.code}` : siteConfig.desktop.upNextTitle;
  const upNextSubtitle = upNextEvent ? upNextEvent.name : siteConfig.desktop.upNextSubtitle;
  const drag = useIconDrag(onRefuse);
  const foldersRef = useRef<HTMLDivElement | null>(null);
  const prevPositions = useRef<Record<string, number>>({});
  const [discs, setDiscs] = useState<string[]>(readEarnedDiscs);
  const discsRef = useRef(discs);
  discsRef.current = discs;

  const hasEducation = discs.includes("education");
  const [shakeDisc, setShakeDisc] = useState<string | null>(null);

  const earnDisc = useCallback((disc: "education" | "ultra") => {
    setDiscs((prev) => {
      if (prev.includes(disc)) return prev;
      const next = [...prev, disc];
      try {
        localStorage.setItem(DISCS_KEY, JSON.stringify(next));
        if (disc === "education") localStorage.setItem(REGISTERED_KEY, "1");
      } catch {
        // Ignore storage error
      }
      return next;
    });
  }, []);

  // Listen for disc earn messages (e.g., from Library / Why / Ultra)
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      const d = e.data;
      if (!d || typeof d !== "object" || d.type !== "arc_earn") return;
      if (d.what !== "ultra" && d.what !== "education") return;
      window.setTimeout(() => {
        if (discsRef.current.includes(d.what)) {
          setShakeDisc(d.what);
          window.setTimeout(() => setShakeDisc(null), 420);
          return;
        }
        foldersRef.current?.querySelectorAll<HTMLElement>("[data-folder]").forEach((el) => {
          prevPositions.current[el.dataset.folder || ""] = el.getBoundingClientRect().left;
        });
        earnDisc(d.what);
      }, 620);
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [earnDisc]);

  // Glitch folder labels briefly in root mode
  useEffect(() => {
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const chars = "▓▒░█#@%&$*!?/\\|<>";
    let t1 = 0;
    let t2 = 0;
    let restore: (() => void) | null = null;

    const tick = () => {
      const nodes = foldersRef.current?.querySelectorAll<HTMLElement>(".ap-folder[data-root]");
      const picked = nodes && nodes.length ? nodes[(Math.random() * nodes.length) | 0] : null;
      const span = picked?.querySelector("span");
      const original = span?.textContent ?? "";
      if (picked && span && original.length > 1) {
        const idx = Math.floor(Math.random() * original.length);
        span.textContent =
          original.slice(0, idx) + chars[Math.floor(Math.random() * chars.length)] + original.slice(idx + 1);
        picked.dataset.bad = "";
        restore = () => {
          span.textContent = original;
          delete picked.dataset.bad;
          restore = null;
        };
        t2 = window.setTimeout(restore, 80 + Math.random() * 100);
      }
      t1 = window.setTimeout(tick, 1800 + Math.random() * 4200);
    };
    t1 = window.setTimeout(tick, 1400);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      restore?.();
    };
  }, [root]);

  // Animate folder shift when an_education materialises
  useLayoutEffect(() => {
    if (!hasEducation || !foldersRef.current) return;
    const prev = prevPositions.current;
    if (!Object.keys(prev).length) return;
    foldersRef.current.querySelectorAll<HTMLElement>("[data-folder]").forEach((el) => {
      const name = el.dataset.folder || "";
      const left = el.getBoundingClientRect().left;
      if (name === siteConfig.desktop.folders.education) {
        el.animate(
          [
            { opacity: 0, transform: "translateY(7px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 460, easing: "cubic-bezier(.2,.7,.3,1)", delay: 120 }
        );
        return;
      }
      const dx = (prev[name] ?? left) - left;
      if (Math.abs(dx) >= 0.5 && !el.style.transform) {
        el.animate([{ transform: `translateX(${dx}px)` }, { transform: "none" }], {
          duration: 460,
          easing: "cubic-bezier(.2,.7,.3,1)",
        });
      }
    });
    prevPositions.current = {};
  }, [hasEducation]);

  // Email capture state machine
  const [email, setEmail] = useState("");
  const [hoverEnter, setHoverEnter] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [isDuplicate, setIsDuplicate] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [slotGone, setSlotGone] = useState(hasEducation);
  const [statusState, setStatusState] = useState<"idle" | "checking" | "ok">("idle");
  const [dots, setDots] = useState(0);
  const [lineStep, setLineStep] = useState<number | null>(null);
  const [typedText, setTypedText] = useState("");
  const [typedColor, setTypedColor] = useState("rgba(255,255,255,0.85)");
  const [accentFrom, setAccentFrom] = useState<number | undefined>(undefined);
  const [errMsg, setErrMsg] = useState("");
  const [hintHover, setHintHover] = useState(false);
  const [boxHover, setBoxHover] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const typeInterval = useRef<number | null>(null);

  const stopTyping = () => {
    if (typeInterval.current) {
      window.clearInterval(typeInterval.current);
      typeInterval.current = null;
    }
  };

  useEffect(() => () => stopTyping(), []);

  useEffect(() => {
    if (statusState !== "checking") {
      setDots(0);
      return;
    }
    const id = window.setInterval(() => setDots((d) => (d + 1) % 4), 170);
    return () => window.clearInterval(id);
  }, [statusState]);

  const typeOut = useCallback((text: string, speed: number, done: () => void) => {
    stopTyping();
    let i = 0;
    setTypedText("");
    typeInterval.current = window.setInterval(() => {
      i++;
      setTypedText(text.slice(0, i));
      if (i >= text.length) {
        stopTyping();
        done();
      }
    }, speed);
  }, []);

  const eraseOut = useCallback((text: string, speed: number, done: () => void) => {
    stopTyping();
    let i = text.length;
    typeInterval.current = window.setInterval(() => {
      i--;
      if (i <= 0) {
        setTypedText("");
        stopTyping();
        done();
      } else {
        setTypedText(text.slice(0, i));
      }
    }, speed);
  }, []);

  useEffect(() => {
    if (lineStep === null) return;
    const seq = isDuplicate ? siteConfig.signupMessages.duplicate : siteConfig.signupMessages.firstTime;
    const item = seq[lineStep];
    if (!item) return;

    let active = true;
    let holdTimer = 0;
    setTypedColor(item.color);
    setAccentFrom(item.accentFrom);

    typeOut(item.text, item.speed, () => {
      if (!active) return;
      holdTimer = window.setTimeout(() => {
        if (!active) return;
        const isLast = lineStep === seq.length - 1;
        eraseOut(item.text, 25, () => {
          if (!active) return;
          if (!isLast) {
            setLineStep(lineStep + 1);
            return;
          }
          setLineStep(null);
          setSlotGone(true);
          window.setTimeout(() => {
            foldersRef.current?.querySelectorAll<HTMLElement>("[data-folder]").forEach((el) => {
              prevPositions.current[el.dataset.folder || ""] = el.getBoundingClientRect().left;
            });
            earnDisc("education");
          }, 320);
        });
      }, item.hold);
    });

    return () => {
      active = false;
      window.clearTimeout(holdTimer);
      stopTyping();
    };
  }, [lineStep, isDuplicate, typeOut, eraseOut, earnDisc]);

  const handleSubmit = () => {
    const val = email.trim();
    if (!val || busy || submitted) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      setErrMsg("INVALID ADDRESS");
      window.setTimeout(() => setErrMsg(""), 1800);
      return;
    }

    setErrMsg("");
    setBusy(true);
    setStatusState("checking");

    const finishSignup = (already: boolean) => {
      try {
        localStorage.setItem(EMAIL_KEY, val.toUpperCase());
      } catch {
        // ignore
      }
      setIsDuplicate(already);
      setSubmitted(true);
      setStatusState("ok");
      window.setTimeout(() => setCollapsed(true), 620);
      window.setTimeout(() => setLineStep(0), 1000);
    };

    void (async () => {
      let already = false;
      try {
        const res = await fetch("/api/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: val }),
        });
        if (res.ok) {
          const data = await res.json();
          already = Boolean(data.duplicate);
        } else {
          throw new Error("fallback");
        }
      } catch {
        try {
          const saved = localStorage.getItem(EMAIL_KEY);
          if (saved && saved.toUpperCase() === val.toUpperCase()) already = true;
        } catch {
          // ignore
        }
      }
      window.setTimeout(() => finishSignup(already), 450);
    })();
  };

  const borderColor =
    errMsg
      ? "#ff4444"
      : statusState === "ok"
      ? "#3DDC97"
      : statusState === "checking"
      ? "rgba(255,255,255,0.45)"
      : "#4144F1";

  const enterColor =
    statusState === "ok"
      ? "#3DDC97"
      : statusState === "checking"
      ? "rgba(255,255,255,0.75)"
      : hoverEnter
      ? "#ffffff"
      : "rgba(255,255,255,0.6)";

  const fieldDisabled = busy || submitted;
  const fieldHidden = hasEducation || collapsed;
  const hasTyped = email.trim().length > 0;
  const showHint =
    !(busy || submitted || isDuplicate || collapsed) &&
    !(hoverEnter && hasTyped) &&
    (hintHover || hasTyped || inputFocused || boxHover);

  const folders: { label: string; href: string; isDisc: boolean; key?: string; show?: string }[] = [
    { label: siteConfig.desktop.folders.essays, href: "/essays", isDisc: false },
    { label: siteConfig.desktop.folders.projects, href: "/projects", isDisc: false },
    { label: siteConfig.desktop.folders.supplies, href: "/store", isDisc: false },
    ...discs.map((d) =>
      d === "education"
        ? { label: siteConfig.desktop.folders.education, href: "/why", isDisc: true, key: "education" }
        : {
            label: siteConfig.desktop.folders.ultra,
            href: "/ultra",
            show: "how_to_run\nan_ultra",
            isDisc: true,
            key: "ultra",
          }
    ),
  ];

  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "12px",
      }}
    >
      <img
        src={siteConfig.wordmarkSrc}
        className="ap-wm"
        alt={siteConfig.wordmarkAlt}
        width={870}
        height={174}
        data-root={root || undefined}
        style={{
          width: "min(290px, 74vw)",
          height: "auto",
          display: "block",
          userSelect: "none",
        }}
        draggable={false}
      />

      <div
        className="ap-email-slot"
        data-gone={slotGone || undefined}
        style={{
          position: "relative",
          width: "340px",
          maxWidth: "86vw",
          height: slotGone ? "0px" : "44px",
          display: "flex",
          alignItems: "center",
          transition: "height 320ms cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      >
        <div
          className="ap-email-wrap"
          aria-hidden={fieldHidden || undefined}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: "50%",
            transform: fieldHidden ? "translateY(-50%) scaleX(0)" : "translateY(-50%) scaleX(1)",
            maxWidth: "86vw",
            overflow: "hidden",
            transformOrigin: "center",
            opacity: fieldHidden ? 0 : 1,
            visibility: fieldHidden ? "hidden" : "visible",
            pointerEvents: fieldHidden ? "none" : undefined,
            transition: fieldHidden
              ? "transform 380ms cubic-bezier(0.7, 0, 0.84, 0), opacity 0.18s ease 260ms, visibility 0s 380ms"
              : "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.2s ease",
          }}
        >
          <div
            className="ap-email-box"
            onMouseEnter={() => setBoxHover(true)}
            onMouseLeave={() => setBoxHover(false)}
            style={{
              border: `1px solid ${borderColor}`,
              position: "relative",
              display: "flex",
              alignItems: "center",
              padding: "6px 13px",
              gap: "10px",
              fontFamily: "var(--ap-font-mono)",
              transition: "border-color 0.5s ease",
              boxSizing: "border-box",
            }}
          >
            <input
              ref={inputRef}
              type="email"
              value={email}
              placeholder={errMsg || siteConfig.desktop.emailPlaceholder}
              aria-label="Email address"
              className="ap-email ap-email-on"
              onFocus={() => setInputFocused(true)}
              onBlur={() => setInputFocused(false)}
              onChange={(e) => {
                setErrMsg("");
                setEmail(e.target.value.toUpperCase());
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSubmit();
              }}
              disabled={fieldDisabled}
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                outline: "none",
                color: "rgba(255,255,255,0.8)",
                fontSize: "11.7px",
                fontFamily: "var(--ap-font-mono)",
                letterSpacing: "0.08em",
                caretColor: "white",
                minWidth: 0,
                textAlign: "left",
                opacity: busy ? 0.5 : 1,
                textTransform: "uppercase",
                transition: "opacity 0.5s ease",
              }}
            />
            <button
              type="button"
              className="ap-enter"
              data-on={showHint || undefined}
              onClick={handleSubmit}
              disabled={fieldDisabled}
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => {
                setHoverEnter(true);
                setHintHover(true);
              }}
              onMouseLeave={() => {
                setHoverEnter(false);
                setHintHover(false);
              }}
              onFocus={() => setHintHover(true)}
              onBlur={() => setHintHover(false)}
              style={{
                background: "transparent",
                border: "none",
                padding: 0,
                margin: 0,
                color: enterColor,
                fontSize: "11.7px",
                lineHeight: 1.2,
                fontFamily: "var(--ap-font-mono)",
                letterSpacing: "0.08em",
                textAlign: "right",
                flexShrink: 0,
                userSelect: "none",
                outline: "none",
                transition: "color 0.28s ease",
              }}
            >
              {statusState === "checking" ? (
                <>
                  CHECKING
                  <span style={{ display: "inline-block", width: "2.2ch", textAlign: "left" }}>
                    {".".repeat(dots)}
                  </span>
                </>
              ) : statusState === "ok" ? (
                "ACCEPTED"
              ) : (
                siteConfig.desktop.emailActionLabel
              )}
            </button>
          </div>
        </div>

        {!hasEducation && (
          <span className="ap-hint" data-on={showHint || undefined} aria-hidden="true">
            {siteConfig.desktop.emailHintSuffix}
          </span>
        )}

        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: "50%",
            transform: "translateY(-50%)",
            opacity: lineStep !== null ? 1 : 0,
            transition: "opacity 0.25s ease",
            pointerEvents: "none",
          }}
        >
          <span
            style={{
              fontFamily: "var(--ap-font-mono)",
              fontSize: "12.8px",
              letterSpacing: "0.12em",
              color: typedColor,
              userSelect: "none",
              fontWeight: 700,
              display: "block",
              textAlign: "center",
              whiteSpace: "pre-line",
              lineHeight: 1.7,
              transition: "color 0.2s ease",
            }}
          >
            {accentFrom === undefined ? (
              typedText
            ) : (
              <>
                {typedText.slice(0, accentFrom)}
                <span style={{ color: "#4144F1" }}>{typedText.slice(accentFrom)}</span>
              </>
            )}
            {lineStep !== null && typedText.length > 0 && (
              <span
                style={{
                  display: "inline-block",
                  width: "6px",
                  height: "1.1em",
                  background: typedColor,
                  marginLeft: "2px",
                  verticalAlign: "text-bottom",
                  opacity: 0.6,
                  animation: "fb-cursor-blink 0.5s step-end infinite",
                }}
              />
            )}
          </span>
        </div>
      </div>

      <div
        className="ap-upnext"
        style={{
          fontFamily: "var(--ap-font-mono)",
          letterSpacing: "0.12em",
          color: "#4144F1",
          userSelect: "none",
          fontWeight: 900,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "4px",
        }}
      >
        <span className="ap-upnext-h" style={{ fontSize: "16px", minHeight: "20px", display: "inline-block" }}>
          {upNextTitle}
        </span>
        <span className="ap-upnext-s" style={{ fontSize: "11px", letterSpacing: "0.14em", opacity: 0.85 }}>
          {upNextSubtitle}
        </span>
      </div>

      <div
        ref={foldersRef}
        className="ap-folders"
        style={{
          position: "absolute",
          top: "100%",
          left: "50%",
          transform: "translateX(-50%)",
          marginTop: "34px",
          display: "flex",
          justifyContent: "center",
        }}
      >
        {folders.map((f) => (
          <a
            key={f.label}
            ref={drag.attach(f.label)}
            data-folder={f.label}
            href={f.href}
            draggable={false}
            onDragStart={(e) => e.preventDefault()}
            onPointerDown={drag.start(f.label)}
            onClick={(e) => {
              e.preventDefault();
              if (drag.dragged()) return;
              const rect = getElementRect(e.currentTarget);
              if (f.label === siteConfig.desktop.folders.projects) onOpenProjects(rect);
              else if (f.label === siteConfig.desktop.folders.essays) onOpenEssays(rect);
              else if (f.label === siteConfig.desktop.folders.supplies) onOpenSupplies(rect);
              else if (f.label === siteConfig.desktop.folders.education) onOpenEducation(rect);
              else if (f.label === siteConfig.desktop.folders.ultra) onOpenUltra(rect);
            }}
            className="ap-folder"
            data-root={root || undefined}
            data-new={f.isDisc || undefined}
            data-shake={shakeDisc && f.key === shakeDisc ? "" : undefined}
            style={{
              touchAction: "none",
              padding: "8px 2px 6px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "4px",
              textAlign: "center",
              textDecoration: "none",
            }}
          >
            {f.isDisc ? <FloppySvg /> : <FolderSvg />}
            <span
              style={{
                fontFamily: "var(--ap-font-mono)",
                lineHeight: 1.35,
                color: "#fff",
                padding: "1px 4px",
                whiteSpace: "show" in f ? "pre-line" : undefined,
                textAlign: "center",
              }}
            >
              {"show" in f && f.show ? f.show : f.label}
            </span>
          </a>
        ))}
      </div>

      <style>{`
        .ap-email-on::placeholder { color: rgba(255,255,255,0.32); }
        @keyframes fb-cursor-blink {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 0; }
        }
        .ap-hint {
          position: absolute;
          left: calc(100% - 14px);
          top: 50%;
          transform: translateY(-50%);
          white-space: pre;
          pointer-events: none;
          font-family: var(--ap-font-mono);
          font-weight: 700;
          font-size: 11.7px;
          letter-spacing: .08em;
          text-transform: uppercase;
          color: #7E8090;
          opacity: 0;
          transition: opacity .22s ease;
        }
        .ap-hint[data-on] { opacity: 1; }
        @media (hover: none), (max-width: 620px) {
          .ap-hint { display: none; }
        }
        .ap-enter[data-on] { font-weight: 700; }
        .ap-folders {
          width: max-content;
          max-width: 94vw;
          flex-wrap: wrap;
          row-gap: 12px;
          column-gap: 22px;
        }
        .ap-folder {
          width: 96px;
          user-select: none;
          -webkit-user-drag: none;
          touch-action: none;
          -webkit-touch-callout: none;
        }
        [data-root] { animation: ap-glitch 3.4s linear infinite; }
        .ap-folder[data-root]:nth-of-type(1) { animation-duration: 2.3s; animation-delay: -0.9s; }
        .ap-folder[data-root]:nth-of-type(2) { animation-duration: 3.9s; animation-delay: -2.4s; }
        .ap-folder[data-root]:nth-of-type(3) { animation-duration: 3.1s; animation-delay: -1.6s; }
        .ap-folder[data-root]:nth-of-type(4) { animation-duration: 4.7s; animation-delay: -0.4s; }
        .ap-folder[data-bad] span { color: #FF2F6D; text-shadow: 1px 0 0 rgba(65,68,241,.9); }
        .ap-folder[data-new] { animation: ap-materialise 620ms steps(7, end) both; }
        .ap-folder[data-shake] { animation: ap-shake .42s; }
        .ap-folder span { font-size: 11px; transition: background-color 0.12s ease; }
        @media (max-width: 480px) {
          .ap-folders { width: 94vw; max-width: 94vw; flex-wrap: wrap; column-gap: 8px; row-gap: 14px; }
          .ap-folder { width: auto; flex: 0 0 calc((100% - 16px) / 3); min-width: 0; padding: 8px 0 6px; }
          .ap-folder span { font-size: 11.5px; white-space: nowrap; padding: 1px 2px; }
          .ap-email-slot { width: 84vw !important; max-width: 84vw !important; }
          .ap-email-wrap { max-width: 84vw !important; }
          .ap-email-box { padding: 9px 13px !important; }
          .ap-email-slot:not([data-gone]) { height: 50px !important; }
          .ap-email, .ap-enter { font-size: 13.5px !important; }
          .ap-upnext-h { font-size: 18px !important; min-height: 22px !important; }
          .ap-upnext-s { font-size: 12px !important; }
        }
        @media (max-width: 360px) {
          .ap-folders { column-gap: 4px; }
          .ap-folder span { font-size: 10.5px; padding: 1px 1px; }
        }
      `}</style>
    </div>
  );
}
