import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatARS } from "@/lib/money";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    include: {
      category: true,
      images: { orderBy: { position: "asc" }, take: 1 },
      variants: true,
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-medium text-white">Productos</h1>
          <p className="mt-2 text-sm text-zinc-500">
            Gestioná catálogo, precios y stock.
          </p>
        </div>
        <Link
          href="/admin/productos/nuevo"
          className="inline-flex justify-center rounded-full bg-white px-5 py-2 text-sm font-semibold text-black hover:bg-zinc-200"
        >
          Crear
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-zinc-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-900 bg-zinc-950/80 text-xs uppercase tracking-widest text-zinc-500">
            <tr>
              <th className="px-4 py-3 font-medium">Nombre</th>
              <th className="px-4 py-3 font-medium">Categoría</th>
              <th className="px-4 py-3 font-medium">Precio base</th>
              <th className="px-4 py-3 font-medium">Stock</th>
              <th className="px-4 py-3 font-medium" />
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-900">
            {products.map((p) => {
              const stock = p.variants.reduce((a, v) => a + v.stock, 0);
              return (
                <tr key={p.id} className="text-zinc-300">
                  <td className="px-4 py-3 text-white">{p.name}</td>
                  <td className="px-4 py-3">{p.category.name}</td>
                  <td className="px-4 py-3">
                    {formatARS(Number(p.basePrice))}
                  </td>
                  <td className="px-4 py-3">{stock}</td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/productos/${p.id}/editar`}
                      className="text-xs uppercase tracking-widest text-zinc-500 hover:text-white"
                    >
                      Editar
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
