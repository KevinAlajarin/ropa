import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "CLAN OG — Catalogo",
    template: "%s · CLAN OG",
  },
  description:
    "Vidriera de indumentaria. Consultá disponibilidad y coordiná tu compra por WhatsApp.",
  openGraph: {
    title: "CLAN OG — Catalogo",
    description: "Catalogo de indumentaria con atencion directa por WhatsApp.",
    locale: "es_AR",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#050505] text-zinc-100">
        {children}
      </body>
    </html>
  );
}
