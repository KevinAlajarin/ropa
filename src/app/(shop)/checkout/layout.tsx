import { Suspense } from "react";

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-24 text-sm text-zinc-500">
          Cargando checkout…
        </div>
      }
    >
      {children}
    </Suspense>
  );
}
