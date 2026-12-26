import Link from "next/link";
import { site } from "@/lib/data";
import { asset } from "@/lib/urls";
import { Hem } from "./hem";
import { TikTokIcon } from "./icons";
import { Wordmark } from "./wordmark";

export function Footer() {
  return (
    <footer className="mt-16 lg:mt-20">
      <Hem fill="fill-bark" mirrored />
      <div className="bg-bark pt-8 pb-28 text-paper lg:pb-14">
        <div className="shell grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="flex items-start gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset(site.logoSmall)} alt="" width={72} height={72} loading="lazy" className="size-18 rounded-full" />
            <div>
              <Wordmark className="text-xl text-paper" />
              <p className="mt-2 max-w-xs">{site.footerText}</p>
            </div>
          </div>
          <nav aria-label="روابط الموقع">
            <ul className="space-y-1">
              {site.navigation.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} prefetch={false} className="inline-block py-1.5 underline-offset-8 hover:underline">{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p>كل جديد بينزل الأول على تيك توك</p>
            <a href={site.contact.tiktokUrl} target="_blank" rel="noopener" className="mt-1 inline-flex items-center gap-2.5 py-2 font-semibold underline-offset-8 hover:underline">
              <TikTokIcon />
              <bdi>{site.contact.tiktokHandle}</bdi>
            </a>
            <div className="flex gap-5">
              {[{ name: "إنستجرام", url: site.contact.instagramUrl }, { name: "فيسبوك", url: site.contact.facebookUrl }].filter(({ url }) => url).map(({ name, url }) => (
                <a key={name} href={url} target="_blank" rel="noopener" className="py-2 underline-offset-8 hover:underline">{name}</a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
