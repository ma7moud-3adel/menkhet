import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { CustomView } from "@/views/custom";

export const metadata: Metadata = pageMetadata({
  title: "تقدر تطلب إيه من منخت | تطريز بالاسم والتاريخ",
  description: "هدايا بالاسم والتاريخ، بيني وسكارف، ميداليات وكي تشين، شنط توت باج وتطريز على ملابسك. اختار فكرة أو احكي لنا فكرتك ونطرزها لك بالإيد.",
  path: "/custom",
});

export default CustomView;
