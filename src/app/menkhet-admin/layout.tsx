import type { Metadata } from "next";

/** Reached only by typing the address. The content is protected by the GitHub token, not by the address. */
export const metadata: Metadata = {
  title: "لوحة التحكم",
  description: "",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
