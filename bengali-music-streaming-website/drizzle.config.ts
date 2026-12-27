import { defineConfig } from "drizzle-kit";

// Uses DATABASE_URL when set (production); falls back to the local default
// docker/compose-style Postgres used in development.
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url:
      process.env.DATABASE_URL ??
      "postgresql://postgres:postgres@127.0.0.1:5432/app_db",
  },
});
