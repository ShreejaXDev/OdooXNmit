# Dayflow HRMS - Backend API Documentation

Welcome to the backend API for **Dayflow Human Resource Management System**.

This document is created for frontend engineers integrating with the Dayflow REST API.

---

## 🚀 Quick Start for Frontend Developers

### Base URL
- **Local API Base**: `http://localhost:5000/api`
- **Interactive Swagger UI**: `http://localhost:5000/api/docs`
- **Health Check**: `http://localhost:5000/api/health`
- **Uploaded Assets**: `http://localhost:5000/uploads/...`

### Running the Backend
```bash
# 1. Install dependencies
npm install

# 2. Run Database Migrations & Seed Sample Data
npm run prisma:push
npm run seed

# 3. Start Development Server (with hot reloading on port 5000)
npm run dev
```

---

## 🔑 Pre-Seeded Test Credentials

| Role | Name | Email / Login ID | Password | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **👑 Admin / HR** | Sarah Jenkins | `admin@dayflow.com` | `Admin@123456` | Full HR/Admin permissions |
| **👤 Employee 1** | John Doe | `OIJO20230001` or `john.doe@dayflow.com` | `Password@123` | Senior Frontend Eng (Present) |
| **👤 Employee 2** | Jane Smith | `OIJA20230002` or `jane.smith@dayflow.com` | `Password@123` | Lead UI/UX (On Approved Leave) |
| **👤 Employee 3** | Michael Chen | `OIMI20240001` or `michael.chen@dayflow.com` | `Password@123` | Backend Architect |
| **👤 Employee 4** | Priya Patel | `OIPR20240002` or `priya.patel@dayflow.com` | `Password@123` | Marketing (Absent) |
| **👤 Employee 5** | Alex Morgan | `OIAL20240003` or `alex.morgan@dayflow.com` | `Password@123` | Finance Specialist |

---

## 🛡️ Authentication & Authorization

All protected routes require a Bearer token in the `Authorization` header:
```http
Authorization: Bearer <your_jwt_token>
```

### Standard Response Format
```json
// Success Response (HTTP 200 / 201)
{
  "success": true,
  "message": "Operation successful description",
  "data": { ... },
  "meta": { ... } // Optional (pagination, stats)
}

// Error Response (HTTP 400 / 401 / 403 / 404 / 422 / 500)
{
  "success": false,
  "message": "Error description",
  "errors": [ ... ] // Optional validation details
}
```

---

## 📋 API Endpoints Reference

### 1. Authentication (`/api/auth`)

#### `POST /api/auth/login`
Sign in with either **Email** or **Employee ID** (e.g. `OIJO20230001`).

- **Request Body**:
  ```json
  {
    "loginId": "admin@dayflow.com", // or "OIJO20230001"
    "password": "Admin@123456"
  }
  ```
- **Response `data`**:
  ```json
  {
    "token": "eyJhbGciOi...",
    "user": {
      "id": "cuid_user_id",
      "email": "john.doe@dayflow.com",
      "role": "EMPLOYEE", // "ADMIN" or "EMPLOYEE"
      "mustChangePassword": false
    },
    "employee": {
      "id": "cuid_emp_id",
      "employeeId": "OIJO20230001",
      "fullName": "John Doe",
      "department": "Engineering",
      "designation": "Senior Frontend Engineer",
      "avatarUrl": "https://...",
      "currentStatus": "PRESENT",
      "todayAttendance": {
        "checkInTime": "2026-08-22T09:15:00.000Z",
        "status": "PRESENT"
      }
    }
  }
  ```

#### `GET /api/auth/me`
Fetches logged-in user profile, roles, and today's attendance status. Requires Bearer Token.

#### `POST /api/auth/change-password`
Allows employees to change their system-generated temporary password upon initial login.
- **Request Body**:
  ```json
  {
    "currentPassword": "Temp@Password123",
    "newPassword": "MyNewSecurePassword#2026",
    "confirmPassword": "MyNewSecurePassword#2026"
  }
  ```

---

### 2. Employees Management (`/api/employees`)

#### `GET /api/employees` (Admin Only)
List all employees with search & filtering for cards or table views.
- **Query Params**:
  - `search`: Filter by name, email, or employeeId
  - `department`: Filter by department (e.g. `Engineering`, `Design`, `Marketing`)
  - `status`: `PRESENT`, `LEAVE`, `ABSENT`, or `All`
  - `page`: Page number (default `1`)
  - `limit`: Records per page (default `50`)

#### `POST /api/employees` (Admin Only)
Creates a new employee and **automatically generates the Employee ID & temporary initial password**.
- **Request Body**:
  ```json
  {
    "firstName": "Robert",
    "lastName": "Taylor",
    "email": "robert.taylor@dayflow.com",
    "phone": "+91 9876543299",
    "department": "Engineering",
    "designation": "DevOps Lead",
    "joiningDate": "2026-08-22",
    "baseWage": 80000
  }
  ```
- **Response `data`**:
  ```json
  {
    "employee": { ... },
    "credentials": {
      "employeeId": "OIRT20260001",
      "email": "robert.taylor@dayflow.com",
      "temporaryPassword": "Temp@k82Lm9",
      "note": "Share these credentials with the employee."
    }
  }
  ```

#### `GET /api/employees/:id`
Get full employee profile by Database ID or Employee ID (e.g. `/api/employees/OIJO20230001`).

#### `PUT /api/employees/:id`
- **Admin**: Can edit all fields (salary, department, designation, bank info, joining date, etc.).
- **Employee**: Can edit only permitted fields: `phone`, `bio`, `addressStreet`, `addressCity`, `addressState`, `addressZip`, `skills`, `certifications`, `emergencyContactName`, `emergencyContactPhone`.

#### `POST /api/employees/:id/avatar`
Uploads profile picture using `multipart/form-data` with field name `avatar`.

---

### 3. Attendance Management (`/api/attendance`)

#### `POST /api/attendance/check-in`
Marks today's attendance for the logged-in employee.
- Automatically prevents duplicate check-ins on the same day.
- Sets employee status to `PRESENT` (green dot).

#### `POST /api/attendance/check-out`
Marks check-out for today.
- Automatically calculates `workHours`, `workDurationFormatted` (e.g. `08:45`), and `extraHours` (overtime beyond 8.0h).

#### `GET /api/attendance/today`
Returns the real-time status of today's attendance for the logged-in employee:
```json
{
  "date": "2026-08-22",
  "isCheckedIn": true,
  "isCheckedOut": false,
  "checkInTime": "2026-08-22T09:15:00.000Z",
  "checkOutTime": null,
  "workDurationFormatted": "01:24",
  "status": "PRESENT"
}
```

#### `GET /api/attendance/my-history`
Returns personal attendance history and monthly summary KPIs:
- `daysPresent`
- `daysAbsent`
- `leaveDays`
- `halfDays`
- `totalWorkingDays` (22)
- `totalWorkHours`
- `totalExtraHours`

#### `GET /api/attendance/all` (Admin Only)
Returns attendance logs for all employees with filtering by `date`, `month`, `year`, `department`, `status`, and pagination.

---

### 4. Time Off / Leave Management (`/api/leaves`)

#### `POST /api/leaves`
Employee submits a leave request. Supports optional file attachment for sick leave certificates (`multipart/form-data` with field `attachment`).
- **Fields**:
  - `leaveType`: `"PAID_TIME_OFF"`, `"SICK_LEAVE"`, or `"UNPAID_LEAVE"`
  - `startDate`: `"2026-09-01"`
  - `endDate`: `"2026-09-03"`
  - `reason`: `"Personal family event"`

#### `GET /api/leaves/my-requests`
Returns all leave requests submitted by the logged-in employee with review status (`PENDING`, `APPROVED`, `REJECTED`) and admin comments.

#### `GET /api/leaves/balance`
Returns real-time leave balances:
```json
{
  "paidTimeOff": { "total": 18, "used": 2, "available": 16 },
  "sickTimeOff": { "total": 12, "used": 1, "available": 11 },
  "unpaidLeave": { "used": 0 }
}
```

#### `GET /api/leaves/all` (Admin Only)
List all employee leave requests with filters for `status` (`PENDING`, `APPROVED`, `REJECTED`) and `department`.

#### `POST /api/leaves/:id/approve` (Admin Only)
- Approves the request and records `adminComments`.
- **Automatic Attendance Sync**: Automatically marks all dates within the approved range as `LEAVE` in the attendance system!

#### `POST /api/leaves/:id/reject` (Admin Only)
Rejects the request with `adminComments` / rejection reason.

---

### 5. Payroll & Salary Management (`/api/payroll`)

#### `GET /api/payroll/my-salary` (Employee - Read Only)
Returns the employee's configured salary structure and itemized breakdown of earnings and deductions.

#### `GET /api/payroll/all` (Admin Only)
Overview of all employees' gross, net, CTC, and base wages, with total monthly payroll outlay.

#### `GET /api/payroll/employee/:id` (Admin Only)
Detailed salary configuration for a specific employee.

#### `PUT /api/payroll/employee/:id` (Admin Only)
Configure base wage and custom component formulas:
```json
{
  "baseWage": 80000,
  "components": [
    { "name": "Basic Salary", "type": "EARNING", "calculationType": "PERCENTAGE", "calculationBasis": "Wage", "value": 50 },
    { "name": "House Rent Allowance", "type": "EARNING", "calculationType": "PERCENTAGE", "calculationBasis": "Basic Salary", "value": 50 },
    { "name": "Performance Bonus", "type": "EARNING", "calculationType": "FIXED_AMOUNT", "calculationBasis": "Fixed", "value": 5000 },
    { "name": "Provident Fund", "type": "DEDUCTION", "calculationType": "PERCENTAGE", "calculationBasis": "Basic Salary", "value": 12 }
  ]
}
```

#### `POST /api/payroll/generate-payslip` (Admin Only)
Generates an immutable monthly payslip snapshot for an employee based on working days and attendance.

---

### 6. Dashboard Metrics (`/api/dashboard`)

#### `GET /api/dashboard/admin`
Returns real-time KPIs:
- `totalEmployees`
- `presentToday`
- `onLeaveToday`
- `absentToday`
- `pendingLeaveRequests`
- `attendanceRate`
- Recent employee activity & recent leave requests

#### `GET /api/dashboard/employee`
Returns personalized dashboard data:
- Today's check-in state & live elapsed work hours
- Monthly attendance summary (days present, work hours, overtime)
- Leave balance overview
- Recent leave history
