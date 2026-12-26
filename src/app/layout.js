import { Instrument_Sans } from "next/font/google";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "./globals.css";
import { getSite } from "@/lib/api/site";
const instrument = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
const site = await getSite(process.env.SITE_ID);
export const metadata = {
  metadataBase: new URL("https://www.camdenleefoley.com"),
  title: { template: `%s | ${site.title}`, default: site.title },
  description: site.description,
};
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={instrument.className}>{children}</body>
    </html>
  );
}
