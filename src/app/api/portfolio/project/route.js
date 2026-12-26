import { draftMode } from "next/headers";
import { getPortfolioAccess, getPortfolioProject } from "@/lib/api/portfolio";
import { isProjectUnlocked } from "@/lib/utils/cookies";
export const dynamic = "force-dynamic";
export async function GET(request) {
  const slug = new URL(request.url).searchParams.get("slug");
  if (!slug || slug.length > 150) return new Response(null, { status: 404 });
  const preview = (await draftMode()).isEnabled;
  const access = await getPortfolioAccess(slug, preview);
  if (!access || access.isPlaceholder)
    return new Response(null, { status: 404 });
  if (access.locked && !(await isProjectUnlocked(access.slug)))
    return new Response(null, {
      status: 403,
      headers: { "Cache-Control": "private, no-store" },
    });
  const data = await getPortfolioProject(slug, preview);
  if (!data) return new Response(null, { status: 404 });
  return Response.json(data, {
    headers: { "Cache-Control": "private, no-store", Vary: "Cookie" },
  });
}
