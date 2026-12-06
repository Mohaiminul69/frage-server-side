import type { Request, Response } from "express";
import { AppError } from "../../utils/AppError.js";
import { parseId } from "../../utils/parseId.js";
import * as reviewService from "./review.service.js";
import { validateCreateReview } from "./review.validation.js";

const DEFAULT_LATEST_LIMIT = 6;
const MAX_LATEST_LIMIT = 20;

// GET /api/v1/perfumes/:id/reviews
export const getPerfumeReviews = async (req: Request, res: Response) => {
  const perfumeId = parseId(req.params.id);

  const reviews = await reviewService.getPerfumeReviews(perfumeId);

  res.status(200).json({
    success: true,
    message: "Reviews retrieved successfully",
    data: reviews,
  });
};

// GET /api/v1/perfumes/:id/reviews/eligibility
export const getReviewEligibility = async (req: Request, res: Response) => {
  const perfumeId = parseId(req.params.id);

  const eligibility = await reviewService.getReviewEligibility(
    perfumeId,
    req.user!.id,
  );

  res.status(200).json({
    success: true,
    message: eligibility.message,
    data: { can_review: eligibility.can_review, reason: eligibility.reason },
  });
};

// POST /api/v1/perfumes/:id/reviews
export const createReview = async (req: Request, res: Response) => {
  const perfumeId = parseId(req.params.id);
  const { rating, comment } = req.body ?? {};

  const errors = validateCreateReview(req.body ?? {});
  if (errors.length > 0) {
    throw new AppError(400, "Validation Error", errors);
  }

  const review = await reviewService.createReview(perfumeId, req.user!.id, {
    rating,
    comment,
  });

  res.status(201).json({
    success: true,
    message: "Review added successfully",
    data: review,
  });
};

// GET /api/v1/reviews?limit=6
export const getLatestReviews = async (req: Request, res: Response) => {
  let limit = DEFAULT_LATEST_LIMIT;

  if (req.query.limit !== undefined) {
    limit = Number(req.query.limit);
    if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LATEST_LIMIT) {
      throw new AppError(400, "Validation Error", [
        {
          field: "limit",
          message: `Limit must be a whole number between 1 and ${MAX_LATEST_LIMIT}`,
        },
      ]);
    }
  }

  const reviews = await reviewService.getLatestReviews(limit);

  res.status(200).json({
    success: true,
    message: "Reviews retrieved successfully",
    data: reviews,
  });
};

// DELETE /api/v1/reviews/:id
export const deleteReview = async (req: Request, res: Response) => {
  const id = parseId(req.params.id);

  await reviewService.deleteReview(id, req.user!);

  res.status(200).json({
    success: true,
    message: "Review deleted successfully",
    data: null,
  });
};
