import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = { title: "الصفحة مش موجودة | منخت", robots: { index: false } };

export default function NotFound() {
  return (
    <SiteShell>
      <div className="shell grid min-h-[60dvh] content-center justify-items-start">
        <h1 className="text-5xl">الخيط اتقطع هنا</h1>
        <p className="mt-3 text-lg">الصفحة دي مش موجودة أو اتغير مكانها.</p>
        <Link href="/gallery" className="btn btn-honey mt-6">ارجع للمعرض</Link>
      </div>
    </SiteShell>
  );
}
