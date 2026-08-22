# Dayflow – Human Resource Management System (HRMS)

A modern, production-grade **Human Resource Management System (HRMS)** built with React 18, TypeScript, Tailwind CSS, Node.js/Express, and Prisma with Neon PostgreSQL.

---

## 🌟 Key Features

### 👑 Admin / HR Officer
- **Workforce Management**: Search, filter by department & status, view and edit complete employee profiles.
- **Auto Credential Generation**: Generates compliant Employee ID (`[Company][Initials][Year][Serial]`, e.g. `OIJO20230001`) and temporary passwords with one-click copy.
- **Attendance Monitoring**: Organization-wide attendance sheet with daily, weekly, monthly views, work duration calculations, and overtime tracking.
- **Time Off Approvals**: Review pending leave applications, approve/reject with administrative remarks, with automatic attendance synchronization.
- **Payroll & Compensation Architecture**: Configure monthly base wages, dynamic calculation formulas (Basic Salary % of Wage, HRA % of Basic, PF % of Basic, Allowances, Deductions), and generate official printable payslips.

### 👤 Employee
- **Personalized Dashboard**: Real-time attendance status card with live digital clock, single-click **Check In** and **Check Out**.
- **Attendance History**: Personal attendance logs, total working hours, and overtime metrics.
- **Time Off & Balances**: Apply for Paid Time Off, Sick Leave (with medical attachment upload), and Unpaid Leave; track status with HR review comments.
- **Permitted Profile Self-Service**: Edit personal phone, address, bio, skills, certifications, and avatar while HR-controlled fields remain securely locked.
- **Salary Breakdown**: Read-only breakdown of Gross Pay, Net Take-Home, Deductions, and official printable payslip view.

---

## 🏗️ Repository Architecture

```text
Dayflow-HRMS/
├── backend/                  # Node.js + Express + TypeScript + Prisma + Neon PostgreSQL
│   ├── src/
│   │   ├── controllers/      # Auth, Employees, Attendance, Leaves, Payroll, Dashboard
│   │   ├── middleware/       # JWT Auth & Role Authorization, Multer Uploads
│   │   ├── routes/           # REST API endpoints
│   │   ├── docs/             # Swagger 2.0 OpenAPI documentation
│   │   └── server.ts         # Server entry point
│   ├── prisma/               # Schema & Database seeders
│   └── package.json
│
├── frontend/                 # React 18 + TypeScript + Vite + Tailwind CSS + Lucide Icons
│   ├── src/
│   │   ├── components/       # Common, Admin, Employee, and Layout UI components
│   │   ├── context/          # AuthContext (Role state & Session) & ToastContext
│   │   ├── pages/            # Admin, Employee, and Auth pages
│   │   ├── services/         # Axios API layer with offline mock fallback
│   │   └── types/            # TypeScript interfaces
│   └── package.json
```

---

## 🚀 Quick Start Guide

### 1. Start the Backend API

```bash
cd backend
npm install
npm run prisma:push
npm run seed
npm run dev
```

- **API Base**: `http://localhost:5000/api`
- **Interactive Swagger UI**: `http://localhost:5000/api/docs`
- **Health Check**: `http://localhost:5000/api/health`

### 2. Start the Frontend App

```bash
cd frontend
npm install
npm run dev
```

- **Frontend Application**: `http://localhost:5173`

---

## 🔑 Pre-Seeded Test Credentials

| Role | Name | Email / Login ID | Password | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **👑 Admin / HR** | Sarah Jenkins | `admin@dayflow.com` | `Admin@123456` | Full HR/Admin permissions |
| **👤 Employee 1** | John Doe | `OIJO20230001` or `john.doe@dayflow.com` | `Password@123` | Senior Frontend Eng (Present) |
| **👤 Employee 2** | Jane Smith | `OIJA20230002` or `jane.smith@dayflow.com` | `Password@123` | Lead UI/UX (On Leave) |
| **👤 Employee 3** | Michael Chen | `OIMI20240001` or `michael.chen@dayflow.com` | `Password@123` | Backend Architect |
| **👤 Employee 4** | Priya Patel | `OIPR20240002` or `priya.patel@dayflow.com` | `Password@123` | Marketing Specialist (Absent) |
| **👤 Employee 5** | Alex Morgan | `OIAL20240003` or `alex.morgan@dayflow.com` | `Password@123` | Finance Specialist |

---

## 🧪 Testing

```bash
# Run backend end-to-end integration tests (32 tests across all 6 flows)
cd backend
npm test

# Verify frontend build
cd frontend
npm run build
```
