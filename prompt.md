# Implementation Guide & Master Prompt Suite for Todo & Bill Management System

This document contains a structured, phase-by-phase prompt execution guide based strictly on [`architecture.md`](file:///c:/Users/BA/Documents/todo/architecture.md). Use these prompts sequentially with an AI coding assistant.

---

## 📋 How to Use This Prompt Guide

1. **One Phase at a Time**: Never ask the AI to build multiple phases in a single prompt.
2. **Verify Before Moving Forward**: Complete the acceptance criteria and tests for each phase before running the next prompt.
3. **Commit Regularly**: Create a git commit after each phase successfully passes verification.
4. **Enforce Security & Architecture**: Always ensure that backend data isolation (`createdBy: req.user.id`) and validation rules are strictly maintained.

---

## 🤖 Global System Directive (Include once or in custom instructions)

```markdown
You are a Staff Full-Stack TypeScript Engineer and Security Architect.
You will strictly follow the project specifications defined in `architecture.md`.

Core Engineering Principles:
1. Architecture First: Stick strictly to the defined folder structure, endpoints, models, and response formats.
2. Multi-Tenant Security: Every protected query and mutation must enforce ownership (`createdBy: req.user.id`). Never trust client-supplied IDs for ownership. Return 404 for missing or unauthorized access.
3. Financial Precision: All monetary amounts must be stored as integers representing poisha (`amountPaisa`), with proper formatting helper functions for BDT (৳).
4. No Partial Code: Always provide complete, runnable files with exact paths. Do not omit imports or leave placeholders like `// TODO: implement later`.
5. Error Handling: All errors must go through custom ApiError and standardized response format `{ success, message, data/errors }`.
```

---

## 🚀 Phase-by-Phase Prompt Execution Suite

---

### Phase 01: Project Setup & Repository Initialization

#### 🎯 Goal
Initialize the repository, backend (Express + TypeScript), and frontend (Next.js + TypeScript + Tailwind + shadcn/ui), and establish environment templates.

#### 📝 Prompt for Phase 01
```markdown
We are starting Phase 01 of the Todo & Bill Management System as specified in architecture.md.

Task:
Initialize the repository structure and base projects for both backend and frontend.

Requirements:
1. Root setup:
   - Configure a root .gitignore and base README.md.
2. Backend setup (`backend/`):
   - Initialize Node.js with TypeScript and npm.
   - Configure `tsconfig.json` with strict mode enabled.
   - Install core runtime dependencies: express, cors, dotenv, helmet.
   - Install dev dependencies: typescript, @types/node, @types/express, @types/cors, ts-node-dev (or tsx).
   - Create entry points: `src/server.ts`, `src/app.ts`, `src/config/env.ts`.
   - Setup `GET /api/v1/health` returning `{ success: true, message: "Server is healthy", data: { uptime: ..., timestamp: ... } }`.
   - Provide `backend/.env.example` with PORT, NODE_ENV, CLIENT_URL.
   - Configure npm scripts: `dev`, `build`, `start`.
3. Frontend setup (`frontend/`):
   - Initialize Next.js (App Router, TypeScript, ESLint, Tailwind CSS, src directory, `@/*` path alias).
   - Install Lucide React, Sonner, class-variance-authority, clsx, tailwind-merge.
   - Setup shadcn/ui base configuration.
   - Provide `frontend/.env.example` with `NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1`.
   - Create a clean landing page verifying frontend setup and pointing to health check.

Deliverables:
- Exact list of files created/modified.
- Installation commands for both folders.
- Commands to run both servers concurrently.
- Manual test steps to verify Phase 01 acceptance criteria.
```

#### ✅ Acceptance Criteria
- [ ] `GET http://localhost:5000/api/v1/health` returns status 200 with standard JSON format.
- [ ] Next.js app starts cleanly at `http://localhost:3000`.

---

### Phase 02: Backend Foundation, MongoDB & Error Pipeline

#### 🎯 Goal
Connect MongoDB Atlas via Mongoose, establish environment variable validation with Zod, configure global security middleware, and create the central error and response handling pipeline.

#### 📝 Prompt for Phase 02
```markdown
We are working on Phase 02 of the Todo & Bill Management System as specified in architecture.md.

Task:
Build the core backend foundation: MongoDB Atlas connection, centralized error handling, and standard response helpers.

Requirements:
1. Environment Configuration:
   - Create `src/config/env.ts` with Zod schema validation for process.env (PORT, NODE_ENV, MONGODB_URI, CLIENT_URL, SESSION_SECRET / JWT_SECRET).
   - Fail early with descriptive errors if any required env var is missing.
2. MongoDB Connection:
   - Create `src/config/database.ts` using Mongoose.
   - Implement graceful connection handling with connection events (connected, error, disconnected).
   - Implement graceful shutdown on SIGINT and SIGTERM.
   - Ensure the server starts listening only after MongoDB successfully connects.
3. Utility & Middleware Pipeline:
   - `src/utils/ApiError.ts`: Custom error class supporting HTTP status codes and validation details.
   - `src/utils/asyncHandler.ts`: Higher-order function wrapping async route handlers.
   - `src/utils/response.ts`: Standardized response utilities `sendResponse(res, { statusCode, success, message, data, meta })`.
   - `src/middlewares/error.middleware.ts`: Global error handler formatting CastError, ValidationError, Mongo duplicate key (11000), and unhandled errors into standard error JSON `{ success: false, message, errors }`.
   - `src/middlewares/not-found.middleware.ts`: 404 handler for unrecognized routes.
4. Mount all middlewares in `src/app.ts` with CORS configured for `CLIENT_URL` with `credentials: true`.

Deliverables:
- Full file contents with path headers.
- Dependency installation instructions.
- Verification steps showing database connection success and simulated error responses.
```

#### ✅ Acceptance Criteria
- [ ] Server does not boot if `MONGODB_URI` is missing or invalid.
- [ ] Server connects to MongoDB Atlas and logs connection state.
- [ ] Requesting an invalid route returns 404 with standardized error JSON.
- [ ] Triggering an uncaught error returns properly formatted 500 error without exposing stack traces in production.

---

### Phase 03: User Model & Authentication Module

#### 🎯 Goal
Implement User registration, login, logout, current-user check, password hashing, and secure HTTP-only cookie-based authentication with Zod validation.

#### 📝 Prompt for Phase 03
```markdown
We are working on Phase 03 of the Todo & Bill Management System as specified in architecture.md.

Task:
Implement the complete User model and Authentication module using secure HTTP-only cookies.

Requirements:
1. User Model (`src/modules/auth/auth.model.ts` or `user.model.ts`):
   - Fields: `name` (string, required, trimmed), `email` (string, required, lowercase, unique, trimmed), `passwordHash` (string, required, excluded from default queries or stripped in toJSON).
   - Timestamps enabled.
   - Unique index on `email`.
2. Password Security:
   - Use `bcryptjs` or `argon2` to hash passwords with salt rounds >= 10.
   - Provide password comparison helper method.
3. Validation (`src/modules/auth/auth.validation.ts`):
   - Zod schemas for register (name, valid email, strong password min 6 chars) and login (email, password).
   - Validation middleware `validateRequest(schema)` validating `req.body`.
4. Authentication Mechanism:
   - Implement secure HTTP-only cookie strategy (JWT stored in an HTTP-only, secure, sameSite cookie).
   - Endpoints:
     - `POST /api/v1/auth/register`: Creates user, sets auth cookie, returns user data without password.
     - `POST /api/v1/auth/login`: Verifies credentials, sets auth cookie, returns user data.
     - `POST /api/v1/auth/logout`: Clears the auth cookie.
     - `GET /api/v1/auth/me`: Returns current authenticated user profile.
5. Auth Middleware (`src/middlewares/auth.middleware.ts`):
   - Extracts and verifies token from cookies.
   - Attaches `req.user = { id, email, name }` to Express Request type.
   - Rejects unauthenticated requests with 401 ApiError.
6. Rate limiting: Add basic rate-limiting middleware for auth routes.

Deliverables:
- All source files for the auth module (model, validation, service, controller, route, middleware, express d.ts extension).
- Manual curl/Postman test commands verifying register, duplicate email prevention, login, me, and logout.
```

#### ✅ Acceptance Criteria
- [ ] Registering with existing email returns 409 Conflict.
- [ ] `passwordHash` is never returned in any response.
- [ ] Auth cookie is set with `httpOnly: true`, `sameSite: 'lax'` (or `'strict'`).
- [ ] `GET /api/v1/auth/me` returns 401 when unauthenticated and 200 with user data when cookie is present.

---

### Phase 04: Todo Backend Module

#### 🎯 Goal
Implement full CRUD for Todos, with status management, search, filtering, pagination, and strict per-user data isolation.

#### 📝 Prompt for Phase 04
```markdown
We are working on Phase 04 of the Todo & Bill Management System as specified in architecture.md.

Task:
Implement the Todo backend module with strict user ownership enforcement.

Requirements:
1. Model (`src/modules/todo/todo.model.ts`):
   - Fields:
     - `title`: String, required, trimmed.
     - `description`: String, optional, default "".
     - `status`: String, enum: `["Pending", "Ongoing", "Done"]`, default `"Pending"`.
     - `createdBy`: ObjectId ref "User", required, index: true.
     - Timestamps: true.
   - Compound index: `{ createdBy: 1, createdAt: -1 }`.
2. Validation (`src/modules/todo/todo.validation.ts`):
   - Zod schemas for create, update, and status-update payloads.
   - Reject arbitrary fields such as `createdBy` or `_id` sent in request body.
3. Service & Controller (`todo.service.ts`, `todo.controller.ts`, `todo.route.ts`):
   - `POST /api/v1/todos`: Create todo for `req.user.id`.
   - `GET /api/v1/todos`: List todos for `req.user.id`. Support query params: `status`, `search` (regex on title/description), `page` (default 1), `limit` (default 10). Return pagination metadata.
   - `GET /api/v1/todos/:id`: Get single todo owned by `req.user.id` (return 404 if not found or not owned).
   - `PATCH /api/v1/todos/:id`: Update title/description for owned todo.
   - `PATCH /api/v1/todos/:id/status`: Update status (`Pending` | `Ongoing` | `Done`).
   - `DELETE /api/v1/todos/:id`: Delete owned todo.
4. Security:
   - Ensure every query explicitly filters by `{ _id: id, createdBy: req.user.id }`.

Deliverables:
- Complete files for the todo module and route registration in `src/app.ts`.
- cURL verification commands testing CRUD and proving User B cannot view or edit User A's todo.
```

#### ✅ Acceptance Criteria
- [ ] CRUD operations succeed for authenticated user.
- [ ] User B cannot read, update, or delete User A's todos (returns 404).
- [ ] Pagination and status filtering return expected subsets.

---

### Phase 05: Office Backend Module

#### 🎯 Goal
Implement user-specific dynamic Office options with case-insensitive unique constraint, renaming, and bill-reference deletion protection.

#### 📝 Prompt for Phase 05
```markdown
We are working on Phase 05 of the Todo & Bill Management System as specified in architecture.md.

Task:
Implement the Office backend module with per-user duplicate prevention and reference integrity checks.

Requirements:
1. Model (`src/modules/office/office.model.ts`):
   - `name`: String, required, trimmed.
   - `normalizedName`: String, lowercase trimmed copy of name (used for uniqueness).
   - `createdBy`: ObjectId ref "User", required.
   - Timestamps: true.
   - Compound unique index: `{ createdBy: 1, normalizedName: 1 }`.
2. Pre-save hook / Service normalization:
   - Automatically generate `normalizedName = name.trim().toLowerCase()`.
3. Validation (`src/modules/office/office.validation.ts`):
   - Schema for create and update (name required, min 1 char, max 100).
4. Service & Controller (`office.service.ts`, `office.controller.ts`, `office.route.ts`):
   - `POST /api/v1/offices`: Create office for `req.user.id`. Handle MongoDB 11000 duplicate error gracefully and return 409 "Office with this name already exists".
   - `GET /api/v1/offices`: List all offices owned by `req.user.id` sorted alphabetically.
   - `PATCH /api/v1/offices/:id`: Rename office (re-normalize and verify uniqueness for this user).
   - `DELETE /api/v1/offices/:id`: Delete office only if NOT referenced by any bill owned by this user. (Check bill collection; if in use, reject with 400/409 "Cannot delete office because it is referenced by existing bills").
5. Security:
   - All operations must be strictly scoped to `req.user.id`.

Deliverables:
- Complete files for the office module and route integration.
- Verification tests for creation, case-insensitive duplicate rejection ("Head Office" vs "head office"), and deletion protection check.
```

#### ✅ Acceptance Criteria
- [ ] User cannot create two offices with identical normalized names (returns 409).
- [ ] Two different users can have offices with the exact same name without conflict.
- [ ] Attempting to delete an office linked to an existing bill returns an informative error.

---

### Phase 06: Organization Backend Module

#### 🎯 Goal
Implement user-specific dynamic Organization options following the exact same architecture, uniqueness rules, and integrity checks as the Office module.

#### 📝 Prompt for Phase 06
```markdown
We are working on Phase 06 of the Todo & Bill Management System as specified in architecture.md.

Task:
Implement the Organization backend module matching the Office module design.

Requirements:
1. Model (`src/modules/organization/organization.model.ts`):
   - `name`: String, required, trimmed.
   - `normalizedName`: String, lowercase trimmed.
   - `createdBy`: ObjectId ref "User", required.
   - Timestamps: true.
   - Compound unique index: `{ createdBy: 1, normalizedName: 1 }`.
2. Validation (`organization.validation.ts`):
   - Zod schema for create/update.
3. Service & Controller (`organization.service.ts`, `organization.controller.ts`, `organization.route.ts`):
   - `POST /api/v1/organizations`: Create organization for `req.user.id` (reject duplicate names with 409).
   - `GET /api/v1/organizations`: List organizations for `req.user.id` sorted by name.
   - `PATCH /api/v1/organizations/:id`: Rename organization with duplicate validation.
   - `DELETE /api/v1/organizations/:id`: Delete organization if not used in any bill.
4. Security:
   - Scoped strictly to `req.user.id`.

Deliverables:
- All source files for organization module and route registration in `src/app.ts`.
- Verification cURL commands for duplicate prevention and CRUD operations.
```

#### ✅ Acceptance Criteria
- [ ] Organization creation, renaming, and listing work as expected.
- [ ] Duplicate organization names per user are rejected with 409.
- [ ] Cross-user access is blocked.

---

### Phase 07: Bill Backend Module & Dashboard Stats

#### 🎯 Goal
Implement Bill management with integer poisha storage, dynamic Office/Organization validation, status workflow, filtering, search, pagination, and the Dashboard summary endpoint.

#### 📝 Prompt for Phase 07
```markdown
We are working on Phase 07 of the Todo & Bill Management System as specified in architecture.md.

Task:
Implement the Bill backend module and Dashboard statistics calculation.

Requirements:
1. Money Representation Rule:
   - Store monetary value as integer poisha (`amountPaisa`, e.g. 150.50 BDT = 15050).
   - Provide helper utilities: `paisaToBdt(amountPaisa: number): number` and `bdtToPaisa(bdt: number): number`.
2. Bill Model (`src/modules/bill/bill.model.ts`):
   - `date`: Date, required.
   - `office`: ObjectId ref "Office", required.
   - `userName`: String, required, trimmed (the bill associate's name).
   - `description`: String, required, trimmed.
   - `amountPaisa`: Number, integer, min 0, required.
   - `organization`: ObjectId ref "Organization", required.
   - `status`: String, enum: `["Note Not Given", "Note Initiate", "Bill Submit To Accounts", "Bill Paid"]`, default: `"Note Not Given"`.
   - `comments`: String, optional.
   - `createdBy`: ObjectId ref "User", required.
   - Timestamps: true.
   - Indexes: `{ createdBy: 1, date: -1 }`, `{ createdBy: 1, status: 1, date: -1 }`, `{ createdBy: 1, office: 1, date: -1 }`.
3. Strict Reference Ownership Check:
   - On bill create and update, query the database to verify that the supplied `office` ID and `organization` ID both exist AND belong to `req.user.id`. Throw 400 ApiError if invalid or belonging to another user.
4. Endpoints (`bill.route.ts`):
   - `POST /api/v1/bills`: Create bill.
   - `GET /api/v1/bills`: List bills with filters (`status`, `office`, `organization`, `startDate`, `endDate`, `search`), pagination (`page`, `limit`), sorted by date descending. Populate `office` (name) and `organization` (name).
   - `GET /api/v1/bills/:id`: Get single bill with populated references.
   - `PATCH /api/v1/bills/:id`: Update bill fields (re-verify ownership of any updated office/org).
   - `PATCH /api/v1/bills/:id/status`: Update status enum.
   - `DELETE /api/v1/bills/:id`: Permanently delete bill.
5. Dashboard Summary Endpoint (`src/modules/dashboard/dashboard.route.ts`):
   - `GET /api/v1/dashboard/summary`:
     Calculate for authenticated user:
     - Todo count: total, and grouped by status (`Pending`, `Ongoing`, `Done`).
     - Bill count: total.
     - Total bill amount (in paisa and BDT).
     - Total paid amount (`Bill Paid`).
     - Total unpaid amount (all statuses other than `Bill Paid`).
     - Breakdown of counts and amounts by bill status.
     - Recent 5 todos and recent 5 bills.

Deliverables:
- Complete files for bill and dashboard modules.
- Verification script or cURL tests demonstrating:
  1. Valid bill creation and population of office/org names.
  2. Rejecting bill creation when office ID belongs to another user.
  3. Correct calculation of total, paid, and unpaid amounts in dashboard summary.
```

#### ✅ Acceptance Criteria
- [ ] User cannot create a bill referencing an Office or Organization owned by another user.
- [ ] Bill amounts are accurately calculated using integer math without floating-point drift.
- [ ] Populated office and organization names are returned in bill lists.
- [ ] Dashboard summary matches exact database counts and totals.

---

### Phase 08: Frontend Foundation, Design System & API Client

#### 🎯 Goal
Configure shadcn/ui components, establish a centralized Axios client with cookie credentials, setup global TypeScript interfaces, and build the responsive App Shell (Sidebar, Header, Main layout).

#### 📝 Prompt for Phase 08
```markdown
We are working on Phase 08 of the Todo & Bill Management System as specified in architecture.md.

Task:
Build the frontend foundation: Axios API client, TypeScript definitions, common UI components, and the authenticated dashboard shell.

Requirements:
1. API Client (`frontend/src/lib/api-client.ts`):
   - Axios instance configured with `baseURL = process.env.NEXT_PUBLIC_API_URL`.
   - `withCredentials: true` enabled for HTTP-only cookie support.
   - Response interceptor for consistent response data extraction and central error normalization.
2. TypeScript Models (`frontend/src/types/`):
   - Define types for User, Todo, Office, Organization, Bill, BillStatus, DashboardSummary, ApiResponse<T>, PaginatedResponse<T>.
3. Currency & Formatting Helpers (`frontend/src/lib/utils.ts`):
   - `formatBDT(amountPaisa: number): string` -> Formats into BDT currency display (e.g. ৳ 1,250.00).
   - Date formatting helper using `Intl.DateTimeFormat` or `date-fns`.
4. shadcn/ui Components:
   - Install and configure required base components: Button, Input, Card, Dialog, DropdownMenu, Table, Badge, Select, Tabs, Skeleton.
   - Configure Sonner toaster in root layout.
5. Layout & Navigation (`frontend/src/app/(dashboard)/layout.tsx`):
   - Responsive sidebar with navigation items: Dashboard, Todos, Bills, Offices, Organizations.
   - Header with active page title, user avatar/name placeholder, and logout trigger.
   - Mobile sheet navigation drawer for smaller screens.

Deliverables:
- All created/modified code files.
- Command to install any additional packages.
- Visual inspection instructions.
```

#### ✅ Acceptance Criteria
- [ ] App shell renders cleanly on desktop and mobile viewports.
- [ ] Axios client successfully makes requests with credentials.
- [ ] Toast notifications render properly when triggered.

---

### Phase 09: Frontend Authentication & Route Protection

#### 🎯 Goal
Build Login and Registration forms using React Hook Form + Zod, implement Auth context/provider for current user session, and protect dashboard routes from unauthenticated access.

#### 📝 Prompt for Phase 09
```markdown
We are working on Phase 09 of the Todo & Bill Management System as specified in architecture.md.

Task:
Implement the Frontend Authentication system with session persistence and route protection.

Requirements:
1. Auth Service & Hooks (`frontend/src/services/auth.service.ts`, `frontend/src/hooks/use-auth.ts` or `AuthContext`):
   - Functions for `login`, `register`, `logout`, and `getMe`.
   - Global AuthContext providing `user`, `isLoading`, `isAuthenticated`, and `logout`.
   - On initial app load, call `getMe` to check for an existing session cookie.
2. Auth Forms:
   - `src/app/(auth)/login/page.tsx`: Clean login form with email, password, validation with Zod + React Hook Form, error alerts, and submit loading state.
   - `src/app/(auth)/register/page.tsx`: Registration form with name, email, password, validation, and error feedback.
   - Redirect to `/dashboard` on successful authentication.
3. Route Protection:
   - Protect all `(dashboard)` routes: if not loading and unauthenticated, redirect to `/login`.
   - If authenticated user accesses `/login` or `/register`, redirect to `/dashboard`.
   - Root `/` page redirects to `/dashboard` if authenticated, otherwise `/login`.
4. Header Integration:
   - Display authenticated user's name and email in the dashboard header.
   - Implement functional Logout button that calls backend logout, clears state, and navigates to `/login`.

Deliverables:
- All authentication components, pages, service files, and route guards.
- Step-by-step verification instructions to test login, refresh persistence, logout, and unauthorized redirects.
```

#### ✅ Acceptance Criteria
- [ ] User can register and login; credentials persist across page reloads.
- [ ] Direct navigation to `/dashboard` while logged out redirects to `/login`.
- [ ] Logout invalidates the session and redirects to `/login`.

---

### Phase 10: Frontend Todo Management UI

#### 🎯 Goal
Build the complete Todo interface including Todo creation dialog, list/table view, status update switches, filtering by status/search, pagination, and delete confirmation.

#### 📝 Prompt for Phase 10
```markdown
We are working on Phase 10 of the Todo & Bill Management System as specified in architecture.md.

Task:
Build the end-to-end Todo management UI.

Requirements:
1. Todo Service (`frontend/src/services/todo.service.ts`):
   - API calls for getTodos (with filters), createTodo, updateTodo, updateStatus, deleteTodo.
2. UI Components (`src/components/todos/` and `src/app/(dashboard)/todos/page.tsx`):
   - Header with page title and "+ New Todo" button opening a create dialog.
   - Search input and status filter dropdown (`All`, `Pending`, `Ongoing`, `Done`).
   - Todo table/cards showing title, description, status badge, created date, and action menu.
   - Status badge allowing quick status change via dropdown or click.
   - Edit dialog to modify title and description.
   - Delete confirmation dialog.
   - Pagination controls.
   - Proper Loading (skeletons), Empty state, and Error state with retry.
3. User Feedback:
   - Use Sonner toasts for all create, update, and delete actions.

Deliverables:
- All components and page files.
- Manual test steps to verify all CRUD actions, filters, and real-time state updates.
```

#### ✅ Acceptance Criteria
- [ ] Todos can be created, edited, filtered, and deleted.
- [ ] Status updates reflect immediately in UI with toast feedback.
- [ ] Empty state shows when no todos exist.

---

### Phase 11: Frontend Office & Organization Management UI

#### 🎯 Goal
Build dedicated management interfaces for private Office and Organization options with create dialogs, inline renaming, and safe deletion confirmation showing in-use error messages.

#### 📝 Prompt for Phase 11
```markdown
We are working on Phase 11 of the Todo & Bill Management System as specified in architecture.md.

Task:
Implement management pages for dynamic Office and Organization options.

Requirements:
1. Services (`services/office.service.ts`, `services/organization.service.ts`):
   - Complete CRUD methods for both entities.
2. Pages:
   - `src/app/(dashboard)/offices/page.tsx`:
     - List all offices in a clean table with name, creation date, and action buttons.
     - "+ Add Office" button opening modal dialog.
     - Rename dialog with validation.
     - Delete action with confirmation modal.
     - Gracefully display backend error when office cannot be deleted due to existing bill references.
   - `src/app/(dashboard)/organizations/page.tsx`:
     - Same feature set and layout tailored for Organizations.
3. Form Validation:
   - Zod schema preventing empty or whitespace-only submissions.
   - Catch 409 duplicate errors from backend and display them directly on the modal input field.

Deliverables:
- Page and component files for both Offices and Organizations.
- Manual test steps verifying create, rename, duplicate error display, and delete checks.
```

#### ✅ Acceptance Criteria
- [ ] User can add, rename, and delete offices and organizations.
- [ ] Duplicate name submission displays clear inline error.
- [ ] Deletion of an in-use option displays the server-returned warning toast.

---

### Phase 12: Frontend Bill Management & Dynamic Selects

#### 🎯 Goal
Build the comprehensive Bill management UI, featuring dynamic Office/Organization dropdowns with inline "Add New" dialogs, status workflow controls, multi-filter search, and currency formatting.

#### 📝 Prompt for Phase 12
```markdown
We are working on Phase 12 of the Todo & Bill Management System as specified in architecture.md.

Task:
Build the complete Bill management UI with dynamic option creation and financial formatting.

Requirements:
1. Bill Service (`frontend/src/services/bill.service.ts`):
   - CRUD API integrations, status update, and filter query builder.
2. Bill Form Component (`src/components/bills/bill-form.tsx`):
   - Fields: Date picker, Office select, User Name, Description, Amount (BDT input), Organization select, Status dropdown, Comments.
   - Currency handling: User enters BDT (e.g. 1500.50); convert to integer poisha before submitting to API.
   - Dynamic Selects:
     - Office and Organization dropdowns populate from their respective GET APIs.
     - Each dropdown has an `+ Add New` option opening an inline modal.
     - Upon adding a new office/organization successfully, refresh dropdown options and auto-select the newly created item.
3. Pages:
   - `src/app/(dashboard)/bills/page.tsx`:
     - Table with columns: Date, User Name, Office, Organization, Description, Amount (BDT formatted), Status badge, Actions.
     - Filters: Status filter, Office filter, Organization filter, Date range picker, and text search.
     - Pagination controls.
     - Status quick-change action (`Note Initiate` -> `Bill Submit To Accounts` -> `Bill Paid`).
     - Delete confirmation.
   - `src/app/(dashboard)/bills/create/page.tsx`: Page wrapping the BillForm for creation.
   - `src/app/(dashboard)/bills/[id]/page.tsx`: Bill details view with edit capability.

Deliverables:
- Complete files for bill components, pages, and dynamic dropdown modals.
- Detailed walkthrough showing bill creation, inline office creation, and filter testing.
```

#### ✅ Acceptance Criteria
- [ ] Adding a new office from within the bill form automatically selects it without losing unsaved form fields.
- [ ] Amounts are formatted with BDT (৳) symbol and 2 decimal places.
- [ ] Status updates work directly from the bill list and detail view.
- [ ] Date, office, and status filters work together seamlessly.

---

### Phase 13: Frontend Dashboard UI & Financial Analytics

#### 🎯 Goal
Implement the main Dashboard page displaying statistical summary cards (total, paid, unpaid amounts, counts), status breakdowns, and recent activity widgets.

#### 📝 Prompt for Phase 13
```markdown
We are working on Phase 13 of the Todo & Bill Management System as specified in architecture.md.

Task:
Implement the Dashboard UI powered by the `/api/v1/dashboard/summary` endpoint.

Requirements:
1. Dashboard Service (`frontend/src/services/dashboard.service.ts`):
   - Fetch dashboard summary data.
2. Dashboard Page (`src/app/(dashboard)/dashboard/page.tsx`):
   - Financial Metric Cards:
     - Total Bill Amount (formatted in ৳ BDT).
     - Paid Amount (`Bill Paid` total).
     - Unpaid / Pending Amount (all non-paid bills).
     - Total Bill Count.
   - Todo Metric Cards:
     - Total Todos, Pending, Ongoing, Done counters with color-coded badges.
   - Bill Status Breakdown:
     - Visual breakdown showing counts and monetary sums for:
       1. `Note Initiate`
       2. `Bill Submit To Accounts`
       3. `Bill Paid`
   - Recent Activity:
     - Recent 5 bills with date, user name, and amount.
     - Recent 5 todos with status badges.
   - Quick action shortcuts: "Create Bill", "Add Todo".
3. Loading State:
   - Skeleton card loaders during initial API fetch.

Deliverables:
- Dashboard page and widget components.
- Verification steps confirming numbers match database records for the logged-in user.
```

#### ✅ Acceptance Criteria
- [ ] Financial metrics accurately reflect the user's bills.
- [ ] Paid vs Unpaid totals add up exactly to the Total Bill Amount.
- [ ] Quick actions route directly to their respective forms.

---

### Phase 14: End-to-End Testing, Security Review & Production Deployment

#### 🎯 Goal
Execute the testing checklist, conduct multi-user isolation verification, implement rate-limiting, and prepare production deployment configurations.

#### 📝 Prompt for Phase 14
```markdown
We are working on Phase 14 of the Todo & Bill Management System as specified in architecture.md.

Task:
Perform end-to-end verification, multi-user isolation tests, security hardening, and deployment configuration.

Requirements:
1. Security & Isolation Verification:
   - Create automated test or manual verification script with two users (User A and User B):
     - Ensure User A cannot view, edit, or delete User B's todos, offices, organizations, or bills.
     - Ensure User A cannot attach User B's office/org ID to their bill.
     - Confirm that deleting an office used in a bill fails with a user-friendly error.
2. Production Hardening:
   - Configure helmet and rate-limiter on backend for production mode.
   - Verify CORS origin and credentials settings for production deployment domains.
   - Check that `secure: true` is set for cookies when `NODE_ENV === 'production'`.
   - Ensure no stack traces or internal errors leak to client responses.
3. Build & Deployment Readiness:
   - Run `npm run build` on both backend and frontend and resolve any TypeScript or lint errors.
   - Provide production environment variable checklist (`.env.production.example`).
   - Provide step-by-step instructions for deploying backend (e.g. Render / Railway / VPS) and frontend (e.g. Vercel).

Deliverables:
- Automated test script or manual checklist execution log.
- Deployment config files and production launch instructions.
```

#### ✅ Acceptance Criteria
- [ ] Full test checklist in Section 13 of `architecture.md` passes.
- [ ] Both frontend and backend compile without TypeScript or ESLint errors.
- [ ] Data isolation across multiple user accounts is 100% verified.

---

## 📌 Quick Phase Tracking Checklist

| Phase | Description | Status |
| :--- | :--- | :---: |
| **01** | Repository & Project Setup | ✅ Completed |
| **02** | Backend Foundation, MongoDB & Error Handling | ✅ Completed |
| **03** | User Model & Authentication (HTTP-Only Cookie) | ✅ Completed |
| **04** | Todo Backend Module (CRUD + Ownership) | ✅ Completed |
| **05** | Office Backend Module (Unique Normalization + Protected Delete) | ✅ Completed |
| **06** | Organization Backend Module | ✅ Completed |
| **07** | Bill Backend Module & Dashboard Analytics | ✅ Completed |
| **08** | Frontend Foundation, shadcn/ui & Axios Client | ✅ Completed |
| **09** | Frontend Authentication & Route Protection | ✅ Completed |
| **10** | Frontend Todo Management UI | ✅ Completed |
| **11** | Frontend Office & Organization UI | ✅ Completed |
| **12** | Frontend Bill UI & Dynamic Modals | ✅ Completed |
| **13** | Frontend Dashboard UI & Metric Cards | ✅ Completed |
| **14** | Testing, Security Hardening & Deployment | ✅ Completed |

