import { photoBytes } from "../../../../../src/lib/market/photo";

const missing = () =>
  new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });

/** Photo of a published product. A hidden or pending product has no public photo. */
export default async function productPhoto(event: {
  req: Request;
  context: { params?: Record<string, string> };
}) {
  const slug = event.context.params?.slug ?? "";
  if (event.req.method !== "GET" || !/^[a-z0-9-]{1,80}$/.test(slug)) return missing();
  try {
    const { getSql } = await import("../../../../../src/lib/db");
    const sql = await getSql();
    const rows = await sql<{ image: string | null }>`
      select image from products
      where slug = ${slug} and status = 'approved' and compliance_status = 'ok'`;
    const bytes = photoBytes(rows[0]?.image);
    if (!bytes) return missing();
    return new Response(bytes, {
      headers: {
        "content-type": "image/jpeg",
        "cache-control": "public, max-age=3600",
        "x-content-type-options": "nosniff",
      },
    });
  } catch {
    return missing();
  }
}
