//Bad input gets a 400 with field-level messages; good input replaces req.body with Zod's cleaned output.

export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const details = {};
    result.error.issues.forEach((i) => {
      details[i.path.join(".")] = i.message;
    });
    return res.status(400).json({
      error: { code: "VALIDATION_ERROR", message: "Invalid input", details },
    });
  }
  req.body = result.data;
  next();
};