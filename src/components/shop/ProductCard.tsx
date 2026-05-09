import Image from "next/image";
import Link from "next/link";

export type ProductCardProps = {
  slug: string;
  name: string;
  imageUrl: string | null;
  imageAlt: string;
  priceLabel: string;
  secondaryPriceLabel?: string;
  isOnSale?: boolean;
};

export function ProductCard({
  slug,
  name,
  imageUrl,
  imageAlt,
  priceLabel,
  secondaryPriceLabel,
  isOnSale,
}: ProductCardProps) {
  return (
    <Link
      href={`/producto/${slug}`}
      className="group block animate-fade-in"
    >
      <article className="overflow-hidden rounded-2xl border border-zinc-900 bg-zinc-950/40 transition duration-300 hover:border-zinc-800">
        <div className="relative aspect-[3/4] bg-zinc-900">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={imageAlt}
              fill
              className="object-cover transition duration-500 group-hover:scale-[1.03]"
              sizes="(max-width:768px) 100vw, 33vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-zinc-600">
              Sin imagen
            </div>
          )}
          {isOnSale ? (
            <span className="absolute left-3 top-3 rounded-full bg-white px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-black">
              Oferta
            </span>
          ) : null}
        </div>
        <div className="space-y-1 px-4 py-4">
          <h2 className="text-sm font-medium text-zinc-100">{name}</h2>
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-sm text-zinc-300">{priceLabel}</span>
            {secondaryPriceLabel ? (
              <span className="text-xs text-zinc-600 line-through">
                {secondaryPriceLabel}
              </span>
            ) : null}
          </div>
        </div>
      </article>
    </Link>
  );
}
