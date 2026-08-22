import dotenv from 'dotenv';
dotenv.config();
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { calculateSalaryStructure, DEFAULT_SALARY_COMPONENTS } from '../src/utils/salaryCalculator';
import { getTodayDateString } from '../src/utils/dateHelpers';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting Dayflow HRMS Database Seed...');

  // Clear existing data in correct order
  await prisma.activityLog.deleteMany({});
  await prisma.payslip.deleteMany({});
  await prisma.salaryComponent.deleteMany({});
  await prisma.salaryStructure.deleteMany({});
  await prisma.leaveRequest.deleteMany({});
  await prisma.attendance.deleteMany({});
  await prisma.employee.deleteMany({});
  await prisma.user.deleteMany({});

  const defaultPasswordHash = await bcrypt.hash('Password@123', 10);
  const adminPasswordHash = await bcrypt.hash('Admin@123456', 10);

  // 1. Create Admin
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@dayflow.com',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
      mustChangePassword: false,
      employee: {
        create: {
          employeeId: 'ADM0001',
          firstName: 'Sarah',
          lastName: 'Jenkins',
          fullName: 'Sarah Jenkins',
          email: 'admin@dayflow.com',
          phone: '+91 9876543200',
          company: 'Odoo India',
          companyCode: 'OI',
          department: 'Human Resources',
          designation: 'HR Director',
          joiningDate: new Date('2022-01-15'),
          employmentType: 'Full-time',
          dateOfBirth: new Date('1990-05-20'),
          gender: 'Female',
          maritalStatus: 'Married',
          bloodGroup: 'O+',
          avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
          bio: 'Head of Human Resources with 10+ years of organizational development and talent acquisition experience.',
          addressStreet: '42 Silicon Avenue',
          addressCity: 'Gandhinagar',
          addressState: 'Gujarat',
          addressZip: '382010',
          emergencyContactName: 'Robert Jenkins',
          emergencyContactPhone: '+91 9876543201',
          emergencyRelation: 'Spouse',
          bankName: 'HDFC Bank',
          bankAccountNo: '50100234567890',
          bankIfsc: 'HDFC0001234',
          bankBranch: 'Infocity Branch',
          panNumber: 'ABCDE1234F',
          skills: JSON.stringify(['HR Strategy', 'Talent Management', 'Labor Laws', 'Payroll Administration']),
          certifications: JSON.stringify([
            { title: 'SHRM-Senior Certified Professional', issuer: 'SHRM', year: '2021' },
          ]),
          currentStatus: 'PRESENT',
        },
      },
    },
    include: { employee: true },
  });

  // Admin salary
  if (adminUser.employee) {
    const adminSalary = calculateSalaryStructure(120000, DEFAULT_SALARY_COMPONENTS);
    await prisma.salaryStructure.create({
      data: {
        employeeId: adminUser.employee.id,
        baseWage: adminSalary.baseWage,
        monthlyGross: adminSalary.monthlyGross,
        monthlyNet: adminSalary.monthlyNet,
        annualCTC: adminSalary.annualCTC,
        effectiveDate: new Date('2022-01-15'),
        components: {
          create: adminSalary.components.map((c) => ({
            name: c.name,
            type: c.type,
            calculationType: c.calculationType,
            calculationBasis: c.calculationBasis,
            value: c.value,
            monthlyAmount: c.monthlyAmount,
            annualAmount: c.annualAmount,
            order: c.order,
          })),
        },
      },
    });
  }

  // 2. Create Realistic Employees
  const employeeSeeds = [
    {
      email: 'john.doe@dayflow.com',
      employeeId: 'OIJO20230001',
      firstName: 'John',
      lastName: 'Doe',
      phone: '+91 9876543210',
      department: 'Engineering',
      designation: 'Senior Frontend Engineer',
      joiningDate: new Date('2023-03-01'),
      dateOfBirth: new Date('1994-08-12'),
      gender: 'Male',
      maritalStatus: 'Single',
      bloodGroup: 'B+',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      bio: 'Passionate UI/UX specialist focused on building responsive, highly engaging web applications with React & TypeScript.',
      addressStreet: '104 Innovation Hub',
      addressCity: 'Ahmedabad',
      addressState: 'Gujarat',
      addressZip: '380015',
      bankName: 'State Bank of India',
      bankAccountNo: '30987654321',
      bankIfsc: 'SBIN0004567',
      panNumber: 'BNZPD4567K',
      skills: ['React', 'TypeScript', 'CSS/SCSS', 'Tailwind', 'Next.js', 'State Management'],
      certifications: [
        { title: 'Meta Certified Frontend Developer', issuer: 'Coursera', year: '2023' },
        { title: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services', year: '2024' },
      ],
      baseWage: 75000,
      currentStatus: 'PRESENT',
    },
    {
      email: 'jane.smith@dayflow.com',
      employeeId: 'OIJA20230002',
      firstName: 'Jane',
      lastName: 'Smith',
      phone: '+91 9876543220',
      department: 'Design',
      designation: 'Lead UI/UX Designer',
      joiningDate: new Date('2023-06-10'),
      dateOfBirth: new Date('1995-11-25'),
      gender: 'Female',
      maritalStatus: 'Single',
      bloodGroup: 'A+',
      avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
      bio: 'Crafting user-centric design systems and frictionless SaaS user journeys.',
      addressStreet: '55 Creative Boulevard',
      addressCity: 'Ahmedabad',
      addressState: 'Gujarat',
      addressZip: '380054',
      bankName: 'ICICI Bank',
      bankAccountNo: '002305001234',
      bankIfsc: 'ICIC0000023',
      panNumber: 'CPXPS9876M',
      skills: ['Figma', 'UI Design', 'UX Research', 'Design Systems', 'Micro-interactions'],
      certifications: [
        { title: 'Google UX Design Professional Certificate', issuer: 'Google', year: '2022' },
      ],
      baseWage: 65000,
      currentStatus: 'LEAVE',
    },
    {
      email: 'michael.chen@dayflow.com',
      employeeId: 'OIMI20240001',
      firstName: 'Michael',
      lastName: 'Chen',
      phone: '+91 9876543230',
      department: 'Engineering',
      designation: 'Backend Architect',
      joiningDate: new Date('2024-01-10'),
      dateOfBirth: new Date('1992-03-14'),
      gender: 'Male',
      maritalStatus: 'Married',
      bloodGroup: 'AB+',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      bio: 'Specializing in distributed backend microservices, high-throughput APIs, and database performance tuning.',
      addressStreet: '77 Cyber Park',
      addressCity: 'Gandhinagar',
      addressState: 'Gujarat',
      addressZip: '382007',
      bankName: 'Axis Bank',
      bankAccountNo: '918020034567890',
      bankIfsc: 'UTIB0000123',
      panNumber: 'DEXPC3210L',
      skills: ['Node.js', 'TypeScript', 'PostgreSQL', 'Redis', 'Docker', 'REST & GraphQL'],
      certifications: [
        { title: 'Certified Kubernetes Administrator (CKA)', issuer: 'CNCF', year: '2023' },
      ],
      baseWage: 95000,
      currentStatus: 'PRESENT',
    },
    {
      email: 'priya.patel@dayflow.com',
      employeeId: 'OIPR20240002',
      firstName: 'Priya',
      lastName: 'Patel',
      phone: '+91 9876543240',
      department: 'Marketing',
      designation: 'Digital Marketing Strategist',
      joiningDate: new Date('2024-02-01'),
      dateOfBirth: new Date('1996-07-08'),
      gender: 'Female',
      maritalStatus: 'Single',
      bloodGroup: 'O-',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      bio: 'Data-driven growth marketer focusing on product-led SEO, B2B SaaS campaigns, and brand engagement.',
      addressStreet: '12 Sunrise Arcade',
      addressCity: 'Ahmedabad',
      addressState: 'Gujarat',
      addressZip: '380015',
      bankName: 'Kotak Mahindra Bank',
      bankAccountNo: '1234567890',
      bankIfsc: 'KKBK0000123',
      panNumber: 'EPKPP1122Q',
      skills: ['Content Strategy', 'SEO/SEM', 'Google Analytics 4', 'HubSpot', 'Campaign ROI'],
      certifications: [
        { title: 'HubSpot Inbound Marketing', issuer: 'HubSpot', year: '2023' },
      ],
      baseWage: 55000,
      currentStatus: 'ABSENT',
    },
    {
      email: 'alex.morgan@dayflow.com',
      employeeId: 'OIAL20240003',
      firstName: 'Alex',
      lastName: 'Morgan',
      phone: '+91 9876543250',
      department: 'Finance',
      designation: 'Senior Financial Analyst',
      joiningDate: new Date('2024-04-15'),
      dateOfBirth: new Date('1993-09-30'),
      gender: 'Non-binary',
      maritalStatus: 'Single',
      bloodGroup: 'B-',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      bio: 'Budget forecasting, cash-flow modeling, and statutory compliance management.',
      addressStreet: '88 Commerce Hub',
      addressCity: 'Gandhinagar',
      addressState: 'Gujarat',
      addressZip: '382010',
      bankName: 'HDFC Bank',
      bankAccountNo: '50100987654321',
      bankIfsc: 'HDFC0001234',
      panNumber: 'FAPAM3344R',
      skills: ['Financial Modeling', 'Statutory Compliance', 'Excel/VBA', 'Tableau', 'Tax Planning'],
      certifications: [
        { title: 'Chartered Financial Analyst (CFA Level II)', issuer: 'CFA Institute', year: '2023' },
      ],
      baseWage: 68000,
      currentStatus: 'PRESENT',
    },
  ];

  const createdEmployees = [];

  for (const empSeed of employeeSeeds) {
    const user = await prisma.user.create({
      data: {
        email: empSeed.email,
        passwordHash: defaultPasswordHash,
        role: 'EMPLOYEE',
        mustChangePassword: false,
        employee: {
          create: {
            employeeId: empSeed.employeeId,
            firstName: empSeed.firstName,
            lastName: empSeed.lastName,
            fullName: `${empSeed.firstName} ${empSeed.lastName}`,
            email: empSeed.email,
            phone: empSeed.phone,
            company: 'Odoo India',
            companyCode: 'OI',
            department: empSeed.department,
            designation: empSeed.designation,
            joiningDate: empSeed.joiningDate,
            employmentType: 'Full-time',
            dateOfBirth: empSeed.dateOfBirth,
            gender: empSeed.gender,
            maritalStatus: empSeed.maritalStatus,
            bloodGroup: empSeed.bloodGroup,
            avatarUrl: empSeed.avatarUrl,
            bio: empSeed.bio,
            addressStreet: empSeed.addressStreet,
            addressCity: empSeed.addressCity,
            addressState: empSeed.addressState,
            addressZip: empSeed.addressZip,
            addressCountry: 'India',
            bankName: empSeed.bankName,
            bankAccountNo: empSeed.bankAccountNo,
            bankIfsc: empSeed.bankIfsc,
            panNumber: empSeed.panNumber,
            skills: JSON.stringify(empSeed.skills),
            certifications: JSON.stringify(empSeed.certifications),
            currentStatus: empSeed.currentStatus,
          },
        },
      },
      include: { employee: true },
    });

    if (user.employee) {
      createdEmployees.push(user.employee);

      // Create Salary Structure
      const salary = calculateSalaryStructure(empSeed.baseWage, DEFAULT_SALARY_COMPONENTS);
      await prisma.salaryStructure.create({
        data: {
          employeeId: user.employee.id,
          baseWage: salary.baseWage,
          monthlyGross: salary.monthlyGross,
          monthlyNet: salary.monthlyNet,
          annualCTC: salary.annualCTC,
          effectiveDate: empSeed.joiningDate,
          components: {
            create: salary.components.map((c) => ({
              name: c.name,
              type: c.type,
              calculationType: c.calculationType,
              calculationBasis: c.calculationBasis,
              value: c.value,
              monthlyAmount: c.monthlyAmount,
              annualAmount: c.annualAmount,
              order: c.order,
            })),
          },
        },
      });
    }
  }

  // 3. Create Past 14 Days Attendance History for Employees (Batched for speed)
  const today = new Date();
  const todayStr = getTodayDateString(today);
  const attendancesToCreate: any[] = [];

  for (const emp of createdEmployees) {
    for (let i = 14; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = getTodayDateString(d);
      const dayOfWeek = d.getDay();

      if (dayOfWeek === 0 || dayOfWeek === 6) continue; // Skip weekends

      if (i === 0) {
        // Today's attendance
        if (emp.currentStatus === 'PRESENT') {
          const inTime = new Date(d);
          inTime.setHours(9, 15, 0, 0);
          attendancesToCreate.push({
            employeeId: emp.id,
            date: dateStr,
            checkInTime: inTime,
            status: 'PRESENT',
          });
        } else if (emp.currentStatus === 'LEAVE') {
          attendancesToCreate.push({
            employeeId: emp.id,
            date: dateStr,
            status: 'LEAVE',
            notes: 'Approved Medical Leave',
          });
        }
      } else {
        // Past days attendance
        const inTime = new Date(d);
        inTime.setHours(9, Math.floor(Math.random() * 20), 0, 0);
        const outTime = new Date(d);
        outTime.setHours(18, Math.floor(Math.random() * 30), 0, 0);

        const workHours = 8.5 + (Math.random() * 0.8 - 0.4);
        const extraHours = Math.max(0, workHours - 8.0);

        attendancesToCreate.push({
          employeeId: emp.id,
          date: dateStr,
          checkInTime: inTime,
          checkOutTime: outTime,
          workHours: parseFloat(workHours.toFixed(2)),
          workDurationFormatted: '08:45',
          extraHours: parseFloat(extraHours.toFixed(2)),
          status: 'PRESENT',
        });
      }
    }
  }

  if (attendancesToCreate.length > 0) {
    await prisma.attendance.createMany({
      data: attendancesToCreate,
    });
  }

  // 4. Create Sample Leave Requests
  if (createdEmployees.length >= 3) {
    // John Doe: Pending Paid Time Off
    const nextWeekStart = new Date(today);
    nextWeekStart.setDate(nextWeekStart.getDate() + 5);
    const nextWeekEnd = new Date(nextWeekStart);
    nextWeekEnd.setDate(nextWeekEnd.getDate() + 2);

    await prisma.leaveRequest.create({
      data: {
        employeeId: createdEmployees[0].id,
        leaveType: 'PAID_TIME_OFF',
        startDate: nextWeekStart,
        endDate: nextWeekEnd,
        numberOfDays: 3,
        reason: 'Family wedding ceremony and vacation in hometown.',
        status: 'PENDING',
      },
    });

    // Jane Smith: Approved Sick Leave (Today & Yesterday)
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    await prisma.leaveRequest.create({
      data: {
        employeeId: createdEmployees[1].id,
        leaveType: 'SICK_LEAVE',
        startDate: yesterday,
        endDate: today,
        numberOfDays: 2,
        reason: 'Viral fever and doctor recommended bed rest.',
        status: 'APPROVED',
        adminComments: 'Approved. Get well soon!',
        reviewedAt: new Date(),
        reviewedBy: 'admin@dayflow.com',
      },
    });

    // Priya Patel: Rejected Leave Request
    const pastStart = new Date(today);
    pastStart.setDate(pastStart.getDate() - 10);
    const pastEnd = new Date(today);
    pastEnd.setDate(pastEnd.getDate() - 8);

    await prisma.leaveRequest.create({
      data: {
        employeeId: createdEmployees[3].id,
        leaveType: 'UNPAID_LEAVE',
        startDate: pastStart,
        endDate: pastEnd,
        numberOfDays: 3,
        reason: 'Personal work without advance planning.',
        status: 'REJECTED',
        adminComments: 'Cannot approve during key product launch sprint. Please reschedule.',
        reviewedAt: new Date(),
        reviewedBy: 'admin@dayflow.com',
      },
    });
  }

  console.log('✅ Seed completed successfully!');
  console.log('\n--- Dayflow HRMS Test Credentials ---');
  console.log('👑 Admin:');
  console.log('   Email:    admin@dayflow.com');
  console.log('   Password: Admin@123456');
  console.log('\n👤 Employees (Password for all: Password@123):');
  console.log('   1. John Doe       (OIJO20230001 / john.doe@dayflow.com) - Senior Frontend Eng');
  console.log('   2. Jane Smith      (OIJA20230002 / jane.smith@dayflow.com) - Lead UI/UX (On Leave)');
  console.log('   3. Michael Chen    (OIMI20240001 / michael.chen@dayflow.com) - Backend Architect');
  console.log('   4. Priya Patel     (OIPR20240002 / priya.patel@dayflow.com) - Marketing');
  console.log('   5. Alex Morgan     (OIAL20240003 / alex.morgan@dayflow.com) - Finance');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
