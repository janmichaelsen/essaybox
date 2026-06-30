import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ResenaForm from "./ResenaForm";

// ─── Types ────────────────────────────────────────────────────────────

interface PageProps {
  params: Promise<{ id: string }>;
}

// ─── Helpers ──────────────────────────────────────────────────────────

function formatDuration(seconds: number | null): string {
  if (!seconds) return "—";
  const mins = Math.round(seconds / 60);
  if (mins >= 60) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h}h ${m}min`;
  }
  return `${mins} min`;
}

function formatDate(date: Date | null): string {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("es-CL", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function Stars({ rating, size = "1rem" }: { rating: number; size?: string }) {
  const rounded = Math.round(rating * 2) / 2;
  return (
    <span className="stars" style={{ fontSize: size }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={`star ${i <= rounded ? "filled" : ""}`}>
          ★
        </span>
      ))}
    </span>
  );
}

// ─── Dynamic Metadata ─────────────────────────────────────────────────

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const video = await prisma.video.findUnique({
    where: { id: parseInt(id, 10) },
    select: { titulo: true },
  });

  if (!video) return { title: "Video no encontrado — EssayBox" };

  return {
    title: `${video.titulo} — EssayBox`,
    description: `Mira, califica y comenta "${video.titulo}" en EssayBox.`,
  };
}

// ─── Page Component ───────────────────────────────────────────────────

export default async function VideoDetailPage({ params }: PageProps) {
  const { id } = await params;
  const videoId = parseInt(id, 10);

  if (isNaN(videoId)) notFound();

  const video = await prisma.video.findUnique({
    where: { id: videoId },
    include: {
      canal: true,
      formato: true,
      videoTematicas: {
        include: { tematica: true },
      },
      resenas: {
        include: {
          usuario: { select: { username: true } },
        },
        orderBy: { fechaCreacion: "desc" },
      },
    },
  });

  if (!video) notFound();

  const rating = parseFloat(String(video.calificacionPromedio ?? 0));

  return (
    <div className="video-detail animate-fade-in">
      {/* ── Back link ───────────────────────────────────────── */}
      <Link href="/catalogo" className="video-detail-back">
        ← Volver al catálogo
      </Link>

      {/* ── Header ──────────────────────────────────────────── */}
      <div className="video-detail-header">
        <h1>{video.titulo}</h1>

        <div className="video-detail-meta">
          {video.canal && (
            <span className="video-detail-meta-item">
              📺 {video.canal.nombre}
            </span>
          )}
          {video.formato && (
            <span className="video-detail-meta-item">
              🎬 {video.formato.nombreEs}
            </span>
          )}
          <span className="video-detail-meta-item">
            ⏱ {formatDuration(video.duracion)}
          </span>
          <span className="video-detail-meta-item">
            📅 {formatDate(video.fechaPublicacion)}
          </span>
        </div>

        {/* Tags */}
        <div className="video-detail-tags">
          {video.videoTematicas.map(({ tematica }) => (
            <span key={tematica.id} className="badge badge-neutral">
              {tematica.nombreEs}
            </span>
          ))}
        </div>
      </div>

      {/* ── Cinematic poster (no API needed) ───────────────── */}
      <a
        href={video.urlVideo}
        target="_blank"
        rel="noopener noreferrer"
        className="video-detail-embed"
        style={{ textDecoration: "none", position: "relative" }}
      >
        {/* Gradient background */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `
              linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.85) 100%),
              linear-gradient(135deg,
                hsl(${(video.id * 37) % 360}, 35%, 18%) 0%,
                hsl(${((video.id * 37 + 40) % 360)}, 40%, 12%) 100%
              )
            `,
            borderRadius: "var(--radius)",
          }}
        />

        {/* Play button */}
        <div
          style={{
            position: "relative",
            zIndex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            height: "100%",
            width: "100%",
            gap: "1rem",
          }}
        >
          <div
            style={{
              width: "72px",
              height: "72px",
              borderRadius: "50%",
              background: "rgba(196, 101, 42, 0.9)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.75rem",
              color: "white",
              boxShadow: "0 0 40px rgba(196, 101, 42, 0.4)",
              transition: "transform 200ms ease, box-shadow 200ms ease",
            }}
          >
            ▶
          </div>
          <span
            style={{
              fontSize: "0.85rem",
              color: "rgba(255,255,255,0.7)",
              fontWeight: 500,
              letterSpacing: "0.05em",
            }}
          >
            Reproducir en YouTube
          </span>
        </div>

        {/* Bottom overlay: title + channel */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            padding: "1.5rem",
            zIndex: 2,
          }}
        >
          <div
            style={{
              fontSize: "1.1rem",
              fontWeight: 700,
              color: "white",
              lineHeight: 1.3,
              marginBottom: "0.4rem",
              fontFamily: "'Playfair Display', serif",
            }}
          >
            {video.titulo}
          </div>
          {video.canal && (
            <div
              style={{
                fontSize: "0.8rem",
                color: "rgba(255,255,255,0.6)",
              }}
            >
              {video.canal.nombre}
            </div>
          )}
        </div>

        {/* Duration badge */}
        {video.duracion && (
          <div
            style={{
              position: "absolute",
              top: "12px",
              right: "12px",
              zIndex: 2,
              padding: "4px 10px",
              fontSize: "0.75rem",
              fontWeight: 600,
              color: "white",
              background: "rgba(0,0,0,0.7)",
              borderRadius: "6px",
            }}
          >
            {formatDuration(video.duracion)}
          </div>
        )}
      </a>

      {/* ── Rating summary ──────────────────────────────────── */}
      <div className="video-detail-rating-box">
        <div className="video-detail-rating-number">{rating.toFixed(1)}</div>
        <div className="video-detail-rating-info">
          <Stars rating={rating} size="1.25rem" />
          <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
            {video.totalResenas ?? 0} reseñas
          </span>
        </div>
      </div>

      {/* ── Review form ─────────────────────────────────────── */}
      <div className="reviews-section">
        <h2 className="font-display">Reseñas</h2>
        <ResenaForm videoId={video.id} />

        {/* ── Existing reviews ────────────────────────────────── */}
        {video.resenas.length === 0 ? (
          <div className="empty-state" style={{ padding: "2rem" }}>
            <p className="empty-state-text">
              Aún no hay reseñas. ¡Sé el primero en opinar!
            </p>
          </div>
        ) : (
          video.resenas.map((resena) => (
            <div key={resena.id} className="review-card">
              <div className="review-card-header">
                <div>
                  <span className="review-card-user">
                    {resena.usuario.username}
                  </span>
                  <Stars rating={resena.calificacion} size="0.85rem" />
                </div>
                <span className="review-card-date">
                  {formatDate(resena.fechaCreacion)}
                </span>
              </div>
              {resena.comentario && (
                <p className="review-card-comment">{resena.comentario}</p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
