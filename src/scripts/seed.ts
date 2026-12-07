// Seeds the perfumes table with the starter catalogue.
// Usage: npm run seed
// Safe to run more than once: it only inserts when the perfumes table is empty.
import { pool } from "../config/db.js";
import { initDB } from "../config/initDB.js";
import { validatePerfumeFields } from "../modules/perfume/perfume.validation.js";
import { perfumes } from "./perfumes.data.js";

const seed = async () => {
  // Same checks the API uses, so bad seed data fails here instead of in the shop
  perfumes.forEach((perfume, index) => {
    const errors = validatePerfumeFields(perfume, false);
    if (errors.length > 0) {
      throw new Error(
        `Seed perfume #${index + 1} (${perfume.name}) is invalid: ${JSON.stringify(errors)}`,
      );
    }
  });

  await initDB();

  const existing = await pool.query("SELECT COUNT(*)::int AS count FROM perfumes");
  const count: number = existing.rows[0].count;
  if (count > 0) {
    console.log(`Skipped: the perfumes table already has ${count} perfume(s).`);
    return;
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    for (const perfume of perfumes) {
      await client.query(
        `INSERT INTO perfumes (name, type, made_for, price, description, image_url)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          perfume.name,
          perfume.type,
          perfume.made_for,
          perfume.price,
          perfume.description,
          perfume.image_url,
        ],
      );
    }
    await client.query("COMMIT");
    console.log(`Seeded ${perfumes.length} perfumes.`);
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

try {
  await seed();
} catch (err) {
  console.error("Seeding failed:", err);
  process.exitCode = 1;
} finally {
  await pool.end();
}
