/**
 * Safely parses search, sorting, and pagination query parameters.
 * Maps public `sortBy` keys to whitelisted SQL columns to prevent injection.
 */
export function parseListQuery(query, { sortMap, defaultSort }) {
  const search = typeof query.search === 'string' ? query.search.trim().toLowerCase() : '';
  const sortKey = typeof query.sortBy === 'string' && sortMap[query.sortBy] ? query.sortBy : defaultSort;
  const sortColumn = sortMap[sortKey];
  const sortDirection = query.sortOrder === 'asc' ? 'ASC' : 'DESC';

  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit, 10) || 5));
  const offset = (page - 1) * limit;

  return { search, sortKey, sortColumn, sortDirection, page, limit, offset };
}
