import { AppError } from "../../utils/AppError.js";
import { pool } from "../../config/db.js";

type CreateReviewInput = {
  rating: number;
  comment: string;
};

type Requester = {
  id: string;
  role: "user" | "admin";
};

type ReviewRow = {
  id: number;
  user_id: string;
  perfume_id: number;
  rating: number;
  comment: string;
  created_at: Date;
  updated_at: Date;
  user_name: string;
  user_image: string | null;
  perfume_name?: string;
  perfume_image?: string;
};

// Nests the joined reviewer (and perfume, when present) into objects
const formatReview = ({
  user_name,
  user_image,
  perfume_name,
  perfume_image,
  ...review
}: ReviewRow) => ({
  ...review,
  user: { id: review.user_id, name: user_name, image: user_image },
  ...(perfume_name !== undefined && {
    perfume: {
      id: review.perfume_id,
      name: perfume_name,
      image_url: perfume_image,
    },
  }),
});

const ensurePerfumeExists = async (perfumeId: number) => {
  const result = await pool.query("SELECT 1 FROM perfumes WHERE id = $1", [
    perfumeId,
  ]);
  if (result.rows.length === 0) {
    throw new AppError(404, "Perfume not found");
  }
};

const getReviewWithUser = async (id: number) => {
  const result = await pool.query(
    `SELECT r.*, u.name AS user_name, u.image AS user_image
     FROM reviews r
     JOIN users u ON u.id = r.user_id
     WHERE r.id = $1`,
    [id],
  );
  return formatReview(result.rows[0]);
};

export const getPerfumeReviews = async (perfumeId: number) => {
  await ensurePerfumeExists(perfumeId);

  const result = await pool.query(
    `SELECT r.*, u.name AS user_name, u.image AS user_image
     FROM reviews r
     JOIN users u ON u.id = r.user_id
     WHERE r.perfume_id = $1
     ORDER BY r.created_at DESC, r.id DESC`,
    [perfumeId],
  );
  return result.rows.map(formatReview);
};

export const getLatestReviews = async (limit: number) => {
  const result = await pool.query(
    `SELECT r.*, u.name AS user_name, u.image AS user_image,
            p.name AS perfume_name, p.image_url AS perfume_image
     FROM reviews r
     JOIN users u ON u.id = r.user_id
     JOIN perfumes p ON p.id = r.perfume_id
     ORDER BY r.created_at DESC, r.id DESC
     LIMIT $1`,
    [limit],
  );
  return result.rows.map(formatReview);
};

// The single source of truth for "may this user review this perfume?"
// Used both by the eligibility endpoint and before creating a review.
export const getReviewEligibility = async (
  perfumeId: number,
  userId: string,
) => {
  await ensurePerfumeExists(perfumeId);

  const result = await pool.query(
    `SELECT
       EXISTS (
         SELECT 1 FROM orders
         WHERE user_id = $1 AND perfume_id = $2 AND status = 'shipped'
       ) AS has_shipped_order,
       EXISTS (
         SELECT 1 FROM reviews WHERE user_id = $1 AND perfume_id = $2
       ) AS already_reviewed`,
    [userId, perfumeId],
  );
  const { has_shipped_order, already_reviewed } = result.rows[0];

  if (already_reviewed) {
    return {
      can_review: false,
      reason: "already_reviewed" as const,
      message: "You have already reviewed this perfume",
    };
  }
  if (!has_shipped_order) {
    return {
      can_review: false,
      reason: "no_shipped_order" as const,
      message: "You can review this perfume after your order has been shipped",
    };
  }
  return { can_review: true, reason: null, message: "You can review this perfume" };
};

export const createReview = async (
  perfumeId: number,
  userId: string,
  input: CreateReviewInput,
) => {
  const eligibility = await getReviewEligibility(perfumeId, userId);
  if (!eligibility.can_review) {
    throw new AppError(
      eligibility.reason === "already_reviewed" ? 409 : 403,
      eligibility.message,
    );
  }

  let insertedId: number;
  try {
    const result = await pool.query(
      `INSERT INTO reviews (user_id, perfume_id, rating, comment)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [userId, perfumeId, input.rating, input.comment.trim()],
    );
    insertedId = result.rows[0].id;
  } catch (err) {
    // Two requests at the same moment: the UNIQUE (user_id, perfume_id) constraint catches the second
    if ((err as { code?: string }).code === "23505") {
      throw new AppError(409, "You have already reviewed this perfume");
    }
    throw err;
  }

  return getReviewWithUser(insertedId);
};

export const deleteReview = async (id: number, requester: Requester) => {
  const existing = await pool.query(
    "SELECT user_id FROM reviews WHERE id = $1",
    [id],
  );
  const review = existing.rows[0];
  if (!review) {
    throw new AppError(404, "Review not found");
  }

  if (requester.role !== "admin" && review.user_id !== requester.id) {
    throw new AppError(403, "You can only delete your own reviews");
  }

  await pool.query("DELETE FROM reviews WHERE id = $1", [id]);
};
