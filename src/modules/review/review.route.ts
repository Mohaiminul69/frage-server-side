import { Router } from "express";
import { verifyToken } from "../../middleware/auth.middleware.js";
import {
  createReview,
  deleteReview,
  getLatestReviews,
  getPerfumeReviews,
  getReviewEligibility,
} from "./review.controller.js";

// Mounted at /api/v1/perfumes/:id/reviews — mergeParams exposes the perfume :id
export const perfumeReviewRoutes = Router({ mergeParams: true });

perfumeReviewRoutes.get("/", getPerfumeReviews);
perfumeReviewRoutes.get("/eligibility", verifyToken, getReviewEligibility);
perfumeReviewRoutes.post("/", verifyToken, createReview);

// Mounted at /api/v1/reviews
const router = Router();

router.get("/", getLatestReviews);
router.delete("/:id", verifyToken, deleteReview);

export default router;
