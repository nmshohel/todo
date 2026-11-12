# Implementation Guide & Master Prompt Suite for React Native Mobile App

This document provides a comprehensive, step-by-step master prompt suite to develop the native mobile application for the **Todo & Bill Management System** using **React Native (Expo + TypeScript + Expo Router)**.

It is strictly aligned with [`architecture.md`](./architecture.md) and the existing backend API.

---

## 📋 How to Use This Prompt Guide

1. **Sequential Execution**: Execute one phase at a time. Never prompt the AI to build multiple phases in a single turn.
2. **Verify Acceptance Criteria**: Verify each phase's acceptance checklist (run `npm run lint` or test on device/simulator) before advancing to the next phase.
3. **Save Progress Regularly**: Commit to Git after each phase successfully passes verification.
4. **Network & Device Awareness**: When testing on physical devices or Android/iOS emulators, configure the correct API base URL (`http://<YOUR_LAN_IP>:5000/api/v1` for physical device, `http://10.0.2.2:5000/api/v1` for Android Emulator, or `http://localhost:5000/api/v1` for iOS simulator).
5. **Security & Financial Rules**:
   - Always store and transmit JWT tokens securely using `expo-secure-store` or `@react-native-async-storage/async-storage` and attach them via `Authorization: Bearer <token>`.
   - Never use floating-point math for BDT currency totals. Always convert between integer poisha (`amountPaisa`) and BDT (৳) using the standard utility helpers.
   - Workflow statuses must strictly match:
     1. `'Note Not Given'`
     2. `'Note Initiate'`
     3. `'Bill Submit To Accounts'`
     4. `'Bill Paid'`

---

## 🤖 Global System Directive (Include in custom instructions or system prompt)

```markdown
You are a Principal Mobile Engineer specializing in React Native, Expo, and TypeScript.
You are building the official mobile app for the Todo & Bill Management System based strictly on architecture.md.

Core Engineering Principles:
1. Architecture First: Adhere strictly to the defined API endpoints, data models, and workflow statuses.
2. Mobile Ergonomics: Prioritize smooth touch feedback, safe area insets (react-native-safe-area-context), keyboard avoidance (KeyboardAvoidingView), pull-to-refresh, and clean error messages.
3. Multi-Tenant Security: Send the user's JWT token in the Authorization header (`Bearer <token>`) on all protected requests. Handle 401 Unauthorized by clearing session state and redirecting to the login screen.
4. Financial Precision: Represent monetary amounts as integer poisha (`amountPaisa`). Convert to/from BDT (৳) only at UI boundaries.
5. Exact Code: Provide complete, runnable code files with exact paths. Never omit imports or leave placeholders like `// TODO: implement later`.
```

---

## 📱 Mobile Architecture & Directory Structure

```text
mobile-app/
├── assets/
├── src/
│   ├── app/                         # Expo Router App Navigation
│   │   ├── (auth)/
│   │   │   ├── _layout.tsx
│   │   │   ├── login.tsx
│   │   │   └── register.tsx
│   │   ├── (tabs)/                  # Main Bottom Tab Navigation
│   │   │   ├── _layout.tsx
│   │   │   ├── index.tsx            # Dashboard Overview
│   │   │   ├── bills.tsx            # Bills List & Filters
│   │   │   ├── todos.tsx            # Todos List & Quick Status
│   │   │   └── more.tsx             # Profile, Offices, Orgs, Logout
│   │   ├── bills/
│   │   │   ├── create.tsx           # Create Bill Screen
│   │   │   └── [id].tsx             # Edit Bill Screen
│   │   ├── offices.tsx              # Offices Management Screen
│   │   ├── organizations.tsx        # Organizations Management Screen
│   │   ├── _layout.tsx              # Root Stack Layout & Auth Provider
│   │   └── +not-found.tsx
│   ├── components/
│   │   ├── common/                  # Button, Input, Card, Badge, Modal
│   │   ├── bills/                   # BillCard, QuickStatusModal, OfficeOrgPickerModal
│   │   ├── todos/                   # TodoCard, TodoFormModal
│   │   └── dashboard/               # MetricCard, PipelineCard, RecentList
│   ├── context/
│   │   └── auth-context.tsx         # JWT Auth State, Login, Register, Logout
│   ├── services/
│   │   ├── api-client.ts            # Axios instance with Bearer interceptor
│   │   ├── auth.service.ts
│   │   ├── bill.service.ts
│   │   ├── todo.service.ts
│   │   ├── office.service.ts
│   │   ├── organization.service.ts
│   │   └── dashboard.service.ts
│   ├── types/
│   │   └── index.ts                 # TypeScript interfaces mirroring backend
│   └── utils/
│       ├── currency.ts              # formatBDT, paisaToBdt, bdtToPaisa
│       ├── date.ts                  # formatDate helper
│       └── storage.ts               # Secure token storage helper
├── app.json
├── package.json
└── tsconfig.json
```

---

## 🚀 Phase-by-Phase Prompt Execution Suite

---

### Phase M-01: Mobile Project Setup, Dependencies & Environment Config

#### 🎯 Goal
Configure the Expo React Native project with required dependencies (Axios, Safe Area Context, SecureStore/AsyncStorage, Vector Icons, DateTimePicker) and set up the dynamic backend API base URL configuration.

#### 📝 Prompt for Phase M-01
```markdown
We are starting Phase M-01 of the React Native Mobile App for the Todo & Bill Management System as specified in architecture.md.

Task:
Setup project dependencies and configure the environment and API base URL for mobile communication.

Requirements:
1. Dependencies:
   - Ensure the following dependencies are installed in `mobile-app`:
     - `axios`
     - `@react-native-async-storage/async-storage` (or `expo-secure-store`)
     - `lucide-react-native` and `react-native-svg` (or `@expo/vector-icons`)
     - `@react-native-community/datetimepicker`
   - Verify TypeScript configuration in `tsconfig.json` with strict mode and `@/*` path alias mapping to `./src/*`.
2. Environment Configuration:
   - Create `src/constants/config.ts`:
     - Allow specifying the API URL via `process.env.EXPO_PUBLIC_API_URL`.
     - Provide smart fallback logic for local development:
       - Android Emulator: `http://10.0.2.2:5000/api/v1`
       - iOS Simulator: `http://localhost:5000/api/v1`
       - Physical Device: `http://<YOUR_LAN_IP>:5000/api/v1`
     - Export `API_BASE_URL` and a utility to inspect current network settings.
3. Verification Health Screen:
   - Create a temporary health check component on the initial screen to ping `GET /api/v1/health` and display backend status (`Server is healthy`, MongoDB connection).

Deliverables:
- Exact code for `src/constants/config.ts`.
- Updated `tsconfig.json` (if alias needs configuring).
- Instructions to run and verify the mobile app with Expo (`npx expo start`).
```

#### ✅ Acceptance Criteria
- [ ] Mobile app boots cleanly in Expo without bundler errors.
- [ ] Ping to `GET /api/v1/health` returns status 200 with server health data.

---

### Phase M-02: Types, Storage Helper & Secure API Client

#### 🎯 Goal
Define TypeScript models mirroring the backend contracts, build the secure token storage adapter, and configure Axios with request/response interceptors.

#### 📝 Prompt for Phase M-02
```markdown
We are starting Phase M-02 of the React Native Mobile App for the Todo & Bill Management System.

Task:
Build the core TypeScript interfaces, token storage helper, currency conversion utilities, and Axios API client.

Requirements:
1. TypeScript Types (`src/types/index.ts`):
   - Define exact types:
     - `User`: `_id`, `name`, `email`, `createdAt`, `updatedAt`
     - `TodoStatus`: `'Pending' | 'Ongoing' | 'Done'`
     - `Todo`: `_id`, `title`, `description?`, `status`, `createdBy`, `createdAt`, `updatedAt`
     - `Office`: `_id`, `name`, `normalizedName`, `createdBy`, `createdAt`, `updatedAt`
     - `Organization`: `_id`, `name`, `normalizedName`, `createdBy`, `createdAt`, `updatedAt`
     - `BillStatus`: `'Note Not Given' | 'Note Initiate' | 'Bill Submit To Accounts' | 'Bill Paid'`
     - `Bill`: `_id`, `date`, `office: Office`, `userName`, `description`, `amountPaisa`, `organization: Organization`, `status: BillStatus`, `comments?`, `createdBy`, `createdAt`, `updatedAt`
     - `DashboardSummary`: financial metrics and workflow breakdown.
     - `ApiResponse<T>`: `{ success: boolean; message: string; data?: T; errors?: any[] }`
2. Currency & Date Helpers (`src/utils/currency.ts` & `src/utils/date.ts`):
   - `paisaToBdt(amountPaisa: number): number`
   - `bdtToPaisa(amountBdt: number): number`
   - `formatBDT(amountPaisa: number): string` (formats as `৳12,500.00`)
   - `formatDate(dateString: string | Date): string`
3. Secure Token Storage (`src/utils/storage.ts`):
   - Asynchronous methods: `getToken()`, `setToken(token: string)`, `removeToken()`.
4. Axios Client (`src/services/api-client.ts`):
   - Axios instance with `baseURL: API_BASE_URL`, `timeout: 15000`.
   - Request Interceptor: Reads token from storage; if present, sets `Authorization: Bearer <token>`.
   - Response Interceptor: Extracts error messages cleanly; triggers session expiration callback on 401.

Deliverables:
- Complete files: `src/types/index.ts`, `src/utils/currency.ts`, `src/utils/date.ts`, `src/utils/storage.ts`, `src/services/api-client.ts`.
```

#### ✅ Acceptance Criteria
- [ ] TypeScript compiles cleanly with zero `any` leaks.
- [ ] `formatBDT(12550)` produces `৳125.50`.
- [ ] Request interceptor reliably injects `Authorization: Bearer <token>` on outbound requests.

---

### Phase M-03: Mobile Authentication (AuthContext, Login & Register)

#### 🎯 Goal
Implement user authentication in React Native: AuthContext, persistent login state check on app launch, Login screen, and Register screen.

#### 📝 Prompt for Phase M-03
```markdown
We are working on Phase M-03 of the React Native Mobile App for the Todo & Bill Management System.

Task:
Implement the complete mobile authentication flow: AuthContext, splash/bootstrap authentication check, Login screen, and Register screen.

Requirements:
1. Auth Service (`src/services/auth.service.ts`):
   - `login(data: LoginPayload)`: POST `/auth/login`
   - `register(data: RegisterPayload)`: POST `/auth/register`
   - `logout()`: POST `/auth/logout`
   - `getMe()`: GET `/auth/me`
2. Auth Context (`src/context/auth-context.tsx`):
   - State: `user: User | null`, `token: string | null`, `isLoading: boolean`, `isAuthenticated: boolean`.
   - On app launch, read token from storage and call `getMe()`. If valid, restore user session; otherwise clear token.
   - Expose `login()`, `register()`, and `logout()` functions.
3. Screens (`src/app/(auth)/login.tsx` & `src/app/(auth)/register.tsx`):
   - Modern, clean mobile cards with logo/brand header.
   - Form inputs with validation (Email, Password, Name).
   - Show loading indicator during API calls.
   - Display clear error messages on failure.
   - Navigation links to switch between Login and Register.
   - KeyboardAvoidingView and dismiss-on-touch background.
4. Route Guarding (`src/app/_layout.tsx`):
   - If not authenticated and not loading, automatically route to `/(auth)/login`.
   - If authenticated, automatically route to `/(tabs)`.

Deliverables:
- `src/services/auth.service.ts`
- `src/context/auth-context.tsx`
- `src/app/(auth)/login.tsx`
- `src/app/(auth)/register.tsx`
- `src/app/(auth)/_layout.tsx`
- Updated root `src/app/_layout.tsx` with AuthProvider.
```

#### ✅ Acceptance Criteria
- [ ] User can register a new account from the mobile app.
- [ ] User can log in; token is saved and app navigates to main tabs.
- [ ] App restart preserves authenticated session without re-prompting login.
- [ ] Invalid credentials show an in-app error alert.

---

### Phase M-04: Navigation Architecture & Bottom Tabs

#### 🎯 Goal
Build the primary mobile navigation hierarchy using Expo Router bottom tabs (`/(tabs)`): Dashboard, Bills, Todos, and More/Settings.

#### 📝 Prompt for Phase M-04
```markdown
We are working on Phase M-04 of the React Native Mobile App for the Todo & Bill Management System.

Task:
Build the main bottom tab navigation layout and screen shells with safe area handling and icons.

Requirements:
1. Bottom Tab Bar Configuration (`src/app/(tabs)/_layout.tsx`):
   - Tabs:
     1. `index` (Dashboard): Icon `LayoutDashboard` or `PieChart`, label "Dashboard".
     2. `bills` (Bills): Icon `Receipt` or `FileText`, label "Bills".
     3. `todos` (Todos): Icon `CheckSquare` or `ListTodo`, label "Todos".
     4. `more` (More/Settings): Icon `Menu` or `Settings`, label "More".
   - Styling:
     - Active tint color: `#2563eb` (primary blue).
     - Inactive tint color: `#64748b` (slate-500).
     - Safe area padding for Android and iOS bottom bars.
2. Screen Shells:
   - `src/app/(tabs)/index.tsx`: Placeholder for Dashboard with top header.
   - `src/app/(tabs)/bills.tsx`: Placeholder for Bills with top header and "New Bill" button.
   - `src/app/(tabs)/todos.tsx`: Placeholder for Todos with top header and "New Todo" button.
   - `src/app/(tabs)/more.tsx`: Menu screen listing:
     - User profile card (Name, Email).
     - Link to Offices Management (`/offices`).
     - Link to Organizations Management (`/organizations`).
     - Logout button with confirmation alert.

Deliverables:
- Complete `src/app/(tabs)/_layout.tsx` and all four tab screen shells.
- Navigation routes configured cleanly in Expo Router.
```

#### ✅ Acceptance Criteria
- [ ] Bottom tabs switch smoothly between Dashboard, Bills, Todos, and More.
- [ ] Icons and active tab highlights render properly.
- [ ] Logout button from the More tab clears storage and redirects to Login.

---

### Phase M-05: Mobile Dashboard Screen

#### 🎯 Goal
Implement the mobile Dashboard screen with financial metric cards, workflow pipeline status cards, recent bills/todos, and pull-to-refresh.

#### 📝 Prompt for Phase M-05
```markdown
We are working on Phase M-05 of the React Native Mobile App for the Todo & Bill Management System.

Task:
Build the mobile Dashboard screen fetching live statistics from `GET /api/v1/dashboard/summary`.

Requirements:
1. Dashboard Service (`src/services/dashboard.service.ts`):
   - `getSummary()`: Calls `GET /dashboard/summary`.
2. Dashboard Screen (`src/app/(tabs)/index.tsx`):
   - Financial Summary Cards (horizontal scroll or clean 2-column grid):
     - **Total Bills Amount**: bold formatted BDT (`৳...`).
     - **Total Paid Amount**: green accent, formatted BDT.
     - **Total Unpaid Amount**: amber/rose accent, formatted BDT.
     - **Total Bills Count** & **Active Tasks Count**.
   - Bill Workflow Pipeline Breakdown (vertical card stack):
     1. `1. Note Not Given` (neutral/slate badge, formatted BDT total & count)
     2. `2. Note Initiate` (amber badge, formatted BDT total & count)
     3. `3. Bill Submit To Accounts` (blue badge, formatted BDT total & count)
     4. `4. Bill Paid` (green badge, formatted BDT total & count)
   - Recent Bills & Recent Todos preview lists with quick navigation.
   - Features:
     - Pull-to-refresh (`RefreshControl`).
     - Loading skeleton or spinner.
     - Error state with retry button.

Deliverables:
- `src/services/dashboard.service.ts`
- Metric card and pipeline UI components.
- Complete `src/app/(tabs)/index.tsx`.
```

#### ✅ Acceptance Criteria
- [ ] Dashboard displays accurate live BDT totals from backend aggregation.
- [ ] Workflow pipeline displays all 4 stages including 'Note Not Given'.
- [ ] Pull-to-refresh updates figures seamlessly.

---

### Phase M-06: Mobile Todos Management

#### 🎯 Goal
Implement full Todo task management: task list, search bar, status filter, quick status update action, create/edit modal, and delete confirmation.

#### 📝 Prompt for Phase M-06
```markdown
We are working on Phase M-06 of the React Native Mobile App for the Todo & Bill Management System.

Task:
Build the mobile Todos screen with full CRUD and quick status updates.

Requirements:
1. Todo Service (`src/services/todo.service.ts`):
   - `getTodos(params)`: GET `/todos` with optional `search` and `status` query params.
   - `createTodo(data)`: POST `/todos`
   - `updateTodo(id, data)`: PATCH `/todos/:id`
   - `updateTodoStatus(id, status)`: PATCH `/todos/:id/status`
   - `deleteTodo(id)`: DELETE `/todos/:id`
2. Todos Screen (`src/app/(tabs)/todos.tsx`):
   - Header with search input (debounced 300ms) and status filter chips (`All`, `Pending`, `Ongoing`, `Done`).
   - FlatList rendering todo cards:
     - Title (strikethrough when `Done`).
     - Description snippet.
     - Status badge (tappable to quickly cycle or select new status).
     - Created date.
     - Edit & Delete buttons.
   - Create / Edit Todo Modal:
     - Input fields: Title (required), Description (optional), Status picker.
     - Form validation and submit button with loader.
   - Delete confirmation dialog.
   - Pull-to-refresh and empty list placeholder.

Deliverables:
- `src/services/todo.service.ts`
- Todo item card and modal components.
- Complete `src/app/(tabs)/todos.tsx`.
```

#### ✅ Acceptance Criteria
- [ ] User can create, edit, view, and delete todos on mobile.
- [ ] Quick status changer immediately updates todo status and visual badge.
- [ ] Search filter filters list dynamically.

---

### Phase M-07: Dynamic Office & Organization Management

#### 🎯 Goal
Implement CRUD screens for dynamic Offices and Organizations with duplicate-name prevention and delete-protection error handling.

#### 📝 Prompt for Phase M-07
```markdown
We are working on Phase M-07 of the React Native Mobile App for the Todo & Bill Management System.

Task:
Build mobile management screens for Offices and Organizations.

Requirements:
1. Services (`src/services/office.service.ts` & `src/services/organization.service.ts`):
   - Complete CRUD methods for Offices and Organizations.
2. Screens (`src/app/offices.tsx` & `src/app/organizations.tsx`):
   - List all user-owned offices/organizations with search bar.
   - Add new office/organization modal dialog.
   - Edit/rename office/organization modal dialog.
   - Delete confirmation with error feedback:
     - If the backend returns a 400 error indicating the office/organization is referenced by existing bills, show a clear alert explaining that the item cannot be deleted while attached to bills.
   - Pull-to-refresh and empty states.
   - Back button in header to return to the More tab.

Deliverables:
- `src/services/office.service.ts` and `src/services/organization.service.ts`
- `src/app/offices.tsx`
- `src/app/organizations.tsx`
```

#### ✅ Acceptance Criteria
- [ ] User can add, rename, and delete offices and organizations.
- [ ] Duplicate names return friendly validation errors.
- [ ] Attempting to delete an in-use office/organization displays the delete-protection alert.

---

### Phase M-08: Mobile Bill List & Filtering Screen

#### 🎯 Goal
Implement the mobile Bill list screen featuring search, multi-filter dropdowns/bottom sheets (Status, Office, Organization), quick workflow status updates, and delete confirmation.

#### 📝 Prompt for Phase M-08
```markdown
We are working on Phase M-08 of the React Native Mobile App for the Todo & Bill Management System.

Task:
Build the mobile Bills listing screen with advanced filtering and quick status changes.

Requirements:
1. Bill Service (`src/services/bill.service.ts`):
   - `getBills(params)`: GET `/bills` (with `search`, `status`, `office`, `organization`, `page`, `limit`).
   - `updateBillStatus(id, status)`: PATCH `/bills/:id/status`.
   - `deleteBill(id)`: DELETE `/bills/:id`.
2. Bills Screen (`src/app/(tabs)/bills.tsx`):
   - Header with "New Bill" button linking to `/bills/create`.
   - Search input and filter modal/bottom sheet:
     - Workflow status filter (`All`, `Note Not Given`, `Note Initiate`, `Bill Submit To Accounts`, `Bill Paid`).
     - Office filter dropdown.
     - Organization filter dropdown.
   - FlatList rendering Bill Cards:
     - Date & quick workflow status badge (tapping opens status selection sheet).
     - Associate user name (`bill.userName`) & prominent bold BDT amount (`formatBDT(bill.amountPaisa)`).
     - Office and Organization chips with icons.
     - Description text.
     - Edit button (navigates to `/bills/[id]`) and Delete button (confirmation modal).
   - Pull-to-refresh and empty state.

Deliverables:
- `src/services/bill.service.ts`
- Bill card component and status picker modal.
- Complete `src/app/(tabs)/bills.tsx`.
```

#### ✅ Acceptance Criteria
- [ ] All bills display with accurate BDT currency formatting.
- [ ] Quick status modal allows changing status directly from the list.
- [ ] Filters for status, office, and organization update the list accurately.

---

### Phase M-09: Mobile Bill Create & Edit Screens

#### 🎯 Goal
Implement mobile Bill Create (`/bills/create`) and Edit (`/bills/[id]`) screens with date picker, dynamic Office/Organization selectors, and inline "Quick Add" modals.

#### 📝 Prompt for Phase M-09
```markdown
We are working on Phase M-09 of the React Native Mobile App for the Todo & Bill Management System.

Task:
Build the Create and Edit Bill mobile screens with dynamic option selection and inline creation.

Requirements:
1. Form Fields:
   - Bill Date (using `@react-native-community/datetimepicker` or formatted date picker).
   - User Name (associate person name, required).
   - Office Selector (dynamic picker):
     - Displays list of user offices.
     - Includes `+ Add New Office` button that opens an inline modal, creates the office, and auto-selects it.
   - Organization Selector (dynamic picker):
     - Displays list of user organizations.
     - Includes `+ Add New Organization` button that opens an inline modal, creates the organization, and auto-selects it.
   - Description (required).
   - Amount in BDT (numeric input; convert to poisha before submitting via `bdtToPaisa`).
   - Status (picker with `Note Not Given`, `Note Initiate`, `Bill Submit To Accounts`, `Bill Paid`).
   - Comments (optional multiline input).
2. Screens:
   - `src/app/bills/create.tsx`: Creates a new bill and returns to bills list on success.
   - `src/app/bills/[id].tsx`: Loads existing bill by ID, pre-populates form, updates bill, and returns on success.
3. Ergonomics:
   - ScrollView with KeyboardAvoidingView.
   - Loading indicator while saving.
   - Form validation error alerts.

Deliverables:
- Dynamic Office/Org picker component with inline Add dialog.
- `src/app/bills/create.tsx`
- `src/app/bills/[id].tsx`
```

#### ✅ Acceptance Criteria
- [ ] Creating a bill saves the exact poisha amount on backend.
- [ ] Inline "Add Office" and "Add Organization" dialogs create and immediately select the new option.
- [ ] Editing an existing bill loads all values accurately and saves changes.

---

### Phase M-10: Mobile Polish, Toast Alerts & End-to-End Verification

#### 🎯 Goal
Polish the mobile app UX with toast notifications, error handling, offline/network alerts, and run the master verification checklist.

#### 📝 Prompt for Phase M-10
```markdown
We are working on Phase M-10 of the React Native Mobile App for the Todo & Bill Management System.

Task:
Perform final UX polish, toast notifications, error handling, and end-to-end verification.

Requirements:
1. Toast / In-App Notifications:
   - Integrate a lightweight mobile toast or alert banner for success and error messages (e.g. `react-native-toast-message` or custom animated banner).
2. Network Resilience:
   - Handle connection timeouts and server unreachable states with friendly retry alerts.
3. Master Verification Test Plan:
   - Test 1: Register new user -> verify redirect to Dashboard.
   - Test 2: Add 2 offices and 2 organizations.
   - Test 3: Create bill with inline "Add Office" -> verify auto-select.
   - Test 4: Verify bill amount in BDT on Dashboard and Bills list.
   - Test 5: Update bill workflow status through all 4 stages:
     `Note Not Given` -> `Note Initiate` -> `Bill Submit To Accounts` -> `Bill Paid`.
   - Test 6: Verify Dashboard pipeline metrics update accordingly.
   - Test 7: Attempt to delete an office referenced by a bill -> verify 400 error alert.
   - Test 8: Create and complete Todos -> verify strike-through and count.
   - Test 9: Logout and verify all secure storage is wiped.

Deliverables:
- Notification integration files.
- Completed verification checklist report.
```

#### ✅ Acceptance Criteria
- [ ] All 9 verification tests pass with 100% success rate on device/simulator.
- [ ] Zero TypeScript or runtime warnings.

