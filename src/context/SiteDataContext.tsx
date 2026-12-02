import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { ESSAYS, type EssayEntry } from "../data/essays";
import { PROJECT_RECORDS } from "../data/projects";
import { siteConfig } from "../data/siteConfig";
import { SUPPLY_PRODUCTS, SUPPLY_TAGLINE, type SupplyProduct } from "../data/store";

export type EventCategory = "projects" | "featured" | "upcoming" | "library" | "bin";
export type EventStatus = "open" | "locked" | "next" | "draft";

export interface DbEvent {
  id: string;
  code: string;
  slug: string;
  file: string;
  name: string;
  category: EventCategory;
  status: EventStatus;
  date: string;
  distance: string;
  provocation: string;
  coords: string;
  summary: string;
  body: string[];
  films: { src: string; name: string; caption?: string }[];
  space: { title: string; subtitle: string; summary: string } | null;
  isUpNext: boolean;
  sortOrder: number;
  updatedAt?: string;
}

export interface DbEssay extends EssayEntry {
  category?: string;
  sortOrder?: number;
  updatedAt?: string;
}

export interface DbSupply extends SupplyProduct {
  category?: string;
  sortOrder?: number;
  updatedAt?: string;
}

export interface DbSettings {
  brandName: string;
  handle: string;
  instagramUrl: string;
  systemTag: string;
  footerText: string;
  supplyTagline: string;
}

interface SiteDataContextValue {
  events: DbEvent[];
  essays: DbEssay[];
  supplies: DbSupply[];
  settings: DbSettings;
  dbConnected: boolean;
  isAdmin: boolean;
  loading: boolean;
  refresh: () => Promise<void>;
}

const DEFAULT_EVENTS: DbEvent[] = Object.entries(PROJECT_RECORDS).map(([id, rec], idx) => ({
  id,
  code: id.toUpperCase(),
  slug: rec.name.replace(/_/g, "-"),
  file: rec.file,
  name: rec.name,
  category: "projects",
  status: id === "kp4" ? "locked" : "open",
  date: rec.date,
  distance: rec.distance,
  provocation: rec.provocation || "",
  coords: rec.coords || "",
  summary: "",
  body: rec.body,
  films: rec.films || [],
  space: rec.space || null,
  isUpNext: false,
  sortOrder: idx + 1,
}));

const DEFAULT_SETTINGS: DbSettings = {
  brandName: siteConfig.brandName,
  handle: siteConfig.handle,
  instagramUrl: siteConfig.instagramUrl,
  systemTag: siteConfig.systemTag,
  footerText: siteConfig.footerText,
  supplyTagline: SUPPLY_TAGLINE,
};

const SiteDataContext = createContext<SiteDataContextValue>({
  events: DEFAULT_EVENTS,
  essays: ESSAYS,
  supplies: SUPPLY_PRODUCTS,
  settings: DEFAULT_SETTINGS,
  dbConnected: false,
  isAdmin: false,
  loading: false,
  refresh: async () => {},
});

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<DbEvent[]>(DEFAULT_EVENTS);
  const [essays, setEssays] = useState<DbEssay[]>(ESSAYS);
  const [supplies, setSupplies] = useState<DbSupply[]>(SUPPLY_PRODUCTS);
  const [settings, setSettings] = useState<DbSettings>(DEFAULT_SETTINGS);
  const [dbConnected, setDbConnected] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/content", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load DB content");
      const data = await res.json();
      if (Array.isArray(data.events)) setEvents(data.events);
      if (Array.isArray(data.essays)) setEssays(data.essays);
      if (Array.isArray(data.supplies)) setSupplies(data.supplies);
      if (data.settings && typeof data.settings === "object") {
        setSettings((prev) => ({ ...prev, ...data.settings }));
      }
      setIsAdmin(Boolean(data.admin));
      setDbConnected(true);
    } catch {
      setDbConnected(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <SiteDataContext.Provider
      value={{ events, essays, supplies, settings, dbConnected, isAdmin, loading, refresh }}
    >
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  return useContext(SiteDataContext);
}
