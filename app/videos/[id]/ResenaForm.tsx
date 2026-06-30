"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface ResenaFormProps {
  videoId: number;
}

export default function ResenaForm({ videoId }: ResenaFormProps) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [calificacion, setCalificacion] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comentario, setComentario] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username.trim()) {
      showToast("error", "Ingresa un nombre de usuario");
      return;
    }
    if (calificacion === 0) {
      showToast("error", "Selecciona una calificación (1-5 estrellas)");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/resenas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          videoId,
          calificacion,
          comentario: comentario.trim() || null,
          username: username.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast("error", data.error || "Error al enviar la reseña");
        return;
      }

      showToast("success", "¡Reseña enviada exitosamente!");
      setUsername("");
      setCalificacion(0);
      setComentario("");
      // Refresh the page to show the new review and updated stats
      router.refresh();
    } catch {
      showToast("error", "Error de conexión. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <form className="review-form" onSubmit={handleSubmit} id="review-form">
        <h3>Escribe tu reseña</h3>

        {/* Username */}
        <div className="form-group">
          <label htmlFor="review-username">Tu nombre de usuario</label>
          <input
            id="review-username"
            type="text"
            placeholder="ej: cinefilo_2025"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            maxLength={50}
          />
        </div>

        {/* Star rating */}
        <div className="form-group">
          <label>Calificación</label>
          <div className="stars" style={{ fontSize: "1.5rem" }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                className={`star interactive ${
                  star <= (hoverRating || calificacion) ? "filled" : ""
                }`}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setCalificacion(star)}
                role="button"
                aria-label={`${star} estrellas`}
              >
                ★
              </span>
            ))}
            {calificacion > 0 && (
              <span
                style={{
                  fontSize: "0.85rem",
                  color: "var(--text-secondary)",
                  marginLeft: "0.5rem",
                }}
              >
                {calificacion}/5
              </span>
            )}
          </div>
        </div>

        {/* Comment */}
        <div className="form-group">
          <label htmlFor="review-comment">Comentario (opcional)</label>
          <textarea
            id="review-comment"
            rows={4}
            placeholder="¿Qué te pareció este videoensayo?"
            value={comentario}
            onChange={(e) => setComentario(e.target.value)}
          />
        </div>

        <button
          type="submit"
          className="form-submit"
          disabled={loading}
          id="review-submit"
        >
          {loading ? "Enviando..." : "Enviar reseña"}
        </button>
      </form>

      {/* Toast notification */}
      {toast && (
        <div className={`toast toast-${toast.type}`}>{toast.message}</div>
      )}
    </>
  );
}
