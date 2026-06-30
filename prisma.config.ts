// prisma.config.ts
// Configuración central de Prisma 7 para EssayBox.
//
// IMPORTANTE (Prisma 7 + Supabase):
// - `datasource.url` aquí es EXCLUSIVO para las herramientas del CLI (db pull, db push, migrate, studio).
// - Usamos DIRECT_URL (puerto 5432, sin pgBouncer) porque el CLI necesita
//   una conexión directa de larga duración; pgBouncer la rompería.
// - En tiempo de ejecución, PrismaClient recibe DATABASE_URL (pooler, puerto 6543)
//   a través del constructor en lib/prisma.ts.
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    // Comando para ejecutar: npx prisma db seed
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // DIRECT_URL: conexión directa (session-mode, sin pgBouncer) → requerida por el CLI.
    url: env("DIRECT_URL"),
  },
});
