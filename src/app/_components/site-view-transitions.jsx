"use client";

import { usePathname } from "next/navigation";
import { ViewTransitions } from "next-view-transitions";

export default function SiteViewTransitions({ children }) {
  const pathname = usePathname();
  // The review owns its measured tile transition, including hash history.
  // The legacy provider also starts a native transition on every popstate;
  // running both causes competing snapshots and DOM-update timeouts.
  if (pathname?.startsWith("/design-preview/")) return children;
  return <ViewTransitions>{children}</ViewTransitions>;
}
