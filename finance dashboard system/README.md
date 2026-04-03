# Finance Dashboard System — Backend API

A RESTful backend API for a multi-role financial dashboard, built with **Node.js**, **Express**, **MongoDB (Mongoose)**, and **JWT** authentication.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js (v18+) |
| Framework | Express.js |
| Database | MongoDB via Mongoose |
| Authentication | JWT (jsonwebtoken) + bcryptjs |
| Validation | express-validator |
| Security | helmet, cors |
| Logging | morgan |
| Dev Tools | nodemon, dotenv |

---

## Project Structure

```
finance-dashboard-system/
├── src/
│   ├── config/
│   │   └── db.js               # MongoDB connection
│   ├── models/
│   │   ├── User.js             # User schema (roles, hashed password)
│   │   └── Record.js           # Financial record schema (soft delete)
│   ├── middleware/
│   │   ├── auth.js             # JWT verification
│   │   ├── authorize.js        # Role-based access control factory
│   │   ├── validate.js         # express-validator error formatter
│   │   └── errorHandler.js     # Global error handler
│   ├── services/
│   │   ├── auth.service.js     # Register, login, token generation
│   │   ├── user.service.js     # User CRUD, role/status management
│   │   ├── record.service.js   # Records CRUD, pagination, filtering
│   │   └── dashboard.service.js# MongoDB aggregation pipelines
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── user.controller.js
│   │   ├── record.controller.js
│   │   └── dashboard.controller.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   ├── record.routes.js
│   │   └── dashboard.routes.js
│   ├── validators/
│   │   ├── auth.validator.js
│   │   ├── user.validator.js
│   │   └── record.validator.js
│   └── utils/
│       └── response.js         # Standardized success/error helpers
├── app.js                      # Express app setup
├── server.js                   # Entry point
├── seed.js                     # Demo data seeder
├── .env.example
└── package.json
```

---

## Setup & Installation

### Prerequisites
- Node.js v18+
- MongoDB running locally (default: `mongodb://localhost:27017`)

### Steps

```bash
# 1. Clone / navigate to project
cd "finance dashboard system"

# 2. Install dependencies
npm install

# 3. Configure environment
copy  .env
# Edit .env if needed (MongoDB URI, JWT secret, port)

# 4. Seed demo data (optional but recommended)
npm run seed

# 5. Start the server
npm run dev        # Development (nodemon)
npm start          # Production
```

Server will run at: `http://localhost:5000`

---

## Demo Credentials (after seeding)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@finance.com` | `Admin@123` |
| Analyst | `analyst@finance.com` | `Analyst@123` |
| Viewer | `viewer@finance.com` | `Viewer@123` |

---

## Role Permissions

| Endpoint / Action | Viewer | Analyst | Admin |
|---|:---:|:---:|:---:|
| Login / Register | ✅ | ✅ | ✅ |
| View own profile | ✅ | ✅ | ✅ |
| View records | ✅ | ✅ | ✅ |
| Create / Update / Delete records | ❌ | ❌ | ✅ |
| Dashboard recent activity | ✅ | ✅ | ✅ |
| Dashboard summary & analytics | ❌ | ✅ | ✅ |
| Manage users (CRUD, role, status) | ❌ | ❌ | ✅ |

---

## API Endpoints

### Health
```
GET /health
```

---

### Auth — `/api/auth`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register new user (defaults to viewer) |
| `POST` | `/api/auth/login` | Public | Login → returns JWT token |
| `GET` | `/api/auth/me` | 🔒 Any | Get current user profile |

**Register body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Pass@123"
}
```

**Login body:**
```json
{
  "email": "admin@finance.com",
  "password": "Admin@123"
}
```

**Login response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { "_id": "...", "name": "Alice Admin", "role": "admin" },
    "token": "eyJhbGci..."
  }
}
```

> Use the token as: `Authorization: Bearer <token>` for all protected routes.

---

### Users — `/api/users` *(Admin only)*

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/users` | List all users |
| `GET` | `/api/users/:id` | Get user by ID |
| `PUT` | `/api/users/:id` | Update name/email |
| `DELETE` | `/api/users/:id` | Delete user |
| `PATCH` | `/api/users/:id/role` | Change role (`viewer`, `analyst`, `admin`) |
| `PATCH` | `/api/users/:id/status` | Activate/deactivate (`{ "isActive": false }`) |

---

### Financial Records — `/api/records`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/records` | 🔒 Any | List records (filterable, paginated) |
| `GET` | `/api/records/:id` | 🔒 Any | Get single record |
| `POST` | `/api/records` | 🔒 Admin | Create record |
| `PUT` | `/api/records/:id` | 🔒 Admin | Update record |
| `DELETE` | `/api/records/:id` | 🔒 Admin | Soft delete record |

**Create/Update body:**
```json
{
  "amount": 5000.00,
  "type": "income",
  "category": "salary",
  "date": "2026-04-01",
  "notes": "Monthly salary from ABC Corp"
}
```

**Filter query params (GET /api/records):**
```
?type=income
?category=salary
?startDate=2026-01-01&endDate=2026-03-31
?search=groceries
?page=1&limit=10
?sortBy=date&sortOrder=desc
```

---

### Dashboard — `/api/dashboard`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/dashboard/summary` | 🔒 Analyst/Admin | Total income, expenses, net balance |
| `GET` | `/api/dashboard/category-totals` | 🔒 Analyst/Admin | Breakdown per category |
| `GET` | `/api/dashboard/monthly-trends?months=12` | 🔒 Analyst/Admin | Monthly income vs expense |
| `GET` | `/api/dashboard/recent?limit=10` | 🔒 Any | Recent financial activity |

**Summary response example:**
```json
{
  "success": true,
  "data": {
    "summary": {
      "totalIncome": 52400.00,
      "totalExpenses": 18320.50,
      "netBalance": 34079.50,
      "incomeCount": 20,
      "expenseCount": 10,
      "totalRecords": 30
    }
  }
}
```

---

## Response Format

All responses follow a consistent structure:

**Success:**
```json
{
  "success": true,
  "message": "...",
  "data": { ... }
}
```

**Error:**
```json
{
  "success": false,
  "message": "...",
  "errors": [{ "field": "email", "message": "..." }]
}
```

---

## Status Codes

| Code | Meaning |
|---|---|
| 200 | OK |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized (missing/invalid token) |
| 403 | Forbidden (insufficient role) |
| 404 | Not Found |
| 409 | Conflict (e.g., duplicate email) |
| 422 | Validation Error |
| 500 | Internal Server Error |

---

## Assumptions & Design Decisions

1. **Default role on registration**: All new users are assigned the `viewer` role. Only admins can elevate roles.
2. **Soft delete for records**: Deleted records have `isDeleted: true` and are excluded from all queries via a Mongoose pre-find hook. This preserves data integrity for analytics.
3. **JWT expiry**: 7 days (configurable via `JWT_EXPIRES_IN` in `.env`).
4. **Password never returned**: The `password` field has `select: false` in the schema.
5. **Token refresh not implemented**: Out of scope for this assessment; in production, a refresh-token mechanism would be added.
6. **Analyst role**: Can read records and access all 4 dashboard endpoints. Cannot create/update/delete records.
7. **Viewer role**: Can read records and recent activity. Cannot access summary/analytics dashboards.
8. **Admin self-protection**: Admins cannot delete or deactivate their own account, and cannot demote their own role.
9. **Pagination cap**: Default limit is 10 records per page. Recent activity is capped at 50.
10. **MongoDB aggregation pipelines**: Used for all dashboard analytics to avoid pulling large datasets into Node.js memory.

---

## Error Handling

- **Validation errors** (422): All input is validated with `express-validator`. Each error includes the failing field name and message.
- **Auth errors** (401/403): Token missing, expired, or user deactivated/deleted.
- **Not found** (404): Returned for missing users/records or undefined routes.
- **Conflict** (409): Duplicate email on registration/update.
- **Cast errors**: Mongoose `CastError` (e.g., invalid MongoDB ObjectId) returns 400.
- **Unhandled errors**: Central `errorHandler` middleware catches all thrown errors.

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `PORT` | `5000` | Server port |
| `MONGO_URI` | `mongodb://localhost:27017/finance_dashboard` | MongoDB connection string |
| `JWT_SECRET` | *(required)* | Secret key for JWT signing |
| `JWT_EXPIRES_IN` | `7d` | Token expiry duration |
| `NODE_ENV` | `development` | Environment (disables morgan in `test`) |

---

## 🎯 Assignment Implementation Summary

### Project Requirements & Fulfillment
1. **User & Role Management**: Implemented secure authentication with JWT and `bcryptjs`. Roles (`admin`, `analyst`, `viewer`) strictly govern access across the app.
2. **Financial Records CRUD**: Built a robust Express API to create, read, update, and soft-delete user financial records.
3. **Record Filtering**: Advanced filtering by category, type, and date ranges implemented natively via Mongoose in `record.service.js`.
4. **Dashboard Summary APIs**: Utilized MongoDB aggregation pipelines to calculate totals and monthly trends optimally.
5. **Role-Based Access Control**: Custom `authorize` middleware securely blocks unauthorized requests from mutating or reading data.
6. **Input Validation**: Configured `express-validator` to scrub and validate all payload bodies and queries.
7. **Data Persistence**: Setup MongoDB Atlas for reliable and secure cloud persistence.

### Technical Challenges & Fixes
- **Repository Structure**: Properly migrated code into segregated `/frontend` and `/backend` directories for a clean microservice-style repository.
- **Node.js SRV DNS Bugs**: Fixed a complex network issue where Windows natively refused `mongodb+srv://` DNS queries. We bypassed this by extracting the raw node IPs from Atlas and rewriting the MongoDB URI inside `.env` to a Direct Replica Set string.

### How to Run Locally
1. Start the **Backend**: 
   - `cd backend`
   - `npm install`
   - `npm run dev`
2. Start the **Frontend**:
   - `cd frontend`
   - `npm install`
   - `npm run dev`
