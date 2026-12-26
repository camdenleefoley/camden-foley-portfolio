import { notFound } from "next/navigation";
import { getPortfolioData } from "@/lib/api/portfolio";
import PortfolioShell from "@/app/_components/portfolio/portfolio-shell";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }) {
  const { slug } = await params;
  return { title: slug === "info" ? "Info" : "Not found" };
}
export default async function Page({ params }) {
  const { slug } = await params;
  if (slug !== "info") notFound();
  const data = await getPortfolioData();
  if (!data) notFound();
  return <PortfolioShell {...data} />;
}
