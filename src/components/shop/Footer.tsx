import Link from "next/link";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function Footer() {
  const whatsappUrl = buildWhatsAppUrl(
    "Hola! Quiero consultar por productos de CLAN OG.",
  );
  const instagramUrl = process.env.NEXT_PUBLIC_INSTAGRAM_URL?.trim();

  return (
    <footer
      id="contacto"
      className="mt-auto scroll-mt-24 border-t border-zinc-900 py-12 text-zinc-600"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 md:flex-row md:items-end md:justify-between md:px-6">
        <div>
          <p className="text-xs font-semibold tracking-[0.25em] text-zinc-400">
            CLAN OG
          </p>
          <p className="mt-2 max-w-sm text-sm leading-relaxed">
            Vidriera de indumentaria. Si te interesa un producto, escribinos y te
            ayudamos por WhatsApp o Instagram.
          </p>
        </div>
        <div className="flex flex-wrap gap-8 text-xs uppercase tracking-widest">
          {whatsappUrl ? (
            <Link
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-zinc-300"
            >
              WhatsApp
            </Link>
          ) : (
            <span className="text-zinc-500">WhatsApp (configurar)</span>
          )}
          {instagramUrl ? (
            <Link
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-zinc-300"
            >
              Instagram
            </Link>
          ) : (
            <span className="text-zinc-500">Instagram (configurar)</span>
          )}
        </div>
      </div>
    </footer>
  );
}
