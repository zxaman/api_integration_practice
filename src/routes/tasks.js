const express = require('express');
const db = require('../db');
const { handleImageUpload, removeUploadedFile } = require('../middleware/upload');

const router = express.Router();

const ALLOWED_STATUSES = new Set(['todo', 'in_progress', 'done']);
const ALLOWED_PRIORITIES = new Set(['low', 'medium', 'high']);
const ALLOWED_SORT_FIELDS = new Set(['id', 'title', 'status', 'priority', 'dueDate', 'createdAt', 'updatedAt']);

function parsePositiveId(rawId) {
  if (!/^\d+$/.test(String(rawId))) {
    return null;
  }
  const id = Number.parseInt(rawId, 10);
  return id >= 1 ? id : null;
}

function formatTask(req, task) {
  if (!task) return null;
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  const { imagePath, ...rest } = task;
  return {
    ...rest,
    imageUrl: imagePath ? `${baseUrl}${imagePath}` : null,
  };
}

function validateTaskPayload(body) {
  const errors = {};
  const data = {};

  if (typeof body.title !== 'string' || body.title.trim().length === 0) {
    errors.title = 'Task title is required';
  } else if (body.title.trim().length < 3 || body.title.trim().length > 150) {
    errors.title = 'Task title must be between 3 and 150 characters';
  } else {
    data.title = body.title.trim();
  }

  if (body.description !== undefined && body.description !== null) {
    if (typeof body.description !== 'string') {
      errors.description = 'Description must be a string';
    } else if (body.description.trim().length > 1000) {
      errors.description = 'Description cannot exceed 1000 characters';
    } else {
      data.description = body.description.trim();
    }
  } else {
    data.description = '';
  }

  if (body.status !== undefined && body.status !== '') {
    if (typeof body.status !== 'string' || !ALLOWED_STATUSES.has(body.status)) {
      errors.status = "Status must be one of: 'todo', 'in_progress', 'done'";
    } else {
      data.status = body.status;
    }
  } else {
    data.status = 'todo';
  }

  if (body.priority !== undefined && body.priority !== '') {
    if (typeof body.priority !== 'string' || !ALLOWED_PRIORITIES.has(body.priority)) {
      errors.priority = "Priority must be one of: 'low', 'medium', 'high'";
    } else {
      data.priority = body.priority;
    }
  } else {
    data.priority = 'medium';
  }

  if (body.dueDate !== undefined && body.dueDate !== null && body.dueDate !== '') {
    if (typeof body.dueDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(body.dueDate)) {
      errors.dueDate = 'dueDate must be in YYYY-MM-DD format';
    } else {
      data.dueDate = body.dueDate;
    }
  } else {
    data.dueDate = null;
  }

  return { errors, data };
}

/**
 * GET /api/projects/:projectId/tasks
 * List all tasks belonging to a project (supports search, status, priority, sort, page, limit).
 */
router.get('/projects/:projectId/tasks', (req, res) => {
  const projectId = parsePositiveId(req.params.projectId);
  if (!projectId) {
    return res.status(400).json({
      success: false,
      message: 'Invalid project ID',
      errors: { projectId: 'Project ID must be a positive integer' },
    });
  }

  const project = db.prepare('SELECT id FROM projects WHERE id = ?').get(projectId);
  if (!project) {
    return res.status(404).json({
      success: false,
      message: `Project with ID ${projectId} not found`,
    });
  }

  const { search = '', status, priority, sort = '-createdAt' } = req.query;

  if (status !== undefined && status !== '' && !ALLOWED_STATUSES.has(status)) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: { status: "Status must be one of: 'todo', 'in_progress', 'done'" },
    });
  }

  if (priority !== undefined && priority !== '' && !ALLOWED_PRIORITIES.has(priority)) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: { priority: "Priority must be one of: 'low', 'medium', 'high'" },
    });
  }

  const page = Number.parseInt(req.query.page ?? '1', 10);
  const limit = Number.parseInt(req.query.limit ?? '10', 10);

  if (Number.isNaN(page) || page < 1) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: { page: 'Page must be a positive integer (>= 1)' },
    });
  }

  if (Number.isNaN(limit) || limit < 1 || limit > 50) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: { limit: 'Limit must be an integer between 1 and 50' },
    });
  }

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

  const conditions = ['projectId = ?'];
  const params = [projectId];

  if (search.trim() !== '') {
    conditions.push('(LOWER(title) LIKE ? OR LOWER(description) LIKE ?)');
    const pattern = `%${search.trim().toLowerCase()}%`;
    params.push(pattern, pattern);
  }

  if (status !== undefined && status !== '') {
    conditions.push('status = ?');
    params.push(status);
  }

  if (priority !== undefined && priority !== '') {
    conditions.push('priority = ?');
    params.push(priority);
  }

  const whereClause = `WHERE ${conditions.join(' AND ')}`;

  const totalRow = db
    .prepare(`SELECT COUNT(*) AS total FROM tasks ${whereClause}`)
    .get(...params);
  const total = totalRow.total;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const offset = (page - 1) * limit;

  const tasks = db
    .prepare(
      `SELECT id, projectId, title, description, status, priority, dueDate, imagePath, createdAt, updatedAt
       FROM tasks
       ${whereClause}
       ORDER BY ${sortField} ${sortDirection}
       LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset)
    .map((task) => formatTask(req, task));

  return res.status(200).json({
    success: true,
    data: tasks,
    pagination: {
      total,
      page,
      limit,
      totalPages,
    },
  });
});

/**
 * POST /api/projects/:projectId/tasks
 * Create a task inside a project. Accepts application/json or multipart/form-data (with optional "image" file).
 */
router.post('/projects/:projectId/tasks', handleImageUpload, (req, res) => {
  const uploadedPath = req.file ? `/uploads/${req.file.filename}` : null;

  const projectId = parsePositiveId(req.params.projectId);
  if (!projectId) {
    removeUploadedFile(uploadedPath);
    return res.status(400).json({
      success: false,
      message: 'Invalid project ID',
      errors: { projectId: 'Project ID must be a positive integer' },
    });
  }

  const project = db.prepare('SELECT id FROM projects WHERE id = ?').get(projectId);
  if (!project) {
    removeUploadedFile(uploadedPath);
    return res.status(404).json({
      success: false,
      message: `Project with ID ${projectId} not found`,
    });
  }

  const { errors, data } = validateTaskPayload(req.body || {});
  if (Object.keys(errors).length > 0) {
    removeUploadedFile(uploadedPath);
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  const now = new Date().toISOString();
  const result = db
    .prepare(
      `INSERT INTO tasks (projectId, title, description, status, priority, dueDate, imagePath, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      projectId,
      data.title,
      data.description,
      data.status,
      data.priority,
      data.dueDate,
      uploadedPath,
      now,
      now
    );

  const created = db
    .prepare(
      'SELECT id, projectId, title, description, status, priority, dueDate, imagePath, createdAt, updatedAt FROM tasks WHERE id = ?'
    )
    .get(result.lastInsertRowid);

  return res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: formatTask(req, created),
  });
});

/**
 * GET /api/tasks/:id
 * Get a single task by ID (includes imageUrl).
 */
router.get('/tasks/:id', (req, res) => {
  const id = parsePositiveId(req.params.id);
  if (!id) {
    return res.status(400).json({
      success: false,
      message: 'Invalid task ID',
      errors: { id: 'Task ID must be a positive integer' },
    });
  }

  const task = db
    .prepare(
      'SELECT id, projectId, title, description, status, priority, dueDate, imagePath, createdAt, updatedAt FROM tasks WHERE id = ?'
    )
    .get(id);

  if (!task) {
    return res.status(404).json({
      success: false,
      message: `Task with ID ${id} not found`,
    });
  }

  return res.status(200).json({
    success: true,
    data: formatTask(req, task),
  });
});

/**
 * PUT /api/tasks/:id
 * Full update of a task's text/metadata fields.
 */
router.put('/tasks/:id', (req, res) => {
  const id = parsePositiveId(req.params.id);
  if (!id) {
    return res.status(400).json({
      success: false,
      message: 'Invalid task ID',
      errors: { id: 'Task ID must be a positive integer' },
    });
  }

  const existing = db.prepare('SELECT id FROM tasks WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({
      success: false,
      message: `Task with ID ${id} not found`,
    });
  }

  const { errors, data } = validateTaskPayload(req.body || {});
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  const now = new Date().toISOString();
  db.prepare(
    `UPDATE tasks
     SET title = ?, description = ?, status = ?, priority = ?, dueDate = ?, updatedAt = ?
     WHERE id = ?`
  ).run(data.title, data.description, data.status, data.priority, data.dueDate, now, id);

  const updated = db
    .prepare(
      'SELECT id, projectId, title, description, status, priority, dueDate, imagePath, createdAt, updatedAt FROM tasks WHERE id = ?'
    )
    .get(id);

  return res.status(200).json({
    success: true,
    message: 'Task updated successfully',
    data: formatTask(req, updated),
  });
});

/**
 * PATCH /api/tasks/:id/status
 * Quick partial update to change only a task's status.
 */
router.patch('/tasks/:id/status', (req, res) => {
  const id = parsePositiveId(req.params.id);
  if (!id) {
    return res.status(400).json({
      success: false,
      message: 'Invalid task ID',
      errors: { id: 'Task ID must be a positive integer' },
    });
  }

  const existing = db.prepare('SELECT id FROM tasks WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({
      success: false,
      message: `Task with ID ${id} not found`,
    });
  }

  const { status } = req.body || {};
  if (typeof status !== 'string' || !ALLOWED_STATUSES.has(status)) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: {
        status: "Status must be one of: 'todo', 'in_progress', 'done'",
      },
    });
  }

  const now = new Date().toISOString();
  db.prepare('UPDATE tasks SET status = ?, updatedAt = ? WHERE id = ?').run(status, now, id);

  const updated = db
    .prepare(
      'SELECT id, projectId, title, description, status, priority, dueDate, imagePath, createdAt, updatedAt FROM tasks WHERE id = ?'
    )
    .get(id);

  return res.status(200).json({
    success: true,
    message: 'Task status updated successfully',
    data: formatTask(req, updated),
  });
});

/**
 * POST /api/tasks/:id/image
 * Upload or replace an image for an existing task (multipart/form-data, field name: "image").
 */
router.post('/tasks/:id/image', handleImageUpload, (req, res) => {
  const uploadedPath = req.file ? `/uploads/${req.file.filename}` : null;

  const id = parsePositiveId(req.params.id);
  if (!id) {
    removeUploadedFile(uploadedPath);
    return res.status(400).json({
      success: false,
      message: 'Invalid task ID',
      errors: { id: 'Task ID must be a positive integer' },
    });
  }

  const existing = db
    .prepare('SELECT id, imagePath FROM tasks WHERE id = ?')
    .get(id);

  if (!existing) {
    removeUploadedFile(uploadedPath);
    return res.status(404).json({
      success: false,
      message: `Task with ID ${id} not found`,
    });
  }

  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: {
        image: "An image file (.jpg, .jpeg, .png, .webp, max 2 MB) is required in form-data field 'image'",
      },
    });
  }

  const now = new Date().toISOString();
  db.prepare('UPDATE tasks SET imagePath = ?, updatedAt = ? WHERE id = ?').run(uploadedPath, now, id);

  // Delete previous image file if one existed
  if (existing.imagePath) {
    removeUploadedFile(existing.imagePath);
  }

  const updated = db
    .prepare(
      'SELECT id, projectId, title, description, status, priority, dueDate, imagePath, createdAt, updatedAt FROM tasks WHERE id = ?'
    )
    .get(id);

  return res.status(200).json({
    success: true,
    message: 'Task image uploaded successfully',
    data: formatTask(req, updated),
  });
});

/**
 * DELETE /api/tasks/:id
 * Delete a task by ID (and remove its uploaded image if present).
 */
router.delete('/tasks/:id', (req, res) => {
  const id = parsePositiveId(req.params.id);
  if (!id) {
    return res.status(400).json({
      success: false,
      message: 'Invalid task ID',
      errors: { id: 'Task ID must be a positive integer' },
    });
  }

  const existing = db
    .prepare(
      'SELECT id, projectId, title, description, status, priority, dueDate, imagePath, createdAt, updatedAt FROM tasks WHERE id = ?'
    )
    .get(id);

  if (!existing) {
    return res.status(404).json({
      success: false,
      message: `Task with ID ${id} not found`,
    });
  }

  db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
  removeUploadedFile(existing.imagePath);

  return res.status(200).json({
    success: true,
    message: 'Task deleted successfully',
    data: formatTask(req, existing),
  });
});

module.exports = router;
