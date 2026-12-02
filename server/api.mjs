import { adminEnabled, checkPassword, isAdmin, setSession, tooMany } from "./auth.mjs";
import {
  addEmailSignup,
  deleteEssay,
  deleteEvent,
  deleteSupply,
  getAllContent,
  getSignups,
  updateSettings,
  upsertEssay,
  upsertEvent,
  upsertSupply,
} from "./db.mjs";

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.setEncoding("utf8");
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 2_000_000) {
        reject(new Error("Payload too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      if (!body.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(data));
}

// Visitors never receive drafts; the admin sees everything.
function visibleContent(admin) {
  const content = getAllContent();
  if (admin) return content;
  return {
    ...content,
    events: content.events.filter((e) => e.status !== "draft"),
    essays: content.essays.filter((e) => !e.draft),
  };
}

export async function handleApiRequest(req, res) {
  const pathname = (req.url || "/").split("?")[0].replace(/\/+$/, "");
  const method = (req.method || "GET").toUpperCase();

  try {
    const admin = isAdmin(req);

    if (pathname === "/api/content" && method === "GET") {
      return sendJson(res, 200, { ...visibleContent(admin), admin });
    }

    if (pathname === "/api/signup" && method === "POST") {
      if (tooMany(req, "signup", 20)) return sendJson(res, 429, { error: "Too many attempts. Try again later." });
      const body = await readJsonBody(req);
      return sendJson(res, 200, addEmailSignup(body.email));
    }

    if (pathname === "/api/login" && method === "POST") {
      if (!adminEnabled()) return sendJson(res, 503, { error: "Admin is off. Set ADMIN_PASSWORD on the server." });
      if (tooMany(req, "login", 10)) return sendJson(res, 429, { error: "Too many attempts. Wait 15 minutes." });
      const body = await readJsonBody(req);
      if (!checkPassword(body.password)) return sendJson(res, 401, { error: "Wrong password." });
      setSession(req, res, true);
      return sendJson(res, 200, { ok: true });
    }
    if (pathname === "/api/logout" && method === "POST") {
      setSession(req, res, false);
      return sendJson(res, 200, { ok: true });
    }

    // Everything below reads private data or changes the site.
    if (!admin) return sendJson(res, 401, { error: "Log in at /admin first." });

    if (pathname === "/api/events" && method === "GET") {
      return sendJson(res, 200, { events: getAllContent().events });
    }
    if (pathname === "/api/events" && method === "POST") {
      const body = await readJsonBody(req);
      return sendJson(res, 200, { event: upsertEvent(body) });
    }
    const evMatch = pathname.match(/^\/api\/events\/([a-z0-9_-]+)$/i);
    if (evMatch && method === "PUT") {
      const body = await readJsonBody(req);
      return sendJson(res, 200, { event: upsertEvent({ ...body, id: evMatch[1] }) });
    }
    if (evMatch && method === "DELETE") {
      deleteEvent(evMatch[1]);
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === "/api/essays" && method === "GET") {
      return sendJson(res, 200, { essays: getAllContent().essays });
    }
    if (pathname === "/api/essays" && method === "POST") {
      const body = await readJsonBody(req);
      return sendJson(res, 200, { essay: upsertEssay(body) });
    }
    const esMatch = pathname.match(/^\/api\/essays\/([a-z0-9_-]+)$/i);
    if (esMatch && method === "PUT") {
      const body = await readJsonBody(req);
      return sendJson(res, 200, { essay: upsertEssay({ ...body, slug: esMatch[1] }) });
    }
    if (esMatch && method === "DELETE") {
      deleteEssay(esMatch[1]);
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === "/api/supplies" && method === "GET") {
      return sendJson(res, 200, { supplies: getAllContent().supplies });
    }
    if (pathname === "/api/supplies" && method === "POST") {
      const body = await readJsonBody(req);
      return sendJson(res, 200, { supply: upsertSupply(body) });
    }
    const supMatch = pathname.match(/^\/api\/supplies\/([a-z0-9_-]+)$/i);
    if (supMatch && method === "PUT") {
      const body = await readJsonBody(req);
      return sendJson(res, 200, { supply: upsertSupply({ ...body, id: supMatch[1] }) });
    }
    if (supMatch && method === "DELETE") {
      deleteSupply(supMatch[1]);
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === "/api/settings" && method === "PUT") {
      const body = await readJsonBody(req);
      return sendJson(res, 200, { settings: updateSettings(body) });
    }

    if (pathname === "/api/signups" && method === "GET") {
      return sendJson(res, 200, { signups: getSignups() });
    }

    return sendJson(res, 404, { error: "API route not found" });
  } catch (err) {
    return sendJson(res, 400, { error: err instanceof Error ? err.message : "Request failed" });
  }
}
