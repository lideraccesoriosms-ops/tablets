import { getStore } from "@netlify/blobs";
export const config = { path: "/api/votos" };
const ok = (b, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });
function valido(v) {
  return v && typeof v.name === "string" && v.name.trim() && v.name.length <= 30 &&
    Number.isInteger(v.fav) && v.fav >= 0 && v.fav <= 3 &&
    Array.isArray(v.r) && v.r.length === 4 &&
    v.r.every(a => Array.isArray(a) && a.length === 7 && a.every(x => x === 1 || x === 2 || x === 3));
}
export default async (req) => {
  const store = getStore("votos");
  if (req.method === "GET") {
    const { blobs } = await store.list();
    const votes = (await Promise.all(blobs.map(b => store.get(b.key, { type: "json" })))).filter(Boolean);
    return ok(votes);
  }
  if (req.method === "POST") {
    let v; try { v = await req.json(); } catch { return ok({ error: "json" }, 400); }
    if (!valido(v)) return ok({ error: "voto inválido" }, 400);
    const key = encodeURIComponent(v.name.trim().toLowerCase());
    await store.setJSON(key, { name: v.name.trim(), r: v.r, fav: v.fav });
    return ok({ ok: true });
  }
  return ok({ error: "método" }, 405);
};
