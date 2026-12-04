import { getStore } from "@netlify/blobs";

const STORE_NAME = "wedding-album";
const POSTS_KEY = "album-posts";
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB safe limit for serverless payloads

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });

async function readPosts(store) {
  try {
    const data = await store.get(POSTS_KEY, { type: "json" });
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export default async function handler(request) {
  let store;
  try {
    store = getStore(STORE_NAME);
  } catch {
    return json({ error: "Netlify Blobs is not available" }, 503);
  }

  const url = new URL(request.url);
  const method = request.method.toUpperCase();

  if (method === "GET") {
    const mediaKey = url.searchParams.get("media");
    if (mediaKey) {
      if (!/^media-[a-zA-Z0-9_-]+$/.test(mediaKey)) {
        return json({ error: "Invalid media key" }, 400);
      }
      const entry = await store.getWithMetadata(mediaKey, {
        type: "arrayBuffer",
      });
      if (!entry || !entry.data) {
        return json({ error: "Media not found" }, 404);
      }
      return new Response(entry.data, {
        status: 200,
        headers: {
          "Content-Type":
            entry.metadata?.contentType || "application/octet-stream",
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }

    const posts = await readPosts(store);
    return json({ posts });
  }

  if (method === "POST") {
    const contentType = request.headers.get("content-type") || "";

    // Action: like a post
    if (contentType.includes("application/json")) {
      let body;
      try {
        body = await request.json();
      } catch {
        return json({ error: "Invalid JSON" }, 400);
      }
      if (body?.action === "like" && body?.id) {
        const posts = await readPosts(store);
        const idx = posts.findIndex((p) => p && p.id === body.id);
        if (idx >= 0) {
          posts[idx] = {
            ...posts[idx],
            likes: (Number(posts[idx].likes) || 0) + 1,
          };
          await store.setJSON(POSTS_KEY, posts);
        }
        return json({ posts });
      }
      return json({ error: "Unsupported action" }, 400);
    }

    // Action: upload photo or video via multipart/form-data
    if (contentType.includes("multipart/form-data")) {
      let form;
      try {
        form = await request.formData();
      } catch {
        return json({ error: "Invalid form data" }, 400);
      }

      const file = form.get("file");
      if (!file || typeof file.arrayBuffer !== "function") {
        return json({ error: "Missing file" }, 400);
      }

      const mime = String(file.type || "");
      const isImage = mime.startsWith("image/");
      const isVideo = mime.startsWith("video/");
      if (!isImage && !isVideo) {
        return json({ error: "Only images and videos are allowed" }, 400);
      }

      const buffer = await file.arrayBuffer();
      if (buffer.byteLength > MAX_UPLOAD_BYTES) {
        return json({ error: "File exceeds 5 MB limit" }, 413);
      }

      const author =
        String(form.get("author") || "Invitado").trim().slice(0, 80) ||
        "Invitado";
      const caption = String(form.get("caption") || "")
        .trim()
        .slice(0, 280);

      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const mediaKey = `media-${id}`;

      await store.set(mediaKey, buffer, {
        metadata: { contentType: mime },
      });

      const newPost = {
        id,
        author,
        caption,
        mediaType: isVideo ? "video" : "image",
        mediaUrl: `/api/album?media=${encodeURIComponent(mediaKey)}`,
        likes: 1,
        createdAt: new Date().toLocaleDateString("es-MX", {
          day: "2-digit",
          month: "short",
        }),
      };

      const posts = await readPosts(store);
      posts.unshift(newPost);
      await store.setJSON(POSTS_KEY, posts);

      return json({ post: newPost, posts }, 201);
    }

    return json({ error: "Unsupported content type" }, 415);
  }

  if (method === "DELETE") {
    const id = url.searchParams.get("id");
    if (!id) return json({ error: "Missing id" }, 400);
    const posts = await readPosts(store);
    const target = posts.find((p) => p && p.id === id);
    const next = posts.filter((p) => p && p.id !== id);
    await store.setJSON(POSTS_KEY, next);
    if (target?.mediaUrl?.includes("media-")) {
      const key = target.mediaUrl.split("media=")[1];
      if (key) {
        await store.delete(decodeURIComponent(key)).catch(() => {});
      }
    }
    return json({ posts: next });
  }

  return json({ error: "Method not allowed" }, 405);
}
