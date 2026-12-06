import "dotenv/config";
import pg, { Pool } from "pg";

// pg returns NUMERIC columns (prices, totals) as strings by default.
// Values are at most 2 decimal places, so a JS number is safe and easier
// for the frontend to work with.
pg.types.setTypeParser(pg.types.builtins.NUMERIC, parseFloat);

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Neon closes idle connections; without this listener that would crash the app
pool.on("error", (err) => {
  console.error("Unexpected database error:", err);
});
