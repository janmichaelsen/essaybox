"use client";

import { useState, useEffect, useCallback } from "react";
import VideoCard from "./VideoCard";

// ─── Types ────────────────────────────────────────────────────────────

interface Canal {
  id: number;
  nombre: string;
}

interface Tematica {
  id: number;
  nombreEs: string;
}

interface Formato {
  id: number;
  nombreEs: string;
}

interface VideoItem {
  id: number;
  titulo: string;
  duracion: number | null;
  calificacionPromedio: string | number | null;
  totalResenas: number | null;
  canal: Canal | null;
  formato: Formato | null;
}

interface ApiResponse {
  videos: VideoItem[];
  total: number;
  pagina: number;
  totalPaginas: number;
  canales: Canal[];
  tematicas: Tematica[];
  formatos: Formato[];
}

// ─── Component ────────────────────────────────────────────────────────

export default function CatalogoClient() {
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);

  // Filter state
  const [busqueda, setBusqueda] = useState("");
  const [canal, setCanal] = useState("");
  const [tematicas, setTematicas] = useState<string[]>([]);
  const [formato, setFormato] = useState("");
  const [orden, setOrden] = useState("mejor");
  const [pagina, setPagina] = useState(1);

  // Debounce timer
  const [debounceTimer, setDebounceTimer] = useState<NodeJS.Timeout | null>(
    null
  );

  // ── Fetch data ────────────────────────────────────────────────────
  const fetchVideos = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (busqueda) params.set("q", busqueda);
      if (canal) params.set("canal", canal);
      if (tematicas.length > 0) params.set("tematica", tematicas.join(","));
      if (formato) params.set("formato", formato);
      params.set("orden", orden);
      params.set("pagina", String(pagina));

      const res = await fetch(`/api/videos?${params.toString()}`);
      const json: ApiResponse = await res.json();
      setData(json);
    } catch (err) {
      console.error("Error fetching videos:", err);
    } finally {
      setLoading(false);
    }
  }, [busqueda, canal, tematicas, formato, orden, pagina]);

  // Trigger fetch when filters change (not search — that's debounced)
  useEffect(() => {
    fetchVideos();
  }, [fetchVideos]);

  // ── Debounced search ──────────────────────────────────────────────
  const handleSearchChange = (value: string) => {
    if (debounceTimer) clearTimeout(debounceTimer);
    const timer = setTimeout(() => {
      setBusqueda(value);
      setPagina(1);
    }, 300);
    setDebounceTimer(timer);
  };

  // ── Filter change resets page ─────────────────────────────────────
  const handleFilterChange = (
    setter: (v: string) => void,
    value: string
  ) => {
    setter(value);
    setPagina(1);
  };

  const toggleTematica = (id: string) => {
    setTematicas((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
    setPagina(1);
  };

  // ── Skeleton loader ───────────────────────────────────────────────
  const renderSkeletons = () => (
    <div className="video-grid">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="video-card" style={{ pointerEvents: "none" }}>
          <div className="video-card-thumbnail">
            <div className="skeleton" style={{ width: "100%", height: "100%" }} />
          </div>
          <div className="video-card-body">
            <div className="skeleton" style={{ height: "1rem", width: "90%", marginBottom: "0.5rem" }} />
            <div className="skeleton" style={{ height: "0.8rem", width: "60%" }} />
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="catalog-page animate-fade-in">
      {/* ── Header ──────────────────────────────────────────── */}
      <div className="catalog-header">
        <h1 className="font-display">Catálogo</h1>
        <p>
          {data ? (
            <>
              Mostrando{" "}
              <strong style={{ color: "var(--accent)" }}>{data.total}</strong>{" "}
              videos
              {busqueda && (
                <>
                  {" "}para &quot;{busqueda}&quot;
                </>
              )}
            </>
          ) : (
            "Cargando catálogo..."
          )}
        </p>
      </div>

      {/* ── Filters ─────────────────────────────────────────── */}
      <div className="filters-bar">
        <input
          id="search-input"
          type="text"
          className="filter-input"
          placeholder="Buscar por título..."
          defaultValue={busqueda}
          onChange={(e) => handleSearchChange(e.target.value)}
        />

        <select
          id="filter-canal"
          className="filter-select"
          value={canal}
          onChange={(e) => handleFilterChange(setCanal, e.target.value)}
        >
          <option value="">Todos los canales</option>
          {data?.canales.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </select>

        <select
          id="filter-formato"
          className="filter-select"
          value={formato}
          onChange={(e) => handleFilterChange(setFormato, e.target.value)}
        >
          <option value="">Todos los formatos</option>
          {data?.formatos.map((f) => (
            <option key={f.id} value={f.id}>
              {f.nombreEs}
            </option>
          ))}
        </select>

        <select
          id="filter-orden"
          className="filter-select"
          value={orden}
          onChange={(e) => handleFilterChange(setOrden, e.target.value)}
        >
          <option value="mejor">Mejor calificación</option>
          <option value="peor">Peor calificación</option>
          <option value="reciente">Más recientes</option>
          <option value="antiguo">Más antiguos</option>
        </select>
      </div>

      {/* ── Temáticas Chips ────────────────────────────────────── */}
      {data && data.tematicas.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "2.5rem" }}>
          {data.tematicas.map((t) => {
            const isSelected = tematicas.includes(t.id.toString());
            return (
              <button
                key={t.id}
                onClick={() => toggleTematica(t.id.toString())}
                className={`badge ${isSelected ? "" : "badge-neutral"}`}
                style={{ cursor: "pointer", padding: "0.4rem 0.8rem", fontSize: "0.8rem" }}
                aria-pressed={isSelected}
              >
                {t.nombreEs}
              </button>
            );
          })}
        </div>
      )}

      {/* ── Video Grid / Loading / Empty ────────────────────── */}
      {loading ? (
        renderSkeletons()
      ) : data && data.videos.length > 0 ? (
        <>
          <div className="video-grid">
            {data.videos.map((video) => (
              <VideoCard
                key={video.id}
                id={video.id}
                titulo={video.titulo}
                duracion={video.duracion}
                calificacionPromedio={video.calificacionPromedio}
                totalResenas={video.totalResenas}
                canal={video.canal}
                formato={video.formato}
              />
            ))}
          </div>

          {/* ── Pagination ────────────────────────────────────── */}
          {data.totalPaginas > 1 && (
            <div className="pagination">
              <button
                className="pagination-btn"
                disabled={pagina <= 1}
                onClick={() => setPagina((p) => p - 1)}
              >
                ← Anterior
              </button>

              <span className="pagination-info">
                Página {data.pagina} de {data.totalPaginas}
              </span>

              <button
                className="pagination-btn"
                disabled={pagina >= data.totalPaginas}
                onClick={() => setPagina((p) => p + 1)}
              >
                Siguiente →
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="empty-state">
          <div className="empty-state-icon">🔍</div>
          <p className="empty-state-text">
            No se encontraron videos con esos filtros. Intenta con otra búsqueda.
          </p>
        </div>
      )}
    </div>
  );
}
