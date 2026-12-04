// Cloudflare Worker for Saigon Deli.
// - Pages are rendered from the content (src/render.mjs). The content edited in /admin is kept in
//   KV ("content"); until something is published there, the content in the repo (src/content.json) is used.
// - /admin: the content editor (static files in dist/admin). It is open: no login (the owner's choice).
//   To limit the damage of bad edits, everything sent is checked here, HTML is stripped, links and
//   image names must look right, and the last 30 versions are kept so one can be restored.
// - /api/*: the editor's API. /media/*: images uploaded in the editor (KV).
// - Everything else (CSS, JS, images) comes from the static build (ASSETS).
import defaults from "../src/content.json";
import { createSite } from "../src/render.mjs";
import { checkContent } from "./validate.mjs";

const KEEP_VERSIONS = 30;
const MAX_IMAGE = 5 * 1024 * 1024;
const IMAGE_TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const PAGE_HEADERS = {
  "content-type": "text/html; charset=utf-8",
  "cache-control": "no-cache",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-frame-options": "SAMEORIGIN",
};

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const fail = (status, error) => json({ error }, status);

// Rendered pages for the content in use, kept in memory until the content changes
let cache = { key: "", pages: null };
// content saved before a new part was added to src/content.json (e.g. recipes) gets that part from the repo
const isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
function withDefaults(saved, ref = defaults) {
  if (!isObj(saved) || !isObj(ref)) return saved;
  const out = { ...saved };
  for (const k of Object.keys(ref)) out[k] = k in saved ? withDefaults(saved[k], ref[k]) : structuredClone(ref[k]);
  return out;
}
async function currentContent(env) {
  const saved = await env.CONTENT.get("content", { cacheTtl: 30 });
  return { text: saved ?? null, content: saved ? withDefaults(JSON.parse(saved)) : structuredClone(defaults) };
}
async function pagesFor(env) {
  const { text, content } = await currentContent(env);
  const key = text ?? "defaults";
  if (cache.key !== key) cache = { key, pages: new Map(createSite(content).map(([file, render]) => [file, { render, html: null }])) };
  return cache.pages;
}
function renderPage(pages, file) {
  const p = pages.get(file);
  if (!p) return null;
  if (p.html === null) p.html = p.render();
  return p.html;
}

// URL path → page file: / → index.html, /en/ → en/index.html, /menu and /menu.html → menu.html
function pageFile(path) {
  let f = decodeURIComponent(path).replace(/^\/+/, "");
  if (f === "" || f.endsWith("/")) f += "index.html";
  else if (!f.endsWith(".html")) f += ".html";
  return f;
}

async function api(req, env, route) {
  const method = req.method;

  if (route === "content" && method === "GET") {
    const { content } = await currentContent(env);
    return json({ content, updated: (await env.CONTENT.get("updated")) || null });
  }

  if (route === "publish" && method === "POST") {
    const body = await req.json().catch(() => null);
    const checked = checkContent(body?.content, defaults);
    if (checked.error) return fail(400, checked.error);
    const text = JSON.stringify(checked.content);
    const { text: before } = await currentContent(env);
    if (text === (before ?? JSON.stringify(defaults))) return fail(400, "There are no changes to publish.");
    // Keep the version being replaced, so it can be restored
    const now = new Date().toISOString();
    const versions = JSON.parse((await env.CONTENT.get("versions")) || "[]");
    if (before) {
      const id = `v-${(await env.CONTENT.get("updated")) || now}`;
      await env.CONTENT.put(id, before);
      versions.unshift({ id, date: (await env.CONTENT.get("updated")) || now });
    }
    for (const old of versions.splice(KEEP_VERSIONS)) await env.CONTENT.delete(old.id);
    await env.CONTENT.put("content", text);
    await env.CONTENT.put("updated", now);
    await env.CONTENT.put("versions", JSON.stringify(versions));
    cache = { key: "", pages: null };
    return json({ ok: true, updated: now, content: checked.content });
  }

  if (route === "versions" && method === "GET") {
    return json({ items: JSON.parse((await env.CONTENT.get("versions")) || "[]"), updated: (await env.CONTENT.get("updated")) || null });
  }

  if (route === "version" && method === "GET") {
    const id = new URL(req.url).searchParams.get("id") || "";
    if (id === "original") return json({ content: defaults });
    if (!/^v-[\d\-:.TZ]+$/.test(id)) return fail(400, "Missing version.");
    const text = await env.CONTENT.get(id);
    if (!text) return fail(404, "That version was not found.");
    return json({ content: withDefaults(JSON.parse(text)) });
  }

  if (route === "media" && method === "POST") {
    const type = (req.headers.get("content-type") || "").split(";")[0];
    const ext = IMAGE_TYPES[type];
    if (!ext) return fail(400, "Only JPEG, PNG or WebP images.");
    const bytes = new Uint8Array(await req.arrayBuffer());
    if (!bytes.length || bytes.length > MAX_IMAGE) return fail(400, "Image too large (max 5 MB).");
    const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
    const name = [...digest.slice(0, 10)].map((b) => b.toString(16).padStart(2, "0")).join("") + "." + ext;
    await env.CONTENT.put(`media:${name}`, bytes, { metadata: { type } });
    return json({ url: `/media/${name}` });
  }

  return fail(404, "Not found");
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const path = url.pathname;

    if (path.startsWith("/api/")) {
      // Writes must come from this site (blocks posts from other websites)
      if (req.method !== "GET") {
        const origin = req.headers.get("origin");
        if (origin && new URL(origin).host !== url.host) return fail(403, "Forbidden");
      }
      try {
        return await api(req, env, path.slice(5).replace(/\/$/, ""));
      } catch (e) {
        return fail(500, "Something went wrong while saving. Try again in a moment.");
      }
    }

    if (path.startsWith("/media/") && (req.method === "GET" || req.method === "HEAD")) {
      const name = path.slice(7);
      if (!/^[0-9a-f]{20}\.(jpg|png|webp)$/.test(name)) return new Response("Not found", { status: 404 });
      const { value, metadata } = await env.CONTENT.getWithMetadata(`media:${name}`, { type: "arrayBuffer", cacheTtl: 3600 });
      if (!value) return new Response("Not found", { status: 404 });
      return new Response(req.method === "HEAD" ? null : value, { headers: { "content-type": metadata?.type || "image/jpeg", "cache-control": "public, max-age=31536000, immutable" } });
    }

    // The editor: static files, never indexed
    if (path === "/admin" || path.startsWith("/admin/")) {
      const res = await env.ASSETS.fetch(req);
      const out = new Response(res.body, res);
      out.headers.set("x-robots-tag", "noindex, nofollow");
      out.headers.set("cache-control", "no-cache");
      return out;
    }

    // Files with an extension other than .html: CSS, JS, images, robots.txt…
    if (/\.[a-z0-9]+$/i.test(path) && !path.endsWith(".html")) return env.ASSETS.fetch(req);

    if (req.method !== "GET" && req.method !== "HEAD") return new Response("Method not allowed", { status: 405 });
    // /index.html and /menu.html → the clean address
    if (path.endsWith("/index.html")) return Response.redirect(new URL(path.slice(0, -10) + url.search, url), 308);
    if (path.endsWith(".html")) return Response.redirect(new URL(path.slice(0, -5) + url.search, url), 308);

    const pages = await pagesFor(env);
    const html = renderPage(pages, pageFile(path));
    if (html !== null) return new Response(req.method === "HEAD" ? null : html, { headers: PAGE_HEADERS });
    // /en/menu/ style addresses: try without the slash
    if (path.endsWith("/") && path !== "/" && pages.has(pageFile(path.slice(0, -1)))) return Response.redirect(new URL(path.slice(0, -1) + url.search, url), 308);
    // /en → /en/
    if (!path.endsWith("/") && pages.has(pageFile(path + "/"))) return Response.redirect(new URL(path + "/" + url.search, url), 308);
    return new Response(renderPage(pages, "404.html"), { status: 404, headers: PAGE_HEADERS });
  },
};
