import { getDesignProject } from "@/lib/api/design-preview";

export const dynamic = "force-dynamic";

export async function GET(request) {
  // Same author-review boundary as the page. Vercel Authentication protects the
  // entire Preview deployment; this endpoint must never exist on Production.
  if (
    process.env.VERCEL_ENV === "production" ||
    process.env.CONTENTFUL_ENVIRONMENT_ID !== "camden-foley-portfolio-new"
  )
    return new Response(null, { status: 404 });
  const slug = new URL(request.url).searchParams.get("slug");
  if (!slug || slug.length > 150) return new Response(null, { status: 404 });
  const data = await getDesignProject(slug);
  if (!data) return new Response(null, { status: 404 });
  return Response.json(data, {
    headers: {
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
