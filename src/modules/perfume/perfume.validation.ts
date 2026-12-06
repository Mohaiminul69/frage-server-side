type FieldError = { field: string; message: string };

export const PERFUME_TYPES = ["perfume", "body_spray"] as const;
export const MADE_FOR = ["men", "women", "unisex"] as const;
export const SORT_OPTIONS = [
  "newest",
  "price_asc",
  "price_desc",
  "rating",
] as const;

export type PerfumeType = (typeof PERFUME_TYPES)[number];
export type MadeFor = (typeof MADE_FOR)[number];
export type SortOption = (typeof SORT_OPTIONS)[number];

const isHttpUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

// partial = false → every field is required (create)
// partial = true  → only check the fields that were sent (update)
export const validatePerfumeFields = (
  body: Record<string, unknown>,
  partial: boolean,
): FieldError[] => {
  const errors: FieldError[] = [];
  const shouldCheck = (field: string) => !partial || body[field] !== undefined;

  const name = body.name;
  if (
    shouldCheck("name") &&
    (typeof name !== "string" || name.trim() === "" || name.length > 255)
  ) {
    errors.push({
      field: "name",
      message: "Name must be a non-empty string of at most 255 characters",
    });
  }

  const description = body.description;
  if (
    shouldCheck("description") &&
    (typeof description !== "string" || description.trim() === "")
  ) {
    errors.push({
      field: "description",
      message: "Description must be a non-empty string",
    });
  }

  if (
    shouldCheck("type") &&
    !PERFUME_TYPES.includes(body.type as PerfumeType)
  ) {
    errors.push({
      field: "type",
      message: `Type must be one of: ${PERFUME_TYPES.join(", ")}`,
    });
  }

  if (
    shouldCheck("made_for") &&
    !MADE_FOR.includes(body.made_for as MadeFor)
  ) {
    errors.push({
      field: "made_for",
      message: `made_for must be one of: ${MADE_FOR.join(", ")}`,
    });
  }

  const price = body.price;
  if (
    shouldCheck("price") &&
    (typeof price !== "number" || !Number.isFinite(price) || price < 0)
  ) {
    errors.push({ field: "price", message: "Price must be 0 or greater" });
  }

  const imageUrl = body.image_url;
  if (
    shouldCheck("image_url") &&
    (typeof imageUrl !== "string" || !isHttpUrl(imageUrl))
  ) {
    errors.push({
      field: "image_url",
      message: "image_url must be a valid http(s) URL",
    });
  }

  return errors;
};
