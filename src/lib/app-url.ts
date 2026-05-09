export function getAppUrl(): string {
  const url =
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "");
  if (!url) return "http://localhost:3000";
  return url.replace(/\/$/, "");
}
