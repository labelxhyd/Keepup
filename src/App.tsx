import { useCallback, useEffect, useRef, useState } from "react";
import { useSiteData } from "./context/SiteDataContext";
import { siteConfig } from "./data/siteConfig";
import { type AnchorRect } from "./lib/windowUtils";
import { AdminWindow } from "./components/AdminWindow";
import { BinIcon, DesktopFileIcon, type DroppedFile } from "./components/DesktopIcons";
import { BootSequence } from "./components/BootSequence";
import { DesktopCenter } from "./components/DesktopCenter";
import {
  Ap5Window,
  BinRefusalDialog,
  ContextMenu,
  EducationWindow,
  MarqueeSelect,
  SkyfallOverlay,
  UltraWindow,
} from "./components/DesktopOverlays";
import { DitherWallpaper } from "./components/DitherWallpaper";
import { LibraryWindow } from "./components/LibraryWindow";
import { FileLoadOverlay, ProjectDetailWindow } from "./components/ProjectDetailWindow";
import { ProjectsWindow } from "./components/ProjectsWindow";
import { SupplyWindow } from "./components/SupplyWindow";
import { TerminalWindow } from "./components/TerminalWindow";
import { BinWindow } from "./components/BinWindow";
import { TreadmillGameWindow } from "./components/TreadmillGameWindow";

const KONAMI = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];

function clearFreshQuery(): boolean {
  const params = new URLSearchParams(window.location.search);
  if (!params.has("fresh")) return false;
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith("ap_") || k.startsWith("arc-"))
      .forEach((k) => localStorage.removeItem(k));
    Object.keys(sessionStorage)
      .filter((k) => k.startsWith("ap_") || k.startsWith("arc-"))
      .forEach((k) => sessionStorage.removeItem(k));
  } catch {
    // ignore
  }
  params.delete("fresh");
  const qs = params.toString();
  window.history.replaceState({}, "", window.location.pathname + (qs ? `?${qs}` : ""));
  return true;
}

const WAS_FRESH = clearFreshQuery();

export default function App() {
  const { events } = useSiteData();
  const path = window.location.pathname.replace(/\/+$/, "");
  const initialProject = (path.match(/^\/projects\/([a-z0-9_-]+)$/i) || [])[1]?.toLowerCase();
  const initialSlug = (path.match(/^\/essays\/([a-z0-9_-]+)$/i) || [])[1];

  const [arriving, setArriving] = useState(false);
  const [booting, setBooting] = useState(() => {
    if (path !== "") return false;
    if (WAS_FRESH) return true;
    try {
      return !sessionStorage.getItem("ap_entered");
    } catch {
      return true;
    }
  });

  const [projectsWin, setProjectsWin] = useState<{ anchor: AnchorRect | null } | null>(
    path.startsWith("/projects") ? { anchor: null } : null
  );
  const [projectWin, setProjectWin] = useState<{ id: string; anchor: AnchorRect | null } | null>(
    initialProject ? { id: initialProject, anchor: null } : null
  );
  const [loadingProject, setLoadingProject] = useState<{ id: string; anchor: AnchorRect | null } | null>(null);
  const [libraryWin, setLibraryWin] = useState<{ anchor: AnchorRect | null; slug?: string } | null>(
    path === "/essays" || initialSlug ? { anchor: null, slug: initialSlug } : null
  );
  const [supplyWin, setSupplyWin] = useState<{ anchor: AnchorRect | null } | null>(
    path === "/store" ? { anchor: null } : null
  );
  const [adminWin, setAdminWin] = useState<{ anchor: AnchorRect | null } | null>(
    path === "/admin" ? { anchor: null } : null
  );
  const [ap5Open, setAp5Open] = useState(path === "/kp5" || path === "/ap5");
  const [binWin, setBinWin] = useState<{ anchor: AnchorRect | null } | null>(null);
  const [gameOpen, setGameOpen] = useState(path === "/the-video-game");
  const [loadingEdu, setLoadingEdu] = useState(false);
  const [eduOpen, setEduOpen] = useState(path === "/why");
  const [loadingUltra, setLoadingUltra] = useState(false);
  const [ultraOpen, setUltraOpen] = useState(path === "/ultra");

  const [rootMode, setRootMode] = useState(() => {
    try {
      return sessionStorage.getItem("ap_root") === "1";
    } catch {
      return false;
    }
  });
  const [terminal, setTerminal] = useState<{ anchor: AnchorRect | null; seed?: string } | null>(null);
  const [skyfall, setSkyfall] = useState(false);
  const [ctxMenu, setCtxMenu] = useState<{ x: number; y: number } | null>(null);

  const [droppedFiles, setDroppedFiles] = useState<DroppedFile[]>(() => {
    try {
      return JSON.parse(sessionStorage.getItem("ap_files") || "[]");
    } catch {
      return [];
    }
  });

  const [binSaid, setBinSaid] = useState<string | null>(null);
  const refusalCounts = useRef<Record<string, number>>({});
  const refusalTimer = useRef(0);

  const handleBinRefuse = useCallback((key: string) => {
    const clean = key.startsWith("file:") ? "file" : key.replace(/\.exe$/, "");
    const pool =
      siteConfig.bin.refusals[clean as keyof typeof siteConfig.bin.refusals] ??
      siteConfig.bin.refusals.projects;
    const list = Array.isArray(pool) ? pool : siteConfig.bin.refusals.projects;
    const n = (refusalCounts.current[key] = (refusalCounts.current[key] || 0) + 1);
    setBinSaid(n > list.length ? siteConfig.bin.refusals.fallback : list[n - 1]);
    window.clearTimeout(refusalTimer.current);
    refusalTimer.current = window.setTimeout(() => setBinSaid(null), 4200);
    return true;
  }, []);

  const grantRoot = useCallback(() => {
    setRootMode(true);
    try {
      sessionStorage.setItem("ap_root", "1");
    } catch {
      // ignore
    }
  }, []);

  const openTerminal = useCallback((seed?: string) => {
    setTerminal({ anchor: null, seed });
  }, []);

  const konamiIdx = useRef(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      if (document.querySelector(".ap-scrim")) return;
      if (terminal || booting || loadingProject || loadingEdu || adminWin) return;
      if (konamiIdx.current >= 8) return;
      if (/^[a-z0-9]$/i.test(e.key || "")) {
        e.preventDefault();
        openTerminal(e.key);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [terminal, booting, loadingProject, loadingEdu, adminWin, openTerminal]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const expected = KONAMI[konamiIdx.current];
      const key = e.key || "";
      if (key === expected || key.toLowerCase() === expected) {
        konamiIdx.current += 1;
        if (konamiIdx.current === KONAMI.length) {
          konamiIdx.current = 0;
          if (!rootMode) setSkyfall(true);
        }
      } else {
        konamiIdx.current = key === KONAMI[0] ? 1 : 0;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [rootMode]);

  useEffect(() => {
    document.body.classList.toggle("ap-rooted", rootMode);
    return () => document.body.classList.remove("ap-rooted");
  }, [rootMode]);

  useEffect(() => {
    const isDesktopBg = (target: EventTarget | null) => {
      const el = target as HTMLElement | null;
      if (!el || typeof el.closest !== "function") return true;
      return !el.closest(".ap-win, .ap-ctx, .ap-scrim, .ap-bin, .ap-folder, input, textarea, select, a, button");
    };

    const onContext = (e: MouseEvent) => {
      if (!isDesktopBg(e.target)) return;
      e.preventDefault();
      setCtxMenu({ x: e.clientX, y: e.clientY });
    };

    let holdTimer = 0;
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" || !isDesktopBg(e.target)) return;
      const { clientX, clientY } = e;
      holdTimer = window.setTimeout(() => setCtxMenu({ x: clientX, y: clientY }), 550);
    };
    const cancelHold = () => window.clearTimeout(holdTimer);

    window.addEventListener("contextmenu", onContext);
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", cancelHold);
    window.addEventListener("pointermove", cancelHold);
    window.addEventListener("pointercancel", cancelHold);
    return () => {
      window.clearTimeout(holdTimer);
      window.removeEventListener("contextmenu", onContext);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", cancelHold);
      window.removeEventListener("pointermove", cancelHold);
      window.removeEventListener("pointercancel", cancelHold);
    };
  }, []);

  useEffect(() => {
    const hasEssay = (dt: DataTransfer | null) =>
      !!dt && Array.from(dt.types).includes("text/x-arc-essay");

    const onOver = (e: DragEvent) => {
      if (hasEssay(e.dataTransfer)) {
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = "copy";
      }
    };
    const onDrop = (e: DragEvent) => {
      if (!hasEssay(e.dataTransfer)) return;
      e.preventDefault();
      const [slug, name] = (e.dataTransfer?.getData("text/x-arc-essay") || "").split("\t");
      if (!slug) return;
      setDroppedFiles((prev) => {
        const next = [
          ...prev.filter((f) => f.slug !== slug),
          {
            slug,
            name: name || `${slug}.txt`,
            x: Math.max(8, e.clientX - 48),
            y: Math.max(8, e.clientY - 30),
          },
        ];
        try {
          sessionStorage.setItem("ap_files", JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    };

    window.addEventListener("dragover", onOver);
    window.addEventListener("drop", onDrop);
    return () => {
      window.removeEventListener("dragover", onOver);
      window.removeEventListener("drop", onDrop);
    };
  }, []);

  useEffect(() => {
    const syncFromUrl = () => {
      const p = window.location.pathname.replace(/\/+$/, "");
      const proj = (p.match(/^\/projects\/([a-z0-9_-]+)$/i) || [])[1]?.toLowerCase();
      const slug = (p.match(/^\/essays\/([a-z0-9_-]+)$/i) || [])[1];
      setProjectsWin(p.startsWith("/projects") ? { anchor: null } : null);
      setProjectWin(proj ? { id: proj, anchor: null } : null);
      setLibraryWin(p === "/essays" || slug ? { anchor: null, slug } : null);
      setSupplyWin(p === "/store" ? { anchor: null } : null);
      setAdminWin(p === "/admin" ? { anchor: null } : null);
      setAp5Open(p === "/kp5" || p === "/ap5");
      setGameOpen(p === "/the-video-game");
    };
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, []);

  const openProjectDetail = useCallback(
    (id: string, anchor: AnchorRect | null) => {
      const targetId = id.toLowerCase();
      if (!events.some((e) => e.id === targetId)) return;
      setLoadingProject({ id: targetId, anchor });
      window.history.pushState({ win: targetId }, "", `/projects/${targetId}`);
    },
    [events]
  );

  const openProjects = useCallback((anchor: AnchorRect | null) => {
    setProjectsWin({ anchor });
    if (window.location.pathname.replace(/\/+$/, "") !== "/projects") {
      window.history.pushState({ win: "projects" }, "", "/projects");
    }
  }, []);

  const openLibrary = useCallback((anchor: AnchorRect | null, slug?: string) => {
    setLibraryWin({ anchor, slug });
    window.history.pushState({ win: "essays" }, "", slug ? `/essays/${slug}` : "/essays");
  }, []);

  const openSupply = useCallback((anchor: AnchorRect | null) => {
    setSupplyWin({ anchor });
    window.history.pushState({ win: "store" }, "", "/store");
  }, []);

  const openAdmin = useCallback((anchor: AnchorRect | null = null) => {
    setAdminWin({ anchor });
    if (window.location.pathname.replace(/\/+$/, "") !== "/admin") {
      window.history.pushState({ win: "admin" }, "", "/admin");
    }
  }, []);

  const loadingFile = loadingProject
    ? events.find((e) => e.id === loadingProject.id)?.file || `${loadingProject.id.toUpperCase()}.txt`
    : "RECORD.txt";

  return (
    <div
      className="ap-root relative w-screen overflow-hidden"
      data-booting={booting || undefined}
      data-arrive={arriving || undefined}
      style={{ height: "100dvh", background: "#050505" }}
    >
      {booting && (
        <BootSequence
          onComplete={() => {
            try {
              sessionStorage.setItem("ap_entered", "1");
            } catch {
              // ignore
            }
            setBooting(false);
            setArriving(true);
            window.setTimeout(() => setArriving(false), 2600);
          }}
        />
      )}

      <div className="ap-home" style={{ position: "absolute", inset: 0 }}>
        <div className="ap-wall absolute inset-0 z-0">
          <DitherWallpaper
            waveColor={rootMode ? [0.16, 0.17, 0.95] : [0.28, 0.28, 0.28]}
            disableAnimation={false}
            enableMouseInteraction={false}
            colorNum={4}
            waveAmplitude={0.3}
            waveFrequency={3}
            waveSpeed={0.05}
          />
          <div
            className="absolute inset-0"
            style={{ background: "rgba(0,0,0,0.35)", pointerEvents: "none" }}
          />
        </div>

        <BinIcon
          onOpen={(rect) => setBinWin({ anchor: rect })}
          onRefuse={handleBinRefuse}
        />

        <MarqueeSelect />

        {droppedFiles.map((file) => (
          <DesktopFileIcon
            key={file.slug}
            file={file}
            onOpen={(slug) => openLibrary(null, slug)}
            onRefuse={handleBinRefuse}
          />
        ))}

        <BinRefusalDialog said={binSaid} onClose={() => setBinSaid(null)} />

        <div className="ap-centre absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
          <div className="pointer-events-auto">
            <DesktopCenter
              root={rootMode}
              onRefuse={handleBinRefuse}
              onOpenProjects={openProjects}
              onOpenEssays={(rect) => openLibrary(rect)}
              onOpenSupplies={openSupply}
              onOpenEducation={() => setLoadingEdu(true)}
              onOpenUltra={() => {
                setLoadingUltra(true);
                window.history.pushState({ win: "ultra" }, "", "/ultra");
              }}
            />
          </div>
        </div>
      </div>

      {projectsWin && (
        <ProjectsWindow
          anchor={projectsWin.anchor}
          onClose={() => {
            setProjectsWin(null);
            setProjectWin(null);
            if (window.location.pathname.replace(/\/+$/, "").startsWith("/projects")) {
              window.history.pushState({}, "", "/");
            }
          }}
          onOpenProject={openProjectDetail}
          onOpenAdmin={() => openAdmin(null)}
        />
      )}

      {loadingProject && (
        <FileLoadOverlay
          file={loadingFile}
          onDone={() => {
            const target = loadingProject;
            setLoadingProject(null);
            if (target) setProjectWin({ id: target.id, anchor: null });
          }}
        />
      )}

      {projectWin && (
        <ProjectDetailWindow
          id={projectWin.id}
          anchor={projectWin.anchor}
          onClose={() => {
            setProjectWin(null);
            window.history.pushState({ win: "projects" }, "", "/projects");
          }}
          onOpenProject={(nextId) => openProjectDetail(nextId, null)}
        />
      )}

      {libraryWin && (
        <LibraryWindow
          anchor={libraryWin.anchor}
          slug={libraryWin.slug}
          onClose={() => {
            setLibraryWin(null);
            window.history.pushState({}, "", "/");
          }}
          onSelectSlug={(nextSlug) => {
            setLibraryWin((prev) => (prev ? { ...prev, slug: nextSlug } : null));
            const nextUrl = nextSlug ? `/essays/${nextSlug}` : "/essays";
            if (window.location.pathname.replace(/\/+$/, "") !== nextUrl) {
              window.history.replaceState({ win: "essays" }, "", nextUrl);
            }
          }}
          onOpenUltra={() => setLoadingUltra(true)}
          onOpenProject={(id) => openProjectDetail(id, null)}
        />
      )}

      {supplyWin && (
        <SupplyWindow
          anchor={supplyWin.anchor}
          onClose={() => {
            setSupplyWin(null);
            window.history.pushState({}, "", "/");
          }}
        />
      )}

      {adminWin && (
        <AdminWindow
          anchor={adminWin.anchor}
          onClose={() => {
            setAdminWin(null);
            if (window.location.pathname.replace(/\/+$/, "") === "/admin") {
              window.history.pushState({}, "", "/");
            }
          }}
        />
      )}

      {ap5Open && (
        <Ap5Window
          onClose={() => {
            setAp5Open(false);
            const cur = window.location.pathname.replace(/\/+$/, "");
            if (cur === "/kp5" || cur === "/ap5") {
              window.history.pushState({}, "", "/");
            }
          }}
        />
      )}

      {binWin && (
        <BinWindow
          anchor={binWin.anchor}
          onClose={() => setBinWin(null)}
          onPlay={() => {
            setGameOpen(true);
            window.history.pushState({ win: "game" }, "", "/the-video-game");
          }}
          onOpenProject={(id) => openProjectDetail(id, null)}
        />
      )}

      {gameOpen && (
        <TreadmillGameWindow
          onClose={() => {
            setGameOpen(false);
            if (window.location.pathname.replace(/\/+$/, "") === "/the-video-game") {
              window.history.pushState({}, "", "/");
            }
          }}
        />
      )}

      {loadingEdu && (
        <FileLoadOverlay
          file="WHAT_IS_KEEPUP_PROJECTS.EXE"
          onDone={() => {
            setLoadingEdu(false);
            setEduOpen(true);
          }}
        />
      )}

      {eduOpen && <EducationWindow onClose={() => setEduOpen(false)} />}

      {loadingUltra && (
        <FileLoadOverlay
          file="HOW_TO_RUN_AN_ULTRA.EXE"
          onDone={() => {
            setLoadingUltra(false);
            setUltraOpen(true);
          }}
        />
      )}

      {ultraOpen && (
        <UltraWindow
          onClose={() => {
            setUltraOpen(false);
            if (window.location.pathname.startsWith("/ultra")) {
              window.history.pushState({}, "", "/");
            }
          }}
        />
      )}

      {terminal && (
        <TerminalWindow
          anchor={terminal.anchor}
          seed={terminal.seed}
          root={rootMode}
          onClose={() => setTerminal(null)}
          onOpen={(what) => {
            if (what === "projects") openProjects(null);
            else if (what === "library") openLibrary(null);
            else if (what === "store") openSupply(null);
            else if (what === "bin") setBinWin({ anchor: null });
            else if (what === "admin") openAdmin(null);
          }}
          onGaolbreak={() => {
            setTerminal(null);
            setSkyfall(true);
          }}
          onLock={() => {
            setRootMode(false);
            try {
              sessionStorage.removeItem("ap_root");
            } catch {
              // ignore
            }
          }}
        />
      )}

      {skyfall && (
        <SkyfallOverlay
          onDone={() => {
            setSkyfall(false);
            grantRoot();
          }}
        />
      )}

      <button
        type="button"
        className="ap-reset-corner"
        onClick={() => {
          window.location.href = "/?fresh=1";
        }}
        aria-hidden="true"
        tabIndex={-1}
      />

      {ctxMenu && (
        <ContextMenu
          at={ctxMenu}
          onClose={() => setCtxMenu(null)}
          onPrompt={() => openTerminal("")}
          onAdmin={() => openAdmin(null)}
          onAbout={() => openTerminal("whoami")}
        />
      )}
    </div>
  );
}
