import React, { useState } from 'react';
import { Copy, Check, UserPlus, ShieldCheck, Sparkles } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { employeeService, CreateEmployeeResponse } from '../../services/employeeService';
import { useToast } from '../../context/ToastContext';
import { DEPARTMENTS } from '../../utils/constants';

interface CreateEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const CreateEmployeeModal: React.FC<CreateEmployeeModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { success, error } = useToast();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    department: 'Engineering',
    designation: '',
    joiningDate: new Date().toISOString().split('T')[0],
    baseWage: '75000',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [createdResult, setCreatedResult] = useState<CreateEmployeeResponse | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      department: 'Engineering',
      designation: '',
      joiningDate: new Date().toISOString().split('T')[0],
      baseWage: '75000',
    });
    setCreatedResult(null);
    setCopiedField(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName.trim() || !formData.lastName.trim() || !formData.email.trim() || !formData.designation.trim()) {
      error('Please fill in all required fields.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await employeeService.createEmployee({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim() || undefined,
        department: formData.department,
        designation: formData.designation.trim(),
        joiningDate: formData.joiningDate,
        baseWage: Number(formData.baseWage) || 50000,
      });

      setCreatedResult(res);
      success('Employee created successfully with system-generated credentials.');
      onSuccess();
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to create employee. Please check details.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={createdResult ? 'Employee Credentials Generated' : 'Create New Employee'}
      subtitle={
        createdResult
          ? 'System generated credentials for initial employee onboarding'
          : 'Employee ID and temporary password will be automatically generated'
      }
      maxWidth="lg"
    >
      {createdResult ? (
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
            <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-emerald-900">Employee Created Successfully</h4>
              <p className="text-xs text-emerald-700 mt-1">
                The account has been provisioned. Share these initial credentials with <strong>{createdResult.employee.fullName}</strong>.
              </p>
            </div>
          </div>

          <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
            {/* Auto-Generated Employee ID */}
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Generated Employee ID
              </label>
              <div className="flex items-center justify-between mt-1 bg-white border border-slate-200 rounded-lg px-3 py-2">
                <span className="font-mono text-sm font-bold text-slate-900">
                  {createdResult.credentials.employeeId}
                </span>
                <button
                  type="button"
                  onClick={() => copyToClipboard(createdResult.credentials.employeeId, 'empId')}
                  className="text-slate-500 hover:text-slate-800 text-xs flex items-center gap-1 font-medium px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 transition-colors"
                >
                  {copiedField === 'empId' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Auto-Generated Temporary Password */}
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Temporary Initial Password
              </label>
              <div className="flex items-center justify-between mt-1 bg-white border border-slate-200 rounded-lg px-3 py-2">
                <span className="font-mono text-sm font-bold text-slate-900">
                  {createdResult.credentials.temporaryPassword}
                </span>
                <button
                  type="button"
                  onClick={() => copyToClipboard(createdResult.credentials.temporaryPassword, 'password')}
                  className="text-slate-500 hover:text-slate-800 text-xs flex items-center gap-1 font-medium px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 transition-colors"
                >
                  {copiedField === 'password' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Login Email
              </label>
              <p className="text-sm font-medium text-slate-800 mt-0.5">{createdResult.credentials.email}</p>
            </div>
          </div>

          <div className="p-3 bg-amber-50 rounded-lg border border-amber-200/80 text-xs text-amber-800 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
            <span>The employee will be prompted to change this temporary password upon first sign in.</span>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="primary" onClick={handleClose}>
              Done & Close
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="First Name"
              placeholder="e.g. Robert"
              required
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
            />
            <Input
              label="Last Name"
              placeholder="e.g. Taylor"
              required
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Work Email"
              type="email"
              placeholder="e.g. robert.taylor@dayflow.com"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
            <Input
              label="Phone Number"
              placeholder="e.g. +91 98765 43210"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Department <span className="text-rose-500">*</span>
              </label>
              <select
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-850 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 shadow-xs"
              >
                {DEPARTMENTS.filter((d) => d !== 'All Departments').map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Job Designation"
              placeholder="e.g. DevOps Engineer"
              required
              value={formData.designation}
              onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Joining Date"
              type="date"
              required
              value={formData.joiningDate}
              onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
            />
            <Input
              label="Monthly Base Wage (₹)"
              type="number"
              min="0"
              step="1000"
              required
              value={formData.baseWage}
              onChange={(e) => setFormData({ ...formData, baseWage: e.target.value })}
            />
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-600 shrink-0" />
            <span>
              Employee ID format: <strong>[OI][Initials][Year][Serial]</strong> (e.g. OIRT{new Date().getFullYear()}0001)
            </span>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isLoading}
              leftIcon={<UserPlus className="w-4 h-4" />}
            >
              Create Employee
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};
