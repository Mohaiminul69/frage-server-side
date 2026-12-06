import { AppError } from "../../utils/AppError.js";
import { pool } from "../../config/db.js";
import type { UserRole } from "./user.validation.js";

export type UserFilters = {
  search?: string;
  role?: UserRole;
};

// Only safe, public columns — never anything auth-related
const USER_COLUMNS = `u.id, u.name, u.email, u.image, u.role, u.created_at, u.updated_at`;

export const getAllUsers = async (filters: UserFilters) => {
  const conditions: string[] = [];
  const values: unknown[] = [];

  if (filters.search) {
    values.push(`%${filters.search}%`);
    conditions.push(
      `(u.name ILIKE $${values.length} OR u.email ILIKE $${values.length})`,
    );
  }

  if (filters.role) {
    values.push(filters.role);
    conditions.push(`u.role = $${values.length}`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const result = await pool.query(
    `SELECT ${USER_COLUMNS}, COUNT(o.id)::int AS order_count
     FROM users u
     LEFT JOIN orders o ON o.user_id = u.id
     ${where}
     GROUP BY u.id
     ORDER BY u.created_at DESC, u.id`,
    values,
  );
  return result.rows;
};

export const updateUserRole = async (
  id: string,
  role: UserRole,
  requesterId: string,
) => {
  const existing = await pool.query("SELECT role FROM users WHERE id = $1", [
    id,
  ]);
  const user = existing.rows[0];
  if (!user) {
    throw new AppError(404, "User not found");
  }

  // Stops an admin from demoting themselves, so the shop always keeps an admin
  if (id === requesterId) {
    throw new AppError(403, "You cannot change your own role");
  }

  if (user.role === role) {
    throw new AppError(409, `User is already ${role === "admin" ? "an admin" : "a user"}`);
  }

  const result = await pool.query(
    `UPDATE users u SET role = $1, updated_at = NOW()
     WHERE u.id = $2
     RETURNING ${USER_COLUMNS}`,
    [role, id],
  );
  return result.rows[0];
};
