import { useEffect, useRef, useState } from "react";

const DISCS_KEY = "ap_discs";
const REGISTERED_KEY = "ap_run";
const EMAIL_KEY = "ap_registered_email";

function isAlreadyRegistered(): boolean {
  try {
    if (localStorage.getItem(REGISTERED_KEY) === "1") return true;
    const raw = JSON.parse(localStorage.getItem(DISCS_KEY) || "[]");
    return Array.isArray(raw) && raw.includes("education");
  } catch {
    return false;
  }
}

export function InlineEmailCapture({ onDone }: { onDone?: () => void }) {
  const [already] = useState(isAlreadyRegistered);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [msg, setMsg] = useState({ text: "", cls: "" });
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  if (already) return null;

  const typeLines = (lines: string[], cls: string, after: () => void) => {
    setMsg({ text: "", cls });
    let r = 0;
    let c = 0;
    let acc = "";

    const step = () => {
      if (r >= lines.length) {
        after();
        return;
      }
      if (c < lines[r].length) {
        acc += lines[r][c++];
        setMsg({ text: acc, cls });
        timers.current.push(window.setTimeout(step, 24));
        return;
      }
      r++;
      c = 0;
      if (r < lines.length) {
        acc += "\n";
        setMsg({ text: acc, cls });
        timers.current.push(window.setTimeout(step, 420));
      } else {
        step();
      }
    };
    step();
  };

  const submit = () => {
    const email = value.trim();
    if (busy || done) return;
    if (!email) {
      setMsg({ text: "> no address entered.", cls: "bad" });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setMsg({ text: "> that is not an address.", cls: "bad" });
      return;
    }

    setBusy(true);
    setMsg({ text: "> processing", cls: "wait" });

    void (async () => {
      let dup = false;
      try {
        const res = await fetch("/api/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        if (res.ok) {
          const data = await res.json();
          dup = Boolean(data.duplicate);
        } else {
          throw new Error("fallback");
        }
      } catch {
        try {
          const prev = localStorage.getItem(EMAIL_KEY);
          if (prev && prev.toUpperCase() === email.toUpperCase()) dup = true;
        } catch {
          // ignore
        }
      }
      try {
        localStorage.setItem(EMAIL_KEY, email.toUpperCase());
      } catch {
        // ignore
      }

      timers.current.push(
        window.setTimeout(() => {
          setBusy(false);
          setDone(true);

          const lines = dup
            ? ["> you are already registered.", "> stay tuned for broadcasts."]
            : ["> you are now in the system.", "> expect an email."];
          lines.push("> while you wait, here is an_education.");

          typeLines(lines, dup ? "wait" : "ok", () => {
            onDone?.();
            window.postMessage({ type: "arc_earn", what: "education" }, "*");
          });
        }, 350)
      );
    })();
  };

  return (
    <div className="ap-cap">
      <div className="ap-cap-l">:~ for an education: enter email</div>
      <form
        className={`ap-cap-f${done ? " done" : ""}`}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <input
          type="email"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="you@somewhere.com"
          autoComplete="email"
          autoCapitalize="off"
          spellCheck={false}
          disabled={done}
          aria-label="email"
        />
        <button type="submit" disabled={busy || done}>
          enter
        </button>
      </form>
      <div className={`ap-cap-m ${msg.cls}`} role="status">
        {msg.text}
      </div>

      <style>{`
        .ap-cap {
          margin-top: 26px;
          padding-top: 18px;
          border-top: 1px solid #22232B;
          font-size: 13px;
          line-height: 1.6;
        }
        .ap-cap-l { color: #8A8B96; letter-spacing: .04em; }
        .ap-cap-f { display: flex; gap: 8px; margin-top: 8px; flex-wrap: wrap; }
        .ap-cap-f input {
          flex: 1 1 200px;
          min-width: 0;
          background: transparent;
          border: 1px solid #4144F1;
          color: #fff;
          font: inherit;
          letter-spacing: .04em;
          padding: 8px 10px;
          outline: none;
        }
        .ap-cap-f input::placeholder { color: #3A3B45; }
        .ap-cap-f input:focus-visible { box-shadow: 0 0 0 1px #4144F1; }
        .ap-cap-f button {
          background: transparent;
          border: 1px solid #22232B;
          color: #fff;
          font: inherit;
          text-transform: uppercase;
          letter-spacing: .1em;
          padding: 8px 14px;
        }
        .ap-cap-f button:hover:not(:disabled),
        .ap-cap-f button:focus-visible { border-color: #4144F1; outline: none; }
        .ap-cap-f button:disabled { opacity: .5; }
        .ap-cap-f.done input { border-color: #4144F1; color: #6E7080; }
        .ap-cap-m {
          color: #8A8B96;
          margin-top: 8px;
          min-height: 1.4em;
          white-space: pre-line;
        }
        .ap-cap-m.bad { color: #ff4444; }
        .ap-cap-m.ok { color: #4144F1; }
        .ap-cap-m.wait { color: #8A8B96; }
      `}</style>
    </div>
  );
}
