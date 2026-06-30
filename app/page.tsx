import Link from "next/link";

export default function Home() {
  return (
    <>
      {/* ─── HERO ───────────────────────────────────────────── */}
      <section className="hero">
        <span className="hero-tagline">El refugio del formato largo</span>
        <h1 className="hero-title font-display">
          Descubre las joyas ocultas del videoensayo
        </h1>
        <p className="hero-subtitle">
          En un internet dominado por los 60 segundos, EssayBox centraliza los
          videoensayos y documentales independientes que conllevan semanas de
          investigación — para que nunca más se pierdan en el algoritmo.
        </p>
        <Link href="/catalogo" className="hero-cta">
          Explorar catálogo →
        </Link>

        <div className="stats-bar">
          <div className="stat-item animate-fade-in">
            <div className="stat-number">1.100+</div>
            <div className="stat-label">Videos</div>
          </div>
          <div className="stat-item animate-fade-in">
            <div className="stat-number">25</div>
            <div className="stat-label">Canales</div>
          </div>
          <div className="stat-item animate-fade-in">
            <div className="stat-number">15</div>
            <div className="stat-label">Temáticas</div>
          </div>
          <div className="stat-item animate-fade-in">
            <div className="stat-number">1.000+</div>
            <div className="stat-label">Reseñas</div>
          </div>
        </div>
      </section>

      {/* ─── ABOUT ──────────────────────────────────────────── */}
      <section className="about-section">
        <h2 className="font-display">¿Qué es EssayBox?</h2>
        <p>
          EssayBox es una plataforma comunitaria bilingüe diseñada para
          centralizar, ordenar y descubrir videoensayos y documentales
          independientes de formato largo. Permite filtrar por creador,
          temática, formato y calificación, además de fomentar el debate
          a través de reseñas especializadas.
        </p>
        <div className="about-badges">
          <span className="badge">ODS 4 — Educación de Calidad</span>
          <span className="badge">ODS 9 — Innovación e Infraestructura</span>
        </div>
      </section>
    </>
  );
}
