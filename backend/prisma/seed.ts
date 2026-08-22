import dotenv from 'dotenv';
dotenv.config();
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { calculateSalaryStructure, DEFAULT_SALARY_COMPONENTS } from '../src/utils/salaryCalculator';
import { getTodayDateString } from '../src/utils/dateHelpers';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting Dayflow HRMS Database Seed (Indian Enterprise Edition)...');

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
          personalEmail: 'sarah.j.personal@gmail.com',
          company: 'Odoo India Pvt Ltd',
          companyCode: 'OI',
          department: 'Human Resources',
          designation: 'HR Director & VP People',
          managerName: 'Managing Director',
          location: 'Bangalore, India',
          joiningDate: new Date('2022-01-15'),
          employmentType: 'Full-time',
          dateOfBirth: new Date('1990-05-20'),
          gender: 'Female',
          maritalStatus: 'Married',
          nationality: 'Indian',
          bloodGroup: 'O+',
          avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
          bio: 'Head of Human Resources with 10+ years of organizational development, talent acquisition, and compliance leadership.',
          whatILoveAboutJob: 'Empowering cross-functional tech teams, mentoring future leaders, and building an inclusive, transparent work culture.',
          interestsAndHobbies: 'Classical Indian Music, Marathon Running, Reading Leadership & Tech Biographies.',
          addressStreet: '42 Silicon Avenue, Koramangala',
          addressCity: 'Bangalore',
          addressState: 'Karnataka',
          addressZip: '560034',
          emergencyContactName: 'Robert Jenkins',
          emergencyContactPhone: '+91 9876543201',
          emergencyRelation: 'Spouse',
          bankName: 'HDFC Bank',
          bankAccountNo: '50100234567890',
          bankIfsc: 'HDFC0001234',
          bankBranch: 'Koramangala Branch',
          panNumber: 'ABCDE1234F',
          uanNumber: '101234567890',
          skills: JSON.stringify(['HR Strategy', 'Talent Management', 'Labor Laws', 'Payroll Administration', 'Indian Compliance']),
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
        workingDaysPerWeek: 5,
        breakTimeHours: 1.0,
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
            description: c.description,
            order: c.order,
          })),
        },
      },
    });
  }

  // 2. Create Realistic Indian Employees
  const employeeSeeds = [
    {
      email: 'john.doe@dayflow.com',
      employeeId: 'OIJO20230001',
      firstName: 'John',
      lastName: 'Doe',
      phone: '+91 9876543210',
      personalEmail: 'john.doe.dev@gmail.com',
      department: 'Engineering',
      designation: 'Senior Frontend Engineer',
      managerName: 'Sarah Jenkins',
      location: 'Bangalore, India',
      joiningDate: new Date('2023-03-01'),
      dateOfBirth: new Date('1994-08-12'),
      gender: 'Male',
      maritalStatus: 'Single',
      nationality: 'Indian',
      bloodGroup: 'B+',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      bio: 'Senior Frontend Engineer passionate about React, TypeScript, and architecting lightning-fast enterprise user interfaces.',
      whatILoveAboutJob: 'Solving challenging architectural problems, crafting pixel-perfect interactions, and seeing millions of users engage smoothly.',
      interestsAndHobbies: 'Competitive Chess, Trekking in Western Ghats, Building open-source web tools.',
      addressStreet: '104 Innovation Hub, HSR Layout Sector 2',
      addressCity: 'Bangalore',
      addressState: 'Karnataka',
      addressZip: '560102',
      bankName: 'State Bank of India',
      bankAccountNo: '30987654321',
      bankIfsc: 'SBIN0004567',
      panNumber: 'BNZPD4567K',
      uanNumber: '100987654321',
      skills: ['React 18', 'TypeScript', 'TailwindCSS', 'Next.js', 'Redux / Zustand', 'UI/UX Design'],
      certifications: [
        { title: 'Meta Certified Frontend Developer', issuer: 'Coursera', year: '2023' },
        { title: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services', year: '2024' },
      ],
      baseWage: 50000, // Exactly ₹50,000 / Month matching Image 1
      currentStatus: 'PRESENT',
    },
    {
      email: 'jane.smith@dayflow.com',
      employeeId: 'OIJA20230002',
      firstName: 'Jane',
      lastName: 'Smith',
      phone: '+91 9876543220',
      personalEmail: 'jane.smith.design@gmail.com',
      department: 'Design',
      designation: 'Lead UI/UX Designer',
      managerName: 'Sarah Jenkins',
      location: 'Mumbai, India',
      joiningDate: new Date('2023-06-10'),
      dateOfBirth: new Date('1995-11-25'),
      gender: 'Female',
      maritalStatus: 'Single',
      nationality: 'Indian',
      bloodGroup: 'A+',
      avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
      bio: 'Lead product designer shaping the design system, user research protocols, and aesthetic quality of Dayflow HRMS.',
      whatILoveAboutJob: 'Translating complex workflows into intuitive, clean, and delightful UI patterns that make work life simpler.',
      interestsAndHobbies: 'Typography, Watercolor Painting, Photography, Exploring coffee roasteries.',
      addressStreet: '55 Creative Boulevard, Bandra West',
      addressCity: 'Mumbai',
      addressState: 'Maharashtra',
      addressZip: '400050',
      bankName: 'ICICI Bank',
      bankAccountNo: '002305001234',
      bankIfsc: 'ICIC0000023',
      panNumber: 'CPXPS9876M',
      uanNumber: '100876543210',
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
      personalEmail: 'michael.chen.arch@gmail.com',
      department: 'Engineering',
      designation: 'Backend Architect',
      managerName: 'Sarah Jenkins',
      location: 'Hyderabad, India',
      joiningDate: new Date('2024-01-10'),
      dateOfBirth: new Date('1992-03-14'),
      gender: 'Male',
      maritalStatus: 'Married',
      nationality: 'Indian',
      bloodGroup: 'AB+',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      bio: 'Systems architect specializing in high-concurrency Node.js microservices, PostgreSQL indexing, and cloud resilience.',
      whatILoveAboutJob: 'Designing bulletproof APIs, high-availability architecture, and ensuring sub-50ms response times globally.',
      interestsAndHobbies: 'Home Automation, Badminton, Specialty Coffee brewing.',
      addressStreet: '77 Cyber City, HITEC City',
      addressCity: 'Hyderabad',
      addressState: 'Telangana',
      addressZip: '500081',
      bankName: 'Axis Bank',
      bankAccountNo: '918020034567890',
      bankIfsc: 'UTIB0000123',
      panNumber: 'DEXPC3210L',
      uanNumber: '100765432109',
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
      personalEmail: 'priya.patel.growth@gmail.com',
      department: 'Marketing',
      designation: 'Digital Marketing Strategist',
      managerName: 'Sarah Jenkins',
      location: 'Ahmedabad, India',
      joiningDate: new Date('2024-02-01'),
      dateOfBirth: new Date('1996-07-08'),
      gender: 'Female',
      maritalStatus: 'Single',
      nationality: 'Indian',
      bloodGroup: 'O-',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      bio: 'Growth strategist specializing in B2B SaaS demand generation, brand positioning, and customer retention pipelines.',
      whatILoveAboutJob: 'Analyzing campaign telemetry, telling compelling product stories, and driving measurable customer growth.',
      interestsAndHobbies: 'Podcasting, Classical Dance (Kathak), Travel blogging.',
      addressStreet: '12 Sunrise Arcade, SG Highway',
      addressCity: 'Ahmedabad',
      addressState: 'Gujarat',
      addressZip: '380054',
      bankName: 'Kotak Mahindra Bank',
      bankAccountNo: '1234567890',
      bankIfsc: 'KKBK0000123',
      panNumber: 'EPKPP1122Q',
      uanNumber: '100654321098',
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
      personalEmail: 'alex.morgan.fin@gmail.com',
      department: 'Finance',
      designation: 'Senior Financial Analyst',
      managerName: 'Sarah Jenkins',
      location: 'Pune, India',
      joiningDate: new Date('2024-04-15'),
      dateOfBirth: new Date('1993-09-30'),
      gender: 'Male',
      maritalStatus: 'Single',
      nationality: 'Indian',
      bloodGroup: 'B-',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      bio: 'Financial analyst overseeing corporate ledger, Indian tax compliance, and payroll auditing.',
      whatILoveAboutJob: 'Ensuring financial clarity, streamlining payroll disbursements, and finding tax optimization strategies.',
      interestsAndHobbies: 'Equity Investing, Cycling, Playing Acoustic Guitar.',
      addressStreet: '88 Commerce Hub, Viman Nagar',
      addressCity: 'Pune',
      addressState: 'Maharashtra',
      addressZip: '411014',
      bankName: 'HDFC Bank',
      bankAccountNo: '50100987654321',
      bankIfsc: 'HDFC0001234',
      panNumber: 'FAPAM3344R',
      uanNumber: '100543210987',
      skills: ['Financial Modeling', 'Indian Statutory Compliance', 'Excel/VBA', 'Tableau', 'Tax Planning'],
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
            personalEmail: empSeed.personalEmail,
            company: 'Odoo India Pvt Ltd',
            companyCode: 'OI',
            department: empSeed.department,
            designation: empSeed.designation,
            managerName: empSeed.managerName,
            location: empSeed.location,
            joiningDate: empSeed.joiningDate,
            employmentType: 'Full-time',
            dateOfBirth: empSeed.dateOfBirth,
            gender: empSeed.gender,
            maritalStatus: empSeed.maritalStatus,
            nationality: empSeed.nationality,
            bloodGroup: empSeed.bloodGroup,
            avatarUrl: empSeed.avatarUrl,
            bio: empSeed.bio,
            whatILoveAboutJob: empSeed.whatILoveAboutJob,
            interestsAndHobbies: empSeed.interestsAndHobbies,
            addressStreet: empSeed.addressStreet,
            addressCity: empSeed.addressCity,
            addressState: empSeed.addressState,
            addressZip: empSeed.addressZip,
            addressCountry: 'India',
            bankName: empSeed.bankName,
            bankAccountNo: empSeed.bankAccountNo,
            bankIfsc: empSeed.bankIfsc,
            panNumber: empSeed.panNumber,
            uanNumber: empSeed.uanNumber,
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
          workingDaysPerWeek: 5,
          breakTimeHours: 1.0,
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
              description: c.description,
              order: c.order,
            })),
          },
        },
      });
    }
  }

  // 3. Create Rich 60-Day Attendance History for All Employees
  const today = new Date();
  const todayStr = getTodayDateString(today);
  const attendancesToCreate: any[] = [];

  // Per-employee attendance patterns for realism
  const employeePatterns: Record<string, { absentRate: number; halfDayRate: number; leaveRate: number; overtimeBias: number }> = {
    0: { absentRate: 0.03, halfDayRate: 0.04, leaveRate: 0.03, overtimeBias: 1.2 }, // John - diligent
    1: { absentRate: 0.05, halfDayRate: 0.05, leaveRate: 0.08, overtimeBias: 0.8 }, // Jane  - on leave sometimes
    2: { absentRate: 0.02, halfDayRate: 0.02, leaveRate: 0.02, overtimeBias: 1.5 }, // Michael - heavy overtime
    3: { absentRate: 0.07, halfDayRate: 0.06, leaveRate: 0.05, overtimeBias: 0.7 }, // Priya - more absent days
    4: { absentRate: 0.04, halfDayRate: 0.04, leaveRate: 0.03, overtimeBias: 1.0 }, // Alex - average
  };

  for (let empIdx = 0; empIdx < createdEmployees.length; empIdx++) {
    const emp = createdEmployees[empIdx];
    const pattern = employeePatterns[empIdx] || employeePatterns[4];

    for (let i = 60; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = getTodayDateString(d);
      const dayOfWeek = d.getDay();

      if (dayOfWeek === 0 || dayOfWeek === 6) continue; // Skip weekends

      if (i === 0) {
        // Today's attendance based on employee status
        if (emp.currentStatus === 'PRESENT') {
          const inTime = new Date(d);
          inTime.setHours(9, 5 + Math.floor(Math.random() * 25), 0, 0);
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
        } else if (emp.currentStatus === 'ABSENT') {
          attendancesToCreate.push({
            employeeId: emp.id,
            date: dateStr,
            status: 'ABSENT',
            notes: 'Not marked present',
          });
        }
        continue;
      }

      // Determine day status probabilistically
      const roll = Math.random();
      let dayStatus: string;

      if (roll < pattern.leaveRate) {
        dayStatus = 'LEAVE';
      } else if (roll < pattern.leaveRate + pattern.absentRate) {
        dayStatus = 'ABSENT';
      } else if (roll < pattern.leaveRate + pattern.absentRate + pattern.halfDayRate) {
        dayStatus = 'HALF_DAY';
      } else {
        dayStatus = 'PRESENT';
      }

      if (dayStatus === 'ABSENT') {
        attendancesToCreate.push({
          employeeId: emp.id,
          date: dateStr,
          status: 'ABSENT',
          workHours: 0,
          extraHours: 0,
        });
      } else if (dayStatus === 'LEAVE') {
        attendancesToCreate.push({
          employeeId: emp.id,
          date: dateStr,
          status: 'LEAVE',
          notes: 'Approved leave',
          workHours: 0,
          extraHours: 0,
        });
      } else if (dayStatus === 'HALF_DAY') {
        const inTime = new Date(d);
        inTime.setHours(9, 10 + Math.floor(Math.random() * 20), 0, 0);
        const outTime = new Date(d);
        outTime.setHours(13, 30 + Math.floor(Math.random() * 20), 0, 0);
        const wh = 4.0 + Math.random() * 0.5;
        attendancesToCreate.push({
          employeeId: emp.id,
          date: dateStr,
          checkInTime: inTime,
          checkOutTime: outTime,
          workHours: parseFloat(wh.toFixed(2)),
          workDurationFormatted: '04:30',
          extraHours: 0,
          status: 'HALF_DAY',
        });
      } else {
        // PRESENT - realistic check-in between 8:45 AM and 9:30 AM
        const inMinOffset = Math.floor(Math.random() * 45); // 0–44 min past 9
        const earlyOrLate = Math.random() < 0.2 ? -15 : 0; // 20% chance early
        const inTime = new Date(d);
        inTime.setHours(9, inMinOffset + earlyOrLate, 0, 0);

        // Overtime bias affects check-out time
        const baseHours = 8.0 + (Math.random() * 1.5 * pattern.overtimeBias);
        const workHours = parseFloat(Math.min(baseHours, 11.0).toFixed(2));
        const outTime = new Date(inTime.getTime() + workHours * 3600 * 1000);
        const extraHours = parseFloat(Math.max(0, workHours - 8.0).toFixed(2));

        const totalMins = Math.round(workHours * 60);
        const wdHH = String(Math.floor(totalMins / 60)).padStart(2, '0');
        const wdMM = String(totalMins % 60).padStart(2, '0');

        attendancesToCreate.push({
          employeeId: emp.id,
          date: dateStr,
          checkInTime: inTime,
          checkOutTime: outTime,
          workHours,
          workDurationFormatted: `${wdHH}:${wdMM}`,
          extraHours,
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

  console.log(`✅ Created ${attendancesToCreate.length} attendance records (60-day history).`);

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
        reason: 'Family wedding ceremony and annual leave in hometown.',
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
        reviewedBy: 'Sarah Jenkins',
      },
    });
  }

  console.log('✅ Seed completed successfully with Indian Enterprise data!');
  console.log('\n--- Dayflow HRMS Test Credentials ---');
  console.log('👑 Admin:');
  console.log('   Email:    admin@dayflow.com');
  console.log('   Password: Admin@123456');
  console.log('\n👤 Employees (Password for all: Password@123):');
  console.log('   1. John Doe       (OIJO20230001 / john.doe@dayflow.com) - Senior Frontend Eng (Wage: ₹50,000/mo)');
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
