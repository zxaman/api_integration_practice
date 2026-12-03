# TaskFlow API Documentation

**Base URL:** `http://localhost:3000`

All responses use `Content-Type: application/json` and follow a consistent envelope:

- **Success:** `{ "success": true, "data": ..., ... }`
- **Error:** `{ "success": false, "message": "...", "errors": { ... } }`

---

## 1. Projects

### Project Fields

| Field | Type | Required | Validation / Rules |
| :--- | :--- | :--- | :--- |
| `id` | `number` | Auto | Positive integer primary key |
| `name` | `string` | Yes | 3–100 characters (trimmed) |
| `description` | `string` | No | Optional string, max 500 characters (defaults to `""`) |
| `status` | `string` | No | `"active"` or `"archived"` (defaults to `"active"`) |
| `createdAt` | `string` | Auto | ISO-8601 UTC timestamp |
| `updatedAt` | `string` | Auto | ISO-8601 UTC timestamp |

---

### 1.1 List All Projects

Retrieves a paginated list of projects. Supports searching, filtering by status, and sorting.

- **Method:** `GET`
- **URL:** `/api/projects`
- **Full URL:** `http://localhost:3000/api/projects`

#### Query Parameters (All Optional)

| Parameter | Type | Default | Allowed Values / Rules | Description |
| :--- | :--- | :--- | :--- | :--- |
| `search` | `string` | `""` | Any text | Case-insensitive search in `name` and `description` |
| `status` | `string` | *(all)* | `active`, `archived` | Filter projects by status |
| `sort` | `string` | `-createdAt` | `id`, `name`, `status`, `createdAt`, `updatedAt` (prefix with `-` for descending) | Sort order |
| `page` | `number` | `1` | Integer `>= 1` | Page number for pagination |
| `limit` | `number` | `10` | Integer `1` to `50` | Number of items per page |

#### Success Response (`200 OK`)

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Angular Learning Portal",
      "description": "Practice HttpClient, Observables, Interceptors, and Reactive Forms.",
      "status": "active",
      "createdAt": "2026-12-03T06:00:00.000Z",
      "updatedAt": "2026-12-03T06:00:00.000Z"
    }
  ],
  "pagination": {
    "total": 3,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```

#### Error Response (`400 Bad Request`)

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "status": "Status must be either 'active' or 'archived'"
  }
}
```

---

### 1.2 Get Single Project by ID

- **Method:** `GET`
- **URL:** `/api/projects/:id`
- **Full URL:** `http://localhost:3000/api/projects/1`

#### Success Response (`200 OK`)

```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Angular Learning Portal",
    "description": "Practice HttpClient, Observables, Interceptors, and Reactive Forms.",
    "status": "active",
    "createdAt": "2026-12-03T06:00:00.000Z",
    "updatedAt": "2026-12-03T06:00:00.000Z"
  }
}
```

#### Error Responses
- `400 Bad Request` — Invalid ID (e.g., `/api/projects/abc`)
- `404 Not Found` — Project with that ID does not exist

---

### 1.3 Create a Project

- **Method:** `POST`
- **URL:** `/api/projects`
- **Full URL:** `http://localhost:3000/api/projects`
- **Headers:** `Content-Type: application/json`

#### Request Body

```json
{
  "name": "Portfolio Website",
  "description": "Personal portfolio built with Angular 19",
  "status": "active"
}
```

#### Success Response (`201 Created`)

```json
{
  "success": true,
  "message": "Project created successfully",
  "data": {
    "id": 4,
    "name": "Portfolio Website",
    "description": "Personal portfolio built with Angular 19",
    "status": "active",
    "createdAt": "2026-12-03T06:10:00.000Z",
    "updatedAt": "2026-12-03T06:10:00.000Z"
  }
}
```

#### Error Response (`400 Bad Request`)

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "name": "Project name must be between 3 and 100 characters"
  }
}
```

---

### 1.4 Full Update a Project (`PUT`)

Replaces all editable fields (`name`, `description`, `status`). Omitting `description` or `status` resets them to their defaults (`""` and `"active"`).

- **Method:** `PUT`
- **URL:** `/api/projects/:id`
- **Full URL:** `http://localhost:3000/api/projects/1`
- **Headers:** `Content-Type: application/json`

#### Request Body

```json
{
  "name": "Angular Learning Portal v2",
  "description": "Updated full description",
  "status": "active"
}
```

#### Success Response (`200 OK`)

```json
{
  "success": true,
  "message": "Project updated successfully",
  "data": {
    "id": 1,
    "name": "Angular Learning Portal v2",
    "description": "Updated full description",
    "status": "active",
    "createdAt": "2026-12-03T06:00:00.000Z",
    "updatedAt": "2026-12-03T06:15:00.000Z"
  }
}
```

---

### 1.5 Partial Update a Project (`PATCH`)

Updates only the fields you send (e.g., archive a project or rename it without touching other fields).

- **Method:** `PATCH`
- **URL:** `/api/projects/:id`
- **Full URL:** `http://localhost:3000/api/projects/1`
- **Headers:** `Content-Type: application/json`

#### Request Body (send any subset of `name`, `description`, `status`)

```json
{
  "status": "archived"
}
```

#### Success Response (`200 OK`)

```json
{
  "success": true,
  "message": "Project partially updated successfully",
  "data": {
    "id": 1,
    "name": "Angular Learning Portal v2",
    "description": "Updated full description",
    "status": "archived",
    "createdAt": "2026-12-03T06:00:00.000Z",
    "updatedAt": "2026-12-03T06:20:00.000Z"
  }
}
```

---

### 1.6 Delete a Project (`DELETE`)

- **Method:** `DELETE`
- **URL:** `/api/projects/:id`
- **Full URL:** `http://localhost:3000/api/projects/1`

#### Success Response (`200 OK`)

```json
{
  "success": true,
  "message": "Project deleted successfully",
  "data": {
    "id": 1,
    "name": "Angular Learning Portal v2",
    "description": "Updated full description",
    "status": "archived",
    "createdAt": "2026-12-03T06:00:00.000Z",
    "updatedAt": "2026-12-03T06:20:00.000Z"
  }
}
```

#### Error Responses
- `400 Bad Request` — Invalid ID
- `404 Not Found` — Project not found

---

## Angular `HttpClient` Quick Examples

```ts
import { HttpClient, HttpParams } from '@angular/common/http';

// GET with query params
const params = new HttpParams().set('status', 'active').set('page', 1);
this.http.get('http://localhost:3000/api/projects', { params });

// GET by ID
this.http.get('http://localhost:3000/api/projects/1');

// POST create
this.http.post('http://localhost:3000/api/projects', {
  name: 'Portfolio Website',
  description: 'Built with Angular',
  status: 'active',
});

// PUT full update
this.http.put('http://localhost:3000/api/projects/1', {
  name: 'Updated Name',
  description: 'Updated description',
  status: 'active',
});

// PATCH partial update
this.http.patch('http://localhost:3000/api/projects/1', {
  status: 'archived',
});

// DELETE
this.http.delete('http://localhost:3000/api/projects/1');
```
