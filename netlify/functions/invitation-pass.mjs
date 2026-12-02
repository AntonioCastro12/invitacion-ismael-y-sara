const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, private",
    },
  });

export default async function handler(request) {
  if (request.method !== "GET")
    return json({ error: "Method not allowed" }, 405);

  const token = new URL(request.url).searchParams.get("token");
  if (!token || token.length > 200)
    return json({ error: "Invalid invitation" }, 400);

  let passes;
  try {
    passes = JSON.parse(process.env.INVITATION_PASSES || "[]");
  } catch {
    return json({ error: "Invitation list is not configured" }, 500);
  }
  if (!Array.isArray(passes))
    return json({ error: "Invitation list is not configured" }, 500);

  const pass = passes.find(
    (entry) =>
      entry && typeof entry.token === "string" && entry.token === token,
  );
  if (!pass) return json({ error: "Invitation not found" }, 404);
  if (
    typeof pass.name !== "string" ||
    !Number.isInteger(pass.places) ||
    pass.places < 1 ||
    pass.places > 20
  ) {
    return json({ error: "Invitation data is invalid" }, 500);
  }

  return json({ name: pass.name, places: pass.places });
}
