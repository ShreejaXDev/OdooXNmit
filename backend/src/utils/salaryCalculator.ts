export interface RawSalaryComponentInput {
  name: string;
  type: 'EARNING' | 'DEDUCTION';
  calculationType: 'PERCENTAGE' | 'FIXED_AMOUNT';
  calculationBasis: 'Wage' | 'Basic Salary' | 'Fixed';
  value: number; // percentage (e.g. 50) or fixed amount (e.g. 2000)
}

export interface CalculatedSalaryComponent extends RawSalaryComponentInput {
  id?: string;
  monthlyAmount: number;
  annualAmount: number;
  order: number;
}

export interface SalaryCalculationResult {
  baseWage: number;
  monthlyGross: number;
  monthlyNet: number;
  annualCTC: number;
  components: CalculatedSalaryComponent[];
}

/**
 * Standard default salary breakdown template for Indian / Global HRMS
 */
export const DEFAULT_SALARY_COMPONENTS: RawSalaryComponentInput[] = [
  {
    name: 'Basic Salary',
    type: 'EARNING',
    calculationType: 'PERCENTAGE',
    calculationBasis: 'Wage',
    value: 50, // 50% of Wage
  },
  {
    name: 'House Rent Allowance (HRA)',
    type: 'EARNING',
    calculationType: 'PERCENTAGE',
    calculationBasis: 'Basic Salary',
    value: 50, // 50% of Basic
  },
  {
    name: 'Standard Allowance',
    type: 'EARNING',
    calculationType: 'PERCENTAGE',
    calculationBasis: 'Wage',
    value: 15, // 15% of Wage
  },
  {
    name: 'Performance Bonus',
    type: 'EARNING',
    calculationType: 'FIXED_AMOUNT',
    calculationBasis: 'Fixed',
    value: 3000,
  },
  {
    name: 'Leave Travel Allowance (LTA)',
    type: 'EARNING',
    calculationType: 'FIXED_AMOUNT',
    calculationBasis: 'Fixed',
    value: 2000,
  },
  {
    name: 'Provident Fund (PF - Employee)',
    type: 'DEDUCTION',
    calculationType: 'PERCENTAGE',
    calculationBasis: 'Basic Salary',
    value: 12, // 12% of Basic
  },
  {
    name: 'Professional Tax (PT)',
    type: 'DEDUCTION',
    calculationType: 'FIXED_AMOUNT',
    calculationBasis: 'Fixed',
    value: 200,
  },
];

/**
 * Calculates complete salary breakdown from base wage and component rules
 */
export function calculateSalaryStructure(
  baseWage: number,
  componentsInput: RawSalaryComponentInput[] = DEFAULT_SALARY_COMPONENTS
): SalaryCalculationResult {
  let basicSalaryAmount = 0;

  // 1. Pass 1: Find/Calculate Basic Salary first so dependent components can reference it
  const basicComp = componentsInput.find(
    (c) => c.name.toLowerCase().includes('basic') && c.type === 'EARNING'
  );
  if (basicComp) {
    if (basicComp.calculationType === 'PERCENTAGE') {
      basicSalaryAmount = (baseWage * basicComp.value) / 100;
    } else {
      basicSalaryAmount = basicComp.value;
    }
  } else {
    basicSalaryAmount = baseWage * 0.5; // fallback 50%
  }

  let totalEarnings = 0;
  let totalDeductions = 0;

  const calculatedComponents: CalculatedSalaryComponent[] = componentsInput.map(
    (comp, index) => {
      let monthlyAmount = 0;

      if (comp.calculationType === 'FIXED_AMOUNT') {
        monthlyAmount = comp.value;
      } else {
        // Percentage based
        if (comp.calculationBasis === 'Basic Salary') {
          monthlyAmount = (basicSalaryAmount * comp.value) / 100;
        } else {
          // Basis is total Wage
          monthlyAmount = (baseWage * comp.value) / 100;
        }
      }

      monthlyAmount = Math.round(monthlyAmount * 100) / 100;
      const annualAmount = Math.round(monthlyAmount * 12 * 100) / 100;

      if (comp.type === 'EARNING') {
        totalEarnings += monthlyAmount;
      } else {
        totalDeductions += monthlyAmount;
      }

      return {
        ...comp,
        monthlyAmount,
        annualAmount,
        order: index,
      };
    }
  );

  totalEarnings = Math.round(totalEarnings * 100) / 100;
  totalDeductions = Math.round(totalDeductions * 100) / 100;
  const monthlyNet = Math.round((totalEarnings - totalDeductions) * 100) / 100;
  const annualCTC = Math.round(totalEarnings * 12 * 100) / 100;

  return {
    baseWage,
    monthlyGross: totalEarnings,
    monthlyNet,
    annualCTC,
    components: calculatedComponents,
  };
}
