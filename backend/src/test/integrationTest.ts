import app from '../app';
import http from 'http';
import prisma from '../utils/prisma';

let server: http.Server;
const PORT = 5099;
const BASE_URL = `http://localhost:${PORT}/api`;

async function fetchJson(url: string, options: any = {}): Promise<{ status: number; data: any }> {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const data: any = await res.json();
  return { status: res.status, data };
}

async function runTests() {
  console.log('🚀 Starting Dayflow HRMS Backend End-to-End Integration Tests...\n');

  server = app.listen(PORT);
  let passedCount = 0;
  let failedCount = 0;

  function assert(condition: boolean, testName: string, extra?: any) {
    if (condition) {
      console.log(`  ✅ PASS: ${testName}`);
      passedCount++;
    } else {
      console.error(`  ❌ FAIL: ${testName}`, extra || '');
      failedCount++;
    }
  }

  try {
    // -------------------------------------------------------------
    // TEST 1: Health Check
    // -------------------------------------------------------------
    console.log('🔹 Testing Health Check Endpoint:');
    const health = await fetchJson(`${BASE_URL}/health`);
    assert(health.status === 200 && health.data.success, 'GET /api/health responds with 200 OK');

    // -------------------------------------------------------------
    // TEST 2: Admin Login
    // -------------------------------------------------------------
    console.log('\n🔹 Testing Admin Authentication:');
    const adminLogin = await fetchJson(`${BASE_URL}/auth/login`, {
      method: 'POST',
      body: JSON.stringify({
        loginId: 'admin@dayflow.com',
        password: 'Admin@123456',
      }),
    });

    assert(adminLogin.status === 200, 'Admin login responds with 200 OK');
    assert(adminLogin.data.data.user.role === 'ADMIN', 'Admin role returned correctly');
    const adminToken = adminLogin.data.data.token;
    assert(!!adminToken, 'Admin JWT token generated');

    // -------------------------------------------------------------
    // TEST 3: Employee Login
    // -------------------------------------------------------------
    console.log('\n🔹 Testing Employee Authentication:');
    const empLogin = await fetchJson(`${BASE_URL}/auth/login`, {
      method: 'POST',
      body: JSON.stringify({
        loginId: 'john.doe@dayflow.com',
        password: 'Password@123',
      }),
    });

    assert(empLogin.status === 200, 'Employee login with email responds with 200 OK');
    assert(empLogin.data.data.user.role === 'EMPLOYEE', 'Employee role returned correctly');
    const empToken = empLogin.data.data.token;
    assert(empLogin.data.data.employee.employeeId === 'OIJO20230001', 'Employee ID returned in profile');

    // Also test Login via Employee ID (OIJO20230001)
    const empIdLogin = await fetchJson(`${BASE_URL}/auth/login`, {
      method: 'POST',
      body: JSON.stringify({
        loginId: 'OIJO20230001',
        password: 'Password@123',
      }),
    });
    assert(empIdLogin.status === 200, 'Employee login using Employee ID (OIJO20230001) succeeds');

    // -------------------------------------------------------------
    // TEST 4: Flow 5 - Admin Creates Employee (Auto ID & Temp Password)
    // -------------------------------------------------------------
    console.log('\n🔹 Testing Flow 5 - Admin Creates New Employee:');
    const testUniqueEmail = `robert.taylor.${Date.now()}@dayflow.com`;
    const createEmpRes = await fetchJson(`${BASE_URL}/employees`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        firstName: 'Robert',
        lastName: 'Taylor',
        email: testUniqueEmail,
        department: 'Engineering',
        designation: 'DevOps Engineer',
        baseWage: 80000,
      }),
    });

    assert(createEmpRes.status === 201, 'POST /api/employees returns 201 Created');
    const createdId = createEmpRes.data.data.credentials.employeeId;
    const tempPassword = createEmpRes.data.data.credentials.temporaryPassword;
    console.log(`     Generated Employee ID: ${createdId}, Temp Pass: ${tempPassword}`);
    assert(createdId.startsWith('OI') && createdId.includes('2026'), 'Auto-generated ID matches format [Company][Name][Year][Serial]');
    assert(!!tempPassword, 'Auto-generated Temporary Password created');

    // -------------------------------------------------------------
    // TEST 5: Flow 2 - Employee Login with Temp Password & Password Change
    // -------------------------------------------------------------
    console.log('\n🔹 Testing Flow 2 - Employee First Login & Password Change:');
    const newEmpLogin = await fetchJson(`${BASE_URL}/auth/login`, {
      method: 'POST',
      body: JSON.stringify({
        loginId: createdId,
        password: tempPassword,
      }),
    });

    assert(newEmpLogin.status === 200, 'New employee can sign in with generated credentials');
    assert(newEmpLogin.data.data.user.mustChangePassword === true, 'mustChangePassword flag is true on initial login');
    const newEmpToken = newEmpLogin.data.data.token;

    // Change Password
    const changePassRes = await fetchJson(`${BASE_URL}/auth/change-password`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${newEmpToken}` },
      body: JSON.stringify({
        currentPassword: tempPassword,
        newPassword: 'SecurePassword#2026',
        confirmPassword: 'SecurePassword#2026',
      }),
    });
    assert(changePassRes.status === 200, 'Password changed successfully');

    // -------------------------------------------------------------
    // TEST 6: Flow 3 - Attendance Check-In & Check-Out
    // -------------------------------------------------------------
    console.log('\n🔹 Testing Flow 3 - Attendance Check-In & Check-Out:');
    const checkInRes = await fetchJson(`${BASE_URL}/attendance/check-in`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${newEmpToken}` },
    });
    assert(checkInRes.status === 200, 'Check-In responds with 200 OK');
    assert(checkInRes.data.data.status === 'PRESENT', 'Attendance status marked as PRESENT');

    // Duplicate Check-In should fail
    const dupCheckIn = await fetchJson(`${BASE_URL}/attendance/check-in`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${newEmpToken}` },
    });
    assert(dupCheckIn.status === 400, 'Duplicate check-in on same day is rejected with 400');

    // Check-Out
    const checkOutRes = await fetchJson(`${BASE_URL}/attendance/check-out`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${newEmpToken}` },
    });
    assert(checkOutRes.status === 200, 'Check-Out responds with 200 OK');
    assert(checkOutRes.data.data.workDurationFormatted !== undefined, 'Work duration calculated and formatted');

    // -------------------------------------------------------------
    // TEST 7: Flow 4 - Leave Request & Admin Approval
    // -------------------------------------------------------------
    console.log('\n🔹 Testing Flow 4 - Leave Request Application & Admin Approval:');
    const applyLeaveRes = await fetchJson(`${BASE_URL}/leaves`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${empToken}` },
      body: JSON.stringify({
        leaveType: 'PAID_TIME_OFF',
        startDate: '2026-09-10',
        endDate: '2026-09-12',
        reason: 'Family vacation trip',
      }),
    });
    assert(applyLeaveRes.status === 201, 'Leave application submitted with 201 Created');
    const leaveId = applyLeaveRes.data.data.id;
    assert(applyLeaveRes.data.data.status === 'PENDING', 'Initial leave status is PENDING');

    // Admin approves leave
    const approveRes = await fetchJson(`${BASE_URL}/leaves/${leaveId}/approve`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        adminComments: 'Approved by HR Director. Enjoy your vacation!',
      }),
    });
    assert(approveRes.status === 200, 'Admin approves leave request');
    assert(approveRes.data.data.status === 'APPROVED', 'Leave status updated to APPROVED');

    // Check leave balance
    const leaveBalRes = await fetchJson(`${BASE_URL}/leaves/balance`, {
      headers: { Authorization: `Bearer ${empToken}` },
    });
    assert(leaveBalRes.status === 200, 'Employee can fetch leave balance');
    assert(leaveBalRes.data.data.paidTimeOff.total === 18, 'Standard annual PTO allowance is 18 days');

    // -------------------------------------------------------------
    // TEST 8: Flow 6 - Payroll & Salary Configuration
    // -------------------------------------------------------------
    console.log('\n🔹 Testing Flow 6 - Payroll & Salary Calculations:');
    const mySalaryRes = await fetchJson(`${BASE_URL}/payroll/my-salary`, {
      headers: { Authorization: `Bearer ${empToken}` },
    });
    assert(mySalaryRes.status === 200, 'Employee can view own salary structure (read-only)');
    assert(mySalaryRes.data.data.components.length > 0, 'Salary components returned');

    // Admin updates salary configuration for John Doe
    const johnId = empLogin.data.data.employee.id;
    const updateSalaryRes = await fetchJson(`${BASE_URL}/payroll/employee/${johnId}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        baseWage: 85000,
        components: [
          { name: 'Basic Salary', type: 'EARNING', calculationType: 'PERCENTAGE', calculationBasis: 'Wage', value: 50 },
          { name: 'House Rent Allowance', type: 'EARNING', calculationType: 'PERCENTAGE', calculationBasis: 'Basic Salary', value: 50 },
          { name: 'Special Allowance', type: 'EARNING', calculationType: 'FIXED_AMOUNT', calculationBasis: 'Fixed', value: 10000 },
          { name: 'Provident Fund', type: 'DEDUCTION', calculationType: 'PERCENTAGE', calculationBasis: 'Basic Salary', value: 12 },
        ],
      }),
    });

    assert(updateSalaryRes.status === 200, 'Admin can configure and update employee salary');
    assert(updateSalaryRes.data.data.baseWage === 85000, 'Base wage updated to 85000');
    assert(updateSalaryRes.data.data.monthlyGross > 0, 'Monthly Gross calculated dynamically');

    // -------------------------------------------------------------
    // TEST 9: Role-Based Route Protection Security Test
    // -------------------------------------------------------------
    console.log('\n🔹 Testing Security & Role-Based Route Protection:');
    const unauthorizedAccess = await fetchJson(`${BASE_URL}/employees`, {
      headers: { Authorization: `Bearer ${empToken}` }, // Employee token calling Admin endpoint
    });
    assert(unauthorizedAccess.status === 403, 'Employee attempting to access Admin endpoint gets 403 Forbidden');

    const unauthenticatedAccess = await fetchJson(`${BASE_URL}/payroll/my-salary`);
    assert(unauthenticatedAccess.status === 401, 'Request without JWT token gets 401 Unauthorized');

    console.log(`\n========================================`);
    console.log(`🏁 Test Summary: ${passedCount} Passed, ${failedCount} Failed`);
    console.log(`========================================\n`);

    if (failedCount > 0) {
      process.exit(1);
    }
  } catch (error) {
    console.error('Test runner fatal error:', error);
    process.exit(1);
  } finally {
    server.close();
    await prisma.$disconnect();
  }
}

runTests();
