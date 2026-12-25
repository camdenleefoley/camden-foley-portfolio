import { notFound } from "next/navigation";
import { Instrument_Sans } from "next/font/google";
import { getFitbitPreview } from "@/lib/api/design-preview";
import FitbitPreview from "./preview";

const instrument = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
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
  return (
    <div className={instrument.className}>
      <FitbitPreview {...data} />
    </div>
  );
}
