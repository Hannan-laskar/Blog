const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

// A whole number from a query string value, or the fallback. Anything that
// isn't a plain string of digits (?page=abc, ?page[]=2, ?page=1.5) is ignored.
const toPositiveInt = (value, fallback) =>
  typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : fallback;

/** page >= 1 and limit 1-50 (default 10) from ?page=&limit= */
export const getPagination = (query) => {
  const page = Math.max(1, toPositiveInt(query.page, 1));
  const limit = Math.min(MAX_LIMIT, Math.max(1, toPositiveInt(query.limit, DEFAULT_LIMIT)));
  return { page, limit, skip: (page - 1) * limit };
};

/** The `pagination` object sent with every list response */
export const paginationInfo = ({ page, limit }, total) => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit),
});
