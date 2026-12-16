# Route List

API documentation for the backend of **Final Project ITP07 Batch 03**.

- **Base URL:** `http://localhost:5000`
- **Content type:** `application/json`
- **Authentication:** Bearer token in the `Authorization` header:

```http
Authorization: Bearer <token>
```

- **Roles:** `admin`, `manager`, `cashier`

---

## Endpoint Overview

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/health` | Public | Server health check |
| POST | `/api/auth/signup` | Public | Register a new account |
| POST | `/api/auth/signin` | Public | Sign in and receive a JWT |
| GET | `/api/auth/signout` | Authenticated | Sign out |
| GET | `/api/users` | Admin | List all users |
| GET | `/api/users/:id` | Admin | Get one user |
| POST | `/api/users` | Admin, Manager | Create a user |
| PUT | `/api/users/:id` | Admin | Update user info or role |
| DELETE | `/api/users/:id` | Admin | Delete a user |

---

## Health

### `GET /health`

Public endpoint used to check whether the server is running.

**Response `200 OK`**

```json
{
  "success": true,
  "message": "Server is healthy",
  "timestamp": "2026-12-15T11:00:24.825Z",
  "uptime": 12.34
}
```

---

## Authentication

### `POST /api/auth/signup`

Register a new account.

**Request body**

| Field | Type | Required | Description |
|---|---|---|---|
| `username` | string | Yes | 3–30 characters, unique |
| `email` | string | Yes | Valid email, unique |
| `password` | string | Yes | Minimum 6 characters |
| `role` | string | No | `admin`, `manager`, or `cashier`; defaults to `cashier` |

```json
{
  "username": "john",
  "email": "john@example.com",
  "password": "secret123",
  "role": "cashier"
}
```

**Response `201 Created`**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "6750f1c2a9b3c4d5e6f78901",
      "username": "john",
      "email": "john@example.com",
      "role": "cashier",
      "createdAt": "2026-12-15T10:00:00.000Z",
      "updatedAt": "2026-12-15T10:00:00.000Z"
    },
    "token": "<jwt>"
  }
}
```

**Errors**

| Status | Reason |
|---|---|
| `400` | Missing username, email, or password |
| `409` | Email or username already exists |

---

### `POST /api/auth/signin`

Sign in with email (or username) and password.

**Request body**

| Field | Type | Required | Description |
|---|---|---|---|
| `email` | string | One of email/username | Account email |
| `username` | string | One of email/username | Account username |
| `password` | string | Yes | Account password |

```json
{
  "email": "john@example.com",
  "password": "secret123"
}
```

**Response `200 OK`**

```json
{
  "success": true,
  "message": "Signed in successfully",
  "data": {
    "user": {
      "id": "6750f1c2a9b3c4d5e6f78901",
      "username": "john",
      "email": "john@example.com",
      "role": "cashier",
      "createdAt": "2026-12-15T10:00:00.000Z",
      "updatedAt": "2026-12-15T10:00:00.000Z"
    },
    "token": "<jwt>"
  }
}
```

**Errors**

| Status | Reason |
|---|---|
| `400` | Missing password or missing email/username |
| `401` | Invalid credentials |

---

### `GET /api/auth/signout`

Clears the session on the client. Requires a valid token.

**Headers**

```http
Authorization: Bearer <token>
```

**Response `200 OK`**

```json
{
  "success": true,
  "message": "Signout successful"
}
```

**Errors**

| Status | Reason |
|---|---|
| `401` | Missing, invalid, or expired token |

---

## User Management

All `/api/users` routes require authentication. Response objects include the user's `id`, `username`, `email`, `role`, `createdAt`, and `updatedAt`.

### Permission Matrix

| Action | Admin | Manager | Cashier |
|---|---|---|---|
| List users | ✅ | ❌ | ❌ |
| Get one user | ✅ | ❌ | ❌ |
| Create user | ✅ (any role) | ✅ (cashier only) | ❌ |
| Update user | ✅ | ❌ | ❌ |
| Delete user | ✅ | ❌ | ❌ |

---

### `GET /api/users`

List all users, newest first.

**Access:** Admin only

**Headers**

```http
Authorization: Bearer <token>
```

**Response `200 OK`**

```json
{
  "success": true,
  "message": "Users retrieved successfully",
  "data": {
    "count": 2,
    "users": [
      {
        "id": "6750f1c2a9b3c4d5e6f78901",
        "username": "john",
        "email": "john@example.com",
        "role": "cashier",
        "createdAt": "2026-12-15T10:00:00.000Z",
        "updatedAt": "2026-12-15T10:00:00.000Z"
      },
      {
        "id": "6750f1c2a9b3c4d5e6f78902",
        "username": "jane",
        "email": "jane@example.com",
        "role": "admin",
        "createdAt": "2026-12-14T09:00:00.000Z",
        "updatedAt": "2026-12-14T09:00:00.000Z"
      }
    ]
  }
}
```

**Errors**

| Status | Reason |
|---|---|
| `401` | Missing, invalid, or expired token |
| `403` | Not an admin |

---

### `GET /api/users/:id`

Get a single user by ID.

**Access:** Admin only

**Path parameters**

| Parameter | Type | Description |
|---|---|---|
| `id` | string | MongoDB ObjectId of the user |

**Response `200 OK`**

```json
{
  "success": true,
  "message": "User retrieved successfully",
  "data": {
    "user": {
      "id": "6750f1c2a9b3c4d5e6f78901",
      "username": "john",
      "email": "john@example.com",
      "role": "cashier",
      "createdAt": "2026-12-15T10:00:00.000Z",
      "updatedAt": "2026-12-15T10:00:00.000Z"
    }
  }
}
```

**Errors**

| Status | Reason |
|---|---|
| `400` | Invalid user ID format |
| `401` | Missing, invalid, or expired token |
| `403` | Not an admin |
| `404` | User not found |

---

### `POST /api/users`

Create a new user.

**Access:**

- `admin` — can create any role (`admin`, `manager`, `cashier`)
- `manager` — can create `cashier` users only
- `cashier` — cannot create users (`403`)

**Request body**

| Field | Type | Required | Description |
|---|---|---|---|
| `username` | string | Yes | 3–30 characters, unique |
| `email` | string | Yes | Valid email, unique |
| `password` | string | Yes | Minimum 6 characters |
| `role` | string | No | `admin`, `manager`, or `cashier`; defaults to `cashier` |

```json
{
  "username": "jane",
  "email": "jane@example.com",
  "password": "secret123",
  "role": "cashier"
}
```

**Response `201 Created`**

```json
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "user": {
      "id": "6750f1c2a9b3c4d5e6f78903",
      "username": "jane",
      "email": "jane@example.com",
      "role": "cashier",
      "createdAt": "2026-12-15T12:00:00.000Z",
      "updatedAt": "2026-12-15T12:00:00.000Z"
    }
  }
}
```

**Errors**

| Status | Reason |
|---|---|
| `400` | Missing required fields or invalid role |
| `401` | Missing, invalid, or expired token |
| `403` | Cashier attempt, or manager creating a non-cashier role |
| `409` | Email or username already exists |

---

### `PUT /api/users/:id`

Update a user's username, email, password, and/or role.

**Access:** Admin only

**Path parameters**

| Parameter | Type | Description |
|---|---|---|
| `id` | string | MongoDB ObjectId of the user |

**Request body**

All fields are optional, but at least one should be provided.

| Field | Type | Description |
|---|---|---|
| `username` | string | New username (3–30 characters, unique) |
| `email` | string | New email (unique) |
| `password` | string | New password (minimum 6 characters) |
| `role` | string | `admin`, `manager`, or `cashier` |

```json
{
  "username": "jane_doe",
  "role": "manager"
}
```

**Response `200 OK`**

```json
{
  "success": true,
  "message": "User updated successfully",
  "data": {
    "user": {
      "id": "6750f1c2a9b3c4d5e6f78903",
      "username": "jane_doe",
      "email": "jane@example.com",
      "role": "manager",
      "createdAt": "2026-12-15T12:00:00.000Z",
      "updatedAt": "2026-12-15T12:30:00.000Z"
    }
  }
}
```

**Errors**

| Status | Reason |
|---|---|
| `400` | Invalid role, invalid user ID, or validation failure |
| `401` | Missing, invalid, or expired token |
| `403` | Not an admin |
| `404` | User not found |
| `409` | Email or username already used by another user |

---

### `DELETE /api/users/:id`

Delete a user.

**Access:** Admin only

**Path parameters**

| Parameter | Type | Description |
|---|---|---|
| `id` | string | MongoDB ObjectId of the user |

**Response `200 OK`**

```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

**Errors**

| Status | Reason |
|---|---|
| `400` | Invalid user ID format |
| `401` | Missing, invalid, or expired token |
| `403` | Not an admin |
| `404` | User not found |

---

## Error Format

All errors follow this shape:

```json
{
  "success": false,
  "message": "Access denied. Requires role: admin",
  "details": null
}
```

In development, the response also includes a `stack` field.

### Common Status Codes

| Status | Meaning |
|---|---|
| `200` | Success |
| `201` | Resource created |
| `400` | Validation error or bad input |
| `401` | Missing, invalid, or expired token |
| `403` | Authenticated but not allowed for this role |
| `404` | Resource or route not found |
| `409` | Duplicate email/username |
| `500` | Internal server error |

---

## Notes

- User IDs are MongoDB ObjectIds, e.g. `6750f1c2a9b3c4d5e6f78901`.
- Passwords are hashed with bcrypt before being stored and are never returned in responses.
- Tokens are JWTs signed with `JWT_SECRET` and expire according to `JWT_EXPIRE` (default `7d`).
- ⚠️ `POST /api/auth/signup` is public and currently accepts a `role` field, including `admin`. This allows role escalation outside the admin-only user management rules and should be restricted (e.g. always default to `cashier`) in production.
