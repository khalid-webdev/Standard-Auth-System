# Professional JWT Authentication & User Management API

A production-oriented **Node.js + Express.js + MongoDB authentication and user-management REST API** built with a clean, layered architecture featuring controllers, services, validators, middleware, models, and utilities.

This system implements robust web security practices, including secure JWT access tokens, opaque refresh-token rotation, refresh-token reuse detection, password resets, role-based authorization, admin user management, pagination, search, and filtering.

---

## 1. Project Overview

This project provides a reusable, highly secure authentication backend that can be seamlessly integrated with:

- Nuxt.js / Vue.js
- React / Next.js
- Mobile applications (iOS/Android)
- Any frontend application capable of consuming REST APIs

### Core Objectives

- Secure user authentication and session persistence
- Short-lived JWT access tokens paired with secure, opaque refresh tokens
- Protection against session hijacking via token rotation and reuse detection
- Secure password recovery and account management workflows
- Role-based access control (RBAC) and admin administration
- Rigid API request validation and centralized global error handling

---

## 2. Tech Stack

### Backend Core
- **Node.js** & **Express.js** (Application Framework)
- **MongoDB** & **Mongoose** (Database & ODM)

### Authentication & Security
- **JSON Web Token (`jsonwebtoken`)** (Stateless Access Tokens)
- **`bcryptjs`** (Secure Password Hashing)
- Node.js native **`crypto`** (Opaque Random Token Generation)
- **HTTP-only Cookies** (Secure Refresh Token Storage)
- **Helmet** (HTTP Security Headers)
- **CORS** (Cross-Origin Resource Sharing)
- **Express Rate Limit** (DDoS and Brute-Force Protection)

### Validation & Utilities
- **Joi** (Schema-based request validation)
- **Nodemon** (Development workflow tool)

---

## 3. System Features

### Authentication
- User registration and login
- Short-lived JWT access tokens
- Opaque refresh tokens stored securely in HTTP-only, secure cookies
- SHA-256 database hashing of refresh tokens (raw tokens are never stored)
- Automatic refresh-token rotation upon use
- Refresh-token reuse detection with automatic family revocation
- Global logout (invalidate sessions on all devices)
- Protected route middleware
- Current user profile fetching (`/me`)

### Password Management
- Authenticated password changes
- Forgot password workflows (generates secure, time-sensitive reset hashes)
- Secure password resetting with one-time use tokens
- TTL indexes for automatic token expiration cleanup

### Authorization & Admin Controls
- Database-backed Role-Based Access Control (RBAC)
- Middleware for role checks (e.g., `user`, `admin`)
- Dynamic account status checks (Active/Inactive account restrictions)
- Comprehensive user directory management (Get all, get single, update, delete)
- Safety constraint preventing admins from deleting their own accounts
- Real-time session revocation upon user deactivation

### Querying & Performance
- Cursor or page-based server-side pagination
- Full-text search by name or email
- Field filtering (by role and active status)
- Flexible sorting options (e.g., by creation date)

---

## 4. Authentication Architecture

The API implements a dual-token mechanism to balance stateless scalability with granular security control.

### Access Token (JWT)
The access token is a standard JSON Web Token, intentionally short-lived (e.g., `15m`). It securely encodes the user's ID to authorize subsequent stateless requests. 

```text
Login → JWT Access Token Issued → Client includes in 'Authorization: Bearer <token>' Header → Protected API Verification
```

To avoid stale state vulnerabilities, critical parameters like user roles and account statuses are validated against the database during active sessions rather than trusted blindly from the JWT payload.

### Refresh Token (Opaque)
The refresh token is **not a JWT**. It is a cryptographically secure, random 64-byte string generated via the Node.js `crypto` module.

The raw string is transmitted to the client strictly via a secure, HTTP-only cookie. The database stores only a SHA-256 hash of this token, ensuring that even in the event of a database breach, active refresh tokens cannot be stolen or compromised.

```text
Raw Refresh Token → SHA-256 Hashing → hashToken Stored in MongoDB
```

---

## 5. Token Rotation & Reuse Detection

### Refresh Token Rotation
Every time a refresh token is successfully exchanged for a new access token, the used refresh token is immediately revoked, and a brand new refresh token is issued back to the client. This continuous swap creates a shifting token family chain.

```text
Old Refresh Token Used → Validate & Revoke Token → Generate New Token & Store Hash → Return New Access Token & Set Cookie
```

### Reuse Detection (Breach Mitigation)
If a previously revoked refresh token is sent to the API, the system automatically flags this as a **Token Reuse / Breach Event**. 

```text
Stolen/Old Token Re-used → Reuse Detected → Entire Token Family Revoked Immediately → Session Terminated (Force Re-auth)
```
The entire token family associated with that chain is invalidated instantly, logging out all active devices associated with that token string. This protects the user if a malicious entity managed to intercept an older refresh token.

---

## 6. Project Architecture

```text
project-root/
│
├── src/
│   ├── config/
│   │   ├── cookie.js
│   │   ├── db.js
│   │   └── env.js
│   │
│   ├── controllers/
│   │   ├── admin.controller.js
│   │   └── auth.controller.js
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.js
│   │   ├── authorize.middleware.js
│   │   ├── error.middleware.js
│   │   ├── rateLimit.middleware.js
│   │   └── validate.middleware.js
│   │
│   ├── models/
│   │   ├── PasswordResetToken.js
│   │   ├── Refresh.js
│   │   └── User.js
│   │
│   ├── routes/
│   │   ├── admin.routes.js
│   │   └── auth.routes.js
│   │
│   ├── services/
│   │   ├── admin.service.js
│   │   ├── auth.service.js
│   │   └── token.service.js
│   │
│   ├── utils/
│   │   ├── ApiError.js
│   │   ├── asyncHandler.js
│   │   ├── jwt.js
│   │   ├── password.js
│   │   ├── passwordResetToken.js
│   │   └── refreshToken.js
│   │
│   ├── validators/
│   │   ├── admin.validator.js
│   │   └── auth.validator.js
│   │
│   ├── app.js
│   └── server.js
│
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## 7. Layer Responsibilities

- **Config**: Loads environment variables, validates runtime configs, and sets up database connection pools.
- **Controllers**: Thin orchestration layer responsible for parsing incoming HTTP requests, invoking services, and returning structured API responses.
- **Services**: Isolated business logic engine handling token rotations, account rules, hashing steps, and transactional procedures.
- **Models**: Defines Mongoose database schemas, attributes, hooks (like pre-save password hashing), and indexing behaviors.
- **Middlewares**: Interceptors dealing with cross-cutting concerns (authentication guards, RBAC checking, schema validation, rate limiters, and global error parsing).
- **Validators**: Declares functional validation schemas using Joi to restrict payload shapes before hitting controllers.
- **Utils**: Abstracted low-level utility functions including token signing, explicit error blueprints (`ApiError`), and async wrappers (`asyncHandler`).

---

## 8. Installation & Setup

### 1. Clone & Install Dependencies
Navigate to your project root folder and install the required modules:
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the root directory based on the provided `.env.example` file:
```bash
cp .env.example .env
```

Open the newly created `.env` file and populate it with your specific configurations. 

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/your_database_name
CLIENT_URL=http://localhost:3000

JWT_ACCESS_SECRET=your_super_secure_random_access_secret_key
JWT_ACCESS_EXPIRES=15m
REFRESH_TOKEN_EXPIRES_DAYS=7
```
*Note: Never commit your `.env` file to version control systems.*

---

## 9. Available Scripts

### Run in Development Mode (With Hot Reloading)
```bash
npm run dev
```

### Run in Production Mode
```bash
npm start
```
The server will initialize and bind to the port configured in your environment variables (Default: `http://localhost:5000/api/v1`).

---

## 10. API Specification

All endpoints are prefixed with the base path `/api/v1`.

### Authentication Endpoints (`/auth`)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| **POST** | `/auth/register` | Registers a new user account | No |
| **POST** | `/auth/login` | Authenticates user; returns JWT and sets HTTP cookie | No |
| **GET** | `/auth/me` | Fetches the authenticated user profile details | **Yes** |
| **POST** | `/auth/refresh` | Rotates refresh token cookie and issues new JWT | No (Cookie) |
| **POST** | `/auth/logout` | Revokes the active session token and clears cookies | No (Cookie) |
| **POST** | `/auth/logout-all` | Revokes all active refresh tokens for the user | **Yes** |
| **POST** | `/auth/change-password` | Updates user password using current verification | **Yes** |
| **POST** | `/auth/forgot-password` | Generates a secure, temporary password reset token | No |
| **POST** | `/auth/reset-password` | Resets user password using valid token token hash | No |

### Admin Endpoints (`/admin`)
*All admin endpoints require an active `Authorization: Bearer <JWT>` header containing a user account marked with the `admin` role.*

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **GET** | `/admin/users` | Queries, searches, filters, and paginates the user directory |
| **GET** | `/admin/users/:id` | Fetches full profiling data for a single user account |
| **PATCH** | `/admin/users/:id` | Modifies account metadata details (name, email, role) |
| **PATCH** | `/admin/users/:id/status` | Toggles account status (`isActive: true/false`) |
| **DELETE** | `/admin/users/:id` | Removes user record completely (Self-deletion blocked) |

---

## 11. Security & Error Management

### Centralized Exception Flow
Errors across the lifecycle are caught via the `asyncHandler` decorator and passed to a structural error-handling middleware. Responses are systematically structured to ensure your frontend application can reliably read error patterns:

```json
{
    "success": false,
    "message": "Invalid or expired access token structure."
}
```

### Data Hiding (Schema Layer Security)
Sensitive user document values, such as the `password` field, are explicitly stripped from default schema selection (`select: false`). This guarantees that user passwords are never accidentally returned in user list lookups or queries unless explicitly invoked for cryptographic verification during login or updates (`.select("+password")`).

---

## 12. Frontend Integration Guidelines

When building a user interface client (e.g., Nuxt, Next.js, or React), ensure your HTTP request engine is configured to pass credentials correctly to access and rotate cookies across cross-origin boundaries.

### Example Using Fetch (`credentials: "include"`)
For token refreshes or logouts to read the HTTP-only cookie, specify the credentials parameters:
```js
await $fetch('http://localhost:5000/api/v1/auth/refresh', {
    method: 'POST',
    credentials: 'include'
});
```

---

## Author
**Md Khaleduzzaman**  
*Node.js • Express.js • MongoDB • REST API Development*