import { useCallback, useEffect, useRef, useState } from "react";
import { siteConfig } from "../data/siteConfig";
import { WindowFrame } from "./WindowFrame";

const PHASES = ["THE COME UP", "THE FRACTURE", "EGO DEATH", "THE RESURRECTION"];

export function TreadmillGameWindow({ onClose }: { onClose: () => void }) {
  const [loaded, setLoaded] = useState(false);
  const [wordIdx, setWordIdx] = useState(0);
  const [running, setRunning] = useState(false);
  const [distance, setDistance] = useState(0);
  const [spm, setSpm] = useState(0);
  const [hp, setHp] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strideRef = useRef(0);
  const lastTapRef = useRef(0);
  const speedRef = useRef(0);
  const distRef = useRef(0);

  const bootWords = [
    "loading",
    "keepupprojecting",
    "indoctrinating",
    "rendering",
    "rebelling",
    "de-brainwashing",
  ];

  useEffect(() => {
    const t = window.setTimeout(() => setLoaded(true), 1600);
    const w = window.setInterval(() => setWordIdx((i) => (i + 1) % bootWords.length), 320);
    return () => {
      window.clearTimeout(t);
      window.clearInterval(w);
    };
  }, []);

  const triggerStride = useCallback(() => {
    if (!loaded) return;
    if (!running) setRunning(true);
    const now = performance.now();
    const dt = now - lastTapRef.current;
    lastTapRef.current = now;
    const instant = dt > 40 ? Math.min(240, 60000 / dt) : 180;
    speedRef.current = Math.min(18, speedRef.current + 3.2);
    strideRef.current = 1 - strideRef.current;
    setSpm(Math.round(instant));
  }, [loaded, running]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.key === "ArrowRight") {
        e.preventDefault();
        triggerStride();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [triggerStride]);

  useEffect(() => {
    if (!loaded) return;
    let raf = 0;
    let last = performance.now();
    let beltOffset = 0;

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      speedRef.current = Math.max(0, speedRef.current - dt * 5.2);
      distRef.current += speedRef.current * dt * 4.5;
      beltOffset = (beltOffset + speedRef.current * 4) % 24;

      setDistance(Math.round(distRef.current));
      setHp(Math.round(speedRef.current * 18) / 100);
      if (speedRef.current < 0.2) setSpm((s) => Math.max(0, Math.round(s * 0.9)));

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          ctx.fillStyle = "#000";
          ctx.fillRect(0, 0, w, h);

          // Perspective factory grid
          ctx.strokeStyle = "#1d1e2b";
          ctx.lineWidth = 1;
          for (let x = 0; x < w; x += 36) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(w / 2 + (x - w / 2) * 0.45, h * 0.56);
            ctx.stroke();
          }

          // Treadmill belt
          const beltY = h * 0.72;
          ctx.strokeStyle = "#4144F1";
          ctx.lineWidth = 2;
          ctx.strokeRect(w * 0.22, beltY, w * 0.56, 18);
          for (let x = w * 0.22 + beltOffset; x < w * 0.78; x += 24) {
            ctx.beginPath();
            ctx.moveTo(x, beltY);
            ctx.lineTo(x, beltY + 18);
            ctx.stroke();
          }

          // Console rail
          ctx.strokeStyle = "#fff";
          ctx.beginPath();
          ctx.moveTo(w * 0.72, beltY);
          ctx.lineTo(w * 0.75, beltY - 68);
          ctx.lineTo(w * 0.68, beltY - 68);
          ctx.stroke();

          // Pixel runner silhouette
          const cx = w * 0.48;
          const bob = speedRef.current > 0.5 ? Math.sin(now * 0.02) * 3 : 0;
          const gy = beltY - 46 + bob;
          ctx.fillStyle = "#fff";
          ctx.fillRect(cx - 5, gy - 14, 10, 10);
          ctx.fillRect(cx - 4, gy - 4, 8, 22);
          if (strideRef.current === 0) {
            ctx.fillRect(cx - 10, gy + 18, 6, 22);
            ctx.fillRect(cx + 4, gy + 16, 6, 18);
          } else {
            ctx.fillRect(cx - 2, gy + 18, 6, 18);
            ctx.fillRect(cx + 6, gy + 14, 6, 22);
          }

          // Scanlines
          ctx.fillStyle = "rgba(0,0,0,0.28)";
          for (let y = 0; y < h; y += 3) {
            ctx.fillRect(0, y, w, 1);
          }
        }
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [loaded]);

  const phaseName = PHASES[Math.min(PHASES.length - 1, Math.floor(distance / 250))];

  return (
    <WindowFrame
      title={siteConfig.bin.simulationLabel}
      ariaLabel={siteConfig.bin.simulationLabel}
      onClose={onClose}
      noBodyWrapper
      geometryOptions={{
        width: "min(96vw, 940px)",
        top: "max(22px, env(safe-area-inset-top))",
        height: "min(calc(100dvh - 60px), 660px)",
        centre: true,
      }}
    >
      {!loaded ? (
        <div className="flex-1 flex flex-col items-center justify-center bg-[#0e0e11] p-6 text-center">
          <div className="text-xs text-[#6E7080]">{siteConfig.systemTag} — fd0</div>
          <div className="text-xs text-white mt-1">
            {siteConfig.shellUser}@{siteConfig.shellHost}:~/.bin$ ./{siteConfig.bin.simulationLabel}
            <span className="ap-cursor" aria-hidden="true" />
          </div>
          <div className="mt-5 text-[11px] uppercase tracking-[0.14em] text-[#4144F1]">
            {bootWords[wordIdx]}...
          </div>
        </div>
      ) : (
        <div
          className="flex-1 bg-black flex flex-col justify-between p-4 select-none"
          onPointerDown={triggerStride}
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#22232B] pb-3 text-xs">
            <div className="text-[#4144F1] tracking-[0.12em]">
              PHASE: <span className="text-white">{phaseName}</span>
            </div>
            <div className="flex gap-5 text-[#8A8B96] tabular-nums">
              <span>DIST: <strong className="text-white">{distance}M</strong></span>
              <span>CADENCE: <strong className="text-white">{spm} SPM</strong></span>
              <span>OUTPUT: <strong className="text-[#4144F1]">{hp.toFixed(2)} HP</strong></span>
            </div>
          </div>

          <div className="flex-1 flex items-center justify-center min-h-0 py-3">
            <canvas
              ref={canvasRef}
              width={640}
              height={340}
              className="w-full h-full max-w-[760px] object-contain border border-[#22232B]"
            />
          </div>

          <div className="flex items-center justify-between border-t border-[#22232B] pt-3 text-[11px] text-[#6E7080]">
            <span>PRESS [SPACE] OR TAP TO DRIVE BELT</span>
            <button
              type="button"
              className="ap-act"
              onClick={(e) => {
                e.stopPropagation();
                triggerStride();
              }}
            >
              STRIDE
            </button>
          </div>
        </div>
      )}
    </WindowFrame>
  );
}
