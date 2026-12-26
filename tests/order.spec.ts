import { expect, test } from "@playwright/test";
import { isValidPhone, pieces } from "../src/lib/format";
import { cartTotal, whatsappUrl } from "../src/lib/order";

test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop", "no browser involved"));

test("WhatsApp links work however the number was written", () => {
  for (const number of ["01012345678", "+20 101 234 5678", "0020 1012345678", "٠١٠١٢٣٤٥٦٧٨", "201012345678"]) {
    expect(whatsappUrl("x", number)).toBe("https://wa.me/201012345678?text=x");
  }
  expect(whatsappUrl("a&b\n؟", "")).toBe(`https://wa.me/?text=${encodeURIComponent("a&b\n؟")}`);
});

test("phone check accepts real numbers and rejects typos", () => {
  for (const ok of ["01112345678", "+201212345678", "٠١٥١٢٣٤٥٦٧٨", "+966 501234567"]) expect(isValidPhone(ok), ok).toBe(true);
  for (const bad of ["0101234567", "01312345678", "abc", "12345678901"]) expect(isValidPhone(bad), bad).toBe(false);
});

test("a cart total is only exact when every price is fixed", () => {
  const line = (price: Parameters<typeof cartTotal>[0][number]["product"]["price"], quantity = 1) => ({ product: { slug: "x", name: "x", price, image: null }, quantity, note: "" });
  expect(cartTotal([line({ mode: "fixed", amount: 350 }, 2)])).toEqual({ amount: 700, isExact: true });
  expect(cartTotal([line({ mode: "fixed", amount: 350 }), line({ mode: "hidden", amount: null })])).toEqual({ amount: 350, isExact: false });
});

test("Arabic counts", () => {
  expect([0, 1, 2, 3, 10, 11, 16].map(pieces)).toEqual(["مفيش قطع", "قطعة واحدة", "قطعتين", "3 قطع", "10 قطع", "11 قطعة", "16 قطعة"]);
});
