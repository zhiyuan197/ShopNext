// Shared input validation helpers.

const MAX_PAGE_SIZE = 100;

// Positive integer (> 0). Accepts numeric strings, rejects floats/NaN.
function isPositiveInt(value) {
  const n = Number(value);
  return Number.isInteger(n) && n > 0;
}

// Non-negative finite number (e.g. price >= 0).
function isNonNegativeNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0;
}

// Normalize page/pageSize query params: page >= 1, 1 <= pageSize <= MAX_PAGE_SIZE.
function parsePagination(query = {}) {
  let page = parseInt(query.page, 10);
  let pageSize = parseInt(query.pageSize, 10);
  if (!Number.isInteger(page) || page < 1) page = 1;
  if (!Number.isInteger(pageSize) || pageSize < 1) pageSize = 20;
  if (pageSize > MAX_PAGE_SIZE) pageSize = MAX_PAGE_SIZE;
  return { page, pageSize };
}

module.exports = { isPositiveInt, isNonNegativeNumber, parsePagination, MAX_PAGE_SIZE };
