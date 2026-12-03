const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const openApiSpec = require('./swagger');
const authRouter = require('./routes/auth');
const projectsRouter = require('./routes/projects');
const tasksRouter = require('./routes/tasks');
const commentsRouter = require('./routes/comments');
const { uploadsDir } = require('./middleware/upload');

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';

// Middleware
app.use(cors());
app.use(express.json());

// Serve uploaded task images statically (GET /uploads/<filename>)
app.use('/uploads', express.static(uploadsDir));

// Interactive Swagger UI & raw OpenAPI spec
app.get('/api-docs.json', (req, res) => res.json(openApiSpec));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));

// Health check
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'TaskFlow API is running',
    swaggerUi: '/api-docs',
    openApiJson: '/api-docs.json',
    docs: 'See API_DOCS.md or import postman_collection.json',
    endpoints: [
      'POST /api/auth/register',
      'POST /api/auth/login',
      'GET /api/auth/me',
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
      'GET /api/tasks/:taskId/comments',
      'POST /api/tasks/:taskId/comments',
      'DELETE /api/comments/:id',
      'GET /uploads/:filename',
    ],
  });
});

// Routes
app.use('/api/auth', authRouter);
app.use('/api/projects', projectsRouter);
app.use('/api', tasksRouter);
app.use('/api', commentsRouter);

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
