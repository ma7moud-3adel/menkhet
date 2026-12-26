"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { TikTokIcon } from "./icons";

function subscribe(notify: () => void) {
  window.addEventListener("scroll", notify, { passive: true });
  return () => window.removeEventListener("scroll", notify);
}
const hasScrolled = () => window.scrollY > 360;

/** The order button that stays on every page. Product and order pages have their own. */
export function OrderDock({ tiktokUrl }: { tiktokUrl: string }) {
  const path = usePathname();
  const scrolled = useSyncExternalStore(subscribe, hasScrolled, () => false);
  if (path.startsWith("/product/") || path.startsWith("/custom")) return null;
  // The home hero already has order buttons, so the dock waits until it is out of the way.
  const isVisible = path !== "/" || scrolled;
  return (
    <div
      inert={!isVisible}
      className={`fixed bottom-4 end-4 z-20 flex items-center gap-2 pb-[env(safe-area-inset-bottom)] transition-[opacity,translate] duration-300 ease-calm lg:bottom-6 lg:end-6 ${isVisible ? "" : "translate-y-6 opacity-0"}`}
    >
      <a href={tiktokUrl} target="_blank" rel="noopener" aria-label="صفحة منخت على تيك توك" className="btn btn-paper px-4 shadow-[0_6px_24px_rgb(125_86_56/0.35)]">
        <TikTokIcon />
      </a>
      <Link href="/custom#order" className="btn btn-honey shadow-[0_6px_24px_rgb(125_86_56/0.35)]">اطلب قطعتك</Link>
    </div>
  );
}
