const express = require('express');
const db = require('../db');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

function parsePositiveId(rawId) {
  if (!/^\d+$/.test(String(rawId))) {
    return null;
  }
  const id = Number.parseInt(rawId, 10);
  return id >= 1 ? id : null;
}

/**
 * GET /api/tasks/:taskId/comments
 * List all comments for a specific task.
 */
router.get('/tasks/:taskId/comments', (req, res) => {
  const taskId = parsePositiveId(req.params.taskId);
  if (!taskId) {
    return res.status(400).json({
      success: false,
      message: 'Invalid task ID',
      errors: { taskId: 'Task ID must be a positive integer' },
    });
  }

  const task = db.prepare('SELECT id FROM tasks WHERE id = ?').get(taskId);
  if (!task) {
    return res.status(404).json({
      success: false,
      message: `Task with ID ${taskId} not found`,
    });
  }

  const comments = db
    .prepare(
      `SELECT id, taskId, authorName, body, createdAt
       FROM comments
       WHERE taskId = ?
       ORDER BY createdAt DESC, id DESC`
    )
    .all(taskId);

  return res.status(200).json({
    success: true,
    data: comments,
  });
});

/**
 * POST /api/tasks/:taskId/comments
 * Add a comment to a task. If Authorization: Bearer <token> is sent, authorName defaults to the logged-in user.
 */
router.post('/tasks/:taskId/comments', optionalAuth, (req, res) => {
  const taskId = parsePositiveId(req.params.taskId);
  if (!taskId) {
    return res.status(400).json({
      success: false,
      message: 'Invalid task ID',
      errors: { taskId: 'Task ID must be a positive integer' },
    });
  }

  const task = db.prepare('SELECT id FROM tasks WHERE id = ?').get(taskId);
  if (!task) {
    return res.status(404).json({
      success: false,
      message: `Task with ID ${taskId} not found`,
    });
  }

  const { authorName, body } = req.body || {};
  const resolvedAuthor =
    typeof authorName === 'string' && authorName.trim().length > 0
      ? authorName.trim()
      : req.user?.name || '';

  const errors = {};
  if (resolvedAuthor.length < 2 || resolvedAuthor.length > 80) {
    errors.authorName = 'Author name is required (2–80 chars), or provide a Bearer token';
  }
  if (typeof body !== 'string' || body.trim().length === 0) {
    errors.body = 'Comment body is required';
  } else if (body.trim().length > 500) {
    errors.body = 'Comment body cannot exceed 500 characters';
  }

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
      `INSERT INTO comments (taskId, authorName, body, createdAt)
       VALUES (?, ?, ?, ?)`
    )
    .run(taskId, resolvedAuthor, body.trim(), now);

  const created = db
    .prepare('SELECT id, taskId, authorName, body, createdAt FROM comments WHERE id = ?')
    .get(result.lastInsertRowid);

  return res.status(201).json({
    success: true,
    message: 'Comment added successfully',
    data: created,
  });
});

/**
 * DELETE /api/comments/:id
 * Delete a comment by ID.
 */
router.delete('/comments/:id', (req, res) => {
  const id = parsePositiveId(req.params.id);
  if (!id) {
    return res.status(400).json({
      success: false,
      message: 'Invalid comment ID',
      errors: { id: 'Comment ID must be a positive integer' },
    });
  }

  const existing = db
    .prepare('SELECT id, taskId, authorName, body, createdAt FROM comments WHERE id = ?')
    .get(id);

  if (!existing) {
    return res.status(404).json({
      success: false,
      message: `Comment with ID ${id} not found`,
    });
  }

  db.prepare('DELETE FROM comments WHERE id = ?').run(id);

  return res.status(200).json({
    success: true,
    message: 'Comment deleted successfully',
    data: existing,
  });
});

module.exports = router;
