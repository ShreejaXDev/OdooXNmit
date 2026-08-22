
# 🚀 Dayflow – Human Resource Management System

> **Every workday, perfectly aligned.**

**Dayflow** is a modern Human Resource Management System (HRMS) designed to simplify and digitize essential HR operations such as employee management, attendance tracking, leave management, employee profiles, and salary/payroll management.

This project is being developed as part of the **Odoo × NMIT Hackathon**.

---

# 👨‍👩‍👧‍👦 Team Members

| Name                 | Email                                                                       |
| -------------------- | --------------------------------------------------------------------------- |
| **Shreeja Upadhyay** | [shreejaupadhyaycspitce@gmail.com](mailto:shreejaupadhyaycspitce@gmail.com) |
| **Darshan Thummar**  | [darshantce.059@gmail.com](mailto:darshantce.059@gmail.com)                 |
 |**Kishan Vadsola**   | [vadsolakishan1310@gmail.com](mailto:vadsolakishan1310@gmail.com)           |



---



---

## 🏆 Hackathon

**Odoo × NMIT Hackathon**

Dayflow aims to provide a centralized and user-friendly platform where HR/Admin teams can efficiently manage employees while employees can easily access and manage their own HR-related information.

---

## 💡 Problem Statement

Traditional HR processes often involve multiple systems, spreadsheets, and manual workflows for managing:

* Employee information
* Attendance
* Leave requests
* Employee profiles
* Salary information
* Leave approvals
* Employee records

This can result in:

* Manual data entry
* Lack of centralized information
* Delayed leave approvals
* Attendance tracking difficulties
* Limited visibility for employees
* Increased administrative workload

**Dayflow solves this by bringing these HR operations together into a single role-based platform.**

---

## 🎯 Our Solution

Dayflow provides separate experiences for **Admin/HR Officers** and **Employees**.

### 👨‍💼 Admin / HR Officer

HR/Admin users can:

* Create and manage employees
* Automatically generate employee IDs
* Generate initial employee credentials
* View employee profiles
* Edit employee information
* View attendance of all employees
* Manage leave/time-off requests
* Approve or reject leave requests
* Add comments to leave decisions
* View and manage salary information
* Configure salary components

### 👨‍💻 Employee

Employees can:

* Log into the system using their assigned credentials
* View their profile
* Edit permitted personal information
* Upload/update profile picture
* Check in and check out
* View their attendance history
* Apply for leave
* Track leave request status
* View permitted salary information
* Change their initial password
* Log out securely

---

# ✨ Key Features

## 🔐 Authentication & Role-Based Access

Dayflow provides secure authentication with different permissions based on the user's role.

```text
                    Dayflow
                       │
              ┌────────┴────────┐
              │                 │
           Admin/HR          Employee
              │                 │
       Full Management      Limited Access
```

Users are redirected to the appropriate dashboard after login.

---

## 👥 Employee Management

HR/Admin can manage the complete employee directory.

Each employee can have:

* Employee ID
* Name
* Email
* Phone
* Profile picture
* Department
* Job position
* Joining date
* Company information
* Personal information
* Skills
* Certifications
* Documents

Employee cards provide a quick overview of employee information and work status.

---

## 🆔 Automatic Employee ID Generation

When HR/Admin creates a new employee, the system generates an Employee ID automatically.

The ID follows the format represented in the project mockup:

```text
[Company Prefix]
[Employee Initials]
[Joining Year]
[Yearly Serial Number]
```

Example:

```text
OIJO20230001
```

This removes the need for HR to manually create employee IDs.

---

## 🔑 Initial Password Generation

When an employee is created:

1. The system generates the employee credentials.
2. The employee receives their initial credentials.
3. The employee logs into Dayflow.
4. The employee can change the generated password.

This provides a controlled employee onboarding process.

---

# 🕒 Attendance Management

Dayflow provides an integrated attendance system.

Employees can:

* Check in
* Check out
* View today's attendance status
* View attendance history
* View working hours

HR/Admin can:

* View attendance of all employees
* Filter attendance records
* View employee attendance history

### Attendance Status

The system supports:

| Status     | Meaning                                   |
| ---------- | ----------------------------------------- |
| 🟢 Present | Employee is present                       |
| 🔵 Leave   | Employee is on approved leave             |
| 🟡 Absent  | Employee is absent without approved leave |
| Half-day   | Employee worked a half day                |

---

# 🏖️ Leave & Time-Off Management

Employees can submit leave requests through the Time Off module.

Supported leave types include:

* Paid Time Off
* Sick Leave
* Unpaid Leave

Employees can specify:

* Leave type
* Start date
* End date
* Remarks/reason
* Supporting attachment where applicable

### Leave Workflow

```text
Employee
    │
    ▼
Create Leave Request
    │
    ▼
Pending
    │
    ├───────────────┐
    ▼               ▼
 Approved        Rejected
    │
    ▼
Employee Record Updated
```

HR/Admin can:

* View all requests
* Approve requests
* Reject requests
* Add comments
* Track request status

Employees can view only their own leave requests.

---

# 👤 Employee Profile

Each employee has a dedicated profile.

The profile can contain:

### Personal Information

* Name
* Employee ID
* Email
* Phone
* Address
* Date of Birth
* Profile picture

### Professional Information

* Company
* Department
* Job position
* Joining date
* Skills
* Certifications

### Documents

Employee-related documents can be associated with the employee profile.

### Profile Permissions

Employees can edit limited fields such as:

* Phone
* Address
* Profile picture

Admin/HR can manage employee information with broader permissions.

---

# 💰 Salary & Payroll

Dayflow provides salary visibility and management.

Salary structures can contain components such as:

* Basic Salary
* House Rent Allowance
* Standard Allowance
* Performance Bonus
* Leave Travel Allowance
* Provident Fund
* Professional Tax

Salary components can be configured using values or percentages.

Example:

```text
Monthly Wage = ₹50,000

Basic Salary = 50% of Wage
             = ₹25,000

HRA = 50% of Basic Salary
    = ₹12,500
```

### Access

**Admin/HR**

* View employee payroll
* Configure salary structure
* Update salary components
* Manage salary information

**Employee**

* View permitted salary information
* Salary information is read-only

---

# 🖥️ Application Modules

Dayflow is organized into the following major modules:

```text
Dayflow
│
├── 🔐 Authentication
│
├── 📊 Dashboard
│
├── 👥 Employees
│
├── 👤 Employee Profiles
│
├── 🕒 Attendance
│
├── 🏖️ Time Off
│
├── 💰 Payroll / Salary
│
└── ⚙️ Profile & Security
```

---

# 🔄 Main User Flows

## Admin Flow

```text
Login
  ↓
Admin Dashboard
  ↓
Employee Management
  ↓
Create Employee
  ↓
System Generates Employee ID
  ↓
System Generates Initial Credentials
  ↓
Employee Added
  ↓
Manage Attendance / Leave / Payroll
```

## Employee Flow

```text
Login
  ↓
Employee Dashboard
  ↓
Profile
Attendance
Time Off
Salary
  ↓
Check In
  ↓
Work
  ↓
Check Out
  ↓
View Attendance History
```

## Leave Flow

```text
Employee
   ↓
Time Off
   ↓
New Request
   ↓
Submit
   ↓
Pending
   ↓
Admin Review
   ↓
Approve / Reject
   ↓
Employee Sees Updated Status
```

---

# 🛡️ Role-Based Access

Dayflow follows role-based access control.

| Feature                 |    Admin / HR   | Employee |
| ----------------------- | :-------------: | :------: |
| View employees          |        ✅        |  Limited |
| Create employee         |        ✅        |     ❌    |
| Edit employee           |        ✅        |  Limited |
| View own profile        |        ✅        |     ✅    |
| Edit profile            |        ✅        |  Limited |
| View all attendance     |        ✅        |     ❌    |
| View own attendance     |        ✅        |     ✅    |
| Check In / Check Out    | ✅/As applicable |     ✅    |
| Apply for leave         |  As applicable  |     ✅    |
| View all leave requests |        ✅        |     ❌    |
| Approve/Reject leave    |        ✅        |     ❌    |
| View salary             |        ✅        |     ✅    |
| Edit salary             |        ✅        |     ❌    |
| Change own password     |        ✅        |     ✅    |

---

# 🎨 UI / UX

The interface is designed to be:

* Clean
* Professional
* Responsive
* Easy to navigate
* Role-aware
* Consistent across modules

The design follows the provided Dayflow wireframes while adapting them into a modern web application.

Key UI elements include:

* Employee cards
* Attendance status indicators
* Responsive tables
* Profile dropdown
* Leave request forms
* Approval dialogs
* Salary tables
* Search and filtering
* Loading states
* Empty states
* Error handling
* Toast notifications

---

# 🏗️ Project Architecture

The frontend is structured around reusable components and separate application modules.

```text
src/
│
├── components/
│   ├── auth/
│   ├── employees/
│   ├── attendance/
│   ├── leave/
│   ├── payroll/
│   ├── profile/
│   └── common/
│
├── pages/
│   ├── auth/
│   ├── admin/
│   └── employee/
│
├── services/
│   ├── authService
│   ├── employeeService
│   ├── attendanceService
│   ├── leaveService
│   └── payrollService
│
├── hooks/
├── context/
├── routes/
├── utils/
└── assets/
```

The frontend is designed to be API-ready so that mock data can later be replaced by backend services without restructuring the UI.

---

# 🚀 Expected User Experience

### Admin

```text
Login
 ↓
Dashboard
 ↓
See Employees
 ↓
Select Employee
 ↓
View / Edit Profile
 ↓
Manage Attendance
 ↓
Review Leave
 ↓
Approve / Reject
 ↓
Manage Salary
```

### Employee

```text
Login
 ↓
Dashboard
 ↓
Check In
 ↓
Work
 ↓
Check Out
 ↓
View Attendance
 ↓
Apply Leave
 ↓
Track Leave Status
 ↓
View Profile / Salary
```

---

# 🔮 Future Enhancements

The project can be extended with:

* 📧 Email notifications
* 🔔 Real-time notifications
* 📊 Analytics dashboard
* 📄 Automated salary slips
* 📈 Attendance reports
* 📑 HR reports
* 📱 Mobile application
* 🤖 AI-powered HR insights
* 📅 Advanced workforce planning

---



## 📌 Project Status

🚧 **Under Development**

The project is being actively developed as a hackathon solution, with the goal of delivering a functional and user-friendly HR management platform.

---

## 🤝 Team

Built with dedication for the **Odoo × NMIT Hackathon**.

**Dayflow — Simplifying HR, one workday at a time.**
