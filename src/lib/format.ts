import type { Price } from "./types";

const number = new Intl.NumberFormat("en-US");

export const money = (amount: number) => `${number.format(amount)} جنيه`;

export function priceLabel(price: Price) {
  if (price.mode === "hidden") return "السعر حسب الطلب";
  return price.mode === "from" ? `يبدأ من ${money(price.amount)}` : money(price.amount);
}

/** Arabic counts change the noun: قطعة، قطعتين، 3 قطع، 11 قطعة. */
export function pieces(count: number) {
  if (count === 0) return "مفيش قطع";
  if (count === 1) return "قطعة واحدة";
  if (count === 2) return "قطعتين";
  return count <= 10 ? `${count} قطع` : `${count} قطعة`;
}

const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

/** Phone digits only, with Arabic numerals converted. */
export function phoneDigits(input: string) {
  return input.replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d))).replace(/\D/g, "");
}

/** wa.me needs the country code, but Egyptians write mobiles as 010... */
export const internationalPhone = (input: string) => phoneDigits(input).replace(/^00/, "").replace(/^0?(1[0125]\d{8})$/, "20$1");

export function isValidPhone(input: string) {
  const digits = phoneDigits(input);
  return /^(?:0020|20)?0?1[0125]\d{8}$/.test(digits) || (/^\s*(?:\+|00)/.test(input) && digits.length >= 10 && digits.length <= 16);
}
