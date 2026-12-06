import { Router } from "express";
import { verifyAdmin, verifyToken } from "../../middleware/auth.middleware.js";
import {
  cancelOrder,
  createOrder,
  getAllOrders,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
} from "./order.controller.js";

const router = Router();

// Every order route needs a logged-in user
router.use(verifyToken);

router.post("/", createOrder);
router.get("/", verifyAdmin, getAllOrders);
// "/my" must come before "/:id" so it isn't read as an id
router.get("/my", getMyOrders);
router.get("/:id", getOrderById);
router.patch("/:id/cancel", cancelOrder);
router.patch("/:id/status", verifyAdmin, updateOrderStatus);

export default router;
