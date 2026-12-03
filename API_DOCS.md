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

---

## 2. Tasks & Image Upload

### Task Fields

| Field | Type | Required | Validation / Rules |
| :--- | :--- | :--- | :--- |
| `id` | `number` | Auto | Positive integer primary key |
| `projectId` | `number` | Auto (from URL) | Must reference an existing project |
| `title` | `string` | Yes | 3–150 characters (trimmed) |
| `description` | `string` | No | Optional string, max 1000 characters (defaults to `""`) |
| `status` | `string` | No | `"todo"`, `"in_progress"`, or `"done"` (defaults to `"todo"`) |
| `priority` | `string` | No | `"low"`, `"medium"`, or `"high"` (defaults to `"medium"`) |
| `dueDate` | `string \| null` | No | Optional date in `YYYY-MM-DD` format |
| `image` *(upload field)* | `File` | Optional on create / Required on `/image` | Only `.jpg`, `.jpeg`, `.png`, `.webp` — **max 2 MB** |
| `imageUrl` *(response)* | `string \| null` | Auto | Full URL to view the uploaded image (e.g., `http://localhost:3000/uploads/...`) |
| `createdAt` | `string` | Auto | ISO-8601 UTC timestamp |
| `updatedAt` | `string` | Auto | ISO-8601 UTC timestamp |

---

### 2.1 List Tasks for a Project

- **Method:** `GET`
- **URL:** `/api/projects/:projectId/tasks`
- **Full URL:** `http://localhost:3000/api/projects/1/tasks`

#### Query Parameters (All Optional)
`search`, `status` (`todo` | `in_progress` | `done`), `priority` (`low` | `medium` | `high`), `sort` (`id`, `title`, `status`, `priority`, `dueDate`, `createdAt`, `updatedAt`, prefix `-` for DESC), `page`, `limit` (1–50).

#### Success Response (`200 OK`)

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "projectId": 1,
      "title": "Build Projects List Component",
      "description": "Call GET /api/projects with HttpParams for search and pagination.",
      "status": "done",
      "priority": "high",
      "dueDate": "2026-12-10",
      "imageUrl": "http://localhost:3000/uploads/173322-mockup.png",
      "createdAt": "2026-12-03T06:00:00.000Z",
      "updatedAt": "2026-12-03T06:00:00.000Z"
    }
  ],
  "pagination": {
    "total": 2,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```

---

### 2.2 Create a Task (with Optional Image Upload)

Accepts **either** `application/json` **or** `multipart/form-data` (use `form-data` in Postman when uploading an image).

- **Method:** `POST`
- **URL:** `/api/projects/:projectId/tasks`
- **Full URL:** `http://localhost:3000/api/projects/1/tasks`

#### Postman `form-data` Fields
| Key | Type | Example |
| :--- | :--- | :--- |
| `title` | Text | `Design Login Screen` |
| `description` | Text | `Attach UI mockup for review` |
| `status` | Text | `todo` |
| `priority` | Text | `high` |
| `dueDate` | Text | `2026-12-25` |
| `image` | **File** | *(select a `.jpg`, `.jpeg`, `.png`, or `.webp` file <= 2 MB)* |

#### Success Response (`201 Created`)

```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "id": 4,
    "projectId": 1,
    "title": "Design Login Screen",
    "description": "Attach UI mockup for review",
    "status": "todo",
    "priority": "high",
    "dueDate": "2026-12-25",
    "imageUrl": "http://localhost:3000/uploads/173322-mockup.png",
    "createdAt": "2026-12-03T06:30:00.000Z",
    "updatedAt": "2026-12-03T06:30:00.000Z"
  }
}
```

#### Image Validation Error (`400 Bad Request`)

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "image": "Only .jpg, .jpeg, .png, and .webp image files are allowed"
  }
}
```

---

### 2.3 Get Single Task by ID

- **Method:** `GET`
- **URL:** `/api/tasks/:id`
- **Full URL:** `http://localhost:3000/api/tasks/1`

Returns `200 OK` with the task object including `imageUrl`.

---

### 2.4 Full Update a Task (`PUT`)

- **Method:** `PUT`
- **URL:** `/api/tasks/:id`
- **Full URL:** `http://localhost:3000/api/tasks/1`
- **Headers:** `Content-Type: application/json`

```json
{
  "title": "Updated Task Title",
  "description": "Updated details",
  "status": "in_progress",
  "priority": "high",
  "dueDate": "2026-12-28"
}
```

---

### 2.5 Update Task Status Only (`PATCH`)

- **Method:** `PATCH`
- **URL:** `/api/tasks/:id/status`
- **Full URL:** `http://localhost:3000/api/tasks/1/status`
- **Headers:** `Content-Type: application/json`

```json
{
  "status": "done"
}
```

---

### 2.6 Upload / Replace Task Image (`POST`)

- **Method:** `POST`
- **URL:** `/api/tasks/:id/image`
- **Full URL:** `http://localhost:3000/api/tasks/1/image`
- **Body:** `multipart/form-data` with required **File** field `image` (`.jpg`, `.jpeg`, `.png`, `.webp`, max `2 MB`).

Returns `200 OK` with the updated task and its new `imageUrl`.

---

### 2.7 Delete a Task (`DELETE`)

- **Method:** `DELETE`
- **URL:** `/api/tasks/:id`
- **Full URL:** `http://localhost:3000/api/tasks/1`

Deletes the task from SQLite and removes its uploaded image file from disk.

---

### Angular `FormData` + Image Display Example

```ts
// Upload task with image
const formData = new FormData();
formData.append('title', 'Design Login Screen');
formData.append('priority', 'high');
formData.append('image', selectedFile); // File from <input type="file">

this.http.post('http://localhost:3000/api/projects/1/tasks', formData).subscribe(res => {
  console.log(res);
});
```

```html
<!-- Display uploaded image fetched via GET -->
<img *ngIf="task.imageUrl" [src]="task.imageUrl" [alt]="task.title" />
```

---

## 3. Comments (Nested Resource)

### 3.1 List Comments on a Task
- **Method:** `GET`
- **URL:** `/api/tasks/:taskId/comments`
- **Full URL:** `http://localhost:3000/api/tasks/1/comments`

### 3.2 Add a Comment to a Task
- **Method:** `POST`
- **URL:** `/api/tasks/:taskId/comments`
- **Full URL:** `http://localhost:3000/api/tasks/1/comments`
- **Headers:** `Content-Type: application/json` (optional `Authorization: Bearer <token>`)

```json
{
  "authorName": "Aman",
  "body": "Looks great! Ready to integrate in Angular."
}
```
*(If you send a valid `Authorization: Bearer <token>` header, `authorName` is optional and defaults to the logged-in user's name.)*

### 3.3 Delete a Comment
- **Method:** `DELETE`
- **URL:** `/api/comments/:id`
- **Full URL:** `http://localhost:3000/api/comments/1`

---

## 4. Authentication (JWT + Angular `HttpInterceptor` Practice)

A demo account is pre-seeded on startup:
- **Email:** `demo@taskflow.dev`
- **Password:** `password123`

### 4.1 Register
- **Method:** `POST`
- **URL:** `/api/auth/register`
- **Full URL:** `http://localhost:3000/api/auth/register`
- **Headers:** `Content-Type: application/json`

```json
{
  "name": "Aman",
  "email": "aman@example.com",
  "password": "password123"
}
```
Returns `201 Created` with `{ user, token }` (or `409 Conflict` if email already exists).

### 4.2 Login
- **Method:** `POST`
- **URL:** `/api/auth/login`
- **Full URL:** `http://localhost:3000/api/auth/login`
- **Headers:** `Content-Type: application/json`

```json
{
  "email": "demo@taskflow.dev",
  "password": "password123"
}
```
Returns `200 OK` with `{ user, token }` (or `401 Unauthorized` on invalid credentials).

### 4.3 Get Current User Profile (Protected Route)
- **Method:** `GET`
- **URL:** `/api/auth/me`
- **Full URL:** `http://localhost:3000/api/auth/me`
- **Headers:** `Authorization: Bearer <your-jwt-token>`

Returns `200 OK` with `{ id, name, email, role, createdAt }` (or `401 Unauthorized` if token is missing/invalid).

### Angular `HttpInterceptor` Example

```ts
import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('token');
  if (token) {
    req = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` },
    });
  }
  return next(req);
};
```
