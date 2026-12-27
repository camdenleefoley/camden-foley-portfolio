import { notFound } from "next/navigation";
import { getFitbitPreview } from "@/lib/api/design-preview";
import PortfolioShell from "@/app/_components/portfolio/portfolio-shell";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Portfolio design preview",
  robots: { index: false, follow: false },
};

export default async function Page({ searchParams }) {
  // A review link must never become an unprotected draft-content route on live.
  if (
    process.env.VERCEL_ENV === "production" ||
    process.env.CONTENTFUL_ENVIRONMENT_ID !== "camden-foley-portfolio-new"
  )
    notFound();
  const query = await searchParams;
  const slug = query.collection ?? "amazon";
  if (typeof slug !== "string" || !/^[a-z0-9-]+$/.test(slug)) notFound();
  const data = await getFitbitPreview(slug);
  if (!data) notFound();
  return <PortfolioShell {...data} review />;
}
