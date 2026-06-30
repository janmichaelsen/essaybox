import { type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

/**
 * GET /api/videos
 *
 * Query params:
 *  - q        : búsqueda en título (ILIKE)
 *  - canal    : ID del canal
 *  - tematica : ID de la temática
 *  - formato  : ID del formato
 *  - orden    : reciente | antiguo | mejor | peor
 *  - pagina   : número de página (default 1)
 *
 * Respuesta:
 *  { videos, total, pagina, totalPaginas, canales, tematicas, formatos }
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;

  const q = params.get("q") || "";
  const canalId = params.get("canal");
  const tematicasIdsStr = params.get("tematica");
  const formatoId = params.get("formato");
  const orden = params.get("orden") || "mejor";
  const pagina = Math.max(1, parseInt(params.get("pagina") || "1", 10));
  const porPagina = 20;

  // ── Build WHERE clause ────────────────────────────────────────────
  const where: Prisma.VideoWhereInput = {};

  if (q) {
    where.titulo = { contains: q, mode: "insensitive" };
  }

  if (canalId) {
    where.canalId = parseInt(canalId, 10);
  }

  if (tematicasIdsStr) {
    const ids = tematicasIdsStr.split(",").map((id) => parseInt(id, 10)).filter((id) => !isNaN(id));
    if (ids.length > 0) {
      where.videoTematicas = {
        some: { tematicaId: { in: ids } },
      };
    }
  }

  if (formatoId) {
    where.formatoId = parseInt(formatoId, 10);
  }

  // ── Build ORDER BY ────────────────────────────────────────────────
  let orderBy: Prisma.VideoOrderByWithRelationInput;
  switch (orden) {
    case "reciente":
      orderBy = { fechaPublicacion: "desc" };
      break;
    case "antiguo":
      orderBy = { fechaPublicacion: "asc" };
      break;
    case "peor":
      orderBy = { calificacionPromedio: "asc" };
      break;
    case "mejor":
    default:
      orderBy = { calificacionPromedio: "desc" };
      break;
  }

  // ── Execute queries in parallel ───────────────────────────────────
  const [videos, total, canales, tematicas, formatos] = await Promise.all([
    prisma.video.findMany({
      where,
      orderBy,
      skip: (pagina - 1) * porPagina,
      take: porPagina,
      include: {
        canal: { select: { id: true, nombre: true } },
        formato: { select: { id: true, nombreEs: true } },
        videoTematicas: {
          include: {
            tematica: { select: { id: true, nombreEs: true } },
          },
        },
      },
    }),
    prisma.video.count({ where }),
    prisma.canal.findMany({
      select: { id: true, nombre: true },
      orderBy: { nombre: "asc" },
    }),
    prisma.tematica.findMany({
      select: { id: true, nombreEs: true },
      orderBy: { nombreEs: "asc" },
    }),
    prisma.formato.findMany({
      select: { id: true, nombreEs: true },
      orderBy: { nombreEs: "asc" },
    }),
  ]);

  return Response.json({
    videos,
    total,
    pagina,
    totalPaginas: Math.ceil(total / porPagina),
    canales,
    tematicas,
    formatos,
  });
}
