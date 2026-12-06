import type { Request, Response } from "express";
import { AppError } from "../../utils/AppError.js";
import { parseId } from "../../utils/parseId.js";
import * as orderService from "./order.service.js";
import {
  ORDER_STATUSES,
  validateCreateOrder,
  type OrderStatus,
} from "./order.validation.js";

// Reads an optional ?status= filter and rejects unknown values
const parseStatusQuery = (value: unknown): OrderStatus | undefined => {
  if (value === undefined || value === "") {
    return undefined;
  }
  if (!ORDER_STATUSES.includes(value as OrderStatus)) {
    throw new AppError(400, "Validation Error", [
      {
        field: "status",
        message: `Status must be one of: ${ORDER_STATUSES.join(", ")}`,
      },
    ]);
  }
  return value as OrderStatus;
};

export const createOrder = async (req: Request, res: Response) => {
  const { perfume_id, quantity, customer_name, phone, address } =
    req.body ?? {};

  const errors = validateCreateOrder(req.body ?? {});
  if (errors.length > 0) {
    throw new AppError(400, "Validation Error", errors);
  }

  const order = await orderService.createOrder(
    { perfume_id, quantity, customer_name, phone, address },
    req.user!.id,
  );

  res.status(201).json({
    success: true,
    message: "Order placed successfully",
    data: order,
  });
};

export const getMyOrders = async (req: Request, res: Response) => {
  const status = parseStatusQuery(req.query.status);

  const orders = await orderService.getMyOrders(req.user!.id, status);

  res.status(200).json({
    success: true,
    message: "Orders retrieved successfully",
    data: orders,
  });
};

export const getAllOrders = async (req: Request, res: Response) => {
  const status = parseStatusQuery(req.query.status);

  const orders = await orderService.getAllOrders(status);

  res.status(200).json({
    success: true,
    message: "Orders retrieved successfully",
    data: orders,
  });
};

export const getOrderById = async (req: Request, res: Response) => {
  const id = parseId(req.params.id);

  const order = await orderService.getOrderById(id, req.user!);

  res.status(200).json({
    success: true,
    message: "Order retrieved successfully",
    data: order,
  });
};

export const cancelOrder = async (req: Request, res: Response) => {
  const id = parseId(req.params.id);

  const order = await orderService.cancelOrder(id, req.user!);

  res.status(200).json({
    success: true,
    message: "Order cancelled successfully",
    data: order,
  });
};

export const updateOrderStatus = async (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  const status = req.body?.status;

  if (!ORDER_STATUSES.includes(status)) {
    throw new AppError(400, "Validation Error", [
      {
        field: "status",
        message: `Status must be one of: ${ORDER_STATUSES.join(", ")}`,
      },
    ]);
  }

  const order = await orderService.updateOrderStatus(id, status);

  res.status(200).json({
    success: true,
    message: `Order marked as ${status}`,
    data: order,
  });
};
