import { useSiteData } from "../context/SiteDataContext";
import { getElementRect, useIconDrag, type AnchorRect } from "../lib/windowUtils";
import { siteConfig } from "../data/siteConfig";

export function FolderSvg() {
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M4 8 h9 l3 4 h14 v16 H4 z" fill="none" stroke="#fff" strokeWidth="2" />
      <path d="M4 14 h26" stroke="#fff" strokeWidth="2" />
      <path d="M4 8 h9 l3 4 H4 z" fill="#4144F1" />
    </svg>
  );
}

export function FloppySvg() {
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="5" y="4" width="24" height="26" fill="none" stroke="#4144F1" strokeWidth="2" />
      <rect x="11" y="4" width="12" height="9" fill="#4144F1" />
      <rect x="13" y="4" width="4" height="9" fill="#000" />
      <rect x="9" y="17" width="16" height="13" fill="#4144F1" />
      <rect x="11" y="20" width="12" height="2" fill="#000" />
      <rect x="11" y="24" width="12" height="2" fill="#000" />
    </svg>
  );
}

export function BinIcon({
  onOpen,
  onRefuse,
}: {
  onOpen: (rect: AnchorRect) => void;
  onRefuse: (key: string) => boolean;
}) {
  const drag = useIconDrag(onRefuse);
  return (
    <button
      type="button"
      className="ap-bin"
      aria-label={siteConfig.desktop.binLabel}
      ref={drag.attach("bin")}
      onPointerDown={drag.start("bin")}
      onClick={(e) => {
        if (!drag.dragged()) {
          onOpen(getElementRect(e.currentTarget));
        }
      }}
    >
      <svg width="34" height="34" viewBox="0 0 34 34" shapeRendering="crispEdges" aria-hidden="true">
        <g fill="none" stroke="#fff" strokeWidth="2">
          <path d="M9 10 h16 l-2 18 H11 z" />
          <path d="M7 7 h20" />
        </g>
        <g fill="#fff">
          <rect x="14" y="4" width="6" height="2" />
          <rect x="14" y="14" width="2" height="10" />
          <rect x="18" y="14" width="2" height="10" />
        </g>
      </svg>
      <span>{siteConfig.desktop.binLabel}</span>
    </button>
  );
}

export interface DroppedFile {
  slug: string;
  name: string;
  x: number;
  y: number;
}

export function DesktopFileIcon({
  file,
  onOpen,
  onRefuse,
}: {
  file: DroppedFile;
  onOpen: (slug: string) => void;
  onRefuse: (key: string) => boolean;
}) {
  const drag = useIconDrag(onRefuse);
  const key = `file:${file.slug}`;

  return (
    <button
      type="button"
      className="ap-file"
      ref={drag.attach(key)}
      style={{ left: file.x, top: file.y }}
      onPointerDown={drag.start(key)}
      onClick={() => {
        if (!drag.dragged()) onOpen(file.slug);
      }}
      title={file.name}
    >
      <svg width="34" height="34" viewBox="0 0 34 34" shapeRendering="crispEdges" aria-hidden="true">
        <path d="M9 3 h11 l6 6 v22 H9 z" fill="none" stroke="#fff" strokeWidth="2" />
        <path d="M20 3 v6 h6" fill="none" stroke="#fff" strokeWidth="2" />
        <rect x="13" y="14" width="9" height="2" fill="#4144F1" />
        <rect x="13" y="19" width="9" height="2" fill="#4144F1" />
        <rect x="13" y="24" width="6" height="2" fill="#4144F1" />
      </svg>
      <span>{file.name}</span>
    </button>
  );
}

export function PadlockSvg({ className = "ap-lk" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="11"
      height="14"
      viewBox="0 0 12 15"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <g fill="currentColor">
        <rect x="3" y="0" width="6" height="1" />
        <rect x="2" y="1" width="1" height="4" />
        <rect x="9" y="1" width="1" height="4" />
        <rect x="0" y="5" width="12" height="10" />
      </g>
      <g fill="#0E0E11">
        <rect x="5" y="8" width="2" height="4" />
      </g>
    </svg>
  );
}

export function FooterMark() {
  const { settings } = useSiteData();
  return (
    <div className="ap-mark">
      {settings.footerText}{" "}
      <a href={settings.instagramUrl} target="_blank" rel="noreferrer">
        {settings.handle}
      </a>
    </div>
  );
}
