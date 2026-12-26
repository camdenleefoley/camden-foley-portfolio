import { Open_Sans } from "next/font/google";
import localFont from "next/font/local";
import SiteViewTransitions from "@/app/_components/site-view-transitions";

import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "./globals.css";

import { getSite } from "@/lib/api/site";
import { getAllPages } from "@/lib/api/pages";
import { AppProvider } from "@/app/_context/app-context";

import Header from "@/app/_components/header";
import Footer from "@/app/_components/footer";
import UnlockModal from "@/app/_components/unlock-modal";
import Transition from "@/app/_components/page-transition";
import ScrollRestoration from "@/app/_components/scroll-restoration";
import SessionGuard from "@/app/_components/session-guard";

// import { revalidatePath } from 'next/cache'
// revalidatePath('/', 'layout')

const openSans = Open_Sans({
  subsets: ["latin"],
  variable: "--font-open-sans",
});

const halyard = localFont({
  src: [
    {
      path: "../../public/fonts/Halyard/Halyard_Display_Light.otf",
      weight: "300",
    },
    {
      path: "../../public/fonts/Halyard/Halyard_Display_Book.otf",
      weight: "400",
    },
    {
      path: "../../public/fonts/Halyard/Halyard_Display_Regular.otf",
      weight: "500",
    },
    {
      path: "../../public/fonts/Halyard/Halyard_Display.otf",
      weight: "600",
    },
  ],
  variable: "--font-halyard",
});

const site = await getSite(process.env.SITE_ID);
const pages = await getAllPages();

export const metadata = {
  metadataBase: new URL("https://www.camdenleefoley.com"),
  title: {
    template: `%s | ${site.title}`,
    default: site.title,
  },

  description: site.description,
};

export default function RootLayout({ children }) {
  return (
    <SiteViewTransitions>
      <html lang="en">
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <body
          className={`${halyard.variable} ${openSans.variable} font-sans font-normal bg-white min-h-screen flex flex-col`}
        >
          <AppProvider site={site}>
            <SessionGuard />
            <ScrollRestoration />
            <Header pages={pages} />
            <Transition>{children}</Transition>
            <Footer site={site} />
            <UnlockModal />
          </AppProvider>
        </body>
      </html>
    </SiteViewTransitions>
  );
}
