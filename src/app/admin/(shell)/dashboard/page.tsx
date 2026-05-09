import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function AdminDashboardPage() {
  const [products, ordersPending, ordersPaid] = await Promise.all([
    prisma.product.count(),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.order.count({ where: { status: "COMPLETED" } }),
  ]);

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-medium text-white">Panel</h1>
        <p className="mt-2 text-sm text-zinc-500">
          Resumen rápido de la tienda.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-zinc-900 bg-zinc-950/50 p-6">
          <p className="text-xs uppercase tracking-widest text-zinc-500">
            Productos
          </p>
          <p className="mt-3 text-3xl font-medium text-white">{products}</p>
        </div>
        <div className="rounded-2xl border border-zinc-900 bg-zinc-950/50 p-6">
          <p className="text-xs uppercase tracking-widest text-zinc-500">
            Órdenes pendientes
          </p>
          <p className="mt-3 text-3xl font-medium text-white">
            {ordersPending}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-900 bg-zinc-950/50 p-6">
          <p className="text-xs uppercase tracking-widest text-zinc-500">
            Pagos confirmados
          </p>
          <p className="mt-3 text-3xl font-medium text-white">{ordersPaid}</p>
        </div>
      </div>

      <Link
        href="/admin/productos/nuevo"
        className="inline-flex rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-black hover:bg-zinc-200"
      >
        Nuevo producto
      </Link>
    </div>
  );
}
