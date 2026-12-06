import { AppError } from "../../utils/AppError.js";
import { pool } from "../../config/db.js";
import type { MadeFor, PerfumeType, SortOption } from "./perfume.validation.js";

type CreatePerfumeInput = {
  name: string;
  type: PerfumeType;
  made_for: MadeFor;
  price: number;
  description: string;
  image_url: string;
};

export type PerfumeFilters = {
  made_for?: MadeFor;
  type?: PerfumeType;
  search?: string;
  sort: SortOption;
};

// Every perfume is returned with its review summary for star ratings
const SELECT_WITH_RATING = `
  SELECT p.*,
         COALESCE(ROUND(AVG(r.rating), 1), 0)::float8 AS average_rating,
         COUNT(r.id)::int AS review_count
  FROM perfumes p
  LEFT JOIN reviews r ON r.perfume_id = p.id
`;

// Safe: only these fixed strings are ever placed in ORDER BY
const ORDER_BY: Record<SortOption, string> = {
  newest: "p.created_at DESC, p.id DESC",
  price_asc: "p.price ASC, p.id ASC",
  price_desc: "p.price DESC, p.id DESC",
  rating: "average_rating DESC, review_count DESC, p.id DESC",
};

export const createPerfume = async (input: CreatePerfumeInput) => {
  const result = await pool.query(
    `INSERT INTO perfumes (name, type, made_for, price, description, image_url)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [
      input.name.trim(),
      input.type,
      input.made_for,
      input.price,
      input.description.trim(),
      input.image_url.trim(),
    ],
  );
  return { ...result.rows[0], average_rating: 0, review_count: 0 };
};

export const getAllPerfumes = async (filters: PerfumeFilters) => {
  const conditions: string[] = [];
  const values: unknown[] = [];

  if (filters.made_for) {
    values.push(filters.made_for);
    conditions.push(`p.made_for = $${values.length}`);
  }

  if (filters.type) {
    values.push(filters.type);
    conditions.push(`p.type = $${values.length}`);
  }

  if (filters.search) {
    values.push(`%${filters.search}%`);
    conditions.push(
      `(p.name ILIKE $${values.length} OR p.description ILIKE $${values.length})`,
    );
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const result = await pool.query(
    `${SELECT_WITH_RATING}
     ${where}
     GROUP BY p.id
     ORDER BY ${ORDER_BY[filters.sort]}`,
    values,
  );
  return result.rows;
};

export const getPerfumeById = async (id: number) => {
  const result = await pool.query(
    `${SELECT_WITH_RATING}
     WHERE p.id = $1
     GROUP BY p.id`,
    [id],
  );

  const perfume = result.rows[0];
  if (!perfume) {
    throw new AppError(404, "Perfume not found");
  }
  return perfume;
};

export const updatePerfume = async (
  id: number,
  updates: Record<string, unknown>,
) => {
  const existing = await pool.query("SELECT 1 FROM perfumes WHERE id = $1", [
    id,
  ]);
  if (existing.rows.length === 0) {
    throw new AppError(404, "Perfume not found");
  }

  // Safe: column names come only from UPDATABLE_FIELDS in the controller; values are parameters
  const setParts: string[] = [];
  const values: unknown[] = [];

  for (const [field, value] of Object.entries(updates)) {
    values.push(typeof value === "string" ? value.trim() : value);
    setParts.push(`${field} = $${values.length}`);
  }

  setParts.push("updated_at = NOW()");

  values.push(id);
  await pool.query(
    `UPDATE perfumes SET ${setParts.join(", ")} WHERE id = $${values.length}`,
    values,
  );

  return getPerfumeById(id);
};

export const deletePerfume = async (id: number) => {
  // Orders keep their snapshot (perfume_id becomes NULL); reviews are removed by ON DELETE CASCADE
  const result = await pool.query(
    "DELETE FROM perfumes WHERE id = $1 RETURNING id",
    [id],
  );
  if (result.rows.length === 0) {
    throw new AppError(404, "Perfume not found");
  }
};
