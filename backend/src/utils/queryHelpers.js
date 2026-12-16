const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const parsePositiveInt = (value, fallback, max) => {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed < 1) return fallback;
  return max ? Math.min(parsed, max) : parsed;
};

const normalizeOptionalField = (value, label, res) => {
  if (value !== undefined && value !== null && typeof value !== "string") {
    res.status(400);
    throw new Error(`${label} must be a string`);
  }
  return value ? value.trim() : "";
};

const buildPagination = (total, page, limit) => ({
  total,
  page,
  limit,
  totalPages: Math.ceil(total / limit) || 1,
});

export { escapeRegex, parsePositiveInt, normalizeOptionalField, buildPagination };
