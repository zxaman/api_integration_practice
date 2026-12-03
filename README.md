# TaskFlow API — Angular API Integration Practice

A lightweight **Node.js (Express) + SQLite** REST API built specifically for practicing Angular API integration (`HttpClient`, `HttpParams`, Reactive Forms, validation, CRUD operations, and image uploads).

---

## Requirements

- **Node.js v22+** (uses Node's built-in `node:sqlite`, so no external database installation is required)
- **npm**
- **Postman** (optional, for testing endpoints before integrating into Angular)

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start the API server
npm start

# Or run with auto-reload during development
npm run dev

# Run the automated API integration tests
npm test
```

The server starts at:
```
http://localhost:3000
```

On first run, it automatically creates a local SQLite database (`data/taskflow.db`) and seeds it with sample projects so `GET` requests return data immediately.

---

## Documentation & Postman

- **Interactive Swagger UI:** Open `http://localhost:3000/api-docs` in your browser to inspect schemas and test every endpoint live (including Bearer token auth and image uploads).
- **Raw OpenAPI 3.0 Spec:** `http://localhost:3000/api-docs.json`
- **Full API Reference:** See [`API_DOCS.md`](./API_DOCS.md) for every endpoint's URL, method, query parameters, fields, validation rules, and example responses.
- **Postman Collection:** Import [`postman_collection.json`](./postman_collection.json) into Postman to test all available endpoints right away.

---

## Currently Implemented Endpoints

### Authentication (JWT / Bearer Token)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new user and receive a JWT token |
| `POST` | `/api/auth/login` | Log in and receive a JWT token (demo: `demo@taskflow.dev` / `password123`) |
| `GET` | `/api/auth/me` | **Protected** — Get logged-in user profile (`Authorization: Bearer <token>`) |

### Projects
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/projects` | List all projects (supports `search`, `status`, `sort`, `page`, `limit`) |
| `GET` | `/api/projects/:id` | Get a single project by ID |
| `POST` | `/api/projects` | Create a new project |
| `PUT` | `/api/projects/:id` | Full update of an existing project |
| `PATCH` | `/api/projects/:id` | Partial update of an existing project |
| `DELETE` | `/api/projects/:id` | Delete a project by ID |

### Tasks & Image Upload
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/projects/:projectId/tasks` | List tasks for a project (supports `search`, `status`, `priority`, `sort`, `page`, `limit`) |
| `POST` | `/api/projects/:projectId/tasks` | Create a task (`application/json` or `multipart/form-data` with optional `image`) |
| `GET` | `/api/tasks/:id` | Get a single task by ID (includes `imageUrl`) |
| `PUT` | `/api/tasks/:id` | Full update of a task |
| `PATCH` | `/api/tasks/:id/status` | Quick partial update of a task's `status` |
| `POST` | `/api/tasks/:id/image` | Upload or replace a task's image (`multipart/form-data`, `.jpg/.jpeg/.png/.webp`, max 2 MB) |
| `DELETE` | `/api/tasks/:id` | Delete a task (and its uploaded image file) |
| `GET` | `/uploads/:filename` | Serve an uploaded image directly (use `task.imageUrl` in `<img [src]="task.imageUrl">`) |

### Comments
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/tasks/:taskId/comments` | List comments on a task |
| `POST` | `/api/tasks/:taskId/comments` | Add a comment to a task (uses logged-in user if Bearer token is sent) |
| `DELETE` | `/api/comments/:id` | Delete a comment by ID |

---

## CORS Configuration

CORS is enabled for all origins by default, so your Angular app (e.g., `http://localhost:4200`) can call this API directly without CORS errors.

---

## Angular Reference Starter Kit (`angular-examples/`)

Ready-to-copy TypeScript files matching this API's exact contracts:
- `angular-examples/taskflow.models.ts` — Typed interfaces (`Project`, `Task`, `Comment`, `User`, `PaginatedResponse`)
- `angular-examples/auth.interceptor.ts` — Functional `HttpInterceptorFn` for attaching JWT Bearer tokens
- `angular-examples/taskflow-api.service.ts` — Complete `HttpClient` service covering `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `HttpParams`, and `FormData` image upload
