import { ProductEditor } from "@/components/admin/ProductEditor";

export default async function EditProductPage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await props.params;
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-medium text-white">Editar producto</h1>
        <p className="mt-2 text-sm text-zinc-500">ID: {id}</p>
      </div>
      <ProductEditor productId={id} />
    </div>
  );
}
