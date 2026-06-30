import type { Metadata } from "next";
import CatalogoClient from "./CatalogoClient";

export const metadata: Metadata = {
  title: "Catálogo — EssayBox",
  description:
    "Explora más de 1.000 videoensayos y documentales independientes. Filtra por creador, temática, formato y calificación.",
};

/**
 * Server Component wrapper for the catalog page.
 * Renders the CatalogoClient which handles all interactivity.
 */
export default function CatalogoPage() {
  return <CatalogoClient />;
}
