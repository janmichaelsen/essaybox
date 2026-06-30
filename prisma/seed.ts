/**
 * prisma/seed.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Script de seeding masivo para EssayBox (Prisma 7 + Supabase).
 *
 * OBJETIVO: Poblar la BD con > 1.000 vídeos simulados distribuidos lógicamente
 * entre canales, formatos y temáticas reales del nicho de videoensayos.
 * También inserta usuarios y reseñas simuladas para que las columnas
 * desnormalizadas `calificacion_promedio` y `total_resenas` reflejen datos reales.
 *
 * EJECUCIÓN: npx prisma db seed
 * (El comando está configurado en prisma.config.ts → migrations.seed)
 * ─────────────────────────────────────────────────────────────────────────────
 */

import "dotenv/config";
import { PrismaClient, Prisma } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

// Prisma 7: PrismaClient requiere un adapter explícito.
// Usamos DIRECT_URL (conexión directa, no pooler) para el seed.
const pool = new Pool({ connectionString: process.env.DIRECT_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// ─── HELPERS ──────────────────────────────────────────────────────────────────

/** Número aleatorio entero en [min, max] */
const randInt = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

/** Elemento aleatorio de un array */
const pick = <T>(arr: T[]): T => arr[randInt(0, arr.length - 1)];

/** Subconjunto aleatorio de un array (sin repetir), entre min y max elementos */
const pickMany = <T>(arr: T[], min: number, max: number): T[] => {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, randInt(min, max));
};

/** Fecha aleatoria entre 2016-01-01 y 2025-12-31 */
const randDate = (): Date => {
  const start = new Date(2016, 0, 1).getTime();
  const end = new Date(2025, 11, 31).getTime();
  return new Date(start + Math.random() * (end - start));
};

// ─── DATOS MAESTROS ────────────────────────────────────────────────────────────

const FORMATOS = [
  { nombreEs: "Videoensayo",              nombreEn: "Video Essay" },
  { nombreEs: "Documental Independiente", nombreEn: "Independent Documentary" },
];

const TEMATICAS = [
  { nombreEs: "Filosofía",                nombreEn: "Philosophy" },
  { nombreEs: "Cine y Narrativa",         nombreEn: "Film & Narrative" },
  { nombreEs: "Historia de Internet",     nombreEn: "Internet History" },
  { nombreEs: "Cultura Pop",              nombreEn: "Pop Culture" },
  { nombreEs: "Ciencia Teórica",          nombreEn: "Theoretical Science" },
  { nombreEs: "Crítica de Videojuegos",   nombreEn: "Game Critique" },
  { nombreEs: "Política y Sociedad",      nombreEn: "Politics & Society" },
  { nombreEs: "Literatura",              nombreEn: "Literature" },
  { nombreEs: "Música y Sonido",          nombreEn: "Music & Sound" },
  { nombreEs: "Arquitectura y Diseño",    nombreEn: "Architecture & Design" },
  { nombreEs: "Historia y Memoria",       nombreEn: "History & Memory" },
  { nombreEs: "Ecología y Naturaleza",    nombreEn: "Ecology & Nature" },
  { nombreEs: "Tecnología y Futuro",      nombreEn: "Technology & Future" },
  { nombreEs: "Identidad y Género",       nombreEn: "Identity & Gender" },
  { nombreEs: "Economía y Trabajo",       nombreEn: "Economy & Work" },
];

// Canales reales / inspirados en el nicho de videoensayos angloparlantes e hispanos
const CANALES = [
  { nombre: "EmpLemon",          urlCanal: "https://www.youtube.com/@EmpLemon" },
  { nombre: "Jon Bois",          urlCanal: "https://www.youtube.com/@jonbois" },
  { nombre: "Jacob Geller",      urlCanal: "https://www.youtube.com/@JacobGeller" },
  { nombre: "Contrapoints",      urlCanal: "https://www.youtube.com/@ContraPoints" },
  { nombre: "Like Stories of Old", urlCanal: "https://www.youtube.com/@LikeStoriesofOld" },
  { nombre: "Folding Ideas",     urlCanal: "https://www.youtube.com/@FoldingIdeas" },
  { nombre: "Nerdwriter1",       urlCanal: "https://www.youtube.com/@Nerdwriter1" },
  { nombre: "Philosophy Tube",   urlCanal: "https://www.youtube.com/@PhilosophyTube" },
  { nombre: "Tom Scott",         urlCanal: "https://www.youtube.com/@TomScottGo" },
  { nombre: "wendoverproductions", urlCanal: "https://www.youtube.com/@WendoverProductions" },
  { nombre: "Kurzgesagt",        urlCanal: "https://www.youtube.com/@kurzgesagt" },
  { nombre: "Lindsay Ellis",     urlCanal: "https://www.youtube.com/@LindsayEllis" },
  { nombre: "hbomberguy",        urlCanal: "https://www.youtube.com/@hbomberguy" },
  { nombre: "Patrick H. Willems", urlCanal: "https://www.youtube.com/@PatrickHWillems" },
  { nombre: "Cosas Visuales",    urlCanal: "https://www.youtube.com/@CosasVisuales" },
  { nombre: "TemporalMind",      urlCanal: "https://www.youtube.com/@TemporalMind" },
  { nombre: "Lore Lorenzo",      urlCanal: "https://www.youtube.com/@LoreLorenzo" },
  { nombre: "El Rincón de Giorgio", urlCanal: "https://www.youtube.com/@ElRinconDeGiorgio" },
  { nombre: "Salvo Maqueda",     urlCanal: "https://www.youtube.com/@SalvoMaqueda" },
  { nombre: "Adam Neely",        urlCanal: "https://www.youtube.com/@AdamNeely" },
  { nombre: "Every Frame a Painting", urlCanal: "https://www.youtube.com/@everyframeapainting" },
  { nombre: "Thomas Flight",     urlCanal: "https://www.youtube.com/@ThomasFlight" },
  { nombre: "Sideways",          urlCanal: "https://www.youtube.com/@SidewaysYT" },
  { nombre: "Quinton Reviews",   urlCanal: "https://www.youtube.com/@QuintonReviews" },
  { nombre: "F.D Signifier",     urlCanal: "https://www.youtube.com/@FDSignifier" },
];

// Fragmentos de títulos para generar vídeos plausibles por temática
const TITULO_PREFIXES: Record<string, string[]> = {
  "Filosofía":              ["El problema de", "Existencialismo y", "La paradoja de", "Nietzsche y el concepto de", "Por qué Camus tenía razón sobre"],
  "Cine y Narrativa":       ["El lenguaje visual de", "Cómo", "La arquitectura narrativa de", "Por qué funciona", "Deconstruyendo"],
  "Historia de Internet":   ["La ascensión y caída de", "Cómo", "El caso extraño de", "Internet olvidó a", "El fenómeno que cambió"],
  "Cultura Pop":            ["Por qué amamos", "El impacto cultural de", "Cómo", "La nostalgia de", "El legado de"],
  "Ciencia Teórica":        ["Entendiendo", "El universo y", "Por qué la física de", "La matemática detrás de", "Imposible: el caso de"],
  "Crítica de Videojuegos": ["El diseño de niveles de", "Por qué", "La narrativa rota de", "Cómo falló", "El mundo de"],
  "Política y Sociedad":    ["El colapso de", "Cómo funciona realmente", "La economía de", "Por qué", "El sistema detrás de"],
  "Literatura":             ["Relectura de", "Lo que nadie te dice de", "La prosa de", "Por qué importa", "El simbolismo en"],
  "Música y Sonido":        ["La teoría musical de", "Por qué", "Cómo compone", "El sonido que definió", "Deconstruyendo la canción"],
  "Arquitectura y Diseño":  ["La ciudad que", "Por qué los edificios de", "El diseño fallido de", "Cómo", "La estética de"],
  "Historia y Memoria":     ["Lo que olvidamos sobre", "El mito de", "La historia real de", "Cómo recordamos", "El evento que cambió"],
  "Ecología y Naturaleza":  ["El ecosistema que", "Por qué", "La crisis silenciosa de", "Cómo la naturaleza", "El colapso de"],
  "Tecnología y Futuro":    ["El futuro que no llegó", "Cómo cambiará", "El algoritmo de", "Por qué la IA de", "La promesa rota de"],
  "Identidad y Género":     ["La construcción de", "Por qué importa", "Representación y", "El problema con", "Cómo"],
  "Economía y Trabajo":     ["El trabajo que desapareció", "Por qué el capitalismo", "La ilusión de", "Cómo funciona", "El colapso de"],
};

const TITULO_OBJECTS: Record<string, string[]> = {
  "Filosofía":              ["la identidad", "el libre albedrío", "la moral moderna", "el absurdo", "la autenticidad"],
  "Cine y Narrativa":       ["Hereditary", "Mad Max: Fury Road", "los finales abiertos", "la trilogía de Nolan", "Annihilation"],
  "Historia de Internet":   ["Vine", "Club Penguin", "los foros de los 2000", "Flash", "la era dorada de YouTube"],
  "Cultura Pop":            ["Los Simpsons", "Harry Potter", "el pop de los 90s", "los reality shows", "el MCU"],
  "Ciencia Teórica":        ["los agujeros negros", "la mecánica cuántica", "el tiempo", "la entropía", "la conciencia"],
  "Crítica de Videojuegos": ["Dark Souls", "No Man's Sky", "Cyberpunk 2077", "Death Stranding", "The Last of Us II"],
  "Política y Sociedad":    ["el populismo", "las redes sociales", "la polarización", "el Estado moderno", "la burocracia"],
  "Literatura":             ["Moby Dick", "1984", "Don Quijote", "Lolita", "El proceso de Kafka"],
  "Música y Sonido":        ["Radiohead", "el jazz modal", "la música de videojuegos", "Beyoncé", "el hip-hop abstracto"],
  "Arquitectura y Diseño":  ["Brasilia", "el Bauhaus", "los suburbios americanos", "el brutalismo", "las ciudades fantasma"],
  "Historia y Memoria":     ["la Guerra Fría", "el colonialismo", "la Revolución Francesa", "el Siglo XX", "la memoria colectiva"],
  "Ecología y Naturaleza":  ["los arrecifes de coral", "la deforestación", "los océanos plásticos", "la sexta extinción", "los ríos"],
  "Tecnología y Futuro":    ["ChatGPT", "la singularidad tecnológica", "la vigilancia masiva", "el metaverso", "los coches autónomos"],
  "Identidad y Género":     ["la masculinidad tóxica", "la representación LGBTQ+", "el feminismo de tercera ola", "la identidad digital", "la raza en el cine"],
  "Economía y Trabajo":     ["la gig economy", "el salario básico universal", "Amazon", "la crisis del 2008", "el burnout generacional"],
};

// Plantilla de comentarios para reseñas
const COMENTARIOS_POSITIVOS = [
  "Increíblemente bien investigado. Uno de los mejores videoensayos del año.",
  "Me cambió la perspectiva completamente. No podía parar de ver.",
  "La estructura narrativa es perfecta. Se nota el trabajo detrás.",
  "Lo recomendé a todos mis contactos. Una joya del formato largo.",
  "Rara vez un vídeo me hace pensar tanto días después de verlo.",
  "La edición acompaña perfectamente al argumento. Arte audiovisual.",
  "Definitivamente en mi top de videoensayos. Profundidad excepcional.",
  "La voz en off y los ejemplos visuales forman una combinación perfecta.",
  "Hace que temas complejos sean accesibles sin perder rigor intelectual.",
  "El tipo de contenido que justifica internet. Absolutamente recomendado.",
];

const COMENTARIOS_NEUTROS = [
  "Interesante punto de vista, aunque no estoy de acuerdo con todo.",
  "Buena investigación, pero la segunda mitad pierde algo de ritmo.",
  "Vale la pena ver, aunque algunos argumentos se podrían desarrollar más.",
  "Entretenido y educativo, aunque esperaba algo más de profundidad.",
  "El tema es fascinante; el tratamiento, correcto pero no excepcional.",
  "Sólido trabajo, sin ser el mejor de este creador.",
  "Cumple su función pero no aporta nada que no haya visto antes.",
];

const COMENTARIOS_NEGATIVOS = [
  "Demasiado largo para lo que aporta. Le falta edición.",
  "Las fuentes son débiles y algunos argumentos son discutibles.",
  "Le falta profundidad. Toca el tema de forma superficial.",
  "Esperaba más de este canal dado su historial.",
];

// ─── FUNCIÓN PRINCIPAL ────────────────────────────────────────────────────────

async function main() {
  console.log("🌱 Iniciando seeding masivo de EssayBox...\n");

  // ── 1. Limpiar datos anteriores (orden inverso a FK) ──────────────────────
  console.log("🧹 Limpiando datos previos...");
  await prisma.resena.deleteMany();
  await prisma.videoTematica.deleteMany();
  await prisma.video.deleteMany();
  await prisma.usuario.deleteMany();
  await prisma.canal.deleteMany();
  await prisma.formato.deleteMany();
  await prisma.tematica.deleteMany();
  console.log("   ✓ Tablas vaciadas\n");

  // ── 2. Insertar FORMATOS ──────────────────────────────────────────────────
  console.log("📋 Insertando formatos...");
  const formatosCreados = await Promise.all(
    FORMATOS.map((f) => prisma.formato.create({ data: f }))
  );
  console.log(`   ✓ ${formatosCreados.length} formatos insertados\n`);

  // ── 3. Insertar TEMÁTICAS ─────────────────────────────────────────────────
  console.log("🏷️  Insertando temáticas...");
  const tematicasCreadas = await Promise.all(
    TEMATICAS.map((t) => prisma.tematica.create({ data: t }))
  );
  console.log(`   ✓ ${tematicasCreadas.length} temáticas insertadas\n`);

  // ── 4. Insertar CANALES ───────────────────────────────────────────────────
  console.log("📺 Insertando canales...");
  const canalesCreados = await Promise.all(
    CANALES.map((c) => prisma.canal.create({ data: c }))
  );
  console.log(`   ✓ ${canalesCreados.length} canales insertados\n`);

  // ── 5. Insertar USUARIOS (50 usuarios simulados) ──────────────────────────
  console.log("👥 Insertando usuarios...");
  const USUARIOS_COUNT = 50;
  const usuariosData = Array.from({ length: USUARIOS_COUNT }, (_, i) => ({
    username: `essaybox_user_${String(i + 1).padStart(3, "0")}`,
    email: `user${i + 1}@essaybox-poc.dev`,
  }));

  const usuariosCreados = await Promise.all(
    usuariosData.map((u) => prisma.usuario.create({ data: u }))
  );
  console.log(`   ✓ ${usuariosCreados.length} usuarios insertados\n`);

  // ── 6. Insertar VÍDEOS en lotes (>1.000) ─────────────────────────────────
  console.log("🎬 Insertando vídeos (objetivo: 1.100+)...");

  const TOTAL_VIDEOS = 1100;
  const BATCH_SIZE = 50; // Lotes para no saturar la conexión pooler
  let videosInsertados = 0;

  // Pre-construir IDs para lookup rápido
  const canalIds = canalesCreados.map((c) => c.id);
  const formatoIds = formatosCreados.map((f) => f.id);
  const tematicasMap = new Map(
    tematicasCreadas.map((t) => [t.nombreEs, t.id])
  );
  const tematicasNames = TEMATICAS.map((t) => t.nombreEs);

  // Acumulador de (videoId, calificacionPromedio, totalResenas) para actualizar al final
  const videoStats: {
    id: number;
    calificacionPromedio: Prisma.Decimal;
    totalResenas: number;
  }[] = [];

  for (let batch = 0; batch < Math.ceil(TOTAL_VIDEOS / BATCH_SIZE); batch++) {
    const batchSize = Math.min(BATCH_SIZE, TOTAL_VIDEOS - videosInsertados);
    const promises = [];

    for (let i = 0; i < batchSize; i++) {
      const tematicaNombre = pick(tematicasNames);
      const prefixes = TITULO_PREFIXES[tematicaNombre] ?? ["Explorando"];
      const objects = TITULO_OBJECTS[tematicaNombre] ?? ["el tema"];

      // Variaciones naturales para evitar títulos duplicados sin números artificiales
      const sufijos = [
        "", "", "", // mayoría sin sufijo
        " — un análisis", " en perspectiva", " y su legado",
        ": lo que nadie cuenta", " en la era moderna", " (y por qué importa)",
        " — parte esencial", " revisitado", ": una mirada crítica",
      ];
      const titulo = `${pick(prefixes)} ${pick(objects)}${pick(sufijos)}`;

      // Duración realista: entre 20 y 90 minutos en segundos
      const duracionMin = randInt(20, 90);
      const duracionSeg = duracionMin * 60;

      const canalId = pick(canalIds);
      const formatoId = pick(formatoIds);
      const fecha = randDate();

      promises.push(
        prisma.video.create({
          data: {
            canalId,
            formatoId,
            titulo,
            urlVideo: `https://www.youtube.com/watch?v=eb_seed_${batch}_${i}`,
            duracion: duracionSeg,
            fechaPublicacion: fecha,
            calificacionPromedio: new Prisma.Decimal(0),
            totalResenas: 0,
            videoTematicas: {
              create: pickMany(
                tematicasCreadas.filter((t) => t.nombreEs === tematicaNombre || Math.random() > 0.6),
                1,
                3
              ).map((t) => ({ tematicaId: t.id })),
            },
          },
        })
      );
    }

    const batchResults = await Promise.all(promises);
    videosInsertados += batchResults.length;

    if ((batch + 1) % 5 === 0 || videosInsertados >= TOTAL_VIDEOS) {
      process.stdout.write(`\r   → ${videosInsertados}/${TOTAL_VIDEOS} vídeos...`);
    }
  }

  console.log(`\n   ✓ ${videosInsertados} vídeos insertados\n`);

  // ── 7. Recuperar IDs de vídeos para asignar reseñas ───────────────────────
  const todosLosVideos = await prisma.video.findMany({ select: { id: true } });
  const videoIds = todosLosVideos.map((v) => v.id);

  // ── 8. Insertar RESEÑAS y actualizar columnas desnormalizadas ─────────────
  console.log("⭐ Insertando reseñas y calculando promedios...");

  // Cada usuario revisa entre 10 y 30 vídeos únicos (restricción UNIQUE garantizada por el esquema)
  const resenasPorUsuario = new Map<number, Set<number>>();
  usuariosCreados.forEach((u) => resenasPorUsuario.set(u.id, new Set()));

  // Para calcular stats: videoId → [calificaciones]
  const statsAccum = new Map<number, number[]>();

  let totalResenas = 0;
  const RESENAS_POR_USUARIO_MIN = 10;
  const RESENAS_POR_USUARIO_MAX = 30;

  for (const usuario of usuariosCreados) {
    const nResenas = randInt(RESENAS_POR_USUARIO_MIN, RESENAS_POR_USUARIO_MAX);
    const videosParaResenar = pickMany(videoIds, nResenas, nResenas);
    const yaVistos = resenasPorUsuario.get(usuario.id)!;

    for (const videoId of videosParaResenar) {
      if (yaVistos.has(videoId)) continue; // respeta restricción UNIQUE
      yaVistos.add(videoId);

      // Distribución de calificaciones ligeramente positiva (sesgo real de comunidades)
      const rand = Math.random();
      let calificacion: number;
      if (rand < 0.08) calificacion = 1;
      else if (rand < 0.15) calificacion = 2;
      else if (rand < 0.30) calificacion = 3;
      else if (rand < 0.55) calificacion = 4;
      else calificacion = 5;

      // Seleccionar comentario según calificación
      let comentario: string | null = null;
      const addComment = Math.random() > 0.3; // 70% dejan comentario
      if (addComment) {
        if (calificacion >= 4) comentario = pick(COMENTARIOS_POSITIVOS);
        else if (calificacion === 3) comentario = pick(COMENTARIOS_NEUTROS);
        else comentario = pick(COMENTARIOS_NEGATIVOS);
      }

      try {
        await prisma.resena.create({
          data: {
            usuarioId: usuario.id,
            videoId,
            calificacion,
            comentario,
            fechaCreacion: randDate(),
          },
        });

        if (!statsAccum.has(videoId)) statsAccum.set(videoId, []);
        statsAccum.get(videoId)!.push(calificacion);
        totalResenas++;
      } catch {
        // Ignorar posibles colisiones de UNIQUE en borde de carrera
      }
    }
  }

  console.log(`   ✓ ${totalResenas} reseñas insertadas\n`);

  // ── 9. Actualizar columnas desnormalizadas en VIDEO ────────────────────────
  console.log("🔄 Actualizando calificacion_promedio y total_resenas...");

  const updatePromises: Promise<unknown>[] = [];
  for (const [videoId, califs] of statsAccum.entries()) {
    if (califs.length === 0) continue;
    const promedio = califs.reduce((a, b) => a + b, 0) / califs.length;
    updatePromises.push(
      prisma.video.update({
        where: { id: videoId },
        data: {
          calificacionPromedio: new Prisma.Decimal(promedio.toFixed(2)),
          totalResenas: califs.length,
        },
      })
    );
  }

  // Actualizar en lotes de 100 para no saturar la conexión
  const UPDATE_BATCH = 100;
  for (let i = 0; i < updatePromises.length; i += UPDATE_BATCH) {
    await Promise.all(updatePromises.slice(i, i + UPDATE_BATCH));
    process.stdout.write(`\r   → ${Math.min(i + UPDATE_BATCH, updatePromises.length)}/${updatePromises.length} actualizados...`);
  }
  console.log(`\n   ✓ Estadísticas desnormalizadas actualizadas\n`);

  // ── 10. Resumen final ─────────────────────────────────────────────────────
  const [countVideos, countResenas, countCanales, countUsuarios] =
    await Promise.all([
      prisma.video.count(),
      prisma.resena.count(),
      prisma.canal.count(),
      prisma.usuario.count(),
    ]);

  console.log("═══════════════════════════════════════════════");
  console.log("✅ SEEDING COMPLETADO — Resumen EssayBox");
  console.log("═══════════════════════════════════════════════");
  console.log(`   📺 Canales:    ${countCanales}`);
  console.log(`   📋 Formatos:   ${formatosCreados.length}`);
  console.log(`   🏷️  Temáticas:  ${tematicasCreadas.length}`);
  console.log(`   🎬 Vídeos:     ${countVideos}`);
  console.log(`   👥 Usuarios:   ${countUsuarios}`);
  console.log(`   ⭐ Reseñas:    ${countResenas}`);
  console.log("═══════════════════════════════════════════════\n");
}

main()
  .catch((e) => {
    console.error("❌ Error durante el seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
