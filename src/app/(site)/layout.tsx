import { JsonLd } from "@/components/json-ld";
import { SiteShell } from "@/components/site-shell";
import { organizationSchema, websiteSchema } from "@/lib/seo";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteShell>{children}</SiteShell>
      <JsonLd data={organizationSchema} />
      <JsonLd data={websiteSchema} />
    </>
  );
}
