import site from "@/data/site.json";
import { internationalPhone, money, priceLabel } from "./format";
import type { CartProduct } from "./types";
import { absolute } from "./urls";

export type CartLine = { product: CartProduct; quantity: number; note: string };
export type Customer = { name: string; phone: string; city: string };
export type CustomRequest = Customer & { type: string; design: string; occasion: string; date: string; details: string };

/** Without a number in site.json, WhatsApp opens and asks who to send the message to. */
export function whatsappUrl(message: string, number = site.contact.whatsapp) {
  return `https://wa.me/${internationalPhone(number)}?text=${encodeURIComponent(message)}`;
}

export function productMessage(product: { slug: string; name: string }) {
  return `أهلًا منخت، عجبتني "${product.name}" وعاوز أطلب واحدة زيها.\n${absolute(`/product/${product.slug}`)}`;
}

export function cartTotal(lines: CartLine[]) {
  let amount = 0;
  let isExact = true;
  for (const { product, quantity } of lines) {
    if (product.price.mode !== "fixed") isExact = false;
    amount += (product.price.amount ?? 0) * quantity;
  }
  return { amount, isExact };
}

const filled = (rows: [label: string, value: string][]) =>
  rows.filter(([, value]) => value.trim()).map(([label, value]) => `${label}: ${value.trim()}`);

export function cartMessage(lines: CartLine[], customer: Customer) {
  const items = lines.map(({ product, quantity, note }, i) =>
    [
      `${i + 1}. ${product.name} (العدد ${quantity})`,
      `   ${priceLabel(product.price)}`,
      ...(note.trim() ? [`   التفاصيل: ${note.trim()}`] : []),
      `   ${absolute(`/product/${product.slug}`)}`,
    ].join("\n"),
  );
  const { amount, isExact } = cartTotal(lines);
  const total = amount > 0 ? [`${isExact ? "الإجمالي" : "الإجمالي المبدئي"}: ${money(amount)}`] : [];
  const who = filled([["الاسم", customer.name], ["الموبايل", customer.phone], ["المحافظة", customer.city]]);
  return ["أهلًا منخت، عاوز أطلب القطع دي:", items.join("\n\n"), total.join(""), who.join("\n")].filter(Boolean).join("\n\n");
}

export function customMessage(request: CustomRequest) {
  const rows = filled([
    ["عاوز", request.type],
    ["فكرة زي", request.design],
    ["المناسبة", request.occasion],
    ["محتاجها يوم", request.date],
    ["التفاصيل", request.details],
    ["الاسم", request.name],
    ["الموبايل", request.phone],
    ["المحافظة", request.city],
  ]);
  return `أهلًا منخت، عندي فكرة قطعة:\n\n${rows.join("\n")}`;
}

/**
 * Sends a copy of the order to the optional webhook. The order itself always goes through
 * WhatsApp, so a webhook that is down must never block the customer.
 */
export function notifyWebhook(kind: "cart" | "custom", message: string, data: unknown) {
  if (!site.webhookUrl.startsWith("https://")) return;
  void fetch(site.webhookUrl, {
    method: "POST",
    mode: "no-cors",
    keepalive: true,
    headers: { "Content-Type": "text/plain;charset=UTF-8" },
    body: JSON.stringify({ kind, message, data, sentAt: new Date().toISOString() }),
  }).catch(() => undefined);
}

/** A real link click survives in-app browsers, where window.open is often blocked. */
export function openInNewTab(url: string) {
  const link = document.createElement("a");
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener";
  document.body.append(link);
  link.click();
  link.remove();
}
