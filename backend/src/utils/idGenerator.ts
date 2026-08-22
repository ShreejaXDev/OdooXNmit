import prisma from './prisma';
import { ENV } from '../config/env';

/**
 * Generates an Employee ID following the format:
 * [First 2 letters of company][First 2 letters of employee first/last name][Year of joining][Serial number for that year (4 digits)]
 * Example: OIJO20230001
 */
export async function generateEmployeeId(
  firstName: string,
  lastName: string,
  joiningDate: Date = new Date(),
  customCompanyCode?: string
): Promise<string> {
  const companyCode = (customCompanyCode || ENV.COMPANY_CODE || 'OI').toUpperCase().slice(0, 2);
  
  // First 2 letters of first name or first letters of first & last name
  const nameCode = (
    (firstName.charAt(0) || 'E') + (lastName.charAt(0) || firstName.charAt(1) || 'X')
  ).toUpperCase().slice(0, 2);

  const year = joiningDate.getFullYear().toString();
  
  // Find highest serial number for this year in the database
  const prefix = `${companyCode}`;
  const yearPattern = `${year}`;
  
  // Query all employees who joined in this year or have matching prefix pattern
  const existingEmployees = await prisma.employee.findMany({
    where: {
      employeeId: {
        contains: yearPattern,
      },
    },
    select: {
      employeeId: true,
    },
  });

  let maxSerial = 0;
  for (const emp of existingEmployees) {
    // Check if ends with 4 digits
    const match = emp.employeeId.match(/(\d{4})$/);
    if (match) {
      const serial = parseInt(match[1], 10);
      if (!isNaN(serial) && serial > maxSerial) {
        maxSerial = serial;
      }
    }
  }

  const nextSerial = (maxSerial + 1).toString().padStart(4, '0');
  return `${companyCode}${nameCode}${year}${nextSerial}`;
}

/**
 * Generates a strong temporary password for initial employee creation
 */
export function generateTemporaryPassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%';
  let password = 'Temp@';
  for (let i = 0; i < 6; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}
