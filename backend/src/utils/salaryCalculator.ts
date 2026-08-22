export interface RawSalaryComponentInput {
  name: string;
  type: 'EARNING' | 'DEDUCTION';
  calculationType: 'PERCENTAGE' | 'FIXED_AMOUNT';
  calculationBasis: 'Wage' | 'Basic Salary' | 'Fixed';
  value: number; // percentage (e.g. 50, 8.33) or fixed amount (e.g. 4167, 200)
  description?: string;
}

export interface CalculatedSalaryComponent extends RawSalaryComponentInput {
  id?: string;
  monthlyAmount: number;
  annualAmount: number;
  percentageDisplay?: string;
  order: number;
}

export interface SalaryCalculationResult {
  baseWage: number;
  monthlyGross: number;
  monthlyNet: number;
  annualCTC: number;
  workingDaysPerWeek: number;
  breakTimeHours: number;
  components: CalculatedSalaryComponent[];
}

/**
 * Standard Indian HRMS Salary Component Blueprint matching Dayflow Wireframe Specification
 */
export const DEFAULT_SALARY_COMPONENTS: RawSalaryComponentInput[] = [
  {
    name: 'Basic Salary',
    type: 'EARNING',
    calculationType: 'PERCENTAGE',
    calculationBasis: 'Wage',
    value: 50.0, // 50% of Wage
    description: 'Define Basic salary from company cost compute it based on monthly wages',
  },
  {
    name: 'House Rent Allowance (HRA)',
    type: 'EARNING',
    calculationType: 'PERCENTAGE',
    calculationBasis: 'Basic Salary',
    value: 50.0, // 50% of Basic Salary
    description: 'HRA provided to employees 50% of the basic salary',
  },
  {
    name: 'Standard Allowance',
    type: 'EARNING',
    calculationType: 'FIXED_AMOUNT',
    calculationBasis: 'Fixed',
    value: 4167.0,
    description: 'A standard allowance is a predetermined, fixed amount provided to employee as part of their salary',
  },
  {
    name: 'Performance Bonus',
    type: 'EARNING',
    calculationType: 'PERCENTAGE',
    calculationBasis: 'Basic Salary',
    value: 8.33,
    description: 'Variable amount paid during payroll. The value defined by the company and calculated as % of the basic salary',
  },
  {
    name: 'Leave Travel Allowance (LTA)',
    type: 'EARNING',
    calculationType: 'PERCENTAGE',
    calculationBasis: 'Basic Salary',
    value: 8.33,
    description: 'LTA is paid by the company to employees to cover their travel expenses and calculated as % of the basic salary',
  },
  {
    name: 'Fixed Allowance',
    type: 'EARNING',
    calculationType: 'FIXED_AMOUNT',
    calculationBasis: 'Fixed',
    value: 2918.0, // Computed as balance
    description: 'Fixed allowance portion of wages is determined after calculating all salary components',
  },
  {
    name: 'Provident Fund (PF - Employee)',
    type: 'DEDUCTION',
    calculationType: 'PERCENTAGE',
    calculationBasis: 'Basic Salary',
    value: 12.0, // 12% of Basic Salary
    description: 'PF is calculated based on the basic salary',
  },
  {
    name: 'Provident Fund (PF - Employer)',
    type: 'DEDUCTION',
    calculationType: 'PERCENTAGE',
    calculationBasis: 'Basic Salary',
    value: 12.0, // 12% of Basic Salary
    description: 'Employer PF contribution calculated based on the basic salary',
  },
  {
    name: 'Professional Tax (PT)',
    type: 'DEDUCTION',
    calculationType: 'FIXED_AMOUNT',
    calculationBasis: 'Fixed',
    value: 200.0,
    description: 'Professional Tax deducted from the Gross salary',
  },
];

/**
 * Calculates complete salary breakdown from base wage and component rules
 */
export function calculateSalaryStructure(
  baseWage: number,
  componentsInput: RawSalaryComponentInput[] = DEFAULT_SALARY_COMPONENTS,
  workingDaysPerWeek: number = 5,
  breakTimeHours: number = 1.0
): SalaryCalculationResult {
  const wage = Number(baseWage) || 50000;

  // 1. Basic Salary (50% of Wage)
  const basicSalaryAmount = wage * 0.5;

  let totalEarnings = 0;
  let totalDeductions = 0;

  // First calculate non-fixed-allowance earnings
  const calculatedComponents: CalculatedSalaryComponent[] = [];
  let otherEarningsSum = 0;

  componentsInput.forEach((comp, index) => {
    let monthlyAmount = 0;
    let percentageDisplay = '';

    if (comp.name.toLowerCase().includes('fixed allowance')) {
      // Will calculate in pass 2
      return;
    }

    if (comp.calculationType === 'PERCENTAGE') {
      if (comp.calculationBasis === 'Wage') {
        monthlyAmount = (wage * comp.value) / 100;
        percentageDisplay = `${comp.value.toFixed(2)} %`;
      } else {
        // Basic Salary basis
        monthlyAmount = (basicSalaryAmount * comp.value) / 100;
        percentageDisplay = `${comp.value.toFixed(2)} %`;
      }
    } else {
      monthlyAmount = comp.value;
      percentageDisplay = `${((monthlyAmount / basicSalaryAmount) * 100).toFixed(2)} %`;
    }

    monthlyAmount = Math.round(monthlyAmount * 100) / 100;
    const annualAmount = Math.round(monthlyAmount * 12 * 100) / 100;

    if (comp.type === 'EARNING') {
      totalEarnings += monthlyAmount;
      otherEarningsSum += monthlyAmount;
    } else {
      // Deductions
      totalDeductions += monthlyAmount;
    }

    calculatedComponents.push({
      ...comp,
      monthlyAmount,
      annualAmount,
      percentageDisplay,
      order: index,
    });
  });

  // Pass 2: Calculate Fixed Allowance as balancing amount (Wage - other earnings)
  const fixedAllowanceComp = componentsInput.find(c => c.name.toLowerCase().includes('fixed allowance'));
  if (fixedAllowanceComp) {
    const fixedAmount = Math.max(0, wage - otherEarningsSum);
    const roundedFixed = Math.round(fixedAmount * 100) / 100;
    totalEarnings += roundedFixed;

    calculatedComponents.splice(5, 0, {
      ...fixedAllowanceComp,
      monthlyAmount: roundedFixed,
      annualAmount: Math.round(roundedFixed * 12 * 100) / 100,
      percentageDisplay: `${((roundedFixed / basicSalaryAmount) * 100).toFixed(2)} %`,
      order: 5,
    });
  }

  totalEarnings = Math.round(totalEarnings * 100) / 100;
  totalDeductions = Math.round(totalDeductions * 100) / 100;
  const monthlyNet = Math.round((wage - totalDeductions) * 100) / 100;
  const annualCTC = Math.round(wage * 12 * 100) / 100;

  return {
    baseWage: wage,
    monthlyGross: wage,
    monthlyNet,
    annualCTC,
    workingDaysPerWeek,
    breakTimeHours,
    components: calculatedComponents,
  };
}
