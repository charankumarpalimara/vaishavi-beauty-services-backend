# 🌸 Vaishnavi Beauty — Backend API Architecture

An enterprise-ready, modular Express + TypeScript backend with **MongoDB (Mongoose)** persistence, **Separate Admin & User Data Models**, **JWT Role-Based Access Control**, and **Cloudinary** media management, structured according to **Clean Architecture** and **Domain-Driven Modular Design** principles.

---

## 🗄️ Database Architecture: Separate Admin vs User Models

The application strictly separates administrators from clients across dedicated Mongoose schemas and MongoDB collections:

### 1. `Admin` Collection (`admins`)
* **File**: [`admin.model.ts`](file:///Users/charanpalivela/Desktop/vaishani-beauty/backend/src/modules/admin/admin.model.ts)
* **Entity**: [`admin.entity.ts`](file:///Users/charanpalivela/Desktop/vaishani-beauty/backend/src/modules/admin/admin.entity.ts)
* **Fields**:
  - `id`: Unique identifier (e.g. `admin-1`)
  - `username`: Lowercase unique username (`admin`)
  - `password`: Bcrypt hashed password
  - `name`: Admin name (`Anusha (Administrator)`)
  - `phone`: Mobile number (`9618409290`)
  - `email`: Optional email
  - `role`: Immutable string `"admin"`
  - `isActive`: Boolean (`true`)
  - `lastLogin`: Timestamp
* **Auto-Seeding**: When connecting to a fresh MongoDB, seeds the default administrator from environment variables (`ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_PHONE`).

### 2. `User` Collection (`users`)
* **File**: [`users.model.ts`](file:///Users/charanpalivela/Desktop/vaishani-beauty/backend/src/modules/users/users.model.ts)
* **Entity**: [`users.entity.ts`](file:///Users/charanpalivela/Desktop/vaishani-beauty/backend/src/modules/users/users.entity.ts)
* **Fields**:
  - `id`: Unique client identifier (e.g. `usr-1795363...`)
  - `name`: Full name of customer
  - `phone`: Unique mobile phone (primary lookup & booking identifier)
  - `email`: Optional email address
  - `address`: Doorstep service address / locality
  - `notes`: Beauty & styling preferences
  - `photoUrl`: Cloudinary avatar / profile picture URL
  - `role`: Immutable string `"user"`
  - `isActive`: Boolean (`true`)

---

## 🛡️ Route Scoping & Security

| Group | Path Prefix | Protection | Description |
| :--- | :--- | :--- | :--- |
| **Admin** | `/api/admin/*` | 🔒 **Token Required** (`Bearer <token>`, role: `admin`) | Service creation/pricing/deletion, category management, booking status updates, viewing registered users (`/api/admin/users`), slot controls. |
| **User** | `/api/user/*` | 👤 **Client Access** | Mobile login/registration, managing personal profile (`GET /api/user/profile`, `PATCH /api/user/profile`), viewing catalog, booking services. |
| **Public** | `/api/*` | 🌐 **Open** | Public browsing of active services, categories, and slot availability. |

---

## 🏗️ Architecture Layout

```
backend/
├── src/
│   ├── config/                     # Typed Environment, Database & Cloudinary Configuration
│   │   ├── env.config.ts           # Type-safe environment parsing
│   │   ├── database.ts             # Mongoose connection & lifecycle
│   │   ├── cloudinary.config.ts    # Cloudinary v2 SDK
│   │   └── index.ts
│   │
│   ├── errors/                     # Custom Typed Error Hierarchy
│   │   ├── appError.ts             # Base operational error class
│   │   ├── unauthorizedError.ts    # 401 Unauthorized
│   │   ├── forbiddenError.ts       # 403 Forbidden
│   │   ├── notFoundError.ts        # 404 Not Found
│   │   └── ...
│   │
│   ├── middlewares/                # Express Middlewares
│   │   ├── auth.middleware.ts       # authenticateToken & requireAdmin validation
│   │   ├── requestLogger.middleware.ts
│   │   ├── errorHandler.middleware.ts
│   │   ├── validate.middleware.ts
│   │   └── index.ts
│   │
│   ├── modules/                    # Feature/Domain Modules (Clean Architecture)
│   │   ├── admin/                  # 🛡️ Dedicated Admin Domain Module
│   │   │   ├── admin.entity.ts      # Admin entity interface
│   │   │   ├── admin.model.ts       # Mongoose Schema & Model (collection: 'admins')
│   │   │   ├── admin.repository.ts  # MongoAdminRepository + auto-seed
│   │   │   └── index.ts
│   │   │
│   │   ├── users/                  # 👤 Dedicated User Client Domain Module
│   │   │   ├── users.entity.ts      # User entity interface
│   │   │   ├── users.model.ts       # Mongoose Schema & Model (collection: 'users')
│   │   │   ├── users.dto.ts         # User registration & profile update DTOs
│   │   │   ├── users.repository.ts  # MongoUserRepository
│   │   │   ├── users.service.ts     # User profile business logic
│   │   │   ├── users.controller.ts  # User HTTP handlers
│   │   │   └── index.ts
│   │   │
│   │   ├── auth/                   # 🔑 Authentication Module
│   │   ├── categories/             # 🌸 Categories Domain Module
│   │   ├── services/               # 💄 Services Domain Module (Linked to Categories)
│   │   ├── bookings/               # 📅 Bookings Domain Module
│   │   ├── slots/                  # ⏰ Slots & Operating Controls Module
│   │   └── upload/                 # ☁️ Cloudinary Media Upload Module
│   │
│   ├── routes/                     # Centralized Route Aggregation
│   │   ├── admin.router.ts         # 🔒 All protected Admin routes
│   │   ├── user.router.ts          # 👤 Public User & Client routes
│   │   ├── api.router.ts           # Central router
│   │   └── index.ts
│   │
│   ├── utils/                      # ApiResponse, AsyncWrapper, Logger, Token
│   ├── app.ts                      # Express app factory & middleware wiring
│   └── server.ts                   # HTTP bootstrap with auto port fallback & graceful shutdown
│
├── dist/                           # Compiled JavaScript (ESM)
├── package.json
└── tsconfig.json
```
