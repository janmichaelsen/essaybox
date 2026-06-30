import Link from "next/link";

/**
 * Generates a deterministic gradient based on video ID for the thumbnail.
 */
function getThumbGradient(id: number): string {
  const hue1 = (id * 37) % 360;
  const hue2 = (hue1 + 40) % 360;
  return `linear-gradient(135deg, hsl(${hue1}, 35%, 18%) 0%, hsl(${hue2}, 40%, 12%) 100%)`;
}

/**
 * Formats seconds into "Xh Ym" or "Xm" display.
 */
function formatDuration(seconds: number | null): string {
  if (!seconds) return "—";
  const mins = Math.round(seconds / 60);
  if (mins >= 60) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h}h ${m}m`;
  }
  return `${mins} min`;
}

/**
 * Renders filled/empty stars for a given rating (0-5).
 */
function Stars({ rating }: { rating: number }) {
  const rounded = Math.round(rating * 2) / 2; // round to nearest 0.5
  return (
    <span className="stars" aria-label={`${rating.toFixed(1)} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={`star ${i <= rounded ? "filled" : ""}`}>
          ★
        </span>
      ))}
    </span>
  );
}

// ─── Types (match API response shape) ─────────────────────────────────

interface VideoCardProps {
  id: number;
  titulo: string;
  duracion: number | null;
  calificacionPromedio: string | number | null;
  totalResenas: number | null;
  canal: { id: number; nombre: string } | null;
  formato: { id: number; nombreEs: string } | null;
}

export default function VideoCard({
  id,
  titulo,
  duracion,
  calificacionPromedio,
  totalResenas,
  canal,
  formato,
}: VideoCardProps) {
  const rating = parseFloat(String(calificacionPromedio ?? 0));

  return (
    <Link href={`/videos/${id}`} className="video-card" id={`video-card-${id}`}>
      {/* Thumbnail */}
      <div className="video-card-thumbnail">
        <div
          className="thumb-gradient"
          style={{ background: getThumbGradient(id) }}
        />
        <span className="thumb-icon">▶</span>
        <span className="video-card-duration">{formatDuration(duracion)}</span>
      </div>

      {/* Body */}
      <div className="video-card-body">
        <div className="video-card-title">{titulo}</div>

        {canal && <div className="video-card-channel">{canal.nombre}</div>}

        {formato && (
          <span className="badge" style={{ alignSelf: "flex-start" }}>
            {formato.nombreEs}
          </span>
        )}

        <div className="video-card-meta">
          <div className="video-card-rating">
            <Stars rating={rating} />
            <span style={{ marginLeft: "0.25rem" }}>{rating.toFixed(1)}</span>
          </div>
          <span className="video-card-reviews">
            {totalResenas ?? 0} reseñas
          </span>
        </div>
      </div>
    </Link>
  );
}
