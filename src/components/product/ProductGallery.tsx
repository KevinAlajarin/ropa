"use client";

import Image from "next/image";
import { useState } from "react";

export function ProductGallery({
  images,
  productName,
}: {
  images: { url: string; alt: string | null }[];
  productName: string;
}) {
  const [active, setActive] = useState(0);
  const main = images[active] ?? images[0];

  if (!main) {
    return (
      <div className="flex aspect-[3/4] items-center justify-center rounded-2xl border border-zinc-900 bg-zinc-950 text-sm text-zinc-600">
        Sin imágenes
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-zinc-900 bg-zinc-900">
        <Image
          src={main.url}
          alt={main.alt || productName}
          fill
          className="object-cover"
          sizes="(max-width:1024px) 100vw, 50vw"
          priority
        />
      </div>
      {images.length > 1 ? (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={img.url + i}
              type="button"
              onClick={() => setActive(i)}
              className={`relative h-20 w-16 flex-shrink-0 overflow-hidden rounded-lg border ${i === active ? "border-white" : "border-zinc-800"}`}
            >
              <Image
                src={img.url}
                alt={img.alt || productName}
                fill
                className="object-cover"
                sizes="64px"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
