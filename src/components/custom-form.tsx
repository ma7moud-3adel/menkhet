"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffectEvent, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { isValidPhone } from "@/lib/format";
import { customMessage, notifyWebhook, openInNewTab, whatsappUrl } from "@/lib/order";
import { SelectField, TextArea, TextField } from "./fields";
import { WhatsAppIcon } from "./icons";

type Props = { groups: { name: string; designs: { id: string; name: string }[] }[]; occasions: string[] };
type Errors = Partial<Record<"type" | "details" | "name" | "phone", string>>;
const OTHER = "حاجة تانية في دماغي";

const EMPTY = { type: "", design: "", occasion: "", date: "", details: "", name: "", phone: "", city: "" };

/** Reads ?idea=, so each picture can link straight to the form. It sits beside the fields, so waiting for the link never replaces them. */
function IdeaFromUrl({ onChoose }: { onChoose: (idea: string) => void }) {
  const idea = useSearchParams().get("idea");
  const choose = useEffectEvent(onChoose);
  useLayoutEffect(() => {
    if (idea) choose(idea);
  }, [idea]);
  return null;
}

export function CustomForm({ groups, occasions }: Props) {
  const [request, setRequest] = useState(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const set = (field: keyof typeof request) => (value: string) => setRequest((r) => ({ ...r, [field]: value }));

  // On a slow connection people start writing before the page is ready. Take that in, or the first update would empty the fields.
  useLayoutEffect(() => {
    const written = Object.keys(EMPTY).flatMap((field) => {
      const input = form.current?.querySelector<HTMLInputElement>(`#order-${field}`);
      return input?.value ? [[field, input.value]] : [];
    });
    if (written.length > 0) setRequest((r) => ({ ...r, ...Object.fromEntries(written) }));
  }, []);

  // Choosing another design changes only the type and design. Whatever the customer already wrote stays.
  function choose(idea: string) {
    const group = groups.find((g) => g.designs.some((d) => d.id === idea));
    const design = group?.designs.find((d) => d.id === idea);
    if (group && design) setRequest((r) => ({ ...r, type: group.name, design: design.name }));
  }

  // The link goes too, so choosing the same picture again still counts as a new choice.
  function dropDesign(type = request.type) {
    setRequest({ ...request, type, design: "" });
    window.history.replaceState(null, "", window.location.pathname);
  }

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found: Errors = {};
    if (!request.type) found.type = "اختار نوع القطعة";
    if (!request.details.trim() && !request.design) found.details = "احكي لنا الفكرة ولو في سطر واحد";
    if (!request.name.trim()) found.name = "اكتب اسمك عشان نعرف بنكلم مين";
    if (request.phone.trim() && !isValidPhone(request.phone)) found.phone = "الرقم ناقص أو فيه غلطة، راجعه";
    setErrors(found);
    const first = (["type", "details", "name", "phone"] as const).find((field) => found[field]);
    if (first) return document.getElementById(`order-${first}`)?.focus();

    const message = customMessage(request);
    notifyWebhook("custom", message, request);
    openInNewTab(whatsappUrl(message));
    setSent(true);
  }

  return (
    <form ref={form} onSubmit={send} noValidate className="space-y-5">
      <Suspense><IdeaFromUrl onChoose={choose} /></Suspense>
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField id="order-type" label="عاوز إيه؟" placeholder="اختار من هنا" options={[...groups.map((g) => g.name), OTHER]} value={request.type} onChange={dropDesign} error={errors.type} required />
        <SelectField id="order-occasion" label="لأنهي مناسبة؟" placeholder="من غير مناسبة" options={occasions} value={request.occasion} onChange={set("occasion")} />
      </div>
      {request.design && (
        <p className="flex flex-wrap items-center justify-between gap-x-4 rounded-xl bg-paper py-1 ps-4 pe-1.5">
          <span>فكرة زي: <strong className="font-semibold">{request.design}</strong></span>
          <button type="button" className="link min-h-11 px-3" onClick={() => dropDesign()}>شيلها</button>
        </p>
      )}
      <TextArea id="order-details" label="احكي لنا الفكرة" value={request.details} onChange={set("details")} error={errors.details} required={!request.design} hint="الأسماء، الألوان، المقاس، وأي تفصيلة في بالك. لو عندك صورة أو رسمة، ابعتها في شات واتساب بعد الرسالة." />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField id="order-name" label="اسمك" autoComplete="name" value={request.name} onChange={set("name")} error={errors.name} required />
        <TextField id="order-phone" label="موبايلك (لو حابب نكلمك)" type="tel" autoComplete="tel" value={request.phone} onChange={set("phone")} error={errors.phone} />
        <TextField id="order-city" label="المحافظة" autoComplete="address-level1" value={request.city} onChange={set("city")} />
        <TextField id="order-date" label="محتاجها يوم إيه؟" type="date" value={request.date} onChange={set("date")} />
      </div>
      <button type="submit" className="btn btn-honey w-full sm:w-auto"><WhatsAppIcon />ابعت الفكرة على واتساب</button>
      <p role="status" className="text-cocoa">{sent && "فتحنالك واتساب بالرسالة جاهزة، فاضل تدوس إرسال."}</p>
    </form>
  );
}
