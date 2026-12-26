import { isLoggedIn, getUnlockedProjects } from "@/lib/utils/cookies";
export const dynamic = "force-dynamic";
export async function GET() {
  const [siteAccess, unlockedProjects] = await Promise.all([
    isLoggedIn(),
    getUnlockedProjects(),
  ]);
  return Response.json(
    { siteAccess, unlockedProjects },
    { headers: { "Cache-Control": "private, no-store", Vary: "Cookie" } },
  );
}
