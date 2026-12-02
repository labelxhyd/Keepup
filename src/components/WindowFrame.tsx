import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  animateWindowOpen,
  getElementRect,
  isMobileViewport,
  useWindowController,
  type AnchorRect,
  type WindowGeometryOptions,
} from "../lib/windowUtils";

const RESIZE_EDGES = ["n", "s", "e", "w", "nw", "ne", "sw", "se"] as const;

export interface WindowFrameProps {
  title?: string;
  ariaLabel: string;
  anchor?: AnchorRect | null;
  geometryOptions: WindowGeometryOptions;
  onClose: () => void;
  hasIframe?: boolean;
  children: ReactNode;
  bodyClassName?: string;
  noBodyWrapper?: boolean;
  customHeight?: string;
}

export function WindowFrame({
  title = "",
  ariaLabel,
  anchor,
  geometryOptions,
  onClose,
  hasIframe = false,
  children,
  bodyClassName = "ap-wbody",
  noBodyWrapper = false,
  customHeight,
}: WindowFrameProps) {
  const { ref, z, toFront, startDrag, startResize, geometry, resized } =
    useWindowController(geometryOptions);

  const [visible, setVisible] = useState(!anchor);
  const [maximised, setMaximised] = useState(isMobileViewport());
  const [shaded, setShaded] = useState(false);
  const [shieldActive, setShieldActive] = useState(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (visible || !anchor) return;
    const el = ref.current;
    if (!el) return;
    return animateWindowOpen(anchor, getElementRect(el), () => setVisible(true));
  }, [visible, anchor, ref]);

  useEffect(() => {
    if (!shieldActive) return;
    const off = () => setShieldActive(false);
    window.addEventListener("pointerup", off);
    return () => window.removeEventListener("pointerup", off);
  }, [shieldActive]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const geom = geometry(maximised, shaded);
  const resolvedStyle: React.CSSProperties = {
    position: "fixed",
    ...geom,
    ...(customHeight && !maximised && !shaded && !resized ? { height: customHeight } : {}),
    visibility: visible ? "visible" : "hidden",
    zIndex: z,
    display: "flex",
    flexDirection: "column",
  };

  return (
    <div
      ref={ref}
      className="ap-win"
      role="dialog"
      aria-label={ariaLabel}
      onPointerDown={toFront}
      style={resolvedStyle}
    >
      <div
        className="ap-tbar"
        onPointerDown={(e) => {
          if (hasIframe && !(e.target as HTMLElement).closest(".ap-tbtn")) {
            setShieldActive(true);
          }
          startDrag(e);
        }}
        onDoubleClick={() => setShaded((v) => !v)}
      >
        <span className="ap-t">{title}</span>
        <button
          type="button"
          className="ap-tbtn"
          onClick={() => setShaded((v) => !v)}
          aria-label={shaded ? "unshade window" : "shade window"}
        >
          –
        </button>
        <button
          type="button"
          className="ap-tbtn"
          onClick={() => {
            setMaximised((v) => !v);
            setShaded(false);
          }}
          aria-label={maximised ? "restore size" : "full screen"}
        >
          □
        </button>
        <button type="button" className="ap-tbtn" onClick={onClose} aria-label="close">
          ×
        </button>
      </div>

      {hasIframe && shieldActive && <div className="ap-shield" aria-hidden="true" />}

      {noBodyWrapper ? (
        <div
          style={{
            display: shaded ? "none" : "flex",
            flexDirection: "column",
            flex: 1,
            minHeight: 0,
            position: "relative",
          }}
        >
          {children}
        </div>
      ) : (
        <div className={bodyClassName} style={{ display: shaded ? "none" : undefined }}>
          {children}
        </div>
      )}

      {!maximised && !shaded && (
        <>
          {RESIZE_EDGES.map((edge) => (
            <div
              key={edge}
              className={`ap-grip-${edge}`}
              onPointerDown={(e) => {
                if (hasIframe) setShieldActive(true);
                startResize(e, edge);
              }}
              aria-hidden="true"
            />
          ))}
          <div
            className="ap-grip"
            onPointerDown={(e) => {
              if (hasIframe) setShieldActive(true);
              startResize(e, "se");
            }}
            aria-hidden="true"
          />
        </>
      )}
    </div>
  );
}
