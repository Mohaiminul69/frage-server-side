type FieldError = { field: string; message: string };

export const MAX_COMMENT_LENGTH = 1000;

export const validateCreateReview = (
  body: Record<string, unknown>,
): FieldError[] => {
  const errors: FieldError[] = [];

  const rating = body.rating;
  if (
    typeof rating !== "number" ||
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    errors.push({
      field: "rating",
      message: "Rating must be a whole number between 1 and 5",
    });
  }

  const comment = body.comment;
  if (
    typeof comment !== "string" ||
    comment.trim() === "" ||
    comment.trim().length > MAX_COMMENT_LENGTH
  ) {
    errors.push({
      field: "comment",
      message: `Comment must be a non-empty string of at most ${MAX_COMMENT_LENGTH} characters`,
    });
  }

  return errors;
};
