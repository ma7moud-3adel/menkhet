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
