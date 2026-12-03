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
```

The server starts at:
```
http://localhost:3000
```

On first run, it automatically creates a local SQLite database (`data/taskflow.db`) and seeds it with sample projects so `GET` requests return data immediately.

---

## Documentation & Postman

- **Full API Reference:** See [`API_DOCS.md`](./API_DOCS.md) for every endpoint's URL, method, query parameters, fields, validation rules, and example responses.
- **Postman Collection:** Import [`postman_collection.json`](./postman_collection.json) into Postman to test all available endpoints right away.

---

## Currently Implemented Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/projects` | List all projects (supports `search`, `status`, `sort`, `page`, `limit`) |
| `GET` | `/api/projects/:id` | Get a single project by ID |
| `POST` | `/api/projects` | Create a new project |
| `PUT` | `/api/projects/:id` | Full update of an existing project |
| `PATCH` | `/api/projects/:id` | Partial update of an existing project |
| `DELETE` | `/api/projects/:id` | Delete a project by ID |

*(Next phase: Tasks CRUD + Image Upload & Validation with `multipart/form-data`.)*

---

## CORS Configuration

CORS is enabled for all origins by default, so your Angular app (e.g., `http://localhost:4200`) can call this API directly without CORS errors.
