import { Router } from "express";
import { verifyAdmin, verifyToken } from "../../middleware/auth.middleware.js";
import { getAllUsers, updateUserRole } from "./user.controller.js";

const router = Router();

// User management is admin-only. Sign up, login and profile updates are
// handled by BetterAuth in the Next.js client.
router.use(verifyToken, verifyAdmin);

router.get("/", getAllUsers);
router.patch("/:id/role", updateUserRole);

export default router;
