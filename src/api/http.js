const API_BASE = import.meta.env.VITE_API_BASE || "/api";

export async function http(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const contentType = res.headers.get("content-type") || "";
  const body = contentType.includes("application/json")
    ? await res.json().catch(() => null)
    : await res.text().catch(() => "");

  if (!res.ok) {
    const msg =
      typeof body === "string"
        ? body
        : body?.message || body?.error || JSON.stringify(body);
    throw new Error(`HTTP ${res.status} - ${msg}`);
  }

  return body;
}
