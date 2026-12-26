import { getPortfolioData } from "@/lib/api/portfolio";
import PortfolioShell from "@/app/_components/portfolio/portfolio-shell";
export const dynamic = "force-dynamic";
export const metadata = { title: "Work" };
export default async function Home() {
  const data = await getPortfolioData();
  if (!data) throw Error("Portfolio content unavailable");
  return <PortfolioShell {...data} />;
}
