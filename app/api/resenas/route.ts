import { prisma } from "@/lib/prisma";

/**
 * POST /api/resenas
 *
 * Body JSON:
 *  - videoId      : number (ID del video)
 *  - calificacion : number (1-5)
 *  - comentario   : string (opcional)
 *  - username     : string (nombre libre del usuario)
 *
 * Flujo:
 *  1. Upsert del usuario por username (sin auth)
 *  2. Crear la reseña (constraint UNIQUE evita duplicados)
 *  3. Recalcular calificacion_promedio y total_resenas con AVG/COUNT reales
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { videoId, calificacion, comentario, username } = body;

    // ── Validaciones básicas ──────────────────────────────────────────
    if (!videoId || !calificacion || !username) {
      return Response.json(
        { error: "Faltan campos requeridos: videoId, calificacion, username" },
        { status: 400 }
      );
    }

    if (calificacion < 1 || calificacion > 5) {
      return Response.json(
        { error: "La calificación debe estar entre 1 y 5" },
        { status: 400 }
      );
    }

    const trimmedUsername = username.trim().toLowerCase();
    if (trimmedUsername.length < 2 || trimmedUsername.length > 50) {
      return Response.json(
        { error: "El nombre de usuario debe tener entre 2 y 50 caracteres" },
        { status: 400 }
      );
    }

    // ── 1. Verificar que el video existe ──────────────────────────────
    const video = await prisma.video.findUnique({ where: { id: videoId } });
    if (!video) {
      return Response.json(
        { error: "Video no encontrado" },
        { status: 404 }
      );
    }

    // ── 2. Upsert del usuario (sin auth — POC) ───────────────────────
    const usuario = await prisma.usuario.upsert({
      where: { username: trimmedUsername },
      update: {},
      create: {
        username: trimmedUsername,
        email: `${trimmedUsername}@essaybox-poc.dev`,
      },
    });

    // ── 3. Crear la reseña ────────────────────────────────────────────
    const resena = await prisma.resena.create({
      data: {
        usuarioId: usuario.id,
        videoId,
        calificacion: Math.floor(calificacion),
        comentario: comentario?.trim() || null,
      },
    });

    // ── 4. Actualizar columnas desnormalizadas con valores reales ─────
    const stats = await prisma.resena.aggregate({
      where: { videoId },
      _avg: { calificacion: true },
      _count: { calificacion: true },
    });

    await prisma.video.update({
      where: { id: videoId },
      data: {
        calificacionPromedio: stats._avg.calificacion
          ? parseFloat(stats._avg.calificacion.toFixed(2))
          : 0,
        totalResenas: stats._count.calificacion,
      },
    });

    return Response.json({ resena, message: "Reseña creada exitosamente" }, { status: 201 });
  } catch (error: unknown) {
    // Prisma P2002 = unique constraint violation → ya existe reseña
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code: string }).code === "P2002"
    ) {
      return Response.json(
        { error: "Ya has reseñado este video con ese usuario" },
        { status: 409 }
      );
    }

    console.error("Error al crear reseña:", error);
    return Response.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
