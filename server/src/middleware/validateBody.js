/**
 * Zod validation middleware for Express request body
 * @param {import("zod").ZodSchema} schema 
 */
export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const formattedErrors = result.error.errors.map(err => ({
        field: err.path.join("."),
        message: err.message
      }));
      return res.status(400).json({
        error: "Validation failed",
        details: formattedErrors
      });
    }
    req.body = result.data;
    next();
  };
}
