import { useState } from "react";
import { useSiteData, type DbSupply } from "../context/SiteDataContext";
import { siteConfig } from "../data/siteConfig";
import type { AnchorRect } from "../lib/windowUtils";
import { FooterMark, PadlockSvg } from "./DesktopIcons";
import { WindowFrame } from "./WindowFrame";

interface CartLine {
  id: string;
  name: string;
  size: string;
  priceNum: number;
  qty: number;
}

export function SupplyWindow({
  anchor,
  onClose,
}: {
  anchor: AnchorRect | null;
  onClose: () => void;
}) {
  const { supplies, settings } = useSiteData();
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [unlockedIds, setUnlockedIds] = useState<Record<string, boolean>>({});
  const [gateId, setGateId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [bag, setBag] = useState<CartLine[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [checkoutDone, setCheckoutDone] = useState(false);

  const totalCount = bag.reduce((s, x) => s + x.qty, 0);
  const totalPrice = bag.reduce((s, x) => s + x.qty * x.priceNum, 0);

  const addToBag = (item: DbSupply) => {
    if (item.gated && !unlockedIds[item.id]) {
      setGateId(item.id);
      setCode("");
      setCodeError("");
      return;
    }
    const size = selectedSizes[item.id] || item.sizes[0];
    setBag((prev) => {
      const idx = prev.findIndex((x) => x.id === item.id && x.size === size);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + 1 };
        return copy;
      }
      return [...prev, { id: item.id, name: item.name, size, priceNum: item.priceNum, qty: 1 }];
    });
    setCheckoutDone(false);
  };

  const tryFinisherCode = (item: DbSupply) => {
    if (code === (item.finisherCode || "0000")) {
      setUnlockedIds((prev) => ({ ...prev, [item.id]: true }));
      setGateId(null);
      setCodeError("");
    } else {
      setCodeError("> invalid finisher code.");
    }
  };

  return (
    <WindowFrame
      ariaLabel="store"
      anchor={anchor}
      onClose={onClose}
      geometryOptions={{
        width: "min(94vw, 1120px)",
        top: "max(22px, env(safe-area-inset-top))",
        height: "min(calc(100dvh - 90px), 780px)",
        centre: true,
      }}
    >
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#22232B]">
        <div>
          <div className="text-xs text-[#6E7080]">{settings.systemTag} — store</div>
          <div className="text-sm text-white mt-1">
            <span className="text-[#8A8B96]">{siteConfig.shellUser}@{siteConfig.shellHost}:/store</span>$ ls
            <span className="ap-cursor" aria-hidden="true" />
          </div>
          <p className="text-xs text-[#8A8B96] mt-2 tracking-[0.06em]">{settings.supplyTagline}</p>
        </div>

        <button
          type="button"
          className="ap-act"
          onClick={() => setBagOpen((v) => !v)}
        >
          BAG [{totalCount}] {totalCount > 0 ? `· £${totalPrice}` : ""}
        </button>
      </div>

      {bagOpen && (
        <div className="mt-4 p-4 border border-[#4144F1] bg-black/70">
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.12em] text-[#4144F1] mb-3">
            <span>STORE BAG</span>
            <button
              type="button"
              className="text-[#8A8B96] hover:text-white bg-transparent border-0"
              onClick={() => setBagOpen(false)}
            >
              [HIDE]
            </button>
          </div>
          {bag.length === 0 ? (
            <div className="text-xs text-[#6E7080]">Bag is empty.</div>
          ) : (
            <div className="space-y-2 text-xs">
              {bag.map((line) => (
                <div key={`${line.id}-${line.size}`} className="flex items-center justify-between gap-3">
                  <span className="text-white">
                    {line.name} ({line.size}) × {line.qty}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-[#8A8B96]">£{line.priceNum * line.qty}</span>
                    <button
                      type="button"
                      className="text-[#ff4444] bg-transparent border-0"
                      onClick={() =>
                        setBag((prev) =>
                          prev.filter((x) => !(x.id === line.id && x.size === line.size))
                        )
                      }
                    >
                      remove
                    </button>
                  </div>
                </div>
              ))}
              <div className="pt-3 mt-3 border-t border-[#22232B] flex items-center justify-between">
                <span className="text-white font-bold">TOTAL: £{totalPrice}</span>
                <button
                  type="button"
                  className="ap-act"
                  onClick={() => {
                    setCheckoutDone(true);
                  }}
                >
                  PROCEED TO CHECKOUT
                </button>
              </div>
            </div>
          )}
          {checkoutDone && (
            <div className="mt-3 text-xs text-[#3DDC97]">
              &gt; checkout is not open yet. no order was placed and nothing was charged.
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
        {supplies.map((item) => {
          const isLocked = Boolean(item.gated && !unlockedIds[item.id]);
          const chosen = selectedSizes[item.id] || item.sizes[0];
          const hasAlt = Boolean(item.hoverImageUrl && item.hoverImageUrl !== item.imageUrl);
          return (
            <div
              key={item.id}
              className="group border border-[#22232B] bg-black/50 p-4 flex flex-col justify-between gap-4 hover:border-[#4144F1] transition-colors"
            >
              <div>
                <div className="aspect-[4/3] border border-[#22232B] bg-[#070709] mb-4 flex flex-col items-center justify-center text-center relative overflow-hidden">
                  {item.imageUrl ? (
                    <>
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className={`w-full h-full object-cover transition-opacity duration-300 ${
                          hasAlt ? "group-hover:opacity-0" : ""
                        }`}
                        loading="lazy"
                      />
                      {hasAlt && (
                        <img
                          src={item.hoverImageUrl}
                          alt={`${item.name} alternate view`}
                          className="absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                          loading="lazy"
                        />
                      )}
                      <span className="absolute top-2 left-2 px-1.5 py-0.5 text-[10px] tracking-[0.14em] bg-black/80 border border-[#22232B] text-[#4144F1]">
                        {item.code} // {item.tag}
                      </span>
                      {hasAlt && (
                        <span className="absolute bottom-2 right-2 px-1.5 py-0.5 text-[10px] tracking-[0.12em] bg-black/80 border border-[#22232B] text-[#8A8B96]">
                          <span className="group-hover:hidden">01/02</span>
                          <span className="hidden group-hover:inline text-[#4144F1]">02/02</span>
                        </span>
                      )}
                    </>
                  ) : (
                    <>
                      <div
                        className="absolute inset-0 opacity-20 pointer-events-none"
                        style={{
                          backgroundImage:
                            "radial-gradient(circle, #4144F1 1px, transparent 1px)",
                          backgroundSize: "10px 10px",
                        }}
                      />
                      <span className="text-[10px] tracking-[0.16em] text-[#4144F1] mb-2 relative px-4">
                        {item.code} // {item.tag}
                      </span>
                      <span
                        className="text-2xl tracking-[0.06em] text-white relative px-4"
                        style={{ fontFamily: "var(--ap-font-display)" }}
                      >
                        {item.name}
                      </span>
                    </>
                  )}
                </div>

                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-sm font-bold text-white tracking-[0.04em]">{item.name}</h2>
                  <span className="text-sm text-[#4144F1] font-bold">{item.price}</span>
                </div>
                <p className="text-xs text-[#8A8B96] mt-2 leading-relaxed">{item.description}</p>
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {item.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSizes((p) => ({ ...p, [item.id]: sz }))}
                      className={`px-2 py-0.5 text-[11px] border ${
                        chosen === sz
                          ? "border-[#4144F1] bg-[#4144F1] text-white"
                          : "border-[#22232B] text-[#8A8B96] bg-transparent hover:border-white"
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>

                {gateId === item.id && isLocked ? (
                  <form
                    className="flex gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      tryFinisherCode(item);
                    }}
                  >
                    <input
                      type="password"
                      placeholder="FINISHER CODE"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      className="flex-1 min-w-0 bg-black border border-[#4144F1] text-white text-xs px-2 py-1.5 outline-none"
                    />
                    <button type="submit" className="ap-act">
                      OK
                    </button>
                  </form>
                ) : (
                  <button type="button" className="ap-act w-full text-center" onClick={() => addToBag(item)}>
                    {isLocked ? (
                      <span className="inline-flex items-center gap-1.5">
                        <PadlockSvg /> ENTER FINISHER CODE
                      </span>
                    ) : (
                      `ADD TO BAG — ${chosen}`
                    )}
                  </button>
                )}
                {gateId === item.id && codeError && (
                  <div className="text-[11px] text-[#ff4444]">{codeError}</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <FooterMark />
    </WindowFrame>
  );
}
