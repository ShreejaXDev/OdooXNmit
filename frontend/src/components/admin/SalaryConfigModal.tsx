import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Calculator, Check, ShieldCheck } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { SalaryStructure, SalaryComponent } from '../../types';
import { payrollService } from '../../services/payrollService';
import { useToast } from '../../context/ToastContext';
import { formatCurrency } from '../../utils/formatters';

interface SalaryConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  salaryData: SalaryStructure | null;
  onSuccess: () => void;
}

export const SalaryConfigModal: React.FC<SalaryConfigModalProps> = ({
  isOpen,
  onClose,
  salaryData,
  onSuccess,
}) => {
  const { success, error } = useToast();

  const [baseWage, setBaseWage] = useState<number>(75000);
  const [components, setComponents] = useState<SalaryComponent[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    if (salaryData) {
      setBaseWage(salaryData.baseWage || 75000);
      setComponents(
        salaryData.components && salaryData.components.length > 0
          ? salaryData.components
          : [
              {
                name: 'Basic Salary',
                type: 'EARNING',
                calculationType: 'PERCENTAGE',
                calculationBasis: 'Wage',
                value: 50,
              },
              {
                name: 'House Rent Allowance (HRA)',
                type: 'EARNING',
                calculationType: 'PERCENTAGE',
                calculationBasis: 'Basic Salary',
                value: 50,
              },
              {
                name: 'Standard Allowance',
                type: 'EARNING',
                calculationType: 'FIXED_AMOUNT',
                calculationBasis: 'Fixed',
                value: 12500,
              },
              {
                name: 'Provident Fund (PF)',
                type: 'DEDUCTION',
                calculationType: 'PERCENTAGE',
                calculationBasis: 'Basic Salary',
                value: 12,
              },
            ]
      );
    }
  }, [salaryData]);

  // Dynamic Live Calculator
  const calculateComponentAmount = (comp: SalaryComponent): number => {
    if (comp.calculationType === 'FIXED_AMOUNT') {
      return Number(comp.value) || 0;
    }
    const basisWage = comp.calculationBasis === 'Wage' ? baseWage : baseWage * 0.5;
    return (basisWage * (Number(comp.value) || 0)) / 100;
  };

  const totalEarnings = components
    .filter((c) => c.type === 'EARNING')
    .reduce((sum, c) => sum + calculateComponentAmount(c), 0);

  const totalDeductions = components
    .filter((c) => c.type === 'DEDUCTION')
    .reduce((sum, c) => sum + calculateComponentAmount(c), 0);

  const grossMonthly = baseWage;
  const netMonthly = grossMonthly - totalDeductions;
  const ctcAnnual = grossMonthly * 12;

  const handleAddComponent = () => {
    setComponents([
      ...components,
      {
        name: 'New Allowance',
        type: 'EARNING',
        calculationType: 'FIXED_AMOUNT',
        calculationBasis: 'Fixed',
        value: 2000,
      },
    ]);
  };

  const handleRemoveComponent = (index: number) => {
    setComponents(components.filter((_, i) => i !== index));
  };

  const handleUpdateComponent = (index: number, fields: Partial<SalaryComponent>) => {
    const updated = [...components];
    updated[index] = { ...updated[index], ...fields };
    setComponents(updated);
  };

  const handleSave = async () => {
    if (!salaryData) return;
    setIsLoading(true);
    try {
      await payrollService.updateSalary(salaryData.employeeId, {
        baseWage: Number(baseWage),
        components,
      });
      success('Salary structure updated successfully.');
      onSuccess();
      onClose();
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to update salary structure.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!salaryData) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Configure Salary Structure"
      subtitle={`Configuring payroll formula for ${salaryData.employeeName || 'Employee'}`}
      maxWidth="3xl"
    >
      <div className="space-y-6">
        {/* Base Monthly Wage Input & Live Metrics Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Monthly Base Wage (₹) *
            </label>
            <input
              type="number"
              min="0"
              step="1000"
              value={baseWage}
              onChange={(e) => setBaseWage(Math.max(0, Number(e.target.value)))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-bold text-slate-900 focus:border-brand-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-col justify-center">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Gross Monthly</span>
            <span className="text-base font-bold text-slate-900">{formatCurrency(grossMonthly)}</span>
          </div>

          <div className="flex flex-col justify-center">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Total Deductions</span>
            <span className="text-base font-bold text-rose-600">-{formatCurrency(totalDeductions)}</span>
          </div>

          <div className="flex flex-col justify-center">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Net Take-Home</span>
            <span className="text-base font-bold text-emerald-600">{formatCurrency(netMonthly)}</span>
          </div>
        </div>

        {/* Salary Components Table */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Itemized Salary Components & Formulas
            </h4>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddComponent}
              leftIcon={<Plus className="w-3.5 h-3.5" />}
            >
              Add Component
            </Button>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-100/75 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="p-3 font-semibold">Component Name</th>
                  <th className="p-3 font-semibold">Type</th>
                  <th className="p-3 font-semibold">Calculation</th>
                  <th className="p-3 font-semibold">Value / %</th>
                  <th className="p-3 font-semibold text-right">Calculated</th>
                  <th className="p-3 font-semibold text-center w-10">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {components.map((comp, idx) => {
                  const calculated = calculateComponentAmount(comp);
                  return (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="p-2.5">
                        <input
                          type="text"
                          value={comp.name}
                          onChange={(e) => handleUpdateComponent(idx, { name: e.target.value })}
                          className="w-full px-2 py-1 border border-slate-200 rounded-md font-medium text-slate-850 focus:border-brand-500 text-xs"
                        />
                      </td>
                      <td className="p-2.5">
                        <select
                          value={comp.type}
                          onChange={(e) =>
                            handleUpdateComponent(idx, { type: e.target.value as 'EARNING' | 'DEDUCTION' })
                          }
                          className="px-2 py-1 border border-slate-200 rounded-md text-xs font-semibold"
                        >
                          <option value="EARNING">Earning (+)</option>
                          <option value="DEDUCTION">Deduction (-)</option>
                        </select>
                      </td>
                      <td className="p-2.5">
                        <select
                          value={comp.calculationType}
                          onChange={(e) =>
                            handleUpdateComponent(idx, {
                              calculationType: e.target.value as 'PERCENTAGE' | 'FIXED_AMOUNT',
                              calculationBasis: e.target.value === 'PERCENTAGE' ? 'Basic Salary' : 'Fixed',
                            })
                          }
                          className="px-2 py-1 border border-slate-200 rounded-md text-xs"
                        >
                          <option value="PERCENTAGE">% Percentage</option>
                          <option value="FIXED_AMOUNT">Fixed Amount</option>
                        </select>
                      </td>
                      <td className="p-2.5">
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            value={comp.value}
                            onChange={(e) =>
                              handleUpdateComponent(idx, { value: Number(e.target.value) })
                            }
                            className="w-20 px-2 py-1 border border-slate-200 rounded-md font-mono text-xs"
                          />
                          <span className="text-slate-400 font-mono">
                            {comp.calculationType === 'PERCENTAGE' ? '%' : '₹'}
                          </span>
                        </div>
                      </td>
                      <td className="p-2.5 text-right font-mono font-bold text-slate-900">
                        {formatCurrency(calculated)}
                      </td>
                      <td className="p-2.5 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveComponent(idx)}
                          className="text-slate-400 hover:text-rose-600 p-1 rounded transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <div className="text-xs text-slate-500">
            Annual Cost to Company (CTC): <strong>{formatCurrency(ctcAnnual)}</strong>
          </div>
          <div className="flex items-center gap-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              isLoading={isLoading}
              onClick={handleSave}
              leftIcon={<Check className="w-4 h-4" />}
            >
              Save Configuration
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
