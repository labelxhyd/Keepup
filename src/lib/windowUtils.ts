import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

export interface AnchorRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export const isMobileViewport = () =>
  typeof window !== "undefined" && window.matchMedia("(max-width: 480px)").matches;

let zCounter = 40;
export function nextZIndex(): number {
  return ++zCounter;
}

let openWindowCount = 0;
const CASCADE_STEP = 32;
const CASCADE_MOD = 6;
const MIN_WIDTH = 320;
const MIN_HEIGHT = 160;
const EDGE_MARGIN = 24;

export interface WindowGeometryOptions {
  width: string;
  top: string;
  height?: string;
  maxHeight?: string;
  centre?: boolean;
  square?: boolean;
}

export function useWindowController(opts: WindowGeometryOptions) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [z, setZ] = useState(nextZIndex);
  const smallViewport = typeof window !== "undefined" && window.innerWidth <= 480;
  const [cascadeOffset] = useState(() =>
    opts.square || smallViewport ? 0 : (openWindowCount % CASCADE_MOD) * CASCADE_STEP
  );
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    openWindowCount += 1;
    return () => {
      openWindowCount -= 1;
    };
  }, []);

  const toFront = useCallback(() => {
    setZ(nextZIndex());
  }, []);

  const startDrag = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    const el = ref.current;
    if (!el || (e.target as HTMLElement).closest(".ap-tbtn")) return;

    const rect = el.getBoundingClientRect();
    const offsetX = e.clientX - rect.left;
    const offsetY = e.clientY - rect.top;
    setZ(nextZIndex());
    setPos({ left: rect.left, top: rect.top });

    const onMove = (ev: PointerEvent) => {
      const maxX = window.innerWidth - EDGE_MARGIN;
      const maxY = window.innerHeight - EDGE_MARGIN;
      setPos({
        left: Math.min(Math.max(ev.clientX - offsetX, EDGE_MARGIN - rect.width), maxX),
        top: Math.min(Math.max(ev.clientY - offsetY, 0), maxY),
      });
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      document.body.classList.remove("ap-dragging");
    };

    document.body.classList.add("ap-dragging");
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }, []);

  const startResize = useCallback((e: ReactPointerEvent<HTMLElement>, dir = "se") => {
    if (e.button !== 0) return;
    e.preventDefault();
    const el = ref.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    setZ(nextZIndex());
    setPos({ left: rect.left, top: rect.top });
    setSize({ width: rect.width, height: rect.height });

    const onMove = (ev: PointerEvent) => {
      let left = rect.left;
      let top = rect.top;
      let width = rect.width;
      let height = rect.height;

      if (dir.includes("e")) width = Math.max(MIN_WIDTH, ev.clientX - rect.left);
      if (dir.includes("s")) height = Math.max(MIN_HEIGHT, ev.clientY - rect.top);
      if (dir.includes("w")) {
        width = Math.max(MIN_WIDTH, rect.right - ev.clientX);
        left = rect.right - width;
      }
      if (dir.includes("n")) {
        height = Math.max(MIN_HEIGHT, rect.bottom - ev.clientY);
        top = rect.bottom - height;
      }
      setPos({ left, top });
      setSize({ width, height });
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      document.body.classList.remove("ap-dragging");
    };

    document.body.classList.add("ap-dragging");
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }, []);

  const geometry = (maximised: boolean, shaded: boolean): React.CSSProperties => {
    if (maximised) {
      return {
        left: 0,
        top: 0,
        transform: "none",
        width: "100%",
        height: shaded ? "auto" : "100%",
        maxHeight: shaded ? "none" : "100%",
      };
    }

    const dragged = pos !== null;
    if (!dragged && opts.centre) {
      return {
        left: "50%",
        top: "50%",
        transform: `translate(-50%, calc(-50% + ${cascadeOffset}px))`,
        width: size ? size.width : opts.width,
        height: shaded ? "auto" : size ? size.height : opts.height ?? "auto",
        maxHeight: shaded || size ? "none" : opts.maxHeight,
      };
    }

    return {
      left: dragged ? pos.left : "50%",
      top: dragged ? pos.top : `calc(${opts.top} + ${cascadeOffset}px)`,
      transform: dragged ? "none" : "translateX(-50%)",
      width: size ? size.width : opts.width,
      height: shaded ? "auto" : size ? size.height : opts.height ?? "auto",
      maxHeight: shaded || size ? "none" : opts.maxHeight,
    };
  };

  return {
    ref,
    z,
    toFront,
    startDrag,
    startResize,
    geometry,
    resized: size !== null,
  };
}

export function getElementRect(el: HTMLElement): AnchorRect {
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height };
}

export function animateWindowOpen(from: AnchorRect, to: AnchorRect, done: () => void): () => void {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    done();
    return () => {};
  }

  const overlay = document.createElement("div");
  overlay.style.cssText = "position:fixed;inset:0;z-index:9999;pointer-events:none;";
  document.body.appendChild(overlay);

  const trail: HTMLDivElement[] = [];
  const totalSteps = 11;
  const maxTrail = 3;
  const stepMs = 14;
  let step = 0;
  let finished = false;
  let stepTimer = 0;

  const cleanup = () => {
    if (finished) return;
    finished = true;
    window.clearTimeout(safety);
    window.clearTimeout(stepTimer);
    overlay.remove();
    done();
  };

  const abort = () => {
    if (finished) return;
    finished = true;
    window.clearTimeout(safety);
    window.clearTimeout(stepTimer);
    overlay.remove();
  };

  const safety = window.setTimeout(cleanup, totalSteps * stepMs + 600);

  const tick = () => {
    if (finished) return;
    if (step < totalSteps) {
      const p = step / (totalSteps - 1);
      const box = document.createElement("div");
      box.style.cssText = [
        "position:absolute",
        "box-sizing:border-box",
        "border:1px solid #8A8B96",
        "mix-blend-mode:difference",
        `left:${from.left + (to.left - from.left) * p}px`,
        `top:${from.top + (to.top - from.top) * p}px`,
        `width:${from.width + (to.width - from.width) * p}px`,
        `height:${from.height + (to.height - from.height) * p}px`,
      ].join(";");
      overlay.appendChild(box);
      trail.push(box);
      if (trail.length > maxTrail) {
        trail.shift()?.remove();
      }
      step++;
      stepTimer = window.setTimeout(tick, stepMs);
    } else {
      cleanup();
    }
  };

  tick();
  return abort;
}

const iconOffsets: Record<string, { x: number; y: number }> = {};

export function useIconDrag(onDropOnBin?: (key: string) => boolean) {
  const draggedRef = useRef(false);
  const cbRef = useRef(onDropOnBin);
  cbRef.current = onDropOnBin;

  const start = useCallback(
    (key: string) => (e: ReactPointerEvent<HTMLElement>) => {
      if (e.button !== 0) return;
      const el = e.currentTarget;
      el.dataset.iconKey = key;
      const base = iconOffsets[key] || { x: 0, y: 0 };
      const startX = e.clientX - base.x;
      const startY = e.clientY - base.y;
      draggedRef.current = false;

      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }

      const group = el.hasAttribute("data-sel")
        ? Array.from(document.querySelectorAll<HTMLElement>("[data-sel][data-icon-key]"))
            .filter((node) => node !== el)
            .map((node) => ({
              el: node,
              key: node.dataset.iconKey || "",
              base: iconOffsets[node.dataset.iconKey || ""] || { x: 0, y: 0 },
            }))
        : [];

      let current = base;
      let raf = 0;
      let lastClient = { x: e.clientX, y: e.clientY };

      const apply = (pos: { x: number; y: number }) => {
        el.style.transform = `translate(${pos.x}px, ${pos.y}px)`;
        const dx = pos.x - base.x;
        const dy = pos.y - base.y;
        for (const item of group) {
          item.el.style.transform = `translate(${item.base.x + dx}px, ${item.base.y + dy}px)`;
        }
      };

      const flush = () => {
        raf = 0;
        apply(current);
      };

      const onMove = (ev: PointerEvent) => {
        if (Math.abs(ev.clientX - e.clientX) > 6 || Math.abs(ev.clientY - e.clientY) > 6) {
          draggedRef.current = true;
        }
        lastClient = { x: ev.clientX, y: ev.clientY };
        current = { x: ev.clientX - startX, y: ev.clientY - startY };
        if (!raf) raf = requestAnimationFrame(flush);
      };

      const bounce = (ms: number) => {
        const targets = [el, ...group.map((g) => g.el)];
        targets.forEach((n) => {
          n.style.transition = "transform .22s cubic-bezier(.2,.9,.3,1)";
        });
        window.setTimeout(() => {
          targets.forEach((n) => {
            n.style.transition = "";
          });
        }, ms);
      };

      const onUp = () => {
        if (raf) cancelAnimationFrame(raf);
        if (draggedRef.current && cbRef.current) {
          const prev = el.style.pointerEvents;
          el.style.pointerEvents = "none";
          const hit = document.elementFromPoint(lastClient.x, lastClient.y);
          el.style.pointerEvents = prev;
          if (hit?.closest(".ap-bin") && cbRef.current(key)) {
            current = base;
            bounce(260);
          }
        }
        apply(current);
        iconOffsets[key] = current;
        const dx = current.x - base.x;
        const dy = current.y - base.y;
        for (const item of group) {
          iconOffsets[item.key] = { x: item.base.x + dx, y: item.base.y + dy };
        }
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        document.body.classList.remove("ap-dragging");
      };

      document.body.classList.add("ap-dragging");
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    },
    []
  );

  const attach = useCallback(
    (key: string) => (el: HTMLElement | null) => {
      if (!el) return;
      el.dataset.iconKey = key;
      const saved = iconOffsets[key];
      if (saved) {
        el.style.transform = `translate(${saved.x}px, ${saved.y}px)`;
      }
    },
    []
  );

  return {
    start,
    attach,
    dragged: () => draggedRef.current,
  };
}
