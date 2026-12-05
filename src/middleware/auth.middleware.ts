import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { AppError } from "../utils/AppError.js";

// The Next.js server signs a short-lived JWT ({ id, email, role }) with the
// shared JWT_SECRET for every protected request; this only verifies it.
export const verifyToken = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  const header = req.headers.authorization;
  if (!header) {
    throw new AppError(401, "Authentication token is missing");
  }

  const token = header.startsWith("Bearer ")
    ? header.slice(7).trim()
    : header.trim();

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not set");
  }

  let decoded;
  try {
    decoded = jwt.verify(token, secret);
  } catch {
    throw new AppError(401, "Invalid or expired token");
  }

  if (
    typeof decoded === "string" ||
    typeof decoded.id !== "string" ||
    typeof decoded.email !== "string" ||
    (decoded.role !== "user" && decoded.role !== "admin")
  ) {
    throw new AppError(401, "Invalid or expired token");
  }

  req.user = { id: decoded.id, email: decoded.email, role: decoded.role };
  next();
};

// Must run after verifyToken
export const verifyAdmin = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  if (req.user?.role !== "admin") {
    throw new AppError(403, "You do not have permission to perform this action");
  }
  next();
};
