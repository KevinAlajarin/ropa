import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const imgs = {
  remera:
    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80",
  buzo: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&q=80",
  campera:
    "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&q=80",
  pantalon:
    "https://images.unsplash.com/photo-1542272604-787c3835535d?w=800&q=80",
  zapas:
    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80",
};

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@tienda.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
  const hash = await bcrypt.hash(adminPassword, 12);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: { passwordHash: hash },
    create: { email: adminEmail, passwordHash: hash },
  });

  const categorySeed = [
    { name: "Remeras", slug: "remeras" },
    { name: "Buzos", slug: "buzos" },
    { name: "Camperas", slug: "camperas" },
    { name: "Shorts", slug: "shorts" },
    { name: "Pantalones", slug: "pantalones" },
    { name: "Zapatillas", slug: "zapatillas" },
    { name: "Lentes", slug: "lentes" },
    { name: "Ojotas", slug: "ojotas" },
    { name: "Relojes", slug: "relojes" },
    { name: "Gorras", slug: "gorras" },
  ] as const;

  const categories = await Promise.all(
    categorySeed.map((category) =>
      prisma.category.upsert({
        where: { slug: category.slug },
        update: { name: category.name },
        create: { name: category.name, slug: category.slug },
      }),
    ),
  );

  const categoryBySlug = new Map(categories.map((c) => [c.slug, c]));
  const remeras = categoryBySlug.get("remeras");
  const buzos = categoryBySlug.get("buzos");
  const camperas = categoryBySlug.get("camperas");
  const pantalones = categoryBySlug.get("pantalones");
  const zapatillas = categoryBySlug.get("zapatillas");

  if (!remeras || !buzos || !camperas || !pantalones || !zapatillas) {
    throw new Error("No se pudieron inicializar las categorías base del seed.");
  }

  const products: Array<{
    name: string;
    brand: string;
    slug: string;
    description: string;
    basePrice: number;
    isOnSale?: boolean;
    salePrice?: number;
    categoryId: string;
    image: string;
    variants: Array<{
      size?: string | null;
      color?: string | null;
      colorHex?: string | null;
      stock: number;
      priceOverride?: number | null;
    }>;
  }> = [
    {
      name: "Remera oversize esencial",
      brand: "Nike",
      slug: "remera-oversize-esencial",
      description:
        "Jersey premium 240g, corte relaxed. Acabado suave, ideal para layering.",
      basePrice: 28900,
      isOnSale: true,
      salePrice: 22900,
      categoryId: remeras.id,
      image: imgs.remera,
      variants: [
        { size: "S", color: "Negro", colorHex: "#0a0a0a", stock: 12 },
        { size: "M", color: "Negro", colorHex: "#0a0a0a", stock: 20 },
        { size: "L", color: "Negro", colorHex: "#0a0a0a", stock: 15 },
        { size: "M", color: "Gris perla", colorHex: "#9ca3af", stock: 10 },
      ],
    },
    {
      name: "Buzo capucha minimal",
      brand: "Adidas",
      slug: "buzo-capucha-minimal",
      description:
        "Felpa cepillada interior, capucha doble, puños rib. Silueta contemporánea.",
      basePrice: 54900,
      categoryId: buzos.id,
      image: imgs.buzo,
      variants: [
        { size: "S", color: "Carbón", colorHex: "#27272a", stock: 8 },
        { size: "M", color: "Carbón", colorHex: "#27272a", stock: 14 },
        { size: "L", color: "Carbón", colorHex: "#27272a", stock: 11 },
      ],
    },
    {
      name: "Campera técnica urbana",
      brand: "Puma",
      slug: "campera-tecnica-urbana",
      description:
        "Tejido repelente al agua, cierre oculto, bolsillos laterales. Para ciudad y viaje.",
      basePrice: 89900,
      categoryId: camperas.id,
      image: imgs.campera,
      variants: [
        { size: "M", color: "Negro", colorHex: "#0a0a0a", stock: 6 },
        { size: "L", color: "Negro", colorHex: "#0a0a0a", stock: 9 },
        { size: "XL", color: "Negro", colorHex: "#0a0a0a", stock: 4 },
      ],
    },
    {
      name: "Pantalón wide leg",
      brand: "New Balance",
      slug: "pantalon-wide-leg",
      description:
        "Denim estructurado, tiro medio, largo full. Perfil amplio y limpio.",
      basePrice: 62900,
      categoryId: pantalones.id,
      image: imgs.pantalon,
      variants: [
        { size: "38", color: "Índigo", colorHex: "#1e3a5f", stock: 7 },
        { size: "40", color: "Índigo", colorHex: "#1e3a5f", stock: 10 },
        { size: "42", color: "Índigo", colorHex: "#1e3a5f", stock: 8 },
        { size: "40", color: "Negro", colorHex: "#0a0a0a", stock: 5 },
      ],
    },
    {
      name: "Zapatillas street mono",
      brand: "Vans",
      slug: "zapatillas-street-mono",
      description:
        "Suela volumen, upper sintético mate. Comodidad diaria con estética runway.",
      basePrice: 112900,
      isOnSale: true,
      salePrice: 98900,
      categoryId: zapatillas.id,
      image: imgs.zapas,
      variants: [
        { size: "40", color: "Blanco roto", colorHex: "#e5e5e5", stock: 5, priceOverride: 115900 },
        { size: "41", color: "Blanco roto", colorHex: "#e5e5e5", stock: 6 },
        { size: "42", color: "Blanco roto", colorHex: "#e5e5e5", stock: 4 },
        { size: "43", color: "Blanco roto", colorHex: "#e5e5e5", stock: 3 },
      ],
    },
    {
      name: "Remera muscle rib",
      brand: "Converse",
      slug: "remera-muscle-rib",
      description:
        "Canalé fino, escote redondo. Segunda piel para looks minimal.",
      basePrice: 24900,
      categoryId: remeras.id,
      image: imgs.remera,
      variants: [
        { size: null, color: null, stock: 25 },
      ],
    },
  ];

  for (const p of products) {
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        brand: p.brand,
        description: p.description,
        basePrice: p.basePrice,
        isOnSale: p.isOnSale ?? false,
        salePrice: p.salePrice ?? null,
        categoryId: p.categoryId,
      },
      create: {
        name: p.name,
        brand: p.brand,
        slug: p.slug,
        description: p.description,
        basePrice: p.basePrice,
        isOnSale: p.isOnSale ?? false,
        salePrice: p.salePrice ?? null,
        categoryId: p.categoryId,
      },
    });

    await prisma.productImage.deleteMany({ where: { productId: product.id } });
    await prisma.productVariant.deleteMany({ where: { productId: product.id } });

    await prisma.productImage.create({
      data: {
        productId: product.id,
        url: p.image,
        alt: p.name,
        position: 0,
      },
    });

    for (const v of p.variants) {
      await prisma.productVariant.create({
        data: {
          productId: product.id,
          size: v.size,
          color: v.color,
          colorHex: v.colorHex,
          stock: v.stock,
          priceOverride: v.priceOverride ?? null,
        },
      });
    }
  }

  console.log("Seed OK. Admin:", adminEmail);
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
