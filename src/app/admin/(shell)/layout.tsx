import Link from "next/link";
import { LogoutButton } from "@/components/admin/LogoutButton";

export const dynamic = "force-dynamic";

export default function AdminShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <header className="border-b border-zinc-900">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 md:px-6">
          <Link
            href="/admin/dashboard"
            className="text-xs font-semibold tracking-[0.25em]"
          >
            CLAN OG ADMIN
          </Link>
          <nav className="flex gap-6 text-xs uppercase tracking-widest text-zinc-500">
            <Link href="/admin/dashboard" className="hover:text-zinc-200">
              Inicio
            </Link>
            <Link href="/admin/productos" className="hover:text-zinc-200">
              Productos
            </Link>
            <Link href="/" className="hover:text-zinc-200">
              Tienda
            </Link>
            <LogoutButton />
          </nav>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-4 py-10 md:px-6">{children}</div>
    </>
  );
}
