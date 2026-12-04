import { getStore } from "@netlify/blobs";

const STORE_NAME = "wedding-guests";
const LIST_KEY = "guests-list";

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });

function normalizeStatus(status) {
  if (status === "confirmed" || status === "declined" || status === "pending") {
    return status;
  }
  return "pending";
}

function clampPlaces(value) {
  const n = Number.parseInt(value, 10);
  if (!Number.isInteger(n) || n < 1) return 1;
  return Math.min(n, 20);
}

async function readGuests(store) {
  try {
    const data = await store.get(LIST_KEY, { type: "json" });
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
    return json({ error: "Netlify Blobs is not available in this environment" }, 503);
  }

  const method = request.method.toUpperCase();

  if (method === "GET") {
    const guests = await readGuests(store);
    return json({ guests });
  }

  if (method === "POST") {
    let payload;
    try {
      payload = await request.json();
    } catch {
      return json({ error: "Invalid JSON payload" }, 400);
    }

    const name = String(payload?.name || "").trim().slice(0, 120);
    if (!name) return json({ error: "Guest name is required" }, 400);

    const familyName = String(payload?.familyName || "").trim().slice(0, 120);
    const lookupKey = (familyName || name).toLowerCase();
    const places = clampPlaces(payload?.places ?? 1);
    const phone = String(payload?.phone || "").trim().slice(0, 30);
    const status = normalizeStatus(payload?.status);
    const notes = String(payload?.notes || "").trim().slice(0, 400);
    const createdAt =
      String(payload?.createdAt || "").trim() ||
      new Date().toLocaleDateString("es-MX", {
        day: "2-digit",
        month: "short",
      });

    const guests = await readGuests(store);
    const existingIndex = guests.findIndex(
      (item) =>
        item &&
        typeof item.name === "string" &&
        item.name.trim().toLowerCase() === lookupKey,
    );

    if (existingIndex >= 0) {
      const prev = guests[existingIndex];
      guests[existingIndex] = {
        ...prev,
        places,
        phone: phone || prev.phone || "",
        status,
        notes: notes || prev.notes || "",
        updatedAt: createdAt,
      };
    } else {
      guests.unshift({
        id:
          String(payload?.id || "").trim() ||
          `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: familyName || name,
        places,
        phone,
        status,
        notes,
        createdAt,
      });
    }

    await store.setJSON(LIST_KEY, guests);
    return json({ guests }, 200);
  }

  if (method === "PATCH") {
    let payload;
    try {
      payload = await request.json();
    } catch {
      return json({ error: "Invalid JSON payload" }, 400);
    }

    const id = String(payload?.id || "").trim();
    if (!id) return json({ error: "Guest id is required" }, 400);

    const guests = await readGuests(store);
    const idx = guests.findIndex((item) => item && item.id === id);
    if (idx < 0) return json({ error: "Guest not found" }, 404);

    guests[idx] = {
      ...guests[idx],
      ...(payload.status ? { status: normalizeStatus(payload.status) } : {}),
      ...(payload.places !== undefined
        ? { places: clampPlaces(payload.places) }
        : {}),
      ...(payload.notes !== undefined
        ? { notes: String(payload.notes).trim().slice(0, 400) }
        : {}),
    };

    await store.setJSON(LIST_KEY, guests);
    return json({ guests }, 200);
  }

  if (method === "DELETE") {
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return json({ error: "Guest id is required" }, 400);

    const guests = await readGuests(store);
    const next = guests.filter((item) => item && item.id !== id);
    await store.setJSON(LIST_KEY, next);
    return json({ guests: next }, 200);
  }

  return json({ error: "Method not allowed" }, 405);
}
