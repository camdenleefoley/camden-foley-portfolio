import { notFound } from "next/navigation";
import { getPortfolioData } from "@/lib/api/portfolio";
import PortfolioShell from "@/app/_components/portfolio/portfolio-shell";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }) {
  const { slug } = await params;
  return { title: slug.replaceAll("-", " ") + " collection" };
}
export default async function Collection({ params }) {
  const { slug } = await params,
    data = await getPortfolioData({ collectionSlug: slug });
  if (!data?.collection) notFound();
  return <PortfolioShell {...data} />;
}
