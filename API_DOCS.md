# TaskFlow API Documentation

**Base URL:** `http://localhost:3000`

All responses use `Content-Type: application/json` and follow a consistent envelope:

- **Success:** `{ "success": true, "data": ..., ... }`
- **Error:** `{ "success": false, "message": "...", "errors": { ... } }`

---

## 1. Projects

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

#### Example Requests (Postman / Browser)

- All projects:
  `GET http://localhost:3000/api/projects`
- Only active projects:
  `GET http://localhost:3000/api/projects?status=active`
- Search + sort ascending by name:
  `GET http://localhost:3000/api/projects?search=angular&sort=name`
- Pagination:
  `GET http://localhost:3000/api/projects?page=1&limit=2`

#### Response Fields (`data[]`)

| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `number` | Unique project ID |
| `name` | `string` | Project name |
| `description` | `string` | Project description |
| `status` | `string` | `"active"` or `"archived"` |
| `createdAt` | `string` | ISO-8601 UTC timestamp |
| `updatedAt` | `string` | ISO-8601 UTC timestamp |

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

Returned when a query parameter is invalid (e.g., `?status=invalid` or `?limit=100`):

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "status": "Status must be either 'active' or 'archived'"
  }
}
```

#### Angular `HttpClient` Tip

```ts
import { HttpClient, HttpParams } from '@angular/common/http';

const params = new HttpParams()
  .set('status', 'active')
  .set('search', 'angular')
  .set('page', 1)
  .set('limit', 10);

this.http.get('http://localhost:3000/api/projects', { params }).subscribe(res => {
  console.log(res);
});
```
