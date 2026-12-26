import { AdminApp } from "@/components/admin/app";

// The token lives in this browser, so this page may only talk to itself and to GitHub.
const POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data: https://raw.githubusercontent.com",
  "connect-src 'self' https://api.github.com",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join("; ");

export default function AdminPage() {
  return (
    <>
      {/* The dev server needs eval, the published site does not. */}
      {process.env.NODE_ENV === "production" && <meta httpEquiv="Content-Security-Policy" content={POLICY} />}
      <AdminApp />
    </>
  );
}
