import type { Request, Response } from "express";
import { AppError } from "../../utils/AppError.js";
import { parseId } from "../../utils/parseId.js";
import * as perfumeService from "./perfume.service.js";
import {
  MADE_FOR,
  PERFUME_TYPES,
  SORT_OPTIONS,
  validatePerfumeFields,
  type MadeFor,
  type PerfumeType,
  type SortOption,
} from "./perfume.validation.js";

const UPDATABLE_FIELDS = [
  "name",
  "type",
  "made_for",
  "price",
  "description",
  "image_url",
];

const queryString = (value: unknown) =>
  typeof value === "string" && value.trim() !== "" ? value.trim() : undefined;

export const createPerfume = async (req: Request, res: Response) => {
  const { name, type, made_for, price, description, image_url } =
    req.body ?? {};

  const errors = validatePerfumeFields(req.body ?? {}, false);
  if (errors.length > 0) {
    throw new AppError(400, "Validation Error", errors);
  }

  const perfume = await perfumeService.createPerfume({
    name,
    type,
    made_for,
    price,
    description,
    image_url,
  });

  res.status(201).json({
    success: true,
    message: "Perfume created successfully",
    data: perfume,
  });
};

// GET /api/v1/perfumes?made_for=men&type=perfume&search=oud&sort=price_asc
export const getAllPerfumes = async (req: Request, res: Response) => {
  const madeFor = queryString(req.query.made_for);
  const type = queryString(req.query.type);
  const search = queryString(req.query.search);
  const sort = queryString(req.query.sort) ?? "newest";

  const errors: { field: string; message: string }[] = [];
  if (madeFor && !MADE_FOR.includes(madeFor as MadeFor)) {
    errors.push({
      field: "made_for",
      message: `made_for must be one of: ${MADE_FOR.join(", ")}`,
    });
  }
  if (type && !PERFUME_TYPES.includes(type as PerfumeType)) {
    errors.push({
      field: "type",
      message: `Type must be one of: ${PERFUME_TYPES.join(", ")}`,
    });
  }
  if (!SORT_OPTIONS.includes(sort as SortOption)) {
    errors.push({
      field: "sort",
      message: `Sort must be one of: ${SORT_OPTIONS.join(", ")}`,
    });
  }
  if (errors.length > 0) {
    throw new AppError(400, "Validation Error", errors);
  }

  const perfumes = await perfumeService.getAllPerfumes({
    made_for: madeFor as MadeFor | undefined,
    type: type as PerfumeType | undefined,
    search,
    sort: sort as SortOption,
  });

  res.status(200).json({
    success: true,
    message: "Perfumes retrieved successfully",
    data: perfumes,
  });
};

export const getPerfumeById = async (req: Request, res: Response) => {
  const id = parseId(req.params.id);

  const perfume = await perfumeService.getPerfumeById(id);

  res.status(200).json({
    success: true,
    message: "Perfume retrieved successfully",
    data: perfume,
  });
};

export const updatePerfume = async (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  const body = req.body ?? {};

  const updates: Record<string, unknown> = {};
  for (const field of UPDATABLE_FIELDS) {
    if (body[field] !== undefined) {
      updates[field] = body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    throw new AppError(400, "At least one field is required to update");
  }

  const errors = validatePerfumeFields(updates, true);
  if (errors.length > 0) {
    throw new AppError(400, "Validation Error", errors);
  }

  const perfume = await perfumeService.updatePerfume(id, updates);

  res.status(200).json({
    success: true,
    message: "Perfume updated successfully",
    data: perfume,
  });
};

export const deletePerfume = async (req: Request, res: Response) => {
  const id = parseId(req.params.id);

  await perfumeService.deletePerfume(id);

  res.status(200).json({
    success: true,
    message: "Perfume deleted successfully",
    data: null,
  });
};
