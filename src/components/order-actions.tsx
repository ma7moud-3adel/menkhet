"use client";

import { useState } from "react";
import { addToCart } from "@/lib/cart";
import { openInNewTab, productMessage, whatsappUrl } from "@/lib/order";
import { CART_ID, openDialog } from "./dialogs";
import { BagIcon, TikTokIcon, WhatsAppIcon } from "./icons";

type Props = { product: { slug: string; name: string }; tiktokUrl: string };

export function OrderActions({ product, tiktokUrl }: Props) {
  const [copyResult, setCopyResult] = useState("");
  const message = productMessage(product);

  function add() {
    addToCart(product.slug);
    openDialog(CART_ID);
  }

  // TikTok has no pre-filled messages, so the text is copied and pasted by the customer.
  async function orderOnTikTok() {
    // Copy before leaving: browsers refuse clipboard writes once the page loses focus.
    try {
      await navigator.clipboard.writeText(message);
      setCopyResult("نسخنا لك رسالة فيها اسم القطعة ولينكها، الصقها في الشات.");
    } catch {
      setCopyResult(`اكتب لنا في الشات اسم القطعة: ${product.name}`);
    }
    openInNewTab(tiktokUrl);
  }

  return (
    <div>
      <div className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-2 gap-2 border-t border-flax bg-paper/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:static lg:border-0 lg:bg-transparent lg:p-0">
        <button type="button" className="btn btn-honey px-3" onClick={add}><BagIcon />أضف للسلة</button>
        <a href={whatsappUrl(message)} target="_blank" rel="noopener" className="btn btn-paper px-3"><WhatsAppIcon />اطلب واحدة زيها</a>
      </div>
      <button type="button" onClick={orderOnTikTok} className="mt-3 inline-flex min-h-11 items-center gap-2.5 text-bark hover:underline">
        <TikTokIcon />
        أو كلمنا رسالة على تيك توك
      </button>
      <p role="status" className="text-sm text-cocoa">{copyResult}</p>
    </div>
  );
}
