import { ProductEditor } from "@/components/admin/ProductEditor";

export default function NewProductPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-medium text-white">Nuevo producto</h1>
        <p className="mt-2 text-sm text-zinc-500">
          Completá datos, URLs de imagen y variantes.
        </p>
      </div>
      <ProductEditor />
    </div>
  );
}
