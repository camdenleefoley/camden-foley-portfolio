import { draftMode } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getPortfolioAccess, getPortfolioData } from "@/lib/api/portfolio";
import { isProjectUnlocked } from "@/lib/utils/cookies";
import PortfolioShell from "@/app/_components/portfolio/portfolio-shell";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await getPortfolioAccess(slug, (await draftMode()).isEnabled);
  return p && !p.isPlaceholder ? { title: p.name } : {};
}
export default async function Project({ params, searchParams }) {
  const { slug } = await params,
    p = await getPortfolioAccess(slug, (await draftMode()).isEnabled);
  if (!p || p.isPlaceholder) notFound();
  if (p.locked && !(await isProjectUnlocked(p.slug))) redirect("/");
  const query = await searchParams;
  const data = await getPortfolioData({
    slug,
    collectionSlug:
      typeof query.collection === "string" ? query.collection : undefined,
  });
  if (!data) notFound();
  return <PortfolioShell {...data} />;
}
