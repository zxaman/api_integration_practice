const express = require('express');
const cors = require('cors');
const projectsRouter = require('./routes/projects');
const tasksRouter = require('./routes/tasks');
const { uploadsDir } = require('./middleware/upload');

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';

// Middleware
app.use(cors());
app.use(express.json());

// Serve uploaded task images statically (GET /uploads/<filename>)
app.use('/uploads', express.static(uploadsDir));

// Health check
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'TaskFlow API is running',
    docs: 'See API_DOCS.md or import postman_collection.json',
    endpoints: [
      'GET /api/projects',
      'GET /api/projects/:id',
      'POST /api/projects',
      'PUT /api/projects/:id',
      'PATCH /api/projects/:id',
      'DELETE /api/projects/:id',
      'GET /api/projects/:projectId/tasks',
      'POST /api/projects/:projectId/tasks',
      'GET /api/tasks/:id',
      'PUT /api/tasks/:id',
      'PATCH /api/tasks/:id/status',
      'POST /api/tasks/:id/image',
      'DELETE /api/tasks/:id',
      'GET /uploads/:filename',
    ],
  });
});

// Routes
app.use('/api/projects', projectsRouter);
app.use('/api', tasksRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
});

app.listen(PORT, HOST, () => {
  console.log(`TaskFlow API server running at http://localhost:${PORT}`);
});
