# Todo & Bill Management System --- Architecture

> **Purpose:** This document is the single source of truth for building
> the application step by step with an AI coding assistant. Follow the
> phases in order. Do not generate the entire application in one prompt.

## 1. Project Overview

Build a secure, multi-user Todo and Bill Management web application.

### Technology stack

  Layer           Technology
  --------------- --------------------------------------------------
  Frontend        Next.js (App Router), TypeScript
  Styling         Tailwind CSS, shadcn/ui
  Backend         Node.js, Express.js, TypeScript
  Database        MongoDB Atlas
  ODM             Mongoose
  API             REST, JSON
  Validation      Zod (shared rules may be mirrored on both sides)
  HTTP client     Axios
  Forms           React Hook Form + Zod
  Notifications   Sonner
  Icons           Lucide React

Use npm unless the project owner chooses another package manager. Keep
`frontend` and `backend` as separate applications in one Git repository.

## 2. Core Requirements

### 2.1 Todo management

A user can create, view, update, and delete their own todos.

Todo fields:

-   `title` --- required string.
-   `description` --- optional string.
-   `status` --- one of `Pending`, `Ongoing`, `Done`.
-   `createdBy` --- reference to the owning user.
-   `createdAt`, `updatedAt` --- timestamps.

### 2.2 Bill management

A user can create, view, update, and permanently delete their own bills.

Bill fields:

-   `date` --- required bill date.
-   `office` --- reference to an Office record.
-   `userName` --- required name of the person/user associated with the
    bill; this is bill data, not the login account.
-   `description` --- required or optional according to the final form
    validation decision; default recommendation: required.
-   `amount` --- required non-negative monetary amount in BDT.
-   `organization` --- reference to an Organization record.
-   `status` --- one of the bill workflow statuses below.
-   `comments` --- optional text.
-   `createdBy` --- reference to the authenticated owner.
-   `createdAt`, `updatedAt` --- timestamps.

Bill status values (store these exact values):

1.  `Note Not Given`
2.  `Note Initiate`
3.  `Bill Submit To Accounts`
4.  `Bill Paid`

The bill status can be changed from the bill list or bill details page.
There is no status-history feature in the current scope.

**Money handling:** Do not use floating-point arithmetic for financial
totals. Prefer storing `amount` as an integer number of poisha (e.g. Tk
125.50 = 12550 poisha), with a helper to convert to and from BDT for the
API/UI. If decimal display/storage is preferred, use MongoDB
`Decimal128` consistently. Do not mix the two approaches. The
recommended implementation in this project is integer poisha.

### 2.3 Dynamic Office and Organization options

`Office Name` and `Organization Name` are **dynamic select fields**, not
hardcoded enums and not arbitrary text fields in the Bill form.

-   Each user can add, list, rename, and delete their own Office
    options.
-   Each user can add, list, rename, and delete their own Organization
    options.
-   Bill create/edit forms load options from the API and show dropdowns.
-   Each dropdown has an `Add new` action that opens a dialog.
-   After an option is created successfully, refresh the options and
    automatically select the new option in the bill form.
-   Prevent duplicate names for the same user (case-insensitive after
    trimming/normalizing).
-   Do not allow deleting an Office or Organization that is referenced
    by one or more of that user's bills. Show a helpful error message
    instead.
-   Renaming an option updates the displayed name in all bills because
    bills store references to the option records.

**Ownership assumption:** Office and Organization options are private to
each account. They are not shared globally.

### 2.4 Dashboard

Dashboard information is scoped to the logged-in user and should
include:

-   Total todo count and counts by todo status.
-   Total bill count.
-   Total bill amount.
-   Total paid amount (`Bill Paid`).
-   Total unpaid amount (all bills not `Bill Paid`).
-   Amount/count grouped by bill workflow status.
-   Optional recent todos and recent bills.

All monetary values are displayed in BDT (৳).

### 2.5 Multi-user security

This is a multi-user application. Every user's todos, bills, offices,
and organizations must remain private.

-   Every protected API request must identify the authenticated user.
-   Every database read/update/delete must include an owner condition,
    such as `{ createdBy: req.user.id }`.
-   Never trust a `createdBy` value sent by the browser. Set it from the
    authenticated request.
-   When a bill references an Office or Organization, verify that each
    referenced record belongs to the current user.
-   Return `404` for records that do not exist or do not belong to the
    current user, to avoid exposing other users' records.

## 3. Scope and Non-Goals

### Included in the first release

-   User registration, login, logout, and current-user endpoint.
-   Protected routes and per-user data isolation.
-   Todo CRUD and status updates.
-   Office CRUD.
-   Organization CRUD.
-   Bill CRUD, filtering, pagination, and status updates.
-   Dashboard statistics.
-   Responsive desktop/mobile UI.
-   Basic validation, error handling, and tests.

### Not included unless added later

-   Shared office/organization master lists.
-   Bill approval permissions or role-based workflows.
-   Bill status audit/history.
-   Attachments, PDF generation, printing, email/SMS notifications.
-   Payment gateway integration.
-   Multi-currency support.
-   Admin panel or organization/team accounts.

Do not add these features during the initial build unless the owner
explicitly changes the scope.

## 4. Repository Structure

``` text
todo-bill-management/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.ts
│   │   │   └── env.ts
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.ts
│   │   │   ├── error.middleware.ts
│   │   │   ├── not-found.middleware.ts
│   │   │   └── validate.middleware.ts
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   │   ├── auth.model.ts
│   │   │   │   ├── auth.validation.ts
│   │   │   │   ├── auth.service.ts
│   │   │   │   ├── auth.controller.ts
│   │   │   │   └── auth.route.ts
│   │   │   ├── user/
│   │   │   ├── todo/
│   │   │   │   ├── todo.model.ts
│   │   │   │   ├── todo.validation.ts
│   │   │   │   ├── todo.service.ts
│   │   │   │   ├── todo.controller.ts
│   │   │   │   └── todo.route.ts
│   │   │   ├── office/
│   │   │   │   ├── office.model.ts
│   │   │   │   ├── office.validation.ts
│   │   │   │   ├── office.service.ts
│   │   │   │   ├── office.controller.ts
│   │   │   │   └── office.route.ts
│   │   │   ├── organization/
│   │   │   │   ├── organization.model.ts
│   │   │   │   ├── organization.validation.ts
│   │   │   │   ├── organization.service.ts
│   │   │   │   ├── organization.controller.ts
│   │   │   │   └── organization.route.ts
│   │   │   ├── bill/
│   │   │   │   ├── bill.model.ts
│   │   │   │   ├── bill.validation.ts
│   │   │   │   ├── bill.service.ts
│   │   │   │   ├── bill.controller.ts
│   │   │   │   └── bill.route.ts
│   │   │   └── dashboard/
│   │   │       ├── dashboard.service.ts
│   │   │       ├── dashboard.controller.ts
│   │   │       └── dashboard.route.ts
│   │   │   ├── utils/
│   │   │   │   ├── ApiError.ts
│   │   │   │   ├── asyncHandler.ts
│   │   │   │   └── response.ts
│   │   │   ├── app.ts
│   │   │   └── server.ts
│   │   ├── tests/
│   │   └── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/
│   │   │   │   ├── login/page.tsx
│   │   │   │   └── register/page.tsx
│   │   │   ├── (dashboard)/
│   │   │   │   ├── layout.tsx
│   │   │   │   ├── dashboard/page.tsx
│   │   │   │   ├── todos/page.tsx
│   │   │   │   ├── bills/page.tsx
│   │   │   │   ├── bills/create/page.tsx
│   │   │   │   ├── bills/[id]/page.tsx
│   │   │   │   ├── offices/page.tsx
│   │   │   │   └── organizations/page.tsx
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   ├── layout/
│   │   │   ├── todos/
│   │   │   ├── bills/
│   │   │   ├── offices/
│   │   │   └── organizations/
│   │   ├── hooks/
│   │   ├── lib/
│   │   │   ├── api-client.ts
│   │   │   └── utils.ts
│   │   ├── services/
│   │   │   ├── auth.service.ts
│   │   │   ├── todo.service.ts
│   │   │   ├── bill.service.ts
│   │   │   ├── office.service.ts
│   │   │   ├── organization.service.ts
│   │   │   └── dashboard.service.ts
│   │   ├── types/
│   │   └── validations/
│   ├── package.json
│   └── ...
├── .gitignore
└── README.md
```

Keep each module self-contained. The backend request flow should
generally be:

`Route → authentication/validation middleware → Controller → Service → Mongoose Model → MongoDB`

Controllers handle HTTP concerns. Services contain business logic and
database operations. Models define persistence. Do not put all logic in
route files or controllers.

## 5. Database Design

Use these MongoDB collections:

1.  `users`
2.  `todos`
3.  `offices`
4.  `organizations`
5.  `bills`

### 5.1 User

Suggested fields:

  Field            Type       Rules
  ---------------- ---------- -------------------------------
  `_id`            ObjectId   MongoDB primary key
  `name`           String     Required
  `email`          String     Required, lowercase, unique
  `passwordHash`   String     Required; never return in API
  `createdAt`      Date       Automatic
  `updatedAt`      Date       Automatic

Store only a secure password hash, never a plain-text password. Use a
maintained password-hashing library such as `bcrypt` or `argon2`.

### 5.2 Todo

  Field           Type                  Rules
  --------------- --------------------- -------------------------------------------------
  `title`         String                Required, trimmed
  `description`   String                Optional, default empty
  `status`        String                `Pending`, `Ongoing`, `Done`; default `Pending`
  `createdBy`     ObjectId ref `User`   Required
  timestamps      Date                  Mongoose timestamps

Suggested index: `{ createdBy: 1, createdAt: -1 }`.

### 5.3 Office

  -----------------------------------------------------------------------
  Field                   Type                    Rules
  ----------------------- ----------------------- -----------------------
  `name`                  String                  Required, trimmed

  `normalizedName`        String                  Lowercase normalized
                                                  value for duplicate
                                                  checking

  `createdBy`             ObjectId ref `User`     Required

  timestamps              Date                    Mongoose timestamps
  -----------------------------------------------------------------------

Unique index: `{ createdBy: 1, normalizedName: 1 }`.

### 5.4 Organization

Same ownership and uniqueness pattern as Office:

  Field              Type                  Rules
  ------------------ --------------------- ----------------------------
  `name`             String                Required, trimmed
  `normalizedName`   String                Lowercase normalized value
  `createdBy`        ObjectId ref `User`   Required
  timestamps         Date                  Mongoose timestamps

Unique index: `{ createdBy: 1, normalizedName: 1 }`.

### 5.5 Bill

  -----------------------------------------------------------------------
  Field                   Type                    Rules
  ----------------------- ----------------------- -----------------------
  `date`                  Date                    Required

  `office`                ObjectId ref `Office`   Required

  `userName`              String                  Required, trimmed

  `description`           String                  Required, trimmed
                                                  (unless product owner
                                                  changes this)

  `amountPaisa`           Number                  Required, integer,
                                                  minimum 0

  `organization`          ObjectId ref            Required
                          `Organization`          

  `status`                String                  One of the three bill
                                                  statuses; default
                                                  `Note Initiate`

  `comments`              String                  Optional

  `createdBy`             ObjectId ref `User`     Required

  timestamps              Date                    Mongoose timestamps
  -----------------------------------------------------------------------

Suggested indexes:

-   `{ createdBy: 1, date: -1 }`
-   `{ createdBy: 1, status: 1, date: -1 }`
-   `{ createdBy: 1, office: 1, date: -1 }`

Store the Office and Organization ObjectIds in a bill, not copied text
names. Populate the references when returning bills to the frontend.

### 5.6 Relationships

``` text
User
 ├── many Todos
 ├── many Offices
 ├── many Organizations
 └── many Bills

Bill
 ├── belongs to one User (createdBy)
 ├── references one Office
 └── references one Organization
```

When creating or updating a bill, validate that the selected Office and
Organization both belong to the current user. A valid ObjectId alone is
not sufficient.

## 6. Authentication and Authorization

Implement authentication before protected business modules.

Recommended first-release approach: **server-managed session using a
secure, HTTP-only cookie**, or a carefully implemented
JWT-in-HTTP-only-cookie approach. Choose one approach in the
Authentication phase and use it consistently. Do not store
authentication tokens in `localStorage`.

Security requirements:

-   Hash passwords with bcrypt or argon2.
-   Validate and normalize email addresses.
-   Use secure, HTTP-only, same-site cookies; enable `secure` in
    production.
-   Configure CORS for the exact frontend origin and
    `credentials: true`.
-   Protect all Todo, Bill, Office, Organization, and Dashboard
    endpoints.
-   Add rate limiting to login/register endpoints.
-   Do not expose `passwordHash` in responses.
-   Validate all incoming data with Zod.
-   Keep secrets in environment variables.
-   Use HTTPS in production.

If using cookie authentication, configure Axios with
`withCredentials: true` and ensure CORS/cookie settings are compatible
with the deployment domains.

## 7. REST API Design

Base URL: `/api/v1`

Return a consistent response shape:

``` json
{
  "success": true,
  "message": "Request successful",
  "data": {}
}
```

For errors:

``` json
{
  "success": false,
  "message": "A useful error message",
  "errors": []
}
```

### 7.1 Authentication

  Method   Endpoint           Purpose
  -------- ------------------ ---------------------
  POST     `/auth/register`   Create account
  POST     `/auth/login`      Sign in
  POST     `/auth/logout`     Sign out
  GET      `/auth/me`         Get current account

### 7.2 Todos

  Method   Endpoint              Purpose
  -------- --------------------- --------------------
  POST     `/todos`              Create todo
  GET      `/todos`              List own todos
  GET      `/todos/:id`          Get one own todo
  PATCH    `/todos/:id`          Update todo fields
  PATCH    `/todos/:id/status`   Update status
  DELETE   `/todos/:id`          Delete todo

Query parameters for `GET /todos`:

-   `status` --- optional status filter.
-   `search` --- optional title/description search.
-   `page` --- default `1`.
-   `limit` --- default `10`, enforce a sensible maximum.

### 7.3 Offices

  Method   Endpoint         Purpose
  -------- ---------------- -----------------------------
  POST     `/offices`       Add an Office
  GET      `/offices`       List current user's Offices
  PATCH    `/offices/:id`   Rename an Office
  DELETE   `/offices/:id`   Delete if unused by bills

### 7.4 Organizations

  Method   Endpoint               Purpose
  -------- ---------------------- -----------------------------------
  POST     `/organizations`       Add an Organization
  GET      `/organizations`       List current user's Organizations
  PATCH    `/organizations/:id`   Rename an Organization
  DELETE   `/organizations/:id`   Delete if unused by bills

### 7.5 Bills

  Method   Endpoint              Purpose
  -------- --------------------- -------------------------
  POST     `/bills`              Create bill
  GET      `/bills`              List own bills
  GET      `/bills/:id`          Get one own bill
  PATCH    `/bills/:id`          Update bill fields
  PATCH    `/bills/:id/status`   Change bill status
  DELETE   `/bills/:id`          Permanently delete bill
  GET      `/bills/stats`        Get bill summary

Query parameters for `GET /bills`:

-   `status` --- optional exact status.
-   `office` --- optional Office ObjectId.
-   `organization` --- optional Organization ObjectId.
-   `startDate`, `endDate` --- optional date range.
-   `search` --- optional search across suitable text fields such as
    `userName` and `description`.
-   `page` --- default `1`.
-   `limit` --- default `10`, enforce a maximum.

Return populated Office and Organization names in bill responses.
Validate filters and IDs.

### 7.6 Dashboard

  Method   Endpoint               Purpose
  -------- ---------------------- -----------------------------------------
  GET      `/dashboard/summary`   Current user's todo and bill statistics

All statistics must be calculated only from records owned by the
authenticated user.

## 8. Frontend Application Design

### Main pages

-   `/` --- redirect to dashboard when authenticated, otherwise login.
-   `/login`
-   `/register`
-   `/dashboard`
-   `/todos`
-   `/bills`
-   `/bills/create`
-   `/bills/[id]`
-   `/offices`
-   `/organizations`

### Shared layout

-   Sidebar navigation: Dashboard, Todos, Bills, Offices, Organizations.
-   Header: page title, current account menu, logout.
-   Main content area.
-   Responsive sidebar/navigation for small screens.

### Todo UI

-   Todo create/edit form.
-   Todo list/table.
-   Status badge.
-   Status filter and search.
-   Delete confirmation dialog.
-   Empty, loading, and error states.

### Bill UI

-   Bill create/edit form.
-   Bill table with date, office, user name, description, amount,
    organization, status, and actions.
-   Filters for status, office, organization, date range, and search.
-   Pagination.
-   Bill details page.
-   Status update control.
-   Delete confirmation dialog.
-   Amount formatting in BDT.

### Dynamic select interaction

For the Bill form:

1.  Fetch Offices and Organizations when the form loads.
2.  Render Office and Organization as searchable/select dropdowns if
    practical.
3.  Include `+ Add New Office` and `+ Add New Organization` actions.
4.  Open a dialog with a name input.
5.  Submit to the corresponding create endpoint.
6.  On success, refresh that options list and select the new record.
7.  Display duplicate-name and validation errors next to the dialog
    input.
8.  On edit, show the existing selected option.

Do not let the Bill form create arbitrary text values for Office or
Organization.

## 9. Validation Rules

Validate on both frontend and backend. Backend validation is
authoritative.

Suggested baseline:

-   Trim all user-entered strings.
-   Name/email fields cannot be empty.
-   Email must be valid and unique.
-   Password must meet a reasonable minimum length.
-   Todo title is required.
-   Todo status must match the enum exactly.
-   Bill date must be valid.
-   Bill amount must be a non-negative integer number of poisha.
-   Bill status must match the enum exactly.
-   Office and Organization IDs must be valid MongoDB ObjectIds and
    owned by the current user.
-   Pagination values must be positive and bounded.
-   Date filters must be valid; `startDate` must not be after `endDate`.
-   Reject unknown or immutable fields such as `createdBy`, `_id`, and
    timestamps from client update payloads.

## 10. Error Handling and Logging

-   Create a centralized `ApiError` class.
-   Use an async handler wrapper for async controllers.
-   Add a 404 handler for unknown routes.
-   Add a final error middleware.
-   Map validation, duplicate-key, cast/ObjectId, authentication, and
    authorization errors to appropriate HTTP status codes.
-   Never return stack traces or secrets in production responses.
-   Log useful server errors without logging passwords, tokens, or
    sensitive cookie values.

Suggested HTTP status codes:

  Code   Use
  ------ ---------------------------------------
  200    Successful read/update/delete
  201    Successfully created
  400    Invalid request/validation
  401    Not authenticated
  404    Record not found or not owned
  409    Duplicate option or resource conflict
  500    Unexpected server error

## 11. Environment Variables

Backend `.env.example`:

``` env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:3000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/<database>
SESSION_SECRET=replace_with_a_long_random_secret
```

Only include `SESSION_SECRET` if the chosen authentication/session
implementation requires it. Add any additional auth-specific variables
only when that approach is selected.

Frontend `.env.example` (or `.env.local.example`):

``` env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```

Never commit real `.env` or `.env.local` files. Never put database
credentials or server secrets in `NEXT_PUBLIC_` variables.

## 12. Development Phases --- Build in This Order

Complete and verify each phase before starting the next. Ask the AI
assistant to work on only one phase or one small task at a time.

### Phase 01 --- Repository and project setup

-   Create root folder and Git repository.
-   Initialize Express/TypeScript backend.
-   Initialize Next.js/TypeScript frontend.
-   Configure Tailwind and shadcn/ui.
-   Add environment example files and `.gitignore`.
-   Add backend health endpoint.
-   Confirm frontend and backend both run locally.

**Acceptance:** `GET /api/v1/health` returns success; Next.js opens at
`localhost:3000`.

### Phase 02 --- Backend foundation and MongoDB

-   Configure environment loading and validation.
-   Connect to MongoDB Atlas using Mongoose.
-   Add app middleware: JSON, Helmet, CORS.
-   Add API response helpers, `ApiError`, async handler, not-found and
    error middleware.
-   Organize module routing under `/api/v1`.
-   Add a database connection check and graceful server
    startup/shutdown.

**Acceptance:** Backend connects to Atlas and starts only after a
successful database connection. Health endpoint works.

### Phase 03 --- User model and authentication

-   Create User model and unique email index.
-   Implement registration and login validation.
-   Hash and verify passwords.
-   Implement the selected secure cookie/session strategy.
-   Add logout and current-user endpoint.
-   Add authentication middleware.
-   Test unauthenticated and authenticated requests.

**Acceptance:** User A can register/login/logout; protected endpoints
reject unauthenticated requests; password hash is never returned.

### Phase 04 --- Todo backend

-   Create Todo model and indexes.
-   Implement create/list/get/update/status-update/delete.
-   Add status/search filters and pagination.
-   Scope every operation to the authenticated owner.
-   Add API tests.

**Acceptance:** A user can manage their own todos; another user cannot
read or modify them.

### Phase 05 --- Office backend

-   Create Office model and compound unique index.
-   Implement create/list/rename/delete.
-   Normalize names and prevent case-insensitive duplicates per user.
-   Prevent deletion when referenced by one of the user's bills.
-   Add ownership checks and tests.

**Acceptance:** User can manage their own Offices; duplicates are
rejected; used Offices cannot be deleted.

### Phase 06 --- Organization backend

-   Implement the same functionality and protections as Phase 05 for
    Organizations.

**Acceptance:** User can manage their own Organizations; duplicates are
rejected; used Organizations cannot be deleted.

### Phase 07 --- Bill backend

-   Create Bill model, indexes, and validation.
-   Implement create/list/get/update/status-update/permanent-delete.
-   Verify Office and Organization ownership on create and update.
-   Populate Office and Organization names in responses.
-   Add filtering, date range, search, and pagination.
-   Implement bill statistics.
-   Add tests for cross-user access and invalid references.

**Acceptance:** Bills are fully manageable, filters work, totals are
correct, and no user can attach another user's Office/Organization.

### Phase 08 --- Frontend foundation and API client

-   Configure shadcn/ui components and global styles.
-   Create Axios API client using `NEXT_PUBLIC_API_URL`.
-   Configure credentials if cookie authentication is used.
-   Add typed API response and entity types.
-   Add shared loading/error/empty-state components.
-   Create the dashboard shell, sidebar, and header.

**Acceptance:** Frontend can call the backend health endpoint and shared
layout works on desktop/mobile.

### Phase 09 --- Authentication UI

-   Build login and registration forms.
-   Connect to auth services.
-   Load current user on app startup.
-   Protect dashboard routes and redirect unauthenticated users.
-   Implement logout.

**Acceptance:** Login/register/logout flow works and protected pages
behave correctly after refresh.

### Phase 10 --- Todo UI

-   Build Todo form, list/table, status badges, filters, and delete
    dialog.
-   Connect all actions to the API.
-   Add loading, validation, success, and error feedback.

**Acceptance:** Todo workflows work end to end.

### Phase 11 --- Office and Organization UI

-   Build Office and Organization management pages.
-   Build create/rename dialogs and delete confirmation.
-   Show API validation and in-use errors.

**Acceptance:** Users can manage their own options through the UI.

### Phase 12 --- Bill UI

-   Build Bill create/edit form and list/table.
-   Integrate dynamic Office and Organization selects with add-new
    dialogs.
-   Add filters, pagination, details, status update, and permanent
    delete.
-   Format dates and BDT amounts.
-   Ensure newly added options are selected automatically.

**Acceptance:** Complete bill workflow works end to end.

### Phase 13 --- Dashboard UI

-   Connect dashboard summary endpoint.
-   Show todo counts, bill counts, total amount, paid amount, unpaid
    amount, and status breakdown.
-   Add recent records if included in scope.

**Acceptance:** Dashboard totals match database records for the current
user.

### Phase 14 --- Testing, security review, and deployment

-   Test all CRUD flows and validation.
-   Test user isolation with at least two accounts.
-   Test cookie/CORS behavior in the production deployment environment.
-   Add rate limiting and production security configuration.
-   Deploy backend and frontend.
-   Configure production environment variables and MongoDB Atlas network
    access.
-   Verify logs, error pages, and responsive layouts.

**Acceptance:** Production deployment works over HTTPS, data is isolated
per user, and critical workflows pass.

## 13. Testing Checklist

At minimum, test these scenarios:

-   Register with a new email.
-   Reject duplicate email.
-   Reject invalid login.
-   Password hash is not present in API response.
-   Unauthenticated user cannot access protected endpoints.
-   User A cannot access User B's Todo, Bill, Office, or Organization.
-   Duplicate Office/Organization names are rejected for the same user,
    regardless of letter case.
-   Different users may use the same Office/Organization name.
-   A bill cannot reference another user's Office or Organization.
-   An Office/Organization referenced by a bill cannot be deleted.
-   Renaming an Office/Organization changes the populated name shown in
    existing bills.
-   Bill amount rejects negative or invalid values.
-   Bill totals and paid/unpaid totals are accurate.
-   Date/status/office/organization filters work together.
-   Pagination does not leak records from another user.
-   Deleting a bill is permanent and updates dashboard totals.

## 14. AI-Assisted Development Rules

Use this architecture document as the project specification.

For every phase, follow this workflow:

1.  **Read the relevant phase** and related sections of this file.
2.  Ask the AI to implement only the next small task.
3.  Require the AI to list the files it will create or modify before
    writing code.
4.  Ask for complete code with exact file paths, not partial snippets
    with missing imports.
5.  Ask the AI to explain any new dependency and provide the install
    command.
6.  Run the code locally.
7.  Share terminal errors or screenshots with the AI and fix them before
    proceeding.
8.  Test the phase acceptance criteria.
9.  Commit the working phase to Git.
10. Update this document if a deliberate architecture decision changes.

### Prompt template for each phase

Copy and adapt this prompt:

``` text
You are a senior full-stack TypeScript engineer.

Read the project's architecture.md carefully and follow it as the source of truth.

We are currently working on: [PHASE NUMBER AND NAME]
The task for this step is: [ONE SMALL TASK]

Rules:
1. Do not implement future phases.
2. First inspect the existing project structure and the files I provide.
3. Before coding, list the files you will create or modify and explain why.
4. Provide complete, runnable code with exact file paths.
5. Use TypeScript strict mode and follow the existing architecture.
6. Validate all API input on the backend.
7. Enforce authenticated-user ownership on every database operation.
8. Do not invent fields, endpoints, or dependencies that conflict with architecture.md.
9. Include install commands for any new dependencies.
10. Explain how I should run and test this step.
11. Do not overwrite existing working code unnecessarily.
12. If a requirement is ambiguous, ask me before making a major design decision.

At the end, provide:
- Files created/modified
- Commands to run
- Manual test steps
- Expected result
- Any remaining tasks in this phase
```

### Important AI coding rules

-   Never ask the AI to build the whole project in one response.
-   Do not skip acceptance criteria.
-   Do not paste secrets, database passwords, or session secrets into AI
    prompts.
-   Ask for tests when implementing backend business logic.
-   Keep API names and data types consistent between frontend and
    backend.
-   Do not change the database design casually; discuss migrations/data
    compatibility first.
-   If AI-generated code fails, fix the current phase before moving
    forward.

## 15. Definition of Done

The first release is complete when:

-   A user can register, log in, and log out.
-   A user can create, update, filter, and delete todos.
-   A user can manage their Office and Organization options.
-   A user can create, edit, filter, view, status-update, and
    permanently delete bills.
-   Bill forms use database-backed dynamic Office and Organization
    dropdowns.
-   Dashboard statistics are accurate.
-   User data is isolated and protected.
-   The application is responsive and deployed securely.
-   The testing checklist and all phase acceptance criteria pass.

------------------------------------------------------------------------

**Implementation principle:** Build a small, testable feature at a time.
Backend data rules and ownership checks come before frontend
convenience. Keep this file updated whenever a confirmed project
decision changes.
