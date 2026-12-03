const express = require('express');
const cors = require('cors');
const projectsRouter = require('./routes/projects');

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';

// Middleware
app.use(cors());
app.use(express.json());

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
    ],
  });
});

// Routes
app.use('/api/projects', projectsRouter);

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
