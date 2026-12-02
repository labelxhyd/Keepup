import { useEffect, useState } from "react";
import {
  useSiteData,
  type DbEssay,
  type DbEvent,
  type DbSettings,
  type DbSupply,
  type EventCategory,
  type EventStatus,
} from "../context/SiteDataContext";
import { siteConfig } from "../data/siteConfig";
import { isMobileViewport, type AnchorRect } from "../lib/windowUtils";
import { WindowFrame } from "./WindowFrame";

type AdminTab = "events" | "essays" | "supplies" | "settings";

interface SignupRow {
  id: number;
  email: string;
  created_at: string;
}

const EMPTY_EVENT: DbEvent = {
  id: "",
  code: "",
  slug: "",
  file: "",
  name: "",
  category: "projects",
  status: "open",
  date: "",
  distance: "",
  provocation: "",
  coords: "",
  summary: "",
  body: [""],
  films: [],
  space: null,
  isUpNext: false,
  sortOrder: 10,
};

const EMPTY_ESSAY: DbEssay = {
  slug: "",
  file: "",
  title: "",
  author: "",
  byline: "",
  category: "essays",
  draft: false,
  paragraphs: [""],
  sortOrder: 10,
};

const EMPTY_SUPPLY: DbSupply = {
  id: "",
  code: "",
  name: "",
  price: "£0",
  priceNum: 0,
  tag: "OPEN ISSUE",
  category: "store",
  description: "",
  sizes: ["S", "M", "L", "XL"],
  imageUrl: "",
  hoverImageUrl: "",
  gated: false,
  finisherCode: "0000",
  sortOrder: 10,
};

interface AdminWindowProps {
  anchor: AnchorRect | null;
  onClose: () => void;
}

export function AdminWindow(props: AdminWindowProps) {
  const { isAdmin, loading } = useSiteData();
  if (loading) return null;
  return isAdmin ? <AdminConsole {...props} /> : <AdminLogin {...props} />;
}

function AdminLogin({ anchor, onClose }: AdminWindowProps) {
  const { refresh } = useSiteData();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const login = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Login failed.");
      }
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
      setBusy(false);
    }
  };

  return (
    <WindowFrame
      title="KEEPUP_DB // LOGIN"
      ariaLabel="admin login"
      anchor={anchor}
      onClose={onClose}
      geometryOptions={{ width: "min(94vw, 420px)", top: "22vh", height: "240px", centre: true }}
    >
      <form
        className="text-xs space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          void login();
        }}
      >
        <label className="block">
          <span className="text-[#8A8B96] block mb-1">ADMIN PASSWORD</span>
          <input
            type="password"
            className="w-full px-2.5 py-2 text-white bg-black border border-[#6E7080] outline-none focus:border-[#4144F1]"
            autoComplete="current-password"
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <button type="submit" className="ap-act" disabled={busy || !password}>
          {busy ? "CHECKING..." : "LOG IN"}
        </button>
        {error && (
          <div role="alert" className="text-[#ff4444]">
            &gt; {error}
          </div>
        )}
      </form>
    </WindowFrame>
  );
}

function AdminConsole({ anchor, onClose }: AdminWindowProps) {
  const { events, essays, supplies, settings, dbConnected, refresh } = useSiteData();
  const [tab, setTab] = useState<AdminTab>("events");
  const [notice, setNotice] = useState<{ text: string; err?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  // Event editor state
  const [selectedEventId, setSelectedEventId] = useState<string>(events[0]?.id || "__new__");
  const [evForm, setEvForm] = useState<DbEvent>(events[0] || EMPTY_EVENT);
  const [evBodyText, setEvBodyText] = useState((events[0]?.body || []).join("\n\n"));

  // Essay editor state
  const [selectedEssaySlug, setSelectedEssaySlug] = useState<string>(essays[0]?.slug || "__new__");
  const [esForm, setEsForm] = useState<DbEssay>(essays[0] || EMPTY_ESSAY);
  const [esBodyText, setEsBodyText] = useState(
    (essays[0]?.paragraphs || [])
      .map((p) => (typeof p === "string" ? p : `[link:${p.linkText}]`))
      .join("\n\n")
  );

  // Supply editor state
  const [selectedSupplyId, setSelectedSupplyId] = useState<string>(supplies[0]?.id || "__new__");
  const [supForm, setSupForm] = useState<DbSupply>(supplies[0] || EMPTY_SUPPLY);
  const [supSizesText, setSupSizesText] = useState((supplies[0]?.sizes || ["OS"]).join(", "));

  // Settings & signups
  const [setForm, setSetForm] = useState<DbSettings>(settings);
  const [signups, setSignups] = useState<SignupRow[]>([]);

  useEffect(() => {
    setSetForm(settings);
  }, [settings]);

  useEffect(() => {
    if (tab !== "settings") return;
    void fetch("/api/signups")
      .then((r) => (r.ok ? r.json() : { signups: [] }))
      .then((d) => setSignups(Array.isArray(d.signups) ? d.signups : []))
      .catch(() => setSignups([]));
  }, [tab]);

  const logout = async () => {
    await fetch("/api/logout", { method: "POST" }).catch(() => undefined);
    await refresh();
  };

  const showNotice = (text: string, err = false) => {
    setNotice({ text, err });
    window.setTimeout(() => setNotice(null), 3500);
  };

  const selectEvent = (id: string) => {
    setSelectedEventId(id);
    if (id === "__new__") {
      setEvForm({ ...EMPTY_EVENT, sortOrder: events.length + 1 });
      setEvBodyText("");
      return;
    }
    const found = events.find((e) => e.id === id);
    if (found) {
      setEvForm(found);
      setEvBodyText(found.body.join("\n\n"));
    }
  };

  const saveEvent = async () => {
    if (!evForm.id.trim()) {
      showNotice("Event ID is required (e.g. kp7 or kp8).", true);
      return;
    }
    setBusy(true);
    try {
      const cleanId = evForm.id.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
      const body = evBodyText
        .split(/\n{2,}/)
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...evForm,
          id: cleanId,
          code: evForm.code || cleanId.toUpperCase(),
          slug: evForm.slug || cleanId,
          file: evForm.file || `${cleanId.toUpperCase()}.txt`,
          name: evForm.name || cleanId,
          body,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save event");
      await refresh();
      setSelectedEventId(data.event.id);
      setEvForm(data.event);
      showNotice(`Saved event "${data.event.code}" to SQLite (${data.event.category} / ${data.event.status}).`);
    } catch (err) {
      showNotice(err instanceof Error ? err.message : "Save failed", true);
    } finally {
      setBusy(false);
    }
  };

  const removeEvent = async () => {
    if (selectedEventId === "__new__") return;
    setBusy(true);
    try {
      const res = await fetch(`/api/events/${encodeURIComponent(selectedEventId)}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete event");
      await refresh();
      selectEvent("__new__");
      showNotice(`Deleted event "${selectedEventId}".`);
    } catch (err) {
      showNotice(err instanceof Error ? err.message : "Delete failed", true);
    } finally {
      setBusy(false);
    }
  };

  const selectEssay = (slug: string) => {
    setSelectedEssaySlug(slug);
    if (slug === "__new__") {
      setEsForm({ ...EMPTY_ESSAY, sortOrder: essays.length + 1 });
      setEsBodyText("");
      return;
    }
    const found = essays.find((e) => e.slug === slug);
    if (found) {
      setEsForm(found);
      setEsBodyText(
        found.paragraphs
          .map((p) => (typeof p === "string" ? p : `[link:${p.linkText}]`))
          .join("\n\n")
      );
    }
  };

  const saveEssay = async () => {
    if (!esForm.slug.trim()) {
      showNotice("Essay slug is required.", true);
      return;
    }
    setBusy(true);
    try {
      const cleanSlug = esForm.slug.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
      const paragraphs = esBodyText
        .split(/\n{2,}/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map((p) => {
          const m = /^\[link:(.+)\]$/.exec(p);
          return m ? { linkText: m[1], action: "ultra" as const } : p;
        });

      const res = await fetch("/api/essays", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...esForm,
          slug: cleanSlug,
          file: esForm.file || `${cleanSlug}.txt`,
          paragraphs,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save essay");
      await refresh();
      setSelectedEssaySlug(data.essay.slug);
      setEsForm(data.essay);
      showNotice(`Saved essay "${data.essay.file}" to SQLite.`);
    } catch (err) {
      showNotice(err instanceof Error ? err.message : "Save failed", true);
    } finally {
      setBusy(false);
    }
  };

  const removeEssay = async () => {
    if (selectedEssaySlug === "__new__") return;
    setBusy(true);
    try {
      const res = await fetch(`/api/essays/${encodeURIComponent(selectedEssaySlug)}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      await refresh();
      selectEssay("__new__");
      showNotice(`Deleted essay "${selectedEssaySlug}".`);
    } catch (err) {
      showNotice(err instanceof Error ? err.message : "Delete failed", true);
    } finally {
      setBusy(false);
    }
  };

  const selectSupply = (id: string) => {
    setSelectedSupplyId(id);
    if (id === "__new__") {
      setSupForm({ ...EMPTY_SUPPLY, sortOrder: supplies.length + 1 });
      setSupSizesText("S, M, L, XL");
      return;
    }
    const found = supplies.find((s) => s.id === id);
    if (found) {
      setSupForm(found);
      setSupSizesText(found.sizes.join(", "));
    }
  };

  const saveSupply = async () => {
    if (!supForm.id.trim()) {
      showNotice("Product ID is required.", true);
      return;
    }
    setBusy(true);
    try {
      const cleanId = supForm.id.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
      const sizes = supSizesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/supplies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...supForm,
          id: cleanId,
          sizes: sizes.length ? sizes : ["OS"],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save item");
      await refresh();
      setSelectedSupplyId(data.supply.id);
      setSupForm(data.supply);
      showNotice(`Saved supply item "${data.supply.name}" to SQLite.`);
    } catch (err) {
      showNotice(err instanceof Error ? err.message : "Save failed", true);
    } finally {
      setBusy(false);
    }
  };

  const removeSupply = async () => {
    if (selectedSupplyId === "__new__") return;
    setBusy(true);
    try {
      const res = await fetch(`/api/supplies/${encodeURIComponent(selectedSupplyId)}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      await refresh();
      selectSupply("__new__");
      showNotice(`Deleted item "${selectedSupplyId}".`);
    } catch (err) {
      showNotice(err instanceof Error ? err.message : "Delete failed", true);
    } finally {
      setBusy(false);
    }
  };

  const saveSettings = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(setForm),
      });
      if (!res.ok) throw new Error("Failed to save settings");
      await refresh();
      showNotice("Saved site settings to SQLite.");
    } catch (err) {
      showNotice(err instanceof Error ? err.message : "Save failed", true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <WindowFrame
      title="KEEPUP_DB // ADMIN CONSOLE (data/keepup.db)"
      ariaLabel="database admin"
      anchor={anchor}
      onClose={onClose}
      geometryOptions={{
        width: "min(96vw, 1080px)",
        top: "max(18px, env(safe-area-inset-top))",
        height: isMobileViewport() ? "calc(100dvh - 36px)" : "min(calc(100dvh - 56px), 800px)",
        centre: true,
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#22232B]">
        <div className="text-xs">
          <div className="text-[#6E7080]">{settings.systemTag} — SQLite database editor</div>
          <div className="text-white mt-0.5">
            {siteConfig.shellUser}@{siteConfig.shellHost}:~/admin${" "}
            <span className={dbConnected ? "text-[#3DDC97]" : "text-[#ff4444]"}>
              {dbConnected ? "DB CONNECTED (data/keepup.db)" : "DB OFFLINE (RUN npm run dev)"}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["events", "essays", "supplies", "settings"] as AdminTab[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`px-3 py-1 text-[11px] uppercase tracking-[0.1em] border ${
                tab === t
                  ? "border-[#4144F1] bg-[#4144F1] text-white"
                  : "border-[#22232B] text-[#8A8B96] bg-transparent hover:border-white hover:text-white"
              }`}
            >
              {t === "supplies" ? "store" : t}
            </button>
          ))}
          <button
            type="button"
            onClick={() => void logout()}
            className="px-3 py-1 text-[11px] uppercase tracking-[0.1em] border border-[#22232B] text-[#8A8B96] bg-transparent hover:border-white hover:text-white"
          >
            log out
          </button>
        </div>
      </div>

      {notice && (
        <div
          className={`mt-3 px-3 py-2 text-xs border ${
            notice.err
              ? "border-[#ff4444] text-[#ff4444] bg-[#ff444412]"
              : "border-[#3DDC97] text-[#3DDC97] bg-[#3ddc9712]"
          }`}
        >
          &gt; {notice.text}
        </div>
      )}

      {tab === "events" && (
        <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-5 mt-5">
          <div className="border border-[#22232B] p-3 bg-black/40 space-y-1.5 h-fit">
            <button
              type="button"
              onClick={() => selectEvent("__new__")}
              className={`w-full text-left px-2.5 py-2 text-xs border ${
                selectedEventId === "__new__"
                  ? "border-[#4144F1] bg-[#4144F1] text-white"
                  : "border-dashed border-[#4144F1] text-[#4144F1] hover:bg-[#4144F120]"
              }`}
            >
              + NEW EVENT
            </button>
            {events.map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => selectEvent(ev.id)}
                className={`w-full text-left px-2.5 py-2 text-xs border transition-colors ${
                  selectedEventId === ev.id
                    ? "border-white bg-white text-black"
                    : "border-[#22232B] text-white bg-transparent hover:border-[#4144F1]"
                }`}
              >
                <div className="font-bold flex justify-between">
                  <span>{ev.code}</span>
                  <span className={selectedEventId === ev.id ? "text-black/70" : "text-[#4144F1]"}>
                    {ev.category}
                  </span>
                </div>
                <div className={`truncate text-[11px] ${selectedEventId === ev.id ? "text-black/80" : "text-[#8A8B96]"}`}>
                  {ev.name} · {ev.status}
                </div>
              </button>
            ))}
          </div>

          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="block">
                <span className="text-[#8A8B96] block mb-1">ID (URL: /projects/id)</span>
                <input
                  className="ap-adm-in"
                  value={evForm.id}
                  disabled={selectedEventId !== "__new__"}
                  placeholder="e.g. kp7"
                  onChange={(e) => setEvForm({ ...evForm, id: e.target.value })}
                />
              </label>
              <label className="block">
                <span className="text-[#8A8B96] block mb-1">CODE (Display)</span>
                <input
                  className="ap-adm-in"
                  value={evForm.code}
                  placeholder="e.g. KP7"
                  onChange={(e) => setEvForm({ ...evForm, code: e.target.value })}
                />
              </label>
              <label className="block">
                <span className="text-[#8A8B96] block mb-1">SORT ORDER</span>
                <input
                  type="number"
                  className="ap-adm-in"
                  value={evForm.sortOrder}
                  onChange={(e) => setEvForm({ ...evForm, sortOrder: Number(e.target.value) })}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-[#8A8B96] block mb-1">CATEGORY / TARGET PAGE</span>
                <select
                  className="ap-adm-in"
                  value={evForm.category}
                  onChange={(e) => setEvForm({ ...evForm, category: e.target.value as EventCategory })}
                >
                  <option value="projects">projects (Projects page)</option>
                  <option value="featured">featured (Projects page · Featured tab)</option>
                  <option value="upcoming">upcoming (Projects page · Upcoming tab)</option>
                  <option value="library">library (The Library / Essays page)</option>
                  <option value="bin">bin (Recycle Bin archive)</option>
                </select>
              </label>
              <label className="block">
                <span className="text-[#8A8B96] block mb-1">VISIBILITY / STATUS</span>
                <select
                  className="ap-adm-in"
                  value={evForm.status}
                  onChange={(e) => setEvForm({ ...evForm, status: e.target.value as EventStatus })}
                >
                  <option value="open">open (clickable & full detail view)</option>
                  <option value="locked">locked (padlock + in production)</option>
                  <option value="next">next (blue up-next row)</option>
                  <option value="draft">draft (hidden from public site)</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-[#8A8B96] block mb-1">TITLE / RECORD NAME</span>
                <input
                  className="ap-adm-in"
                  value={evForm.name}
                  placeholder="e.g. midnight_relay"
                  onChange={(e) => setEvForm({ ...evForm, name: e.target.value })}
                />
              </label>
              <label className="block">
                <span className="text-[#8A8B96] block mb-1">LIST SLUG (shown in list row)</span>
                <input
                  className="ap-adm-in"
                  value={evForm.slug}
                  placeholder="e.g. midnight-relay"
                  onChange={(e) => setEvForm({ ...evForm, slug: e.target.value })}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="block">
                <span className="text-[#8A8B96] block mb-1">DATE</span>
                <input
                  className="ap-adm-in"
                  value={evForm.date}
                  placeholder="22.03.26"
                  onChange={(e) => setEvForm({ ...evForm, date: e.target.value })}
                />
              </label>
              <label className="block">
                <span className="text-[#8A8B96] block mb-1">DISTANCE / SCALE</span>
                <input
                  className="ap-adm-in"
                  value={evForm.distance}
                  placeholder="50km"
                  onChange={(e) => setEvForm({ ...evForm, distance: e.target.value })}
                />
              </label>
              <label className="block">
                <span className="text-[#8A8B96] block mb-1">COORDINATES</span>
                <input
                  className="ap-adm-in"
                  value={evForm.coords}
                  placeholder="51.5074° N, 0.1278° W"
                  onChange={(e) => setEvForm({ ...evForm, coords: e.target.value })}
                />
              </label>
            </div>

            <label className="block">
              <span className="text-[#8A8B96] block mb-1">PROVOCATION (optional)</span>
              <input
                className="ap-adm-in"
                value={evForm.provocation}
                onChange={(e) => setEvForm({ ...evForm, provocation: e.target.value })}
              />
            </label>

            <label className="flex items-center gap-2 cursor-pointer text-white">
              <input
                type="checkbox"
                checked={evForm.isUpNext}
                onChange={(e) => setEvForm({ ...evForm, isUpNext: e.target.checked })}
              />
              <span>Pin this event as the Desktop "UP NEXT" banner</span>
            </label>

            <label className="block">
              <span className="text-[#8A8B96] block mb-1">
                BODY PARAGRAPHS (separate paragraphs with a blank line; use --- for divider, @graph / @figure / @sum)
              </span>
              <textarea
                rows={8}
                className="ap-adm-in font-mono"
                value={evBodyText}
                onChange={(e) => setEvBodyText(e.target.value)}
              />
            </label>

            <div className="flex flex-wrap gap-3 pt-2">
              <button type="button" className="ap-act" disabled={busy} onClick={saveEvent}>
                {busy ? "SAVING..." : "SAVE EVENT TO DB"}
              </button>
              {selectedEventId !== "__new__" && (
                <button
                  type="button"
                  className="ap-act"
                  style={{ borderColor: "#ff4444", color: "#ff4444" }}
                  disabled={busy}
                  onClick={removeEvent}
                >
                  DELETE EVENT
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === "essays" && (
        <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-5 mt-5 text-xs">
          <div className="border border-[#22232B] p-3 bg-black/40 space-y-1.5 h-fit">
            <button
              type="button"
              onClick={() => selectEssay("__new__")}
              className={`w-full text-left px-2.5 py-2 border ${
                selectedEssaySlug === "__new__"
                  ? "border-[#4144F1] bg-[#4144F1] text-white"
                  : "border-dashed border-[#4144F1] text-[#4144F1]"
              }`}
            >
              + NEW ESSAY
            </button>
            {essays.map((es) => (
              <button
                key={es.slug}
                type="button"
                onClick={() => selectEssay(es.slug)}
                className={`w-full text-left px-2.5 py-2 border ${
                  selectedEssaySlug === es.slug
                    ? "border-white bg-white text-black"
                    : "border-[#22232B] text-white bg-transparent hover:border-[#4144F1]"
                }`}
              >
                <div className="font-bold truncate">{es.file}</div>
                <div className={selectedEssaySlug === es.slug ? "text-black/75" : "text-[#8A8B96]"}>
                  {es.author} {es.draft ? "· [DRAFT]" : ""}
                </div>
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-[#8A8B96] block mb-1">SLUG (/essays/slug)</span>
                <input
                  className="ap-adm-in"
                  value={esForm.slug}
                  disabled={selectedEssaySlug !== "__new__"}
                  onChange={(e) => setEsForm({ ...esForm, slug: e.target.value })}
                />
              </label>
              <label className="block">
                <span className="text-[#8A8B96] block mb-1">FILENAME</span>
                <input
                  className="ap-adm-in"
                  value={esForm.file}
                  placeholder="essay.txt"
                  onChange={(e) => setEsForm({ ...esForm, file: e.target.value })}
                />
              </label>
              <label className="block">
                <span className="text-[#8A8B96] block mb-1">TITLE</span>
                <input
                  className="ap-adm-in"
                  value={esForm.title || ""}
                  onChange={(e) => setEsForm({ ...esForm, title: e.target.value })}
                />
              </label>
              <label className="block">
                <span className="text-[#8A8B96] block mb-1">AUTHOR</span>
                <input
                  className="ap-adm-in"
                  value={esForm.author}
                  onChange={(e) => setEsForm({ ...esForm, author: e.target.value })}
                />
              </label>
            </div>
            <label className="flex items-center gap-2 cursor-pointer text-white">
              <input
                type="checkbox"
                checked={Boolean(esForm.draft)}
                onChange={(e) => setEsForm({ ...esForm, draft: e.target.checked })}
              />
              <span>Draft (hidden from Library list)</span>
            </label>
            <label className="block">
              <span className="text-[#8A8B96] block mb-1">PARAGRAPHS (blank line between paragraphs)</span>
              <textarea
                rows={8}
                className="ap-adm-in"
                value={esBodyText}
                onChange={(e) => setEsBodyText(e.target.value)}
              />
            </label>
            <div className="flex gap-3">
              <button type="button" className="ap-act" disabled={busy} onClick={saveEssay}>
                {busy ? "SAVING..." : "SAVE ESSAY TO DB"}
              </button>
              {selectedEssaySlug !== "__new__" && (
                <button
                  type="button"
                  className="ap-act"
                  style={{ borderColor: "#ff4444", color: "#ff4444" }}
                  disabled={busy}
                  onClick={removeEssay}
                >
                  DELETE ESSAY
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === "supplies" && (
        <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-5 mt-5 text-xs">
          <div className="border border-[#22232B] p-3 bg-black/40 space-y-1.5 h-fit">
            <button
              type="button"
              onClick={() => selectSupply("__new__")}
              className={`w-full text-left px-2.5 py-2 border ${
                selectedSupplyId === "__new__"
                  ? "border-[#4144F1] bg-[#4144F1] text-white"
                  : "border-dashed border-[#4144F1] text-[#4144F1]"
              }`}
            >
              + NEW ITEM
            </button>
            {supplies.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => selectSupply(s.id)}
                className={`w-full text-left px-2.5 py-2 border ${
                  selectedSupplyId === s.id
                    ? "border-white bg-white text-black"
                    : "border-[#22232B] text-white bg-transparent hover:border-[#4144F1]"
                }`}
              >
                <div className="font-bold truncate">{s.name}</div>
                <div className={selectedSupplyId === s.id ? "text-black/75" : "text-[#8A8B96]"}>
                  {s.code} · {s.price}
                </div>
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="block">
                <span className="text-[#8A8B96] block mb-1">ID</span>
                <input
                  className="ap-adm-in"
                  value={supForm.id}
                  disabled={selectedSupplyId !== "__new__"}
                  onChange={(e) => setSupForm({ ...supForm, id: e.target.value })}
                />
              </label>
              <label className="block">
                <span className="text-[#8A8B96] block mb-1">CODE</span>
                <input
                  className="ap-adm-in"
                  value={supForm.code}
                  onChange={(e) => setSupForm({ ...supForm, code: e.target.value })}
                />
              </label>
              <label className="block">
                <span className="text-[#8A8B96] block mb-1">TAG</span>
                <input
                  className="ap-adm-in"
                  value={supForm.tag}
                  onChange={(e) => setSupForm({ ...supForm, tag: e.target.value })}
                />
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="block sm:col-span-2">
                <span className="text-[#8A8B96] block mb-1">PRODUCT NAME</span>
                <input
                  className="ap-adm-in"
                  value={supForm.name}
                  onChange={(e) => setSupForm({ ...supForm, name: e.target.value })}
                />
              </label>
              <label className="block">
                <span className="text-[#8A8B96] block mb-1">PRICE LABEL / NUMBER</span>
                <div className="flex gap-2">
                  <input
                    className="ap-adm-in"
                    value={supForm.price}
                    onChange={(e) => setSupForm({ ...supForm, price: e.target.value })}
                  />
                  <input
                    type="number"
                    className="ap-adm-in w-20"
                    value={supForm.priceNum}
                    onChange={(e) => setSupForm({ ...supForm, priceNum: Number(e.target.value) })}
                  />
                </div>
              </label>
            </div>
            <label className="block">
              <span className="text-[#8A8B96] block mb-1">SIZES (comma-separated)</span>
              <input
                className="ap-adm-in"
                value={supSizesText}
                onChange={(e) => setSupSizesText(e.target.value)}
              />
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-[#8A8B96] block mb-1">IMAGE 1 URL (Default)</span>
                <input
                  className="ap-adm-in"
                  value={supForm.imageUrl || ""}
                  placeholder="/assets/products/..."
                  onChange={(e) => setSupForm({ ...supForm, imageUrl: e.target.value })}
                />
              </label>
              <label className="block">
                <span className="text-[#8A8B96] block mb-1">IMAGE 2 URL (Mouse Over)</span>
                <input
                  className="ap-adm-in"
                  value={supForm.hoverImageUrl || ""}
                  placeholder="/assets/products/...-alt.jpg"
                  onChange={(e) => setSupForm({ ...supForm, hoverImageUrl: e.target.value })}
                />
              </label>
            </div>
            <label className="block">
              <span className="text-[#8A8B96] block mb-1">DESCRIPTION</span>
              <textarea
                rows={3}
                className="ap-adm-in"
                value={supForm.description}
                onChange={(e) => setSupForm({ ...supForm, description: e.target.value })}
              />
            </label>
            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer text-white">
                <input
                  type="checkbox"
                  checked={Boolean(supForm.gated)}
                  onChange={(e) => setSupForm({ ...supForm, gated: e.target.checked })}
                />
                <span>Require finisher code</span>
              </label>
              {supForm.gated && (
                <input
                  className="ap-adm-in w-32"
                  placeholder="Code"
                  value={supForm.finisherCode || "0000"}
                  onChange={(e) => setSupForm({ ...supForm, finisherCode: e.target.value })}
                />
              )}
            </div>
            <div className="flex gap-3">
              <button type="button" className="ap-act" disabled={busy} onClick={saveSupply}>
                {busy ? "SAVING..." : "SAVE ITEM TO DB"}
              </button>
              {selectedSupplyId !== "__new__" && (
                <button
                  type="button"
                  className="ap-act"
                  style={{ borderColor: "#ff4444", color: "#ff4444" }}
                  disabled={busy}
                  onClick={removeSupply}
                >
                  DELETE ITEM
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === "settings" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-5 text-xs">
          <div className="space-y-3">
            <div className="text-[#4144F1] uppercase tracking-[0.12em]">SITE SETTINGS</div>
            <label className="block">
              <span className="text-[#8A8B96] block mb-1">BRAND NAME</span>
              <input
                className="ap-adm-in"
                value={setForm.brandName}
                onChange={(e) => setSetForm({ ...setForm, brandName: e.target.value })}
              />
            </label>
            <label className="block">
              <span className="text-[#8A8B96] block mb-1">SYSTEM TAG</span>
              <input
                className="ap-adm-in"
                value={setForm.systemTag}
                onChange={(e) => setSetForm({ ...setForm, systemTag: e.target.value })}
              />
            </label>
            <label className="block">
              <span className="text-[#8A8B96] block mb-1">SOCIAL HANDLE</span>
              <input
                className="ap-adm-in"
                value={setForm.handle}
                onChange={(e) => setSetForm({ ...setForm, handle: e.target.value })}
              />
            </label>
            <label className="block">
              <span className="text-[#8A8B96] block mb-1">SOCIAL URL</span>
              <input
                className="ap-adm-in"
                value={setForm.instagramUrl}
                onChange={(e) => setSetForm({ ...setForm, instagramUrl: e.target.value })}
              />
            </label>
            <label className="block">
              <span className="text-[#8A8B96] block mb-1">FOOTER TEXT</span>
              <input
                className="ap-adm-in"
                value={setForm.footerText}
                onChange={(e) => setSetForm({ ...setForm, footerText: e.target.value })}
              />
            </label>
            <label className="block">
              <span className="text-[#8A8B96] block mb-1">STORE TAGLINE</span>
              <input
                className="ap-adm-in"
                value={setForm.supplyTagline}
                onChange={(e) => setSetForm({ ...setForm, supplyTagline: e.target.value })}
              />
            </label>
            <button type="button" className="ap-act" disabled={busy} onClick={saveSettings}>
              {busy ? "SAVING..." : "SAVE SETTINGS"}
            </button>
          </div>

          <div>
            <div className="text-[#4144F1] uppercase tracking-[0.12em] mb-3">
              EMAIL SIGNUPS IN SQLITE ({signups.length})
            </div>
            <div className="border border-[#22232B] bg-black/50 p-3 max-h-[340px] overflow-y-auto space-y-2">
              {signups.length === 0 ? (
                <div className="text-[#6E7080]">No signups recorded yet.</div>
              ) : (
                signups.map((s) => (
                  <div key={s.id} className="flex justify-between gap-2 border-b border-[#22232B] pb-1.5">
                    <span className="text-white">{s.email}</span>
                    <span className="text-[#6E7080]">{s.created_at.slice(0, 10)}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`
        .ap-adm-in {
          width: 100%;
          background: rgba(0,0,0,0.65);
          border: 1px solid #22232B;
          color: #fff;
          padding: 7px 9px;
          font-family: inherit;
          font-size: 12px;
          outline: none;
        }
        .ap-adm-in:focus { border-color: #4144F1; }
        .ap-adm-in:disabled { opacity: 0.55; }
      `}</style>
    </WindowFrame>
  );
}
