const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'TaskFlow API (Angular Integration Practice)',
    version: '1.0.0',
    description:
      'REST API for practicing Angular HttpClient, HttpParams, Reactive Forms, validation, multipart/form-data image uploads, and JWT HttpInterceptors. Demo login: demo@taskflow.dev / password123',
  },
  servers: [
    {
      url: '/',
      description: 'Current server',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      Project: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          name: { type: 'string', example: 'Angular Learning Portal' },
          description: { type: 'string', example: 'Practice HttpClient and Reactive Forms' },
          status: { type: 'string', enum: ['active', 'archived'], example: 'active' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      Task: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          projectId: { type: 'integer', example: 1 },
          title: { type: 'string', example: 'Create Task Form with Image Upload' },
          description: { type: 'string', example: 'Use FormData to POST a task with an image' },
          status: { type: 'string', enum: ['todo', 'in_progress', 'done'], example: 'in_progress' },
          priority: { type: 'string', enum: ['low', 'medium', 'high'], example: 'high' },
          dueDate: { type: 'string', nullable: true, example: '2026-12-25' },
          imageUrl: { type: 'string', nullable: true, example: 'http://localhost:3000/uploads/sample.png' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      Comment: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          taskId: { type: 'integer', example: 1 },
          authorName: { type: 'string', example: 'Demo User' },
          body: { type: 'string', example: 'Looks great!' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          name: { type: 'string', example: 'Demo User' },
          email: { type: 'string', example: 'demo@taskflow.dev' },
          role: { type: 'string', enum: ['admin', 'member'], example: 'member' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string', example: 'Validation failed' },
          errors: { type: 'object', additionalProperties: { type: 'string' } },
        },
      },
    },
  },
  paths: {
    '/api/auth/register': {
      post: {
        tags: ['Authentication'],
        summary: 'Register a new user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password'],
                properties: {
                  name: { type: 'string', example: 'Aman' },
                  email: { type: 'string', example: 'aman@example.com' },
                  password: { type: 'string', example: 'password123' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'User registered with JWT token' },
          400: { description: 'Validation error' },
          409: { description: 'Email already registered' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Authentication'],
        summary: 'Login and get JWT token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', example: 'demo@taskflow.dev' },
                  password: { type: 'string', example: 'password123' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Login successful with JWT token' },
          401: { description: 'Invalid credentials' },
        },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Authentication'],
        summary: 'Get current logged-in user profile (Protected)',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Current user profile' },
          401: { description: 'Missing or invalid Bearer token' },
        },
      },
    },
    '/api/projects': {
      get: {
        tags: ['Projects'],
        summary: 'List all projects',
        parameters: [
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'status', in: 'query', schema: { type: 'string', enum: ['active', 'archived'] } },
          { name: 'sort', in: 'query', schema: { type: 'string', default: '-createdAt' } },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
        ],
        responses: { 200: { description: 'Paginated list of projects' } },
      },
      post: {
        tags: ['Projects'],
        summary: 'Create a new project',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name'],
                properties: {
                  name: { type: 'string', example: 'Portfolio Website' },
                  description: { type: 'string', example: 'Built with Angular' },
                  status: { type: 'string', enum: ['active', 'archived'], default: 'active' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Project created' },
          400: { description: 'Validation error' },
        },
      },
    },
    '/api/projects/{id}': {
      get: {
        tags: ['Projects'],
        summary: 'Get a project by ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Project found' }, 404: { description: 'Not found' } },
      },
      put: {
        tags: ['Projects'],
        summary: 'Full update of a project',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name'],
                properties: {
                  name: { type: 'string', example: 'Updated Project Name' },
                  description: { type: 'string', example: 'Updated description' },
                  status: { type: 'string', enum: ['active', 'archived'] },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Project updated' }, 404: { description: 'Not found' } },
      },
      patch: {
        tags: ['Projects'],
        summary: 'Partial update of a project',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  description: { type: 'string' },
                  status: { type: 'string', enum: ['active', 'archived'], example: 'archived' },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Project partially updated' }, 404: { description: 'Not found' } },
      },
      delete: {
        tags: ['Projects'],
        summary: 'Delete a project by ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Project deleted' }, 404: { description: 'Not found' } },
      },
    },
    '/api/projects/{projectId}/tasks': {
      get: {
        tags: ['Tasks'],
        summary: 'List tasks for a project',
        parameters: [
          { name: 'projectId', in: 'path', required: true, schema: { type: 'integer' } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'status', in: 'query', schema: { type: 'string', enum: ['todo', 'in_progress', 'done'] } },
          { name: 'priority', in: 'query', schema: { type: 'string', enum: ['low', 'medium', 'high'] } },
          { name: 'sort', in: 'query', schema: { type: 'string', default: '-createdAt' } },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
        ],
        responses: { 200: { description: 'Paginated list of tasks with imageUrl' } },
      },
      post: {
        tags: ['Tasks'],
        summary: 'Create a task (supports optional image upload)',
        parameters: [{ name: 'projectId', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['title'],
                properties: {
                  title: { type: 'string', example: 'Design Login Screen' },
                  description: { type: 'string', example: 'Attach UI mockup' },
                  status: { type: 'string', enum: ['todo', 'in_progress', 'done'], default: 'todo' },
                  priority: { type: 'string', enum: ['low', 'medium', 'high'], default: 'medium' },
                  dueDate: { type: 'string', example: '2026-12-25' },
                  image: { type: 'string', format: 'binary', description: '.jpg, .jpeg, .png, .webp (max 2 MB)' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Task created' },
          400: { description: 'Validation or image upload error' },
        },
      },
    },
    '/api/tasks/{id}': {
      get: {
        tags: ['Tasks'],
        summary: 'Get a single task by ID (includes imageUrl)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Task found' }, 404: { description: 'Not found' } },
      },
      put: {
        tags: ['Tasks'],
        summary: 'Full update of a task',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['title'],
                properties: {
                  title: { type: 'string', example: 'Updated Task Title' },
                  description: { type: 'string' },
                  status: { type: 'string', enum: ['todo', 'in_progress', 'done'] },
                  priority: { type: 'string', enum: ['low', 'medium', 'high'] },
                  dueDate: { type: 'string', example: '2026-12-28' },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Task updated' }, 404: { description: 'Not found' } },
      },
      delete: {
        tags: ['Tasks'],
        summary: 'Delete a task and its uploaded image',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Task deleted' }, 404: { description: 'Not found' } },
      },
    },
    '/api/tasks/{id}/status': {
      patch: {
        tags: ['Tasks'],
        summary: 'Update only a task status',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['status'],
                properties: {
                  status: { type: 'string', enum: ['todo', 'in_progress', 'done'], example: 'done' },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Task status updated' } },
      },
    },
    '/api/tasks/{id}/image': {
      post: {
        tags: ['Tasks'],
        summary: 'Upload or replace a task image',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['image'],
                properties: {
                  image: { type: 'string', format: 'binary', description: '.jpg, .jpeg, .png, .webp (max 2 MB)' },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Image uploaded' }, 400: { description: 'Validation error' } },
      },
    },
    '/api/tasks/{taskId}/comments': {
      get: {
        tags: ['Comments'],
        summary: 'List comments on a task',
        parameters: [{ name: 'taskId', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'List of comments' } },
      },
      post: {
        tags: ['Comments'],
        summary: 'Add a comment to a task',
        security: [{}, { bearerAuth: [] }],
        parameters: [{ name: 'taskId', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['body'],
                properties: {
                  authorName: { type: 'string', example: 'Aman' },
                  body: { type: 'string', example: 'Looks great!' },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Comment added' }, 400: { description: 'Validation error' } },
      },
    },
    '/api/comments/{id}': {
      delete: {
        tags: ['Comments'],
        summary: 'Delete a comment by ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Comment deleted' }, 404: { description: 'Not found' } },
      },
    },
  },
};

module.exports = openApiSpec;
