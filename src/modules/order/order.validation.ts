type FieldError = { field: string; message: string };

export const ORDER_STATUSES = ["pending", "shipped", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const MAX_QUANTITY = 10;

const PHONE_PATTERN = /^\+?[0-9][0-9\s-]{5,18}[0-9]$/;

const isNonEmptyString = (value: unknown, maxLength?: number) =>
  typeof value === "string" &&
  value.trim() !== "" &&
  (maxLength === undefined || value.trim().length <= maxLength);

export const validateCreateOrder = (
  body: Record<string, unknown>,
): FieldError[] => {
  const errors: FieldError[] = [];

  const perfumeId = body.perfume_id;
  if (
    typeof perfumeId !== "number" ||
    !Number.isInteger(perfumeId) ||
    perfumeId <= 0 ||
    perfumeId > 2147483647
  ) {
    errors.push({
      field: "perfume_id",
      message: "perfume_id must be a positive whole number",
    });
  }

  const quantity = body.quantity;
  if (
    typeof quantity !== "number" ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > MAX_QUANTITY
  ) {
    errors.push({
      field: "quantity",
      message: `Quantity must be a whole number between 1 and ${MAX_QUANTITY}`,
    });
  }

  if (!isNonEmptyString(body.customer_name, 100)) {
    errors.push({
      field: "customer_name",
      message: "customer_name must be a non-empty string of at most 100 characters",
    });
  }

  const phone = body.phone;
  if (typeof phone !== "string" || !PHONE_PATTERN.test(phone.trim())) {
    errors.push({
      field: "phone",
      message: "phone must be a valid phone number (digits, spaces, dashes, optional leading +)",
    });
  }

  if (!isNonEmptyString(body.address)) {
    errors.push({
      field: "address",
      message: "address must be a non-empty string",
    });
  }

  return errors;
};
