# Professional JWT Authentication & User Management API

A production-oriented **Node.js + Express.js + MongoDB authentication and user-management REST API** designed as a professional Fiverr-ready Standard package.

The project uses a clean layered architecture with controllers, services, validators, middleware, models, utilities, secure JWT access tokens, opaque refresh-token rotation, refresh-token reuse detection, password reset, role-based authorization, admin user management, pagination, search, filtering, and security middleware.

---

## 1. Project Overview

This project provides a reusable authentication backend that can be integrated with:

- Nuxt.js
- Vue.js
- React
- Next.js
- Mobile applications
- Any frontend capable of consuming REST APIs

### Main goals

- Secure user authentication
- Short-lived JWT access tokens
- Secure opaque refresh tokens
- Refresh-token rotation
- Refresh-token reuse detection
- Password recovery
- Role-based authorization
- Admin user management
- Account activation/deactivation
- API validation and centralized error handling
- Production-oriented security practices

---

## 2. Tech Stack

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose

### Authentication & Security

- JSON Web Token (`jsonwebtoken`)
- `bcryptjs`
- Node.js `crypto`
- HTTP-only cookies
- Helmet
- CORS
- Express Rate Limit

### Validation

- Joi

### Development

- Nodemon
- Postman

---

## 3. Core Features

### Authentication

- User registration
- User login
- JWT access tokens
- Opaque refresh tokens
- Secure refresh-token hashing
- Refresh-token rotation
- Refresh-token reuse detection
- Refresh-token family revocation
- Logout
- Logout from all devices
- Protected routes
- Current-user profile (`/me`)

### Password Management

- Change password
- Forgot password
- Password reset
- Secure password hashing with bcrypt
- Password reset token hashing
- Password reset token expiration
- One-time password reset tokens

### Authorization

- User role
- Admin role
- Role-based authorization middleware
- Database-backed role checking
- Active/inactive account checking

### Admin User Management

- Get users
- Get a single user
- Update user
- Change user role
- Activate/deactivate user
- Delete user
- Prevent admin from deleting themselves
- Revoke sessions when necessary

### User Listing

- Pagination
- Search by name/email
- Filter by role
- Filter by account status
- Sorting by creation date

### Security

- Helmet
- CORS
- HTTP-only refresh-token cookies
- Rate limiting
- Joi validation
- Centralized API errors
- Duplicate MongoDB key handling
- Refresh-token reuse detection
- Refresh-token family revocation
- Password hashing
- Secrets stored in environment variables

---

## 4. Authentication Architecture

This project uses two different token mechanisms.

### Access Token

The access token is a JWT.

```text
Login
  ↓
JWT Access Token
  ↓
Authorization: Bearer <accessToken>
  ↓
Protected API
```

The access token is intentionally short-lived.

Example:

```env
JWT_ACCESS_EXPIRES=15m
```

The JWT contains the user's ID.

```js
{
    userId: "..."
}
```

The user's current role and account status are checked from MongoDB instead of relying on potentially stale role information inside the JWT.

---

### Refresh Token

The refresh token is **not a JWT**.

A cryptographically random opaque token is generated:

```js
crypto.randomBytes(64).toString("hex")
```

The raw token is sent to the client through an HTTP-only cookie.

The database stores only a SHA-256 hash:

```text
Raw Refresh Token
        ↓
     SHA-256
        ↓
  hashToken
        ↓
     MongoDB
```

This means the database does not contain the usable refresh token.

---

## 5. Refresh Token Rotation

When a refresh token is used successfully:

```text
Old Refresh Token
        ↓
Validate
        ↓
Revoke Old Token
        ↓
Generate New Refresh Token
        ↓
Store New Hash
        ↓
Return New Access Token
        ↓
Set New Refresh Cookie
```

The old token is marked with:

```text
revokeAt
replaceByHashToken
```

The new token belongs to the same token family.

---

## 6. Refresh Token Reuse Detection

If an already-revoked refresh token is used again, the system treats it as token reuse.

The refresh-token family is revoked.

```text
Old Token Used Again
        ↓
Token Already Revoked
        ↓
Reuse Detected
        ↓
Revoke Token Family
        ↓
Reject Request
```

The client must authenticate again.

This protects against continued use of a stolen refresh token after rotation.

---

## 7. Project Architecture

```text
jwt-auth-standard/
│
├── src/
│   │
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
├── .env
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## 8. Layer Responsibilities

### Config

Application configuration and environment variables.

### Controllers

Handle HTTP requests and responses.

Controllers should remain thin and delegate business logic to services.

### Services

Contain business logic.

Examples:

- authentication
- user management
- refresh-token rotation
- password reset
- session revocation

### Models

Define MongoDB/Mongoose schemas.

### Routes

Define API endpoints and middleware order.

### Middleware

Handle cross-cutting concerns:

- authentication
- authorization
- validation
- rate limiting
- error handling

### Validators

Define Joi validation rules.

### Utils

Reusable low-level helpers such as:

- JWT generation
- password hashing
- refresh-token generation
- password-reset token generation
- `ApiError`
- `asyncHandler`

---

## 9. Installation

### Clone the project

```bash
git clone <your-repository-url>
cd jwt-auth-standard
```

### Install dependencies

```bash
npm install
```

### Development dependencies

If Nodemon is not already installed:

```bash
npm install -D nodemon
```

---

## 10. Environment Variables

Create:

```text
.env
```

Example:

```env
NODE_ENV=development

PORT=5000

MONGODB_URI=mongodb://127.0.0.1:27017/jwt_auth_standard

CLIENT_URL=http://localhost:3000

JWT_ACCESS_SECRET=your_strong_access_secret
JWT_ACCESS_EXPIRES=15m

REFRESH_TOKEN_EXPIRES_DAYS=7
```

### Important

Never commit `.env` to Git.

Use:

```text
.env.example
```

for sharing the required environment-variable structure.

For production, use a strong randomly generated JWT secret.

---

## 11. Available Scripts

### Development

```bash
npm run dev
```

### Production

```bash
npm start
```

---

## 12. API Base URL

```text
http://localhost:5000/api/v1
```

---

# 13. Authentication API

## Register

```http
POST /api/v1/auth/register
```

### Request body

```json
{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "StrongPassword123"
}
```

### Response

```json
{
    "success": true,
    "message": "User registered successfully",
    "data": {
        "user": {
            "_id": "...",
            "name": "John Doe",
            "email": "john@example.com",
            "role": "user",
            "isActive": true
        }
    }
}
```

---

## Login

```http
POST /api/v1/auth/login
```

### Request body

```json
{
    "email": "john@example.com",
    "password": "StrongPassword123"
}
```

The response returns an access token.

The refresh token is stored in an HTTP-only cookie.

---

## Get Current User

```http
GET /api/v1/auth/me
```

Requires:

```http
Authorization: Bearer <accessToken>
```

---

## Refresh Access Token

```http
POST /api/v1/auth/refresh
```

The refresh token is read from the HTTP-only cookie.

A new access token and rotated refresh token are generated.

---

## Logout

```http
POST /api/v1/auth/logout
```

The current refresh token is revoked and the refresh cookie is cleared.

---

## Logout All Devices

```http
POST /api/v1/auth/logout-all
```

All active refresh tokens belonging to the current user are revoked.

---

# 14. Password API

## Change Password

```http
POST /api/v1/auth/change-password
```

Requires authentication.

### Request body

```json
{
    "currentPassword": "OldPassword123",
    "newPassword": "NewPassword456"
}
```

---

## Forgot Password

```http
POST /api/v1/auth/forgot-password
```

### Request body

```json
{
    "email": "john@example.com"
}
```

A password-reset token is generated with an expiration time.

In a production application, the reset link should be delivered through an email service.

---

## Reset Password

```http
POST /api/v1/auth/reset-password
```

### Request body

```json
{
    "token": "password-reset-token",
    "newPassword": "NewPassword456"
}
```

The token is hashed before database lookup.

After successful reset, the token is marked as used.

---

# 15. Admin API

Admin endpoints require:

```text
Authentication + admin authorization
```

Example middleware chain:

```js
authMiddleware,
authorize("admin")
```

---

## Get Users

```http
GET /api/v1/admin/users
```

### Pagination

```http
GET /api/v1/admin/users?page=1&limit=10
```

### Search

```http
GET /api/v1/admin/users?search=john
```

### Role filter

```http
GET /api/v1/admin/users?role=admin
```

### Active-status filter

```http
GET /api/v1/admin/users?isActive=true
```

### Combined query

```http
GET /api/v1/admin/users?page=1&limit=10&search=john&role=user&isActive=true
```

---

## Get Single User

```http
GET /api/v1/admin/users/:id
```

---

## Update User

```http
PATCH /api/v1/admin/users/:id
```

Example:

```json
{
    "name": "Updated Name",
    "email": "updated@example.com",
    "role": "user"
}
```

Only explicitly allowed user fields can be updated.

---

## Activate / Deactivate User

```http
PATCH /api/v1/admin/users/:id/status
```

### Deactivate

```json
{
    "isActive": false
}
```

### Activate

```json
{
    "isActive": true
}
```

When a user is deactivated, their active refresh tokens are revoked.

The authentication middleware also checks the current database account status.

---

## Delete User

```http
DELETE /api/v1/admin/users/:id
```

The admin cannot delete their own account through this endpoint.

User refresh tokens are revoked before deletion.

---

# 16. User Model

The main user structure is:

```text
User
├── name
├── email
├── password
├── role
├── isActive
├── createdAt
└── updatedAt
```

Password configuration:

```js
select: false
```

Therefore password data is not returned by normal user queries.

During login, it is explicitly selected:

```js
.select("+password")
```

---

# 17. Refresh Token Model

The refresh-token collection stores:

```text
Refresh
├── user
├── familyId
├── hashToken
├── expiresAt
├── revokeAt
├── replaceByHashToken
├── createdAt
└── updatedAt
```

Only the token hash is stored.

The raw refresh token is never stored in MongoDB.

---

# 18. Password Reset Token Model

```text
PasswordResetToken
├── user
├── tokenHash
├── expiresAt
├── usedAt
├── createdAt
└── updatedAt
```

The reset token is also stored as a hash rather than plaintext.

A TTL index automatically removes expired reset-token records.

---

# 19. Security Design

### Passwords

Passwords are hashed using bcrypt.

```text
Plain Password
      ↓
bcrypt
      ↓
Password Hash
      ↓
MongoDB
```

### Access tokens

Short-lived JWTs are used for API authorization.

### Refresh tokens

Refresh tokens are:

- Cryptographically random
- Opaque
- Stored in HTTP-only cookies
- Hashed before database storage
- Rotated after use
- Revoked after logout

### Cookies

The refresh-token cookie uses:

```text
httpOnly: true
secure: true in production
sameSite: lax
```

### HTTP security headers

Helmet is enabled.

### CORS

CORS is configured using the frontend URL and credentials.

### Rate limiting

Sensitive authentication endpoints are rate-limited, including:

- Login
- Refresh
- Forgot password
- Reset password

---

# 20. Error Handling

The API uses centralized error handling.

Application errors are represented using:

```js
ApiError
```

Async controllers are wrapped with:

```js
asyncHandler
```

This allows rejected promises to reach the centralized error middleware.

Example response:

```json
{
    "success": false,
    "message": "Invalid credentials"
}
```

Duplicate MongoDB values are normalized into an appropriate conflict response.

---

# 21. Validation

Joi is used for request validation.

Validation is applied to:

- Request body
- Query parameters
- Authentication data
- Admin operations

Example:

```js
validate(schema, "body")
```

or:

```js
validate(schema, "query")
```

Unknown fields can be stripped and values can be converted according to the validation configuration.

---

# 22. Authorization Flow

```text
Request
   ↓
JWT Access Token
   ↓
authMiddleware
   ↓
Find Current User
   ↓
Check isActive
   ↓
Attach req.user
   ↓
authorize("admin")
   ↓
Protected Admin Controller
```

Authentication answers:

> Who is this user?

Authorization answers:

> Is this user allowed to perform this operation?

---

# 23. API Response Pattern

Successful responses generally follow:

```json
{
    "success": true,
    "message": "Operation successful",
    "data": {}
}
```

Paginated responses additionally include:

```json
{
    "success": true,
    "message": "Users retrieved successfully",
    "data": [],
    "pagination": {
        "page": 1,
        "limit": 10,
        "totalUsers": 50,
        "totalPages": 5,
        "hasNextPage": true,
        "hasPreviousPage": false
    }
}
```

---

# 24. Postman Testing

Recommended Postman collection structure:

```text
JWT Auth Standard API
│
├── Auth
│   ├── Register
│   ├── Login
│   ├── Get Me
│   ├── Refresh Token
│   ├── Logout
│   ├── Logout All
│   ├── Change Password
│   ├── Forgot Password
│   └── Reset Password
│
└── Admin
    ├── Get Users
    ├── Get User
    ├── Update User
    ├── Update Status
    └── Delete User
```

Recommended environment variables:

```text
baseUrl
accessToken
userId
adminAccessToken
resetToken
```

Example:

```text
baseUrl = http://localhost:5000/api/v1
```

The refresh token should remain in Postman's cookie jar rather than being manually exposed as an environment variable.

---

# 25. Important Test Cases

### Registration

- Valid registration
- Duplicate email
- Invalid email
- Weak password
- Missing required fields

### Login

- Valid credentials
- Wrong password
- Unknown email
- Inactive account
- Missing fields

### Refresh

- Valid refresh token
- Expired refresh token
- Revoked refresh token
- Reused old refresh token
- Token-family revocation

### Logout

- Valid refresh token
- Missing refresh token
- Already revoked token

### Password

- Correct current password
- Incorrect current password
- Valid reset token
- Expired reset token
- Used reset token

### Authorization

- Normal user accessing admin endpoint
- Admin accessing admin endpoint
- Invalid access token
- Expired access token
- Inactive account

### Admin

- List users
- Search users
- Pagination
- Role filtering
- Active-status filtering
- Update user
- Activate/deactivate
- Delete user
- Attempt self-delete

---

# 26. MongoDB TTL Cleanup

Refresh tokens and password-reset tokens use expiration timestamps.

For example:

```js
refreshTokenSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);
```

MongoDB can automatically remove expired documents through TTL indexes.

This prevents expired token records from accumulating indefinitely.

TTL deletion is handled by MongoDB and is not an immediate deletion guarantee to the exact second.

---

# 27. Production Considerations

Before deploying to production:

- Use strong environment secrets
- Use HTTPS
- Set secure cookies in production
- Restrict CORS to trusted frontend origins
- Use a managed MongoDB deployment
- Configure appropriate rate limits
- Keep dependencies updated
- Never expose `.env`
- Never log raw passwords
- Never log raw refresh tokens
- Configure proper email delivery for password reset
- Configure production monitoring/logging
- Review MongoDB indexes
- Use a production process manager/container platform

---

# 28. Frontend Integration

The backend can be consumed by Nuxt/Vue or another frontend.

For browser-based applications:

```text
Login
 ↓
Access Token
 ↓
Frontend stores access token according to its security architecture
 ↓
Authorization: Bearer <accessToken>
 ↓
API Request
```

Refresh tokens are handled through the HTTP-only cookie.

For cross-origin browser requests, the frontend must send credentials when required.

With Nuxt `$fetch`, for example:

```js
await $fetch(
    `${config.public.apiBase}/auth/refresh`,
    {
        method: "POST",
        credentials: "include",
    }
);
```

The exact frontend token-storage strategy should be selected according to the application's security requirements.

---

# 29. Example Request Flow

## Login

```text
Client
  │
  │ POST /auth/login
  ▼
Controller
  │
  ▼
Auth Service
  │
  ├── Find User
  ├── Compare Password
  ├── Generate Access Token
  ├── Generate Refresh Token
  ├── Hash Refresh Token
  └── Save Refresh Record
  │
  ▼
Controller
  │
  ├── Return Access Token
  └── Set HTTP-only Refresh Cookie
  │
  ▼
Client
```

## Refresh

```text
Client
  │
  │ Refresh Cookie
  ▼
Refresh Controller
  │
  ▼
Token Service
  │
  ├── Hash Token
  ├── Find Database Record
  ├── Check Expiration
  ├── Check Revocation
  ├── Detect Reuse
  ├── Create New Token Pair
  └── Revoke Old Token
  │
  ▼
New Access Token
+ New Refresh Cookie
```

---

# 30. Why This Architecture?

This project separates responsibilities so that authentication logic does not become a single large controller.

```text
Routes
  ↓
Middleware
  ↓
Controller
  ↓
Service
  ↓
Model
  ↓
MongoDB
```

This makes the API:

- Easier to maintain
- Easier to test
- Easier to extend
- Easier to debug
- Easier to reuse for client projects

It also makes individual Fiverr projects easier to customize without rewriting the entire backend.

---

# 31. Future Upgrade Path

This Standard authentication system can be extended into a Premium authentication product.

Potential Premium features include:

- Email verification
- Two-factor authentication
- OTP authentication
- Device/session management
- Advanced security logs
- Login history
- Account lockout controls
- Suspicious-login detection
- More granular permissions
- Advanced session controls
- Security audit events

These features are intentionally outside the current Standard scope.

---

# 32. Fiverr Service Positioning

### Suggested service title

**I will build a professional Node.js Express JWT authentication and user management API**

### Suitable for

- SaaS applications
- Ecommerce websites
- Admin dashboards
- Business applications
- Mobile app backends
- Nuxt/Vue applications
- React applications
- Next.js applications

### Standard package scope

A client receives a reusable authentication backend with:

- JWT authentication
- Secure refresh-token system
- Password recovery
- Role-based authorization
- Admin user management
- Security middleware
- Validation
- Pagination/search/filtering
- Postman testing
- Clean backend architecture

---

# 33. Project Status

```text
Project 2 — Standard Authentication System

Setup                         ✅
Architecture                  ✅
JWT Access Token              ✅
Opaque Refresh Token          ✅
Refresh Token Hashing         ✅
Refresh Token Rotation        ✅
Reuse Detection               ✅
Token Family Revocation       ✅
Logout                        ✅
Logout All Devices            ✅
Change Password               ✅
Forgot Password               ✅
Reset Password                ✅
Roles                         ✅
Authorization                 ✅
Admin User Management         ✅
Activate/Deactivate Users     ✅
Get Current User              ✅
Pagination                    ✅
Search                        ✅
Filtering                     ✅
Security Hardening            ✅
Postman Testing               ✅
README                        ✅
Fiverr Delivery Preparation   ✅
```

---

# 34. License

This project is intended as a reusable learning and freelance development project.

Add your preferred license here before publishing the repository publicly.

---

## Author

**Md Khaleduzzaman**

Node.js • Express.js • MongoDB • REST API • Authentication • Backend Development
