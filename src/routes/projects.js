const express = require('express');
const db = require('../db');

const router = express.Router();

const ALLOWED_STATUSES = new Set(['active', 'archived']);
const ALLOWED_SORT_FIELDS = new Set(['id', 'name', 'status', 'createdAt', 'updatedAt']);

function parseProjectId(rawId) {
  if (!/^\d+$/.test(String(rawId))) {
    return null;
  }
  const id = Number.parseInt(rawId, 10);
  return id >= 1 ? id : null;
}

function validateProjectPayload(body, { partial = false } = {}) {
  const errors = {};
  const data = {};

  if (!partial || body.name !== undefined) {
    if (typeof body.name !== 'string' || body.name.trim().length === 0) {
      errors.name = 'Project name is required';
    } else if (body.name.trim().length < 3 || body.name.trim().length > 100) {
      errors.name = 'Project name must be between 3 and 100 characters';
    } else {
      data.name = body.name.trim();
    }
  }

  if (body.description !== undefined) {
    if (typeof body.description !== 'string') {
      errors.description = 'Description must be a string';
    } else if (body.description.trim().length > 500) {
      errors.description = 'Description cannot exceed 500 characters';
    } else {
      data.description = body.description.trim();
    }
  } else if (!partial) {
    data.description = '';
  }

  if (body.status !== undefined) {
    if (typeof body.status !== 'string' || !ALLOWED_STATUSES.has(body.status)) {
      errors.status = "Status must be either 'active' or 'archived'";
    } else {
      data.status = body.status;
    }
  } else if (!partial) {
    data.status = 'active';
  }

  return { errors, data };
}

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

/**
 * GET /api/projects/:id
 * Get a single project by ID.
 */
router.get('/:id', (req, res) => {
  const id = parseProjectId(req.params.id);
  if (!id) {
    return res.status(400).json({
      success: false,
      message: 'Invalid project ID',
      errors: { id: 'Project ID must be a positive integer' },
    });
  }

  const project = db
    .prepare('SELECT id, name, description, status, createdAt, updatedAt FROM projects WHERE id = ?')
    .get(id);

  if (!project) {
    return res.status(404).json({
      success: false,
      message: `Project with ID ${id} not found`,
    });
  }

  return res.status(200).json({
    success: true,
    data: project,
  });
});

/**
 * POST /api/projects
 * Create a new project.
 */
router.post('/', (req, res) => {
  const { errors, data } = validateProjectPayload(req.body || {}, { partial: false });

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  const now = new Date().toISOString();
  const result = db
    .prepare(
      `INSERT INTO projects (name, description, status, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(data.name, data.description, data.status, now, now);

  const created = db
    .prepare('SELECT id, name, description, status, createdAt, updatedAt FROM projects WHERE id = ?')
    .get(result.lastInsertRowid);

  return res.status(201).json({
    success: true,
    message: 'Project created successfully',
    data: created,
  });
});

/**
 * PUT /api/projects/:id
 * Full update of an existing project (replaces all editable fields).
 */
router.put('/:id', (req, res) => {
  const id = parseProjectId(req.params.id);
  if (!id) {
    return res.status(400).json({
      success: false,
      message: 'Invalid project ID',
      errors: { id: 'Project ID must be a positive integer' },
    });
  }

  const existing = db.prepare('SELECT id FROM projects WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({
      success: false,
      message: `Project with ID ${id} not found`,
    });
  }

  const { errors, data } = validateProjectPayload(req.body || {}, { partial: false });
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  const now = new Date().toISOString();
  db.prepare(
    `UPDATE projects
     SET name = ?, description = ?, status = ?, updatedAt = ?
     WHERE id = ?`
  ).run(data.name, data.description, data.status, now, id);

  const updated = db
    .prepare('SELECT id, name, description, status, createdAt, updatedAt FROM projects WHERE id = ?')
    .get(id);

  return res.status(200).json({
    success: true,
    message: 'Project updated successfully',
    data: updated,
  });
});

/**
 * PATCH /api/projects/:id
 * Partial update of an existing project (updates only provided fields).
 */
router.patch('/:id', (req, res) => {
  const id = parseProjectId(req.params.id);
  if (!id) {
    return res.status(400).json({
      success: false,
      message: 'Invalid project ID',
      errors: { id: 'Project ID must be a positive integer' },
    });
  }

  const existing = db
    .prepare('SELECT id, name, description, status, createdAt, updatedAt FROM projects WHERE id = ?')
    .get(id);

  if (!existing) {
    return res.status(404).json({
      success: false,
      message: `Project with ID ${id} not found`,
    });
  }

  const { errors, data } = validateProjectPayload(req.body || {}, { partial: true });
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  if (Object.keys(data).length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: {
        body: 'At least one field (name, description, or status) must be provided',
      },
    });
  }

  const now = new Date().toISOString();
  const nextName = data.name ?? existing.name;
  const nextDescription = data.description ?? existing.description;
  const nextStatus = data.status ?? existing.status;

  db.prepare(
    `UPDATE projects
     SET name = ?, description = ?, status = ?, updatedAt = ?
     WHERE id = ?`
  ).run(nextName, nextDescription, nextStatus, now, id);

  const updated = db
    .prepare('SELECT id, name, description, status, createdAt, updatedAt FROM projects WHERE id = ?')
    .get(id);

  return res.status(200).json({
    success: true,
    message: 'Project partially updated successfully',
    data: updated,
  });
});

/**
 * DELETE /api/projects/:id
 * Delete a project by ID.
 */
router.delete('/:id', (req, res) => {
  const id = parseProjectId(req.params.id);
  if (!id) {
    return res.status(400).json({
      success: false,
      message: 'Invalid project ID',
      errors: { id: 'Project ID must be a positive integer' },
    });
  }

  const existing = db
    .prepare('SELECT id, name, description, status, createdAt, updatedAt FROM projects WHERE id = ?')
    .get(id);

  if (!existing) {
    return res.status(404).json({
      success: false,
      message: `Project with ID ${id} not found`,
    });
  }

  db.prepare('DELETE FROM projects WHERE id = ?').run(id);

  return res.status(200).json({
    success: true,
    message: 'Project deleted successfully',
    data: existing,
  });
});

module.exports = router;
