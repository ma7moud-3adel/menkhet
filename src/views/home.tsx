import Link from "next/link";
import { Carousel } from "@/components/carousel";
import { Hem } from "@/components/hem";
import { HeroScene } from "@/components/hero-scene";
import { TikTokIcon } from "@/components/icons";
import { NewYearHeroOverlay } from "@/components/new-year-hero-overlay";
import { Photo } from "@/components/photo";
import { ProductCard } from "@/components/product-card";
import { ReviewCarousel, ReviewInvite, reviewsIntro } from "@/components/reviews";
import { isNewYearThemeOn } from "@/config/seasonal";
import { categories, findProduct, products, reviews, site } from "@/lib/data";
import { priceLabel } from "@/lib/format";

export function HomeView() {
  const { home, contact } = site;
  const highlight = findProduct(home.highlight);
  const highlightPhoto = highlight?.images[0];
  const rest = products.filter((p) => p.slug !== home.highlight && p.slug !== home.heroProduct);
  const reviewsHeader = (
    <>
      <h2 id="reviews" className="text-4xl lg:text-5xl">آراء العملاء</h2>
      <p className="mt-2 max-w-xl text-lg text-cocoa">{reviewsIntro()}</p>
    </>
  );

  return (
    <>
      <section className="sunlit overflow-hidden">
        {isNewYearThemeOn(site.newYearStart) && <NewYearHeroOverlay start={site.newYearStart} />}
        <div className="shell grid items-center gap-y-4 pt-5 lg:min-h-[min(44rem,calc(100dvh-10rem))] lg:grid-cols-[1fr_1.05fr] lg:gap-x-8 lg:pt-8">
          <div className="lg:order-2">
            <HeroScene image={home.heroImage} alt={home.heroAlt} product={findProduct(home.heroProduct)} />
          </div>
          <div>
            <h1 className="text-[2.7rem] leading-[1.4] whitespace-pre-line xs:text-5xl lg:text-7xl lg:leading-[1.35]">{home.heroTitle}</h1>
            <p className="mt-3 max-w-md text-lg lg:text-xl">{home.heroText}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/gallery" prefetch={false} className="btn bg-bark text-paper hover:bg-espresso">شوف المعرض</Link>
              <Link href="/custom" prefetch={false} className="btn btn-paper">اطلب بفكرتك</Link>
            </div>
          </div>
        </div>
        <Hem fill="fill-paper" className="mt-4 lg:mt-0" />
      </section>

      {highlight && highlightPhoto && (
        <section className="shell pt-8 lg:pt-10" aria-labelledby="highlight">
          <div className="cloth grid overflow-hidden rounded-[2rem] md:grid-cols-2 lg:grid-cols-[1.05fr_1fr]">
            <Photo id={highlightPhoto.id} alt={highlightPhoto.alt} sizes="(min-width: 64rem) 38rem, (min-width: 48rem) 48vw, 92vw" className="aspect-square size-full object-cover md:aspect-auto md:max-h-[36rem]" style={{ objectPosition: "50% 62%" }} />
            <div className="flex flex-col items-start justify-center p-7 lg:p-14">
              <h2 id="highlight" className="text-4xl lg:text-5xl">{highlight.name}</h2>
              <p className="mt-3 max-w-md text-lg whitespace-pre-line lg:text-xl lg:leading-relaxed">{highlight.story}</p>
              <p className="mt-4 text-xl font-semibold text-bark">{priceLabel(highlight.price)}</p>
              <Link href={`/product/${highlight.slug}`} prefetch={false} className="btn btn-honey mt-6">{highlight.category === "letters" ? "اطلبها بحرفك" : "اطلب واحدة زيها"}</Link>
            </div>
          </div>
        </section>
      )}

      <section className="mt-16 lg:mt-24" aria-labelledby="categories">
        <Hem edge="slant" fill="fill-linen" />
        <div className="cloth">
          <div className="shell pt-6 pb-4">
            <h2 id="categories" className="text-4xl lg:text-5xl">بنطرّز إيه</h2>
            <ul className="mt-9 grid grid-cols-2 gap-x-5 gap-y-9 lg:grid-cols-4 lg:gap-x-9">
              {categories.map((category) => (
                <li key={category.id}>
                  <Link href={`/gallery?category=${category.id}`} prefetch={false} className="group mx-auto block max-w-64 text-center">
                    <span className="hoop transition-transform duration-500 ease-calm group-hover:-translate-y-1.5">
                      <span className="block aspect-square overflow-hidden rounded-full">
                        <Photo
                          id={category.cover.image}
                          alt=""
                          sizes="(min-width: 64rem) 24rem, 58vw"
                          className="size-full object-cover"
                          style={{ objectPosition: category.cover.focus, transformOrigin: category.cover.focus, scale: String(category.cover.zoom) }}
                        />
                      </span>
                    </span>
                    <h3 className="mt-5 text-2xl group-hover:text-bark lg:text-[1.7rem]">{category.name}</h3>
                    <p className="mt-1 text-sm text-cocoa lg:text-base">{category.blurb}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <Hem edge="slant" fill="fill-paper" mirrored className="mt-8" />
        </div>
      </section>

      <section className="shell pt-10 lg:pt-14">
        <Carousel
          label="من شغل منخت"
          header={
            <div className="flex flex-wrap items-baseline gap-x-6">
              <h2 className="text-4xl lg:text-5xl">من شغلنا</h2>
              <Link href="/gallery" prefetch={false} className="link py-2">كل القطع</Link>
            </div>
          }
        >
          {rest.map((product) => (
            <li key={product.slug} className="w-[68vw] max-w-72 snap-start lg:w-[17.5rem]">
              <ProductCard product={product} sizes="(min-width: 64rem) 18rem, 68vw" />
            </li>
          ))}
        </Carousel>
      </section>

      <section className="mt-10 lg:mt-16" aria-labelledby="reviews">
        <Hem fill="fill-linen" />
        <div className="cloth">
          <div className="shell pt-4 pb-2">
            {reviews.length > 0 ? (
              <ReviewCarousel header={reviewsHeader} />
            ) : (
              <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
                <div>{reviewsHeader}</div>
                <ReviewInvite />
              </div>
            )}
          </div>
          <Hem fill="fill-paper" mirrored className="mt-6" />
        </div>
      </section>

      <section className="shell pt-10 lg:pt-12" aria-labelledby="tiktok">
        <div className="relative overflow-hidden rounded-[2rem] bg-honey-light px-7 py-12 before:absolute before:inset-3 before:rounded-[1.4rem] before:border-2 before:border-dashed before:border-espresso/35 lg:px-16 lg:py-16">
          <div className="relative flex flex-col items-start gap-7 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 id="tiktok" className="text-4xl lg:text-5xl">في بالك قطعة؟</h2>
              <p className="mt-2 max-w-xl text-lg font-medium">احكي لنا عنها ونطرزها لك، أو اتفرج على الغرزة وهي بتتعمل على تيك توك.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/custom#order" prefetch={false} className="btn bg-bark text-paper hover:bg-espresso">اطلب قطعتك</Link>
              <a href={contact.tiktokUrl} target="_blank" rel="noopener" className="btn btn-paper"><TikTokIcon /><bdi>{contact.tiktokHandle}</bdi></a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
