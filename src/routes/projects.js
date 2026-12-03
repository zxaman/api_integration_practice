const express = require('express');
const db = require('../db');

const router = express.Router();

const ALLOWED_STATUSES = new Set(['active', 'archived']);
const ALLOWED_SORT_FIELDS = new Set(['id', 'name', 'status', 'createdAt', 'updatedAt']);

/**
 * GET /api/projects
 * List all projects with optional search, status filter, sorting, and pagination.
 */
router.get('/', (req, res) => {
  const { search = '', status, sort = '-createdAt' } = req.query;

  // Validate status filter
  if (status !== undefined && status !== '' && !ALLOWED_STATUSES.has(status)) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: {
        status: "Status must be either 'active' or 'archived'",
      },
    });
  }

  // Validate pagination params
  const page = Number.parseInt(req.query.page ?? '1', 10);
  const limit = Number.parseInt(req.query.limit ?? '10', 10);

  if (Number.isNaN(page) || page < 1) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: {
        page: 'Page must be a positive integer (>= 1)',
      },
    });
  }

  if (Number.isNaN(limit) || limit < 1 || limit > 50) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: {
        limit: 'Limit must be an integer between 1 and 50',
      },
    });
  }

  // Parse and validate sort param (e.g. "name" or "-createdAt")
  const sortDirection = sort.startsWith('-') ? 'DESC' : 'ASC';
  const sortField = sort.startsWith('-') ? sort.slice(1) : sort;

  if (!ALLOWED_SORT_FIELDS.has(sortField)) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: {
        sort: `Sort field must be one of: ${Array.from(ALLOWED_SORT_FIELDS).join(', ')} (prefix with '-' for descending)`,
      },
    });
  }

  // Build WHERE clause
  const conditions = [];
  const params = [];

  if (search.trim() !== '') {
    conditions.push('(LOWER(name) LIKE ? OR LOWER(description) LIKE ?)');
    const pattern = `%${search.trim().toLowerCase()}%`;
    params.push(pattern, pattern);
  }

  if (status !== undefined && status !== '') {
    conditions.push('status = ?');
    params.push(status);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const totalRow = db
    .prepare(`SELECT COUNT(*) AS total FROM projects ${whereClause}`)
    .get(...params);
  const total = totalRow.total;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const offset = (page - 1) * limit;

  const projects = db
    .prepare(
      `SELECT id, name, description, status, createdAt, updatedAt
       FROM projects
       ${whereClause}
       ORDER BY ${sortField} ${sortDirection}
       LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset);

  return res.status(200).json({
    success: true,
    data: projects,
    pagination: {
      total,
      page,
      limit,
      totalPages,
    },
  });
});

module.exports = router;
