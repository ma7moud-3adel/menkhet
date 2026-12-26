"use client";

import { useEffect, useLayoutEffect, useState, type MouseEvent } from "react";
import { loadDraft } from "@/lib/admin/draft";
import { findProduct } from "@/lib/data";
import { showDraft } from "@/lib/preview";
import { basePath } from "@/lib/urls";
import { AboutView } from "@/views/about";
import { CustomView } from "@/views/custom";
import { GalleryView } from "@/views/gallery";
import { HomeView } from "@/views/home";
import { ProductView } from "@/views/product";
import { ReviewsView } from "@/views/reviews";
import { CART_ID, MENU_ID, closeDialog } from "../dialogs";
import { SiteShell } from "../site-shell";

const VIEWS: Record<string, () => React.ReactNode> = { "/": HomeView, "/gallery": GalleryView, "/custom": CustomView, "/reviews": ReviewsView, "/about": AboutView };

function Page({ path }: { path: string }) {
  const View = VIEWS[path];
  if (View) return <View />;
  const product = findProduct(path.replace("/product/", ""));
  if (product) return <ProductView product={product} />;
  return <p className="shell py-20 text-lg">القطعة دي مخفية أو لسه من غير صورة، فمش هتظهر في الموقع.</p>;
}

/** The real pages with the unpublished draft in them. Links move inside the preview, never to the live site. */
export function DraftPreview() {
  const [version, setVersion] = useState(0);
  const [hasDraft, setHasDraft] = useState(false);
  const [place, setPlace] = useState({ path: "/", hash: "" });

  useEffect(() => {
    let latest = "";
    const load = async () => {
      const draft = await loadDraft().catch(() => null);
      const signature = JSON.stringify(draft?.content ?? null);
      if (signature === latest) return;
      // The draft was published or deleted. Only a fresh page has the site's own content again.
      if (!draft && latest) return window.location.reload();
      latest = signature;
      if (draft) showDraft(draft.content, Object.fromEntries(Object.entries(draft.files).map(([path, blob]) => [path, URL.createObjectURL(blob)])));
      setHasDraft(draft !== null);
      setVersion((v) => v + 1);
    };
    const onReturn = () => document.visibilityState === "visible" && void load();
    void load();
    document.addEventListener("visibilitychange", onReturn);
    return () => document.removeEventListener("visibilitychange", onReturn);
  }, []);

  useLayoutEffect(() => {
    const target = place.hash && document.getElementById(place.hash);
    if (target) target.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [place]);

  function follow(event: MouseEvent) {
    const link = (event.target as Element).closest("a");
    if (!link || link.target === "_blank" || link.getAttribute("href")?.startsWith("#")) return;
    const url = new URL(link.href);
    if (url.origin !== window.location.origin || !url.pathname.startsWith(basePath)) return;
    event.preventDefault();
    event.stopPropagation();
    closeDialog(CART_ID);
    closeDialog(MENU_ID);
    window.history.replaceState(null, "", url.search || window.location.pathname);
    setPlace({ path: url.pathname.slice(basePath.length).replace(/\/$/, "") || "/", hash: url.hash.slice(1) });
  }

  return (
    <>
      <p role="status" className="bg-espresso px-5 py-2 text-center text-sm text-paper">
        {version === 0 ? "بنجهز المعاينة…" : hasDraft ? "معاينة على جهازك بس، لسه ما اتنشرتش" : "مفيش تعديلات جديدة، ده الموقع زي ما هو"}
      </p>
      {version > 0 && (
        <div key={version} onClickCapture={follow}>
          <SiteShell><Page key={place.path} path={place.path} /></SiteShell>
        </div>
      )}
    </>
  );
}
