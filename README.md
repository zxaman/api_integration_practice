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

## How to Open the Documentation

1. **Interactive Browser Docs (Swagger UI)** — *Easiest way to view & test all APIs*
   - First start the server in your terminal:
     ```bash
     npm install
     npm start
     ```
   - Then open your browser and go to:
     - **Swagger UI:** `http://localhost:3000/api-docs`
     - **OpenAPI JSON:** `http://localhost:3000/api-docs.json`
2. **Markdown Documentation**
   - Open [`API_DOCS.md`](./API_DOCS.md) directly on GitHub or in VS Code (press `Ctrl+Shift+V` / `Cmd+Shift+V` in VS Code to preview).
3. **Postman Collection**
   - Open Postman → click **Import** → select [`postman_collection.json`](./postman_collection.json) from this folder. All URLs (`http://localhost:3000/...`) and request bodies are pre-configured.

---

## Complete API URLs (`http://localhost:3000`)

### Authentication (JWT / Bearer Token)
| Method | Complete URL | Description |
| :--- | :--- | :--- |
| `POST` | `http://localhost:3000/api/auth/register` | Register a new user and receive a JWT token |
| `POST` | `http://localhost:3000/api/auth/login` | Log in and receive a JWT token (demo: `demo@taskflow.dev` / `password123`) |
| `GET` | `http://localhost:3000/api/auth/me` | **Protected** — Get logged-in user profile (`Authorization: Bearer <token>`) |

### Projects
| Method | Complete URL | Description |
| :--- | :--- | :--- |
| `GET` | `http://localhost:3000/api/projects` | List all projects (supports `?search=&status=&sort=&page=&limit=`) |
| `GET` | `http://localhost:3000/api/projects/1` | Get a single project by ID (`:id`) |
| `POST` | `http://localhost:3000/api/projects` | Create a new project |
| `PUT` | `http://localhost:3000/api/projects/1` | Full update of an existing project (`:id`) |
| `PATCH` | `http://localhost:3000/api/projects/1` | Partial update of an existing project (`:id`) |
| `DELETE` | `http://localhost:3000/api/projects/1` | Delete a project by ID (`:id`) |

### Tasks & Image Upload
| Method | Complete URL | Description |
| :--- | :--- | :--- |
| `GET` | `http://localhost:3000/api/projects/1/tasks` | List tasks for a project (`:projectId`) |
| `POST` | `http://localhost:3000/api/projects/1/tasks` | Create a task (`application/json` or `multipart/form-data` with optional `image`) |
| `GET` | `http://localhost:3000/api/tasks/1` | Get a single task by ID (`:id`, includes `imageUrl`) |
| `PUT` | `http://localhost:3000/api/tasks/1` | Full update of a task (`:id`) |
| `PATCH` | `http://localhost:3000/api/tasks/1/status` | Quick partial update of a task's `status` (`:id`) |
| `POST` | `http://localhost:3000/api/tasks/1/image` | Upload or replace a task's image (`multipart/form-data`, `.jpg/.jpeg/.png/.webp`, max 2 MB) |
| `DELETE` | `http://localhost:3000/api/tasks/1` | Delete a task and its uploaded image file (`:id`) |
| `GET` | `http://localhost:3000/uploads/<filename>` | Serve an uploaded image directly (use `task.imageUrl` in `<img [src]="task.imageUrl">`) |

### Comments
| Method | Complete URL | Description |
| :--- | :--- | :--- |
| `GET` | `http://localhost:3000/api/tasks/1/comments` | List comments on a task (`:taskId`) |
| `POST` | `http://localhost:3000/api/tasks/1/comments` | Add a comment to a task (uses logged-in user if Bearer token is sent) |
| `DELETE` | `http://localhost:3000/api/comments/1` | Delete a comment by ID (`:id`) |

---

## CORS Configuration

CORS is enabled for all origins by default, so your Angular app (e.g., `http://localhost:4200`) can call this API directly without CORS errors.

---

## Angular Reference Starter Kit (`angular-examples/`)

Ready-to-copy TypeScript files matching this API's exact contracts:
- `angular-examples/taskflow.models.ts` — Typed interfaces (`Project`, `Task`, `Comment`, `User`, `PaginatedResponse`)
- `angular-examples/auth.interceptor.ts` — Functional `HttpInterceptorFn` for attaching JWT Bearer tokens
- `angular-examples/taskflow-api.service.ts` — Complete `HttpClient` service covering `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `HttpParams`, and `FormData` image upload
