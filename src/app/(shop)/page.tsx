import Link from "next/link";

export default async function HomePage() {
  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center px-4 py-20 md:px-6">
      <section className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-zinc-500">
          Bienvenidos a CLAN OG
        </p>
        <h1 className="mt-6 text-4xl font-medium leading-tight tracking-tight text-white md:text-6xl">
          Vidriera para descubrir tu próximo look.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-zinc-400 md:text-base">
          Esta web funciona como una vidriera: explorá el catálogo y cuando te
          interese un producto, contactanos por WhatsApp o Instagram para
          coordinar la compra.
        </p>
        <div className="mt-10 flex justify-center">
          <Link
            href="/catalogo"
            className="rounded-full bg-white px-8 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200"
          >
            Ver catálogo
          </Link>
        </div>
      </section>
    </div>
  );
}
