import { useState } from "react";
import { useSiteData } from "../context/SiteDataContext";
import { LIBRARY_LOCKED_FILE } from "../data/essays";
import { siteConfig } from "../data/siteConfig";
import type { AnchorRect } from "../lib/windowUtils";
import { FooterMark, PadlockSvg } from "./DesktopIcons";
import { InlineEmailCapture } from "./InlineEmailCapture";
import { WindowFrame } from "./WindowFrame";

export function LibraryWindow({
  anchor,
  slug,
  onClose,
  onSelectSlug,
  onOpenUltra,
  onOpenProject,
}: {
  anchor: AnchorRect | null;
  slug?: string;
  onClose: () => void;
  onSelectSlug: (nextSlug?: string) => void;
  onOpenUltra: () => void;
  onOpenProject?: (id: string) => void;
}) {
  const { essays, events, settings } = useSiteData();
  const activeEssay = slug ? essays.find((e) => e.slug === slug) : undefined;
  const visibleEssays = essays.filter((e) => !e.draft);
  const libraryEvents = events.filter((ev) => ev.category === "library" && ev.status !== "draft");

  const [gateOpen, setGateOpen] = useState(false);
  const [pin, setPin] = useState("");
  const [gateMsg, setGateMsg] = useState("");
  const [unlocked, setUnlocked] = useState(false);

  const tryUnlock = () => {
    if (pin === LIBRARY_LOCKED_FILE.passcode) {
      setUnlocked(true);
      setGateOpen(false);
      setGateMsg("");
    } else {
      setGateMsg("> access denied.");
      setPin("");
    }
  };

  return (
    <WindowFrame
      ariaLabel="the library"
      anchor={anchor}
      onClose={onClose}
      geometryOptions={{
        width: "min(92vw, 620px)",
        top: "max(22px, env(safe-area-inset-top))",
        height: "min(calc(100dvh - 44px), 620px)",
        centre: true,
      }}
    >
      <div className="text-[12px] sm:text-[13px]" style={{ color: "#6E7080" }}>
        <div>{settings.systemTag} — the library</div>
        <div className="whitespace-nowrap overflow-hidden" style={{ color: "#fff", marginTop: 4 }}>
          <a
            href="/essays"
            className="ap-path"
            onClick={(e) => {
              e.preventDefault();
              if (activeEssay) onSelectSlug(undefined);
              else onClose();
            }}
            style={{ color: "#8A8B96", textDecoration: "none" }}
          >
            {siteConfig.shellUser}@{siteConfig.shellHost}:~/library
          </a>
          {activeEssay ? `$ cat ${activeEssay.file}` : "$ ls"}
          <span className="ap-cursor" aria-hidden="true" />
        </div>
      </div>

      {!activeEssay ? (
        <>
          <div className="ap-lib-ls">
            {visibleEssays.map((essay) => (
              <a
                key={essay.slug}
                href={`/essays/${essay.slug}`}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData("text/x-arc-essay", `${essay.slug}\t${essay.file}`);
                  e.dataTransfer.effectAllowed = "copy";
                }}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectSlug(essay.slug);
                }}
                className="ap-lib-row"
              >
                <span className="ap-lib-f">{essay.file}</span>
                <span className="ap-lib-dash" aria-hidden="true">{"-".repeat(160)}</span>
                <span className="ap-lib-au">{essay.author}</span>
              </a>
            ))}

            {libraryEvents.map((ev) => (
              <button
                key={ev.id}
                type="button"
                className="ap-lib-row"
                onClick={() => onOpenProject?.(ev.id)}
              >
                <span className="ap-lib-f">{ev.file}</span>
                <span className="ap-lib-dash" aria-hidden="true">{"-".repeat(160)}</span>
                <span className="ap-lib-au">{ev.date || ev.code}</span>
              </button>
            ))}

            <button
              type="button"
              className="ap-lib-row"
              onClick={() => {
                window.postMessage({ type: "arc_earn", what: "ultra" }, "*");
                onOpenUltra();
              }}
            >
              <span className="ap-lib-f">how_to_run_an_ultra.exe</span>
              <span className="ap-lib-dash" aria-hidden="true">{"-".repeat(160)}</span>
              <span className="ap-lib-au">{settings.brandName.toLowerCase()}</span>
            </button>

            <button
              type="button"
              className="ap-lib-row"
              onClick={() => setGateOpen((v) => !v)}
            >
              <span className="ap-lib-f">
                <PadlockSvg />
                {LIBRARY_LOCKED_FILE.name}
              </span>
              <span className="ap-lib-dash" aria-hidden="true">{"-".repeat(160)}</span>
              <span className="ap-lib-au">{unlocked ? "open" : LIBRARY_LOCKED_FILE.author}</span>
            </button>

            {gateOpen && !unlocked && (
              <div className="ap-lib-gate">
                <p>:~ enter password</p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    tryUnlock();
                  }}
                >
                  <input
                    type="password"
                    inputMode="numeric"
                    placeholder="••••"
                    maxLength={8}
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    aria-label="password"
                  />
                  <button type="submit">enter</button>
                </form>
                {gateMsg && <div className="text-[#ff4444] text-xs mt-2">{gateMsg}</div>}
              </div>
            )}

            {unlocked && (
              <div className="mt-4 border-t border-[#22232B] pt-3 text-xs text-[#4144F1]">
                &gt; {LIBRARY_LOCKED_FILE.unlockedNote}
              </div>
            )}
          </div>

          <div className="text-[11px] text-[#6E7080] mt-4">
            tip: drag any .txt file onto the desktop to pin it.
          </div>

          <InlineEmailCapture onDone={onClose} />
          <FooterMark />
        </>
      ) : (
        <article className="mt-6 pt-5 border-t border-[#22232B]">
          <div className="flex items-baseline justify-between gap-4 mb-5">
            <div>
              <h1 className="text-lg font-bold tracking-[0.06em] uppercase text-white">
                {activeEssay.title || activeEssay.slug.replace(/-/g, " ")}
              </h1>
              <div className="text-xs text-[#6E7080] mt-1">
                by {activeEssay.byline || activeEssay.author}
              </div>
            </div>
            <button
              type="button"
              className="ap-act"
              onClick={() => onSelectSlug(undefined)}
            >
              ← cd ..
            </button>
          </div>

          <div className="text-[13px] leading-[1.9] text-[#C9CAD2] max-w-[66ch] space-y-4">
            {activeEssay.paragraphs.map((p, idx) => {
              if (typeof p !== "string") {
                return (
                  <p key={idx}>
                    <button
                      type="button"
                      className="text-[#4144F1] hover:bg-[#4144F1] hover:text-white underline underline-offset-4 bg-transparent border-0 p-0 font-inherit"
                      onClick={() => {
                        window.postMessage({ type: "arc_earn", what: "ultra" }, "*");
                        onOpenUltra();
                      }}
                    >
                      {p.linkText}
                    </button>
                  </p>
                );
              }
              if (p.trim() === "---") {
                return <hr key={idx} className="border-0 border-t border-[#22232B] w-12 my-6" />;
              }
              return (
                <p key={idx} className="whitespace-pre-line">
                  {p}
                </p>
              );
            })}
          </div>
          <FooterMark />
        </article>
      )}

      <style>{`
        .ap-lib-ls { padding-top: 20px; font-size: 14px; line-height: 1.7; overflow-x: hidden; margin: 0 -8px; }
        .ap-lib-row {
          display: flex;
          align-items: baseline;
          gap: 10px;
          width: 100%;
          padding: 6px 8px;
          background: none;
          border: 0;
          font: inherit;
          color: #fff;
          text-decoration: none;
          text-align: left;
          white-space: nowrap;
        }
        .ap-lib-row:hover, .ap-lib-row:focus-visible { background: #fff; color: #000; outline: none; }
        .ap-lib-row:hover .ap-lib-au, .ap-lib-row:hover .ap-lib-dash { color: #000; }
        .ap-lib-f { flex: none; }
        .ap-lib-dash { flex: 1 1 0; min-width: 0; overflow: hidden; color: #3A3B45; }
        .ap-lib-au { flex: none; color: #6E7080; }
        .ap-lib-gate { margin: 8px 0 14px 8px; padding-left: 14px; border-left: 1px solid #22232B; }
        .ap-lib-gate p { margin: 0 0 8px; font-size: 12px; color: #8A8B96; }
        .ap-lib-gate form { display: flex; gap: 8px; max-width: 280px; }
        .ap-lib-gate input {
          flex: 1; min-width: 0; background: #000; border: 1px solid #4144F1; color: #fff;
          padding: 6px 10px; font: inherit; font-size: 13px; letter-spacing: .16em; outline: none;
        }
        .ap-lib-gate button {
          background: #000; border: 1px solid #fff; color: #fff; padding: 6px 12px;
          font: inherit; font-size: 11px; text-transform: uppercase; letter-spacing: .08em;
        }
        .ap-lib-gate button:hover { background: #fff; color: #000; }
      `}</style>
    </WindowFrame>
  );
}
