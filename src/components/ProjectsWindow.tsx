import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useSiteData, type DbEvent } from "../context/SiteDataContext";
import { EPITAPH_TEXT, PROJECT_LIST } from "../data/projects";
import { siteConfig } from "../data/siteConfig";
import { getElementRect, isMobileViewport, type AnchorRect } from "../lib/windowUtils";
import { FooterMark, PadlockSvg } from "./DesktopIcons";
import { InlineEmailCapture } from "./InlineEmailCapture";
import { WindowFrame } from "./WindowFrame";

function SkullSvg({ colour = "#8A8B96" }: { colour?: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" shapeRendering="crispEdges" aria-hidden="true">
      <g fill={colour}>
        <rect x="7" y="2" width="8" height="1" />
        <rect x="5" y="3" width="12" height="1" />
        <rect x="4" y="4" width="14" height="6" />
        <rect x="5" y="10" width="12" height="1" />
        <rect x="6" y="11" width="10" height="1" />
        <rect x="7" y="12" width="8" height="1" />
        <rect x="2" y="15" width="3" height="1" />
        <rect x="5" y="16" width="3" height="1" />
        <rect x="8" y="17" width="6" height="1" />
        <rect x="14" y="16" width="3" height="1" />
        <rect x="17" y="15" width="3" height="1" />
        <rect x="2" y="19" width="3" height="1" />
        <rect x="5" y="18" width="3" height="1" />
        <rect x="14" y="18" width="3" height="1" />
        <rect x="17" y="19" width="3" height="1" />
      </g>
      <g fill="#000">
        <rect x="6" y="5" width="3" height="3" />
        <rect x="13" y="5" width="3" height="3" />
        <rect x="10" y="8" width="2" height="2" />
        <rect x="8" y="12" width="1" height="1" />
        <rect x="10" y="12" width="1" height="1" />
        <rect x="12" y="12" width="1" height="1" />
      </g>
    </svg>
  );
}

type CategoryFilter = "all" | "projects" | "featured" | "upcoming";

export function ProjectsWindow({
  anchor,
  onClose,
  onOpenProject,
  onOpenAdmin,
}: {
  anchor: AnchorRect | null;
  onClose: () => void;
  onOpenProject: (id: string, rect: AnchorRect) => void;
  onOpenAdmin?: () => void;
}) {
  const { events, settings, isAdmin } = useSiteData();
  const [catFilter, setCatFilter] = useState<CategoryFilter>("all");
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null);
  const [epitaphOn, setEpitaphOn] = useState(false);
  const [epitaphCount, setEpitaphCount] = useState(0);
  const bodyRef = useRef<HTMLDivElement | null>(null);

  const placeholderRows = useMemo(
    () => PROJECT_LIST.filter((r) => r.state === "empty" || r.state === "end"),
    []
  );

  const visibleEvents = useMemo(() => {
    const projectPageCategories = new Set(["projects", "featured", "upcoming"]);
    return events.filter((ev) => {
      if (ev.status === "draft") return false;
      if (!projectPageCategories.has(ev.category)) return false;
      if (catFilter === "all") return true;
      return ev.category === catFilter;
    });
  }, [events, catFilter]);

  useEffect(() => {
    const container = bodyRef.current?.querySelector(".ap-wbody");
    const target = bodyRef.current?.querySelector(".ap-end");
    if (!container || !target || epitaphOn || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setEpitaphOn(true);
          obs.disconnect();
        }
      },
      { root: container }
    );
    obs.observe(target);
    return () => obs.disconnect();
  }, [epitaphOn]);

  useEffect(() => {
    if (!epitaphOn) return;
    let k = 0;
    let timer = 0;
    const step = () => {
      k++;
      setEpitaphCount(k);
      if (k >= EPITAPH_TEXT.length) return;
      const pause = EPITAPH_TEXT[k - 1] === "." && EPITAPH_TEXT[k] === " " ? 520 : 18;
      timer = window.setTimeout(step, pause);
    };
    timer = window.setTimeout(step, 900);
    return () => window.clearTimeout(timer);
  }, [epitaphOn]);

  const renderEventRow = (ev: DbEvent) => {
    const isNext = ev.status === "next";
    const isLocked = ev.status === "locked";
    const canOpen = ev.status === "open";

    if (isNext) {
      return (
        <div
          key={ev.id}
          className="ap-lrow next"
          data-id={ev.code}
          onMouseMove={(e) => setTip({ x: e.clientX, y: e.clientY, text: "up next" })}
          onMouseLeave={() => setTip(null)}
        >
          <span className="ap-n ap-blue">
            {ev.code}: <span className="ap-us">_</span>
          </span>
          <span className="ap-fill" aria-hidden="true">
            {"-".repeat(4)}
          </span>
          <a
            href={settings.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="ap-alert"
          >
            {ev.date || "up next"}
          </a>
          <span className="ap-fill" aria-hidden="true">
            {"-".repeat(600)}
          </span>
        </div>
      );
    }

    const rowContent = (
      <>
        <span className="ap-n">
          {isLocked && <PadlockSvg />}
          {ev.code}: {ev.slug || ev.name}
        </span>
        {ev.date && (
          <>
            <span className="ap-dot">·</span>
            <span className="ap-au">{ev.date}</span>
            <span className="ap-dot">·</span>
          </>
        )}
        <span className="ap-fill" aria-hidden="true">
          {"-".repeat(600)}
        </span>
      </>
    );

    if (canOpen) {
      return (
        <a
          key={ev.id}
          href={`/projects/${ev.id}`}
          className="ap-lrow done"
          data-id={ev.code}
          onClick={(e) => {
            e.preventDefault();
            onOpenProject(ev.id, getElementRect(e.currentTarget));
          }}
        >
          {rowContent}
        </a>
      );
    }

    return (
      <div
        key={ev.id}
        className="ap-lrow done"
        data-id={ev.code}
        data-building={isLocked || undefined}
        onMouseMove={(e) => setTip({ x: e.clientX, y: e.clientY, text: "in production" })}
        onMouseLeave={() => setTip(null)}
        onClick={(e) => onOpenProject(ev.id, getElementRect(e.currentTarget))}
      >
        {rowContent}
      </div>
    );
  };

  return (
    <div ref={bodyRef}>
      <WindowFrame
        ariaLabel="the projects"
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
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="text-[12px] sm:text-[13px]" style={{ color: "#6E7080" }}>
            <div>{settings.systemTag} — the projects</div>
            <div className="whitespace-nowrap overflow-hidden" style={{ color: "#fff", marginTop: 4 }}>
              <a
                href="/"
                className="ap-path"
                onClick={(e) => {
                  e.preventDefault();
                  onClose();
                }}
                style={{ color: "#8A8B96", textDecoration: "none" }}
              >
                {siteConfig.shellUser}@{siteConfig.shellHost}:~/projects
              </a>
              $ ls
              <span className="ap-cursor" aria-hidden="true" />
            </div>
          </div>

          {isAdmin && onOpenAdmin && (
            <button type="button" className="ap-act" onClick={onOpenAdmin}>
              EDIT DB
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 mt-4 pb-3 border-b border-[#22232B]">
          {(["all", "projects", "featured", "upcoming"] as CategoryFilter[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCatFilter(cat)}
              className={`px-2 py-0.5 text-[11px] uppercase tracking-[0.1em] border ${
                catFilter === cat
                  ? "border-[#4144F1] bg-[#4144F1] text-white"
                  : "border-[#22232B] text-[#8A8B96] bg-transparent hover:border-white hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="ap-ls pt-4">
          {visibleEvents.length === 0 ? (
            <div className="text-xs text-[#6E7080] py-3">
              No events in "{catFilter}" category yet.
            </div>
          ) : (
            visibleEvents.map(renderEventRow)
          )}

          {catFilter === "all" &&
            placeholderRows.map((p) => {
              if (p.state === "end") {
                return (
                  <div key="end" className="ap-lrow end">
                    <span
                      className="ap-end"
                      data-on={epitaphOn ? "" : undefined}
                      tabIndex={epitaphOn ? -1 : 0}
                      onFocus={() => setEpitaphOn(true)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setEpitaphOn(true);
                        }
                      }}
                    >
                      <span className="ap-skull">
                        <SkullSvg />
                        <span className="ap-skull-fill" aria-hidden="true">
                          <SkullSvg colour="#4144F1" />
                        </span>
                      </span>
                      {epitaphOn && (
                        <span className="ap-epitaph" role="status">
                          {EPITAPH_TEXT.slice(0, epitaphCount)}
                          {epitaphCount < EPITAPH_TEXT.length && (
                            <span className="ap-cursor" aria-hidden="true" />
                          )}
                        </span>
                      )}
                    </span>
                  </div>
                );
              }

              return (
                <div key={p.id} className="ap-lrow empty" data-id={p.id}>
                  <span className="ap-n">{p.id}:</span>
                  <span className="ap-fill ap-q">
                    {p.word ? (
                      <>
                        {p.name.slice(0, p.word.at)}
                        <em className="ap-word">{p.word.text}</em>
                        {p.name.slice(p.word.at + p.word.text.length)}
                      </>
                    ) : (
                      p.name
                    )}
                  </span>
                </div>
              );
            })}
        </div>

        <InlineEmailCapture onDone={onClose} />
        <FooterMark />
      </WindowFrame>

      {tip &&
        createPortal(
          <div
            className="ap-tip"
            style={{ left: Math.min(tip.x + 2, window.innerWidth - 120), top: tip.y + 2 }}
            role="tooltip"
          >
            {tip.text}
          </div>,
          document.body
        )}

      <style>{`
        .ap-lrow.next, .ap-lrow.next *, .ap-lrow[data-building], .ap-lrow[data-building] * {
          cursor: none !important;
        }
        .ap-tip {
          position: fixed;
          z-index: 2147483000;
          pointer-events: none;
          background: #000;
          color: #4144F1;
          border: 1px solid #4144F1;
          padding: 3px 8px;
          font-size: 12px;
          line-height: 1.4;
          white-space: nowrap;
        }
        .ap-ls { font-size: 14px; line-height: 1.7; overflow-x: hidden; margin: 0 -8px; }
        .ap-lrow {
          display: flex;
          align-items: baseline;
          gap: 10px;
          padding: 6px 8px;
          margin: 0;
          color: #fff;
          text-decoration: none;
          white-space: nowrap;
        }
        .ap-n { flex: none; }
        .ap-dot, .ap-au { color: #6E7080; flex: none; }
        .ap-fill { flex: 1 1 0; width: 0; min-width: 0; overflow: hidden; color: #3A3B45; }
        .ap-fill:not(:last-child) { flex: 0 1 auto; width: auto; }
        .ap-q { color: #6E7080; }
        .ap-word { font-style: normal; color: #85879A; }
        .ap-blue { color: #4144F1; }
        .ap-alert { flex: none; color: #4144F1; text-decoration: none; }
        .ap-alert:hover, .ap-alert:focus-visible { background: #4144F1; color: #fff; outline: none; }
        .ap-us { animation: ap-blink 1.1s steps(1) infinite; }
        .ap-lrow.empty .ap-n { color: #6E7080; }
        .ap-lrow.end { padding-top: 14px; }
        .ap-lrow.end .ap-end { width: 100%; }
        a.ap-lrow:hover, a.ap-lrow:focus-visible, .ap-lrow[data-building]:hover {
          background: #fff;
          color: #000;
          outline: none;
        }
        a.ap-lrow:hover .ap-au, .ap-lrow[data-building]:hover .ap-au { color: #000; }
        .ap-lk { display: inline-block; vertical-align: -2px; margin-right: 8px; color: #8A8B96; }
        .ap-end { display: flex; align-items: flex-start; gap: 10px; outline: none; }
        .ap-end:focus-visible .ap-skull { outline: 1px solid #4144F1; outline-offset: 3px; }
        .ap-skull { position: relative; display: block; width: 22px; height: 22px; flex: none; }
        .ap-skull svg { display: block; }
        .ap-skull-fill {
          position: absolute;
          inset: 0;
          clip-path: inset(100% 0 0 0);
          transition: clip-path 900ms steps(11, end);
        }
        .ap-end[data-on] .ap-skull-fill { clip-path: inset(0 0 0 0); }
        .ap-epitaph {
          flex: 1;
          min-width: 0;
          font-size: 14px;
          line-height: 1.7;
          color: #6E7080;
          white-space: normal;
        }
        @media (max-width: 480px) { .ap-lrow { gap: 6px; } }
      `}</style>
    </div>
  );
}
