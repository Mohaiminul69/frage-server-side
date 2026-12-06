import { Router } from "express";
import { verifyAdmin, verifyToken } from "../../middleware/auth.middleware.js";
import {
  createPerfume,
  deletePerfume,
  getAllPerfumes,
  getPerfumeById,
  updatePerfume,
} from "./perfume.controller.js";

const router = Router();

router.get("/", getAllPerfumes);
router.get("/:id", getPerfumeById);
router.post("/", verifyToken, verifyAdmin, createPerfume);
router.patch("/:id", verifyToken, verifyAdmin, updatePerfume);
router.delete("/:id", verifyToken, verifyAdmin, deletePerfume);

export default router;
