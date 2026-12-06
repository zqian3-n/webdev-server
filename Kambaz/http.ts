export function pickFields(source, fields: string[]) {
  const result: Record<string, any> = {};
  if (!source || typeof source !== "object" || Array.isArray(source)) return result;
  for (const field of fields) {
    if (Object.hasOwn(source, field)) result[field] = source[field];
  }
  return result;
}

export function route(handler) {
  return async (req, res, next) => {
    try {
      await handler(req, res);
    } catch (error) {
      if (error.code === 11000) {
        res.status(400).json({ message: "This value is already in use" });
      } else if (error.name === "ValidationError" || error.name === "CastError") {
        res.status(400).json({ message: "Invalid request data" });
      } else {
        next(error);
      }
    }
  };
}
