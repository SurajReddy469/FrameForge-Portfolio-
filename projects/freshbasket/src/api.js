const base = (import.meta.env.VITE_API_BASE || "").replace(/\/$/, "");
export const demo = !base;
export async function api(path, method = "GET", body) {
  if (demo) {
    const { demoRequest } = await import("./demo.js");
    return demoRequest(path, method, body || {});
  }
  const token = sessionStorage.getItem("fb-token");
  const res = await fetch(base + path, {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw Error(data.error || "Please try again.");
  return data;
}
export const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem("fb-" + key)) ?? fallback;
  } catch {
    return fallback;
  }
};
export const save = (key, value) =>
  localStorage.setItem("fb-" + key, JSON.stringify(value));
