"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { MAX_QUANTITY, clearCart, removeFromCart, updateLine, useCart } from "@/lib/cart";
import { isValidPhone, money, priceLabel } from "@/lib/format";
import { cartMessage, cartTotal, notifyWebhook, openInNewTab, whatsappUrl, type CartLine } from "@/lib/order";
import type { CartProduct } from "@/lib/types";
import { CART_ID, closeDialog, closeOnBackdrop } from "./dialogs";
import { TextField } from "./fields";
import { CloseIcon, MinusIcon, PlusIcon, TrashIcon, WhatsAppIcon } from "./icons";
import { Photo } from "./photo";

const close = () => closeDialog(CART_ID);
const step = "grid size-11 place-items-center rounded-md text-bark hover:bg-linen disabled:opacity-35";

export function CartDrawer({ products }: { products: CartProduct[] }) {
  const stored = useCart();
  const [customer, setCustomer] = useState({ name: "", phone: "", city: "" });
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [sent, setSent] = useState(false);

  const lines: CartLine[] = stored.flatMap(({ slug, quantity, note }) => {
    const product = products.find((p) => p.slug === slug);
    return product ? [{ product, quantity, note }] : [];
  });
  const total = cartTotal(lines);

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found: typeof errors = {};
    if (!customer.name.trim()) found.name = "اكتب اسمك عشان نعرف بنكلم مين";
    if (customer.phone.trim() && !isValidPhone(customer.phone)) found.phone = "الرقم ناقص أو فيه غلطة، راجعه";
    setErrors(found);
    const firstError = found.name ? "cart-name" : found.phone ? "cart-phone" : null;
    if (firstError) return document.getElementById(firstError)?.focus();

    const message = cartMessage(lines, customer);
    notifyWebhook("cart", message, {
      customer,
      items: lines.map((l) => ({ slug: l.product.slug, name: l.product.name, quantity: l.quantity, note: l.note })),
      total,
    });
    openInNewTab(whatsappUrl(message));
    setSent(true);
  }

  return (
    <dialog id={CART_ID} className="drawer" aria-labelledby="cart-title" {...closeOnBackdrop} onClose={() => setSent(false)}>
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between px-5 pt-4 pb-3">
          <h2 id="cart-title" className="text-2xl">سلتك</h2>
          <button type="button" onClick={close} className={step} aria-label="اقفل السلة"><CloseIcon /></button>
        </div>
        <div className="stitch-x mx-5 shrink-0" aria-hidden="true" />

        {lines.length === 0 ? (
          <div className="m-auto max-w-72 px-5 text-center">
            <p className="font-display text-2xl text-bark">السلة لسه فاضية</p>
            <p className="mt-2 text-cocoa">لف في المعرض، ولما قطعة تعجبك ضيفها هنا ونعملك واحدة زيها.</p>
            <Link href="/gallery" onClick={close} className="btn btn-honey mt-6">شوف المعرض</Link>
          </div>
        ) : (
          <form onSubmit={send} noValidate className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">
              <ul className="space-y-6">
                {lines.map(({ product, quantity, note }) => (
                  <li key={product.slug} className="grid grid-cols-[5rem_1fr] gap-x-4">
                    <Link href={`/product/${product.slug}`} onClick={close} tabIndex={-1} aria-hidden="true">
                      <span className="sewn block aspect-3/4">
                        {product.image && <Photo id={product.image.id} alt="" sizes="80px" className="size-full object-cover" />}
                      </span>
                    </Link>
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link href={`/product/${product.slug}`} onClick={close} className="font-semibold hover:text-bark">{product.name}</Link>
                        <button type="button" className={`${step} -me-2 -mt-1.5 shrink-0`} onClick={() => removeFromCart(product.slug)} aria-label={`شيل ${product.name} من السلة`}>
                          <TrashIcon />
                        </button>
                      </div>
                      <p className="text-sm text-bark">{priceLabel(product.price)}</p>
                      <div className="mt-1 -ms-2.5 flex items-center gap-1">
                        <button type="button" className={step} disabled={quantity >= MAX_QUANTITY} onClick={() => updateLine(product.slug, { quantity: quantity + 1 })} aria-label={`زوّد عدد ${product.name}`}><PlusIcon /></button>
                        <span className="min-w-6 text-center" aria-live="polite">{quantity}</span>
                        <button type="button" className={step} disabled={quantity <= 1} onClick={() => updateLine(product.slug, { quantity: quantity - 1 })} aria-label={`قلّل عدد ${product.name}`}><MinusIcon /></button>
                      </div>
                    </div>
                    <div className="col-span-2 mt-3">
                      <TextField id={`note-${product.slug}`} label="الاسم أو الحرف أو اللون اللي عاوزه" value={note} maxLength={300} onChange={(value) => updateLine(product.slug, { note: value })} />
                    </div>
                  </li>
                ))}
              </ul>
              <div className="stitch-x my-6 opacity-60" aria-hidden="true" />
              <div className="space-y-4">
                <TextField id="cart-name" label="اسمك" autoComplete="name" value={customer.name} error={errors.name} required onChange={(name) => setCustomer({ ...customer, name })} />
                <TextField id="cart-phone" label="موبايلك (لو حابب نكلمك)" type="tel" autoComplete="tel" value={customer.phone} error={errors.phone} onChange={(phone) => setCustomer({ ...customer, phone })} />
                <TextField id="cart-city" label="المحافظة" autoComplete="address-level1" value={customer.city} onChange={(city) => setCustomer({ ...customer, city })} />
              </div>
            </div>
            <div className="border-t border-flax p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              {total.amount > 0 && (
                <p className="flex items-baseline justify-between">
                  <span>{total.isExact ? "الإجمالي" : "الإجمالي المبدئي"}</span>
                  <span className="text-xl font-semibold text-bark">{money(total.amount)}</span>
                </p>
              )}
              <p className="mt-1 mb-4 text-sm text-cocoa">السعر النهائي والشحن بنتفق عليهم في الرسالة، قبل ما الشغل يبدأ.</p>
              <button type="submit" className="btn btn-honey w-full"><WhatsAppIcon />ابعت الطلب على واتساب</button>
              <div role="status">
                {sent && (
                  <p className="mt-4 text-sm">
                    فتحنالك واتساب بالطلب جاهز، فاضل تدوس إرسال.{" "}
                    <button type="button" className="link py-2" onClick={clearCart}>بعته، فضّي السلة</button>
                  </p>
                )}
              </div>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
