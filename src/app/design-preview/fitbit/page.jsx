import { notFound } from "next/navigation";
import { getFitbitPreview } from "@/lib/api/design-preview";
import PortfolioShell from "@/app/_components/portfolio/portfolio-shell";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Portfolio design preview",
  robots: { index: false, follow: false },
};

export default async function Page() {
  // A review link must never become an unprotected draft-content route on live.
  if (
    process.env.VERCEL_ENV === "production" ||
    process.env.CONTENTFUL_ENVIRONMENT_ID !== "camden-foley-portfolio-new"
  )
    notFound();
  const data = await getFitbitPreview();
  return <PortfolioShell {...data} review />;
}
