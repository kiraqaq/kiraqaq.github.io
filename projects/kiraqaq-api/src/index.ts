const ALLOWED_ORIGINS = new Set([
  "https://kiraqaq.github.io",
  "http://127.0.0.1:4321",
  "http://localhost:4321",
]);

const REPO = "kiraqaq/kiraqaq.github.io";
const CATEGORY = "General";
const DISCUSSIONS_FALLBACK_URL =
  "https://github.com/kiraqaq/kiraqaq.github.io/discussions/categories/general";
const CN_OFFSET_MS = 8 * 60 * 60 * 1000;

interface Env {
  STATS_KV: KVNamespace;
}

interface GiscusReactionSet {
  HEART?: { count?: number };
  THUMBS_UP?: { count?: number };
  [key: string]: { count?: number } | undefined;
}

interface GiscusReply {
  id: string;
  author?: { login?: string; avatarUrl?: string; url?: string };
  authorAssociation?: string;
  createdAt?: string;
  url?: string;
  bodyHTML?: string;
  reactions?: GiscusReactionSet;
  upvoteCount?: number;
}

interface GiscusComment extends GiscusReply {
  replies?: GiscusReply[];
}

function getCorsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get("Origin") ?? "";
  const allowOrigin = ALLOWED_ORIGINS.has(origin)
    ? origin
    : "https://kiraqaq.github.io";
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function jsonResponse(
  data: unknown,
  request: Request,
  status = 200,
  cacheControl = "no-store"
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": cacheControl,
      ...getCorsHeaders(request),
    },
  });
}

function getChinaDateStr(nowMs = Date.now()): string {
  const d = new Date(nowMs + CN_OFFSET_MS);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

async function sha256Short(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", data);
  const bytes = new Uint8Array(digest);
  let hex = "";
  for (let i = 0; i < 8; i++) {
    hex += bytes[i].toString(16).padStart(2, "0");
  }
  return hex;
}

function sanitizeTerm(raw: string | null): string {
  const trimmed = (raw ?? "index").trim();
  if (!trimmed || trimmed.length > 200) return "index";
  return trimmed.replace(/^\/+|\/+$/g, "") || "index";
}

function mapReply(r: GiscusReply) {
  return {
    id: r.id,
    author: {
      login: r.author?.login ?? "ghost",
      avatarUrl: r.author?.avatarUrl ?? "",
      url: r.author?.url ?? "",
    },
    authorAssociation: r.authorAssociation ?? "NONE",
    createdAt: r.createdAt ?? "",
    url: r.url ?? "",
    bodyHTML: r.bodyHTML ?? "",
    heartCount:
      (r.reactions?.HEART?.count ?? 0) + (r.reactions?.THUMBS_UP?.count ?? 0),
    upvoteCount: r.upvoteCount ?? 0,
  };
}

async function handleVisit(request: Request, env: Env): Promise<Response> {
  const kv = env.STATS_KV;

  const readCounts = async () => {
    const [vStr, pStr] = await Promise.all([
      kv.get("total_visitors"),
      kv.get("total_views"),
    ]);
    return {
      visitors: Math.max(0, Number.parseInt(vStr ?? "0", 10) || 0),
      views: Math.max(0, Number.parseInt(pStr ?? "0", 10) || 0),
    };
  };

  if (request.method === "GET") {
    const counts = await readCounts();
    return jsonResponse(counts, request, 200, "public, max-age=15");
  }

  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, request, 405);
  }

  const day = getChinaDateStr();
  const ip = request.headers.get("CF-Connecting-IP") ?? "0.0.0.0";
  const ua = (request.headers.get("User-Agent") ?? "").slice(0, 120);
  const hash = await sha256Short(`kiraqaq-visit-v1|${day}|${ip}|${ua}`);
  const seenKey = `seen:${day}:${hash}`;

  const [alreadySeen, counts] = await Promise.all([
    kv.get(seenKey),
    readCounts(),
  ]);

  let { visitors, views } = counts;
  views += 1;

  const writes: Promise<void>[] = [kv.put("total_views", String(views))];
  if (!alreadySeen) {
    visitors += 1;
    writes.push(kv.put(seenKey, "1", { expirationTtl: 172800 }));
    writes.push(kv.put("total_visitors", String(visitors)));
  }

  await Promise.all(writes);
  console.log(
    JSON.stringify({
      event: "visit",
      day,
      isNewVisitor: !alreadySeen,
      visitors,
      views,
    })
  );
  return jsonResponse({ visitors, views }, request, 200, "no-store");
}

async function handleComments(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const term = sanitizeTerm(url.searchParams.get("term"));
  const fresh = url.searchParams.get("fresh") === "1";

  const giscusUrl =
    `https://giscus.app/api/discussions?repo=${encodeURIComponent(REPO)}` +
    `&term=${encodeURIComponent(term)}` +
    `&category=${encodeURIComponent(CATEGORY)}` +
    `&strict=false&first=50`;

  const upstream = await fetch(giscusUrl, {
    headers: {
      Accept: "application/json",
      "User-Agent": "kiraqaq-api-worker/1.0",
    },
  });

  if (upstream.status === 404) {
    console.log(JSON.stringify({ event: "comments_empty", term, status: 404 }));
    return jsonResponse(
      {
        exists: false,
        term,
        discussionUrl: DISCUSSIONS_FALLBACK_URL,
        totalCount: 0,
        reactionCount: 0,
        comments: [],
      },
      request,
      200,
      fresh ? "no-store" : "public, max-age=20"
    );
  }

  if (!upstream.ok) {
    console.error(
      JSON.stringify({
        event: "comments_upstream_error",
        term,
        status: upstream.status,
      })
    );
    return jsonResponse(
      {
        exists: false,
        term,
        discussionUrl: DISCUSSIONS_FALLBACK_URL,
        totalCount: 0,
        reactionCount: 0,
        comments: [],
        error: `Upstream returned ${upstream.status}`,
      },
      request,
      200,
      "no-store"
    );
  }

  const payload = (await upstream.json()) as {
    discussion?: {
      url?: string;
      totalCommentCount?: number;
      totalReplyCount?: number;
      reactionCount?: number;
      comments?: GiscusComment[];
    };
  };

  const discussion = payload?.discussion;
  if (!discussion) {
    return jsonResponse(
      {
        exists: false,
        term,
        discussionUrl: DISCUSSIONS_FALLBACK_URL,
        totalCount: 0,
        reactionCount: 0,
        comments: [],
      },
      request,
      200,
      fresh ? "no-store" : "public, max-age=20"
    );
  }

  const rawComments = Array.isArray(discussion.comments)
    ? discussion.comments
    : [];
  const comments = rawComments
    .filter((c) => c && c.id)
    .map((c) => ({
      ...mapReply(c),
      replies: Array.isArray(c.replies)
        ? c.replies.filter((r) => r && r.id).map(mapReply)
        : [],
    }));

  console.log(
    JSON.stringify({
      event: "comments_ok",
      term,
      count: comments.length,
      fresh,
    })
  );

  return jsonResponse(
    {
      exists: true,
      term,
      discussionUrl: discussion.url ?? DISCUSSIONS_FALLBACK_URL,
      totalCount:
        (discussion.totalCommentCount ?? comments.length) +
        (discussion.totalReplyCount ?? 0),
      reactionCount: discussion.reactionCount ?? 0,
      comments,
    },
    request,
    200,
    fresh ? "no-store" : "public, max-age=20"
  );
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: getCorsHeaders(request),
      });
    }

    const url = new URL(request.url);
    try {
      if (url.pathname === "/api/health") {
        return jsonResponse({ ok: true, service: "kiraqaq-api" }, request);
      }
      if (url.pathname === "/api/visit") {
        return await handleVisit(request, env);
      }
      if (url.pathname === "/api/comments") {
        return await handleComments(request);
      }
      return jsonResponse({ error: "Not found" }, request, 404);
    } catch (err) {
      console.error(
        JSON.stringify({
          event: "worker_error",
          path: url.pathname,
          error: err instanceof Error ? err.message : String(err),
        })
      );
      return jsonResponse({ error: "Internal server error" }, request, 500);
    }
  },
};
