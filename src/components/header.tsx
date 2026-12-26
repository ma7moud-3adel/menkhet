"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useCart } from "@/lib/cart";
import { asset } from "@/lib/urls";
import { CART_ID, MENU_ID, closeDialog, closeOnBackdrop, openDialog } from "./dialogs";
import { BagIcon, CloseIcon, MenuIcon, TikTokIcon } from "./icons";
import { Wordmark } from "./wordmark";

type Props = { nav: { href: string; label: string }[]; logo: string; tiktok: { handle: string; url: string }; slugs: string[] };

const iconButton = "relative grid size-11 place-items-center rounded-md text-bark hover:bg-linen";

export function Header({ nav, logo, tiktok, slugs }: Props) {
  const path = usePathname().replace(/\/$/, "") || "/";
  // Pieces the owner has since hidden stay in storage but no longer count.
  const count = useCart().filter((line) => slugs.includes(line.slug)).reduce((sum, line) => sum + line.quantity, 0);
  const current = (href: string) => (path === href ? ("page" as const) : undefined);

  // The drawers outlive a page change, for example with the phone's Back button.
  useEffect(() => {
    closeDialog(CART_ID);
    closeDialog(MENU_ID);
  }, [path]);

  return (
    <header className="sticky top-0 z-30 bg-paper/95">
      <div className="shell flex h-16 items-center gap-2 lg:h-20">
        <button type="button" className={`${iconButton} -ms-2 lg:hidden`} onClick={() => openDialog(MENU_ID)} aria-label="افتح القائمة">
          <MenuIcon />
        </button>
        <Link href="/" prefetch={false} className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset(logo)} alt="" width={44} height={44} className="size-10 rounded-full lg:size-12" />
          <Wordmark className="text-bark text-base xs:text-lg lg:text-xl" />
        </Link>
        <nav aria-label="القائمة الرئيسية" className="ms-auto hidden lg:block">
          <ul className="flex gap-7">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  prefetch={false}
                  aria-current={current(item.href)}
                  className="block border-b-2 border-dashed border-transparent py-2 hover:text-bark aria-[current]:border-caramel aria-[current]:text-bark"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <button type="button" className={`${iconButton} -me-2 ms-auto lg:ms-6`} onClick={() => openDialog(CART_ID)} aria-label={count ? `افتح السلة، فيها ${count}` : "افتح السلة"}>
          <BagIcon />
          {count > 0 && (
            <span className="absolute end-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-honey-light px-1 text-xs font-semibold text-espresso" aria-hidden="true">
              {count}
            </span>
          )}
        </button>
      </div>
      <div className="stitch-x opacity-70" aria-hidden="true" />

      <dialog id={MENU_ID} className="drawer drawer-start" aria-label="القائمة" {...closeOnBackdrop}>
        <div className="flex h-full flex-col p-5">
          <button type="button" className={iconButton} onClick={() => closeDialog(MENU_ID)} aria-label="اقفل القائمة">
            <CloseIcon />
          </button>
          <nav aria-label="قائمة الموبايل" className="mt-6">
            <ul>
              {nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    prefetch={false}
                    aria-current={current(item.href)}
                    onClick={() => closeDialog(MENU_ID)}
                    className="block py-3 font-display text-3xl aria-[current]:text-bark"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <a href={tiktok.url} target="_blank" rel="noopener" className="mt-auto flex items-center gap-3 py-3 text-bark">
            <TikTokIcon />
            <bdi>{tiktok.handle}</bdi>
          </a>
        </div>
      </dialog>
    </header>
  );
}
