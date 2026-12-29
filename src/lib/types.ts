export type Price =
  | { mode: "fixed" | "from"; amount: number }
  | { mode: "hidden"; amount: null };

export type ProductImage = { id: string; alt: string };

export type Product = {
  slug: string;
  name: string;
  category: string;
  occasions: string[];
  summary: string;
  /** Two lines, separated by a line break. */
  story: string;
  price: Price;
  images: ProductImage[];
  /** Pieces also stay off the site until they have a photo. */
  visible: boolean;
};

export type Category = {
  id: string;
  name: string;
  blurb: string;
  cover: { image: string; focus: string; zoom: number };
};

export type Occasion = { id: string; name: string };

export type Review = {
  id: string;
  product: string;
  text: string;
  author: string;
  published: boolean;
};

/** One picture on the custom-order page. `image` is a file in public/images/custom. */
export type Idea = { id: string; name: string; image: string; alt: string; visible: boolean };

export type IdeaGroup = { id: string; name: string; text: string; designs: Idea[] };

/** What the cart needs to know about a piece, small enough to ship to every page. */
export type CartProduct = { slug: string; name: string; price: Price; image: ProductImage | null };

export type ImageSize = { width: number; height: number; widths: number[] };
export type ImageSizes = Record<string, ImageSize>;

export type Site = {
  name: string;
  nameLatin: string;
  url: string;
  title: string;
  description: string;
  logo: string;
  logoSmall: string;
  contact: { whatsapp: string; tiktokHandle: string; tiktokUrl: string; instagramUrl: string; facebookUrl: string };
  webhookUrl: string;
  /** While true, prices are placeholders and stay out of search results. */
  demoPrices: boolean;
  navigation: { href: string; label: string }[];
  footerText: string;
  /** The day the New Year look was turned on, as 2027-12-25. Empty or missing while it is off. See config/seasonal.ts. */
  newYearStart?: string;
  home: { heroTitle: string; heroText: string; heroProduct: string; heroImage: string; heroAlt: string; highlight: string };
};

/** Everything in src/data, one key per file. */
export type Content = {
  catalog: { categories: Category[]; occasions: Occasion[]; products: Product[] };
  ideas: { groups: IdeaGroup[] };
  reviews: { intro: string; pendingNote: string; reviews: Review[] };
  site: Site;
  sizes: ImageSizes;
};
