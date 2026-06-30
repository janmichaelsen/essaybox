import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "EssayBox — Refugio Crítico de Videoensayos",
  description:
    "Plataforma comunitaria para descubrir, catalogar y debatir videoensayos y documentales independientes de formato largo. Filtros temáticos, reseñas de usuarios y más.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${playfair.variable} ${inter.variable}`}
    >
      <body>
        {/* ─── HEADER GLOBAL ──────────────────────────────────── */}
        <header className="header">
          <Link href="/" className="header-logo">
            Essay<span className="logo-accent">Box</span>
          </Link>
          <nav className="header-nav">
            <Link href="/catalogo">Catálogo</Link>
          </nav>
        </header>

        {/* ─── CONTENT ────────────────────────────────────────── */}
        {children}

        {/* ─── FOOTER ─────────────────────────────────────────── */}
        <footer className="footer">
          EssayBox © 2025 — Proyecto POC · Ingeniería de Software · ODS 4 & 9
        </footer>
      </body>
    </html>
  );
}
