import type { Request, Response } from "express";
import { AppError } from "../../utils/AppError.js";
import * as userService from "./user.service.js";
import { USER_ROLES, isUserRole } from "./user.validation.js";

const roleError = {
  field: "role",
  message: `Role must be one of: ${USER_ROLES.join(", ")}`,
};

// User ids are text ids created by BetterAuth, not numbers
const parseUserId = (value: unknown): string => {
  if (typeof value !== "string" || value.trim() === "" || value.length > 255) {
    throw new AppError(400, "Invalid id");
  }
  return value;
};

// GET /api/v1/users?search=sarah&role=admin
export const getAllUsers = async (req: Request, res: Response) => {
  const search =
    typeof req.query.search === "string" && req.query.search.trim() !== ""
      ? req.query.search.trim()
      : undefined;

  const role = req.query.role;
  if (role !== undefined && role !== "" && !isUserRole(role)) {
    throw new AppError(400, "Validation Error", [roleError]);
  }

  const users = await userService.getAllUsers({
    search,
    role: isUserRole(role) ? role : undefined,
  });

  res.status(200).json({
    success: true,
    message: "Users retrieved successfully",
    data: users,
  });
};

// PATCH /api/v1/users/:id/role
export const updateUserRole = async (req: Request, res: Response) => {
  const id = parseUserId(req.params.id);
  const role = req.body?.role;

  if (!isUserRole(role)) {
    throw new AppError(400, "Validation Error", [roleError]);
  }

  const user = await userService.updateUserRole(id, role, req.user!.id);

  res.status(200).json({
    success: true,
    message: `User role updated to ${role}`,
    data: user,
  });
};
