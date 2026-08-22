import React, { useState, useEffect } from 'react';
import {
  Pencil,
  Save,
  X,
  Plus,
  Trash2,
  Lock,
  Building2,
  MapPin,
  UserCheck,
  CreditCard,
  Shield,
  KeyRound,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { Avatar } from '../common/Avatar';
import { StatusIndicator } from '../common/StatusIndicator';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Employee, SalaryStructure, SalaryComponent } from '../../types';
import { employeeService } from '../../services/employeeService';
import { payrollService } from '../../services/payrollService';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { formatDate, formatCurrency } from '../../utils/formatters';

interface ProfileViewComponentProps {
  employee: Employee;
  isAdminView: boolean;
  onUpdateSuccess?: (updated: Employee) => void;
}

// Defensive helper to parse strings/objects into string arrays safely
const parseList = (val: any): string[] => {
  if (!val) return [];
  if (Array.isArray(val)) {
    return val.map((item) => {
      if (typeof item === 'object' && item !== null) {
        return item.title || item.name || JSON.stringify(item);
      }
      return String(item);
    });
  }
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => {
          if (typeof item === 'object' && item !== null) {
            return item.title || item.name || JSON.stringify(item);
          }
          return String(item);
        });
      }
      return [val];
    } catch {
      return val.split(',').map((s) => s.trim()).filter(Boolean);
    }
  }
  return [];
};

export const ProfileViewComponent: React.FC<ProfileViewComponentProps> = ({
  employee,
  isAdminView,
  onUpdateSuccess,
}) => {
  const { success, error } = useToast();
  const { changePassword } = useAuth();

  const [activeTab, setActiveTab] = useState<'resume' | 'private' | 'salary' | 'security'>('resume');
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [formData, setFormData] = useState<Partial<Employee>>({});
  const [salaryStructure, setSalaryStructure] = useState<SalaryStructure | null>(null);

  // Dynamic skill/cert state
  const [newSkill, setNewSkill] = useState<string>('');
  const [newCert, setNewCert] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Security tab state
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [isPassLoading, setIsPassLoading] = useState(false);

  // Salary Configuration Edit Mode (for Admin)
  const initialBase = Number(employee?.baseWage) || 50000;
  const [monthWage, setMonthWage] = useState<number>(initialBase);
  const [workingDays, setWorkingDays] = useState<number>(5);
  const [breakHours, setBreakHours] = useState<number>(1.0);

  useEffect(() => {
    if (employee) {
      setFormData({
        ...employee,
        skills: parseList(employee.skills),
        certifications: parseList(employee.certifications),
      });
      setMonthWage(Number(employee.baseWage) || 50000);
    }
  }, [employee]);

  // Load Salary info
  useEffect(() => {
    let isMounted = true;
    const loadSalary = async () => {
      try {
        if (isAdminView) {
          const res = await payrollService.getEmployeeSalary(employee.employeeId || employee.id);
          if (isMounted && res) {
            setSalaryStructure(res);
            if (res.baseWage) setMonthWage(Number(res.baseWage));
            if (res.workingDaysPerWeek) setWorkingDays(res.workingDaysPerWeek);
            if (res.breakTimeHours) setBreakHours(res.breakTimeHours);
          }
        } else {
          const res = await payrollService.getMySalary();
          if (isMounted && res) {
            setSalaryStructure(res);
            if (res.baseWage) setMonthWage(Number(res.baseWage));
          }
        }
      } catch (e) {
        console.warn('Salary info load error:', e);
      }
    };
    loadSalary();
    return () => {
      isMounted = false;
    };
  }, [employee.id, isAdminView]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0]) return;
    try {
      const res = await employeeService.uploadAvatar(employee.id, e.target.files[0]);
      const updated = { ...formData, avatarUrl: res.avatarUrl };
      setFormData(updated);
      success('Profile picture updated successfully.');
      onUpdateSuccess?.(updated as Employee);
    } catch (err: any) {
      error('Failed to upload profile picture.');
    }
  };

  const handleSaveProfile = async () => {
    setIsLoading(true);
    try {
      const updated = await employeeService.updateEmployee(employee.id, formData);
      setFormData({
        ...updated,
        skills: parseList(updated.skills),
        certifications: parseList(updated.certifications),
      });
      setIsEditing(false);
      success('Profile details saved successfully.');
      onUpdateSuccess?.(updated);
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to save profile details.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveSalary = async () => {
    if (!isAdminView) return;
    setIsLoading(true);
    try {
      const updated = await payrollService.updateSalary(employee.employeeId || employee.id, {
        baseWage: Number(monthWage),
        components: salaryStructure?.components || [],
      });
      setSalaryStructure(updated);
      success('Salary components and wage structure updated successfully.');
    } catch (err: any) {
      error('Failed to update salary configuration.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPass || !newPass || !confirmPass) {
      error('Please complete all password fields.');
      return;
    }
    if (newPass !== confirmPass) {
      error('New password and confirmation do not match.');
      return;
    }
    setIsPassLoading(true);
    try {
      await changePassword(currentPass, newPass, confirmPass);
      success('Password updated successfully.');
      setCurrentPass('');
      setNewPass('');
      setConfirmPass('');
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to update password.');
    } finally {
      setIsPassLoading(false);
    }
  };

  const handleAddSkill = () => {
    if (!newSkill.trim()) return;
    const cur = parseList(formData.skills || employee.skills);
    setFormData({ ...formData, skills: [...cur, newSkill.trim()] });
    setNewSkill('');
  };

  const handleRemoveSkill = (idx: number) => {
    const cur = parseList(formData.skills || employee.skills);
    setFormData({ ...formData, skills: cur.filter((_, i) => i !== idx) });
  };

  const handleAddCert = () => {
    if (!newCert.trim()) return;
    const cur = parseList(formData.certifications || employee.certifications);
    setFormData({ ...formData, certifications: [...cur, newCert.trim()] });
    setNewCert('');
  };

  const handleRemoveCert = (idx: number) => {
    const cur = parseList(formData.certifications || employee.certifications);
    setFormData({ ...formData, certifications: cur.filter((_, i) => i !== idx) });
  };

  // Safe numeric calculations for Indian Salary Breakdown
  const currentWage = Math.max(0, Number(monthWage) || Number(employee.baseWage) || 50000);
  const basicSalary = currentWage * 0.5;
  const hra = basicSalary * 0.5;
  const standardAllowance = 4167.0;
  const performanceBonus = Math.round((basicSalary * 0.0833) * 100) / 100;
  const lta = Math.round((basicSalary * 0.0833) * 100) / 100;
  const otherSum = basicSalary + hra + standardAllowance + performanceBonus + lta;
  const fixedAllowance = Math.max(0, Math.round((currentWage - otherSum) * 100) / 100);

  const employeePF = Math.round((basicSalary * 0.12) * 100) / 100;
  const employerPF = Math.round((basicSalary * 0.12) * 100) / 100;
  const professionalTax = 200.0;

  const currentSkills = parseList(isEditing ? formData.skills : employee.skills);
  const currentCerts = parseList(isEditing ? formData.certifications : employee.certifications);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 1. MOCKUP HERO CARD (Round Avatar with Pencil Edit Icon + Details Grid) */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-subtle relative overflow-hidden">
        <div className="flex flex-col lg:flex-row items-start justify-between gap-6">
          {/* Avatar with Pencil Edit Button */}
          <div className="flex items-start gap-6">
            <div className="relative group shrink-0">
              <Avatar
                src={formData.avatarUrl || employee.avatarUrl}
                name={employee.fullName}
                size="2xl"
                status={employee.currentStatus || 'PRESENT'}
                showStatusIndicator
              />
              <label
                className="absolute bottom-0 right-0 w-8 h-8 bg-slate-900 hover:bg-brand-600 text-white rounded-full flex items-center justify-center cursor-pointer shadow-md transition-colors"
                title="Change Photo"
              >
                <Pencil className="w-3.5 h-3.5" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Left Header Column: Name, Login ID, Email, Mobile */}
            <div className="space-y-1 min-w-[200px]">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  {formData.fullName || employee.fullName}
                </h1>
                <StatusIndicator status={employee.currentStatus || 'PRESENT'} showLabel />
              </div>

              <div className="space-y-1 pt-1 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <span className="text-slate-400 font-semibold w-16">Login ID:</span>
                  <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                    {employee.employeeId}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-400 font-semibold w-16">Email:</span>
                  <span className="text-slate-800 font-medium">{employee.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-400 font-semibold w-16">Mobile:</span>
                  {isEditing ? (
                    <input
                      type="text"
                      value={formData.phone || ''}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="px-2 py-0.5 border border-slate-300 rounded text-xs focus:border-brand-500"
                    />
                  ) : (
                    <span className="text-slate-800 font-medium">{employee.phone || '+91 98765 43210'}</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Header Column: Company, Department, Manager, Location */}
          <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200/80 min-w-[260px] text-xs space-y-2 self-stretch sm:self-auto">
            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-semibold">Company:</span>
              <span className="font-bold text-slate-800">{employee.company || 'Odoo India Pvt Ltd'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-semibold">Department:</span>
              <span className="font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded">
                {employee.department}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-semibold">Manager:</span>
              <span className="font-medium text-slate-800">{employee.managerName || 'Sarah Jenkins'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-semibold">Location:</span>
              <span className="font-medium text-slate-800 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-slate-400" />
                {employee.location || 'Bangalore, India'}
              </span>
            </div>
          </div>
        </div>

        {/* Action Controls (Edit Profile / Save Changes) */}
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-100">
          {/* Wireframe Tabs: Resume | Private Info | Salary Info | Security */}
          <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto">
            {[
              { id: 'resume', label: 'Resume' },
              { id: 'private', label: 'Private Info' },
              {
                id: 'salary',
                label: 'Salary Info',
                badge: isAdminView ? 'Admin Manage' : 'Read Only',
              },
              { id: 'security', label: 'Security' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
                  activeTab === tab.id
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`text-[9px] px-1.5 py-0.2 rounded font-bold ${
                      activeTab === tab.id
                        ? 'bg-white/20 text-white'
                        : tab.badge === 'Admin Manage'
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="shrink-0">
            {isEditing ? (
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setFormData(employee);
                    setIsEditing(false);
                  }}
                  leftIcon={<X className="w-3.5 h-3.5" />}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  isLoading={isLoading}
                  onClick={handleSaveProfile}
                  leftIcon={<Save className="w-3.5 h-3.5" />}
                >
                  Save Profile
                </Button>
              </div>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(true)}
                leftIcon={<Pencil className="w-3.5 h-3.5" />}
              >
                {isAdminView ? 'Edit Employee Details' : 'Edit Permitted Fields'}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* 2. TAB CONTENT PANELS */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-subtle">
        {/* ================= RESUME TAB ================= */}
        {activeTab === 'resume' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column (2 Cols): About, What I Love About My Job, Interests and Hobbies */}
            <div className="lg:col-span-2 space-y-6">
              {/* About */}
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">About</h3>
                {isEditing ? (
                  <textarea
                    rows={3}
                    value={formData.bio || ''}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    placeholder="Describe your professional journey..."
                    className="w-full p-3 border border-slate-200 rounded-xl text-xs leading-relaxed focus:border-brand-500 focus:outline-none"
                  />
                ) : (
                  <p className="text-xs text-slate-700 leading-relaxed bg-slate-50/60 p-4 rounded-xl border border-slate-100">
                    {employee.bio ||
                      'Senior software engineer dedicated to building robust SaaS products, scalable architectures, and delightful digital user journeys.'}
                  </p>
                )}
              </div>

              {/* What I Love About My Job */}
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  What I love about my job
                </h3>
                {isEditing ? (
                  <textarea
                    rows={3}
                    value={formData.whatILoveAboutJob || ''}
                    onChange={(e) => setFormData({ ...formData, whatILoveAboutJob: e.target.value })}
                    placeholder="What drives and inspires you at work..."
                    className="w-full p-3 border border-slate-200 rounded-xl text-xs leading-relaxed focus:border-brand-500 focus:outline-none"
                  />
                ) : (
                  <p className="text-xs text-slate-700 leading-relaxed bg-slate-50/60 p-4 rounded-xl border border-slate-100">
                    {employee.whatILoveAboutJob ||
                      'Collaborating with talented cross-functional engineering peers, solving high-impact distributed systems challenges, and seeing products used by enterprise teams worldwide.'}
                  </p>
                )}
              </div>

              {/* My Interests and Hobbies */}
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  My interests and hobbies
                </h3>
                {isEditing ? (
                  <textarea
                    rows={3}
                    value={formData.interestsAndHobbies || ''}
                    onChange={(e) => setFormData({ ...formData, interestsAndHobbies: e.target.value })}
                    placeholder="Personal interests, hobbies, and activities..."
                    className="w-full p-3 border border-slate-200 rounded-xl text-xs leading-relaxed focus:border-brand-500 focus:outline-none"
                  />
                ) : (
                  <p className="text-xs text-slate-700 leading-relaxed bg-slate-50/60 p-4 rounded-xl border border-slate-100">
                    {employee.interestsAndHobbies ||
                      'Playing competitive chess, photography, trekking across the Western Ghats, and experimenting with specialty coffee brewing.'}
                  </p>
                )}
              </div>
            </div>

            {/* Right Column: Skills & Certifications */}
            <div className="space-y-6">
              {/* Skills */}
              <div className="border border-slate-200 rounded-2xl p-5 bg-slate-50/40 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Skills</h3>
                  <span className="text-[11px] text-slate-400">{currentSkills.length} Skills</span>
                </div>

                <div className="flex flex-wrap gap-2 min-h-[60px]">
                  {currentSkills.map((skill, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-white text-slate-800 border border-slate-200 shadow-xs"
                    >
                      <span>{skill}</span>
                      {isEditing && (
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(index)}
                          className="text-slate-400 hover:text-rose-600"
                        >
                          &times;
                        </button>
                      )}
                    </span>
                  ))}
                </div>

                {isEditing && (
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-200">
                    <input
                      type="text"
                      placeholder="Add new skill..."
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddSkill();
                        }
                      }}
                      className="flex-1 px-3 py-1.5 border border-slate-300 rounded-lg text-xs bg-white"
                    />
                    <Button size="sm" type="button" onClick={handleAddSkill}>
                      + Add
                    </Button>
                  </div>
                )}
              </div>

              {/* Certification */}
              <div className="border border-slate-200 rounded-2xl p-5 bg-slate-50/40 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Certification</h3>
                  <span className="text-[11px] text-slate-400">{currentCerts.length} Certs</span>
                </div>

                <div className="flex flex-wrap gap-2 min-h-[60px]">
                  {currentCerts.map((cert, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-purple-50 text-purple-800 border border-purple-200 shadow-xs"
                    >
                      <span>{cert}</span>
                      {isEditing && (
                        <button
                          type="button"
                          onClick={() => handleRemoveCert(index)}
                          className="text-purple-400 hover:text-rose-600"
                        >
                          &times;
                        </button>
                      )}
                    </span>
                  ))}
                </div>

                {isEditing && (
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-200">
                    <input
                      type="text"
                      placeholder="Add certification..."
                      value={newCert}
                      onChange={(e) => setNewCert(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddCert();
                        }
                      }}
                      className="flex-1 px-3 py-1.5 border border-slate-300 rounded-lg text-xs bg-white"
                    />
                    <Button size="sm" type="button" onClick={handleAddCert}>
                      + Add
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================= PRIVATE INFO TAB (Matching Mockup Image 2) ================= */}
        {activeTab === 'private' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">Personal & Statutory Details</h3>
              <span className="text-xs text-slate-400">
                Confidential Indian employee identity & banking records
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Left Column: Personal Info */}
              <div className="space-y-4 bg-slate-50/50 p-5 rounded-2xl border border-slate-200">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Personal Information
                </h4>

                <div className="space-y-3 text-xs">
                  <div className="flex justify-between items-center py-1 border-b border-slate-100">
                    <span className="text-slate-500">Date of Birth:</span>
                    {isEditing && isAdminView ? (
                      <input
                        type="date"
                        value={formData.dateOfBirth?.split('T')[0] || ''}
                        onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                        className="px-2 py-1 border border-slate-300 rounded text-xs"
                      />
                    ) : (
                      <span className="font-bold text-slate-900">
                        {employee.dateOfBirth ? formatDate(employee.dateOfBirth) : '12 Aug 1994'}
                      </span>
                    )}
                  </div>

                  <div className="flex justify-between items-center py-1 border-b border-slate-100">
                    <span className="text-slate-500">Residing Address:</span>
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.addressStreet || ''}
                        onChange={(e) => setFormData({ ...formData, addressStreet: e.target.value })}
                        className="px-2 py-1 border border-slate-300 rounded text-xs w-48"
                      />
                    ) : (
                      <span className="font-medium text-slate-900 text-right max-w-xs truncate">
                        {employee.addressStreet || '104 Innovation Hub, HSR Layout, Bangalore'}
                      </span>
                    )}
                  </div>

                  <div className="flex justify-between items-center py-1 border-b border-slate-100">
                    <span className="text-slate-500">Nationality:</span>
                    <span className="font-bold text-slate-900">{employee.nationality || 'Indian'}</span>
                  </div>

                  <div className="flex justify-between items-center py-1 border-b border-slate-100">
                    <span className="text-slate-500">Personal Email:</span>
                    {isEditing ? (
                      <input
                        type="email"
                        value={formData.personalEmail || ''}
                        onChange={(e) => setFormData({ ...formData, personalEmail: e.target.value })}
                        className="px-2 py-1 border border-slate-300 rounded text-xs"
                      />
                    ) : (
                      <span className="font-medium text-slate-900">
                        {employee.personalEmail || `${employee.firstName?.toLowerCase() || 'employee'}.dev@gmail.com`}
                      </span>
                    )}
                  </div>

                  <div className="flex justify-between items-center py-1 border-b border-slate-100">
                    <span className="text-slate-500">Gender:</span>
                    {isEditing && isAdminView ? (
                      <select
                        value={formData.gender || 'Male'}
                        onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                        className="px-2 py-1 border border-slate-300 rounded text-xs"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    ) : (
                      <span className="font-bold text-slate-900">{employee.gender || 'Male'}</span>
                    )}
                  </div>

                  <div className="flex justify-between items-center py-1 border-b border-slate-100">
                    <span className="text-slate-500">Marital Status:</span>
                    {isEditing ? (
                      <select
                        value={formData.maritalStatus || 'Single'}
                        onChange={(e) => setFormData({ ...formData, maritalStatus: e.target.value })}
                        className="px-2 py-1 border border-slate-300 rounded text-xs"
                      >
                        <option value="Single">Single</option>
                        <option value="Married">Married</option>
                      </select>
                    ) : (
                      <span className="font-bold text-slate-900">{employee.maritalStatus || 'Single'}</span>
                    )}
                  </div>

                  <div className="flex justify-between items-center py-1">
                    <span className="text-slate-500">Date of Joining:</span>
                    <span className="font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded">
                      {formatDate(employee.joiningDate)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Column: Bank Details & Statutory Identifiers */}
              <div className="space-y-4 bg-slate-50/50 p-5 rounded-2xl border border-slate-200">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Bank Details & Statutory IDs
                </h4>

                <div className="space-y-3 text-xs">
                  <div className="flex justify-between items-center py-1 border-b border-slate-100">
                    <span className="text-slate-500">Account Number:</span>
                    {isEditing && isAdminView ? (
                      <input
                        type="text"
                        value={formData.bankAccountNo || formData.accountNumber || ''}
                        onChange={(e) =>
                          setFormData({ ...formData, bankAccountNo: e.target.value, accountNumber: e.target.value })
                        }
                        className="px-2 py-1 border border-slate-300 rounded text-xs font-mono"
                      />
                    ) : (
                      <span className="font-mono font-bold text-slate-900">
                        {employee.bankAccountNo || employee.accountNumber || '30987654321'}
                      </span>
                    )}
                  </div>

                  <div className="flex justify-between items-center py-1 border-b border-slate-100">
                    <span className="text-slate-500">Bank Name:</span>
                    {isEditing && isAdminView ? (
                      <input
                        type="text"
                        value={formData.bankName || ''}
                        onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                        className="px-2 py-1 border border-slate-300 rounded text-xs"
                      />
                    ) : (
                      <span className="font-bold text-slate-900">{employee.bankName || 'State Bank of India'}</span>
                    )}
                  </div>

                  <div className="flex justify-between items-center py-1 border-b border-slate-100">
                    <span className="text-slate-500">IFSC Code:</span>
                    {isEditing && isAdminView ? (
                      <input
                        type="text"
                        value={formData.bankIfsc || formData.ifscCode || ''}
                        onChange={(e) =>
                          setFormData({ ...formData, bankIfsc: e.target.value, ifscCode: e.target.value })
                        }
                        className="px-2 py-1 border border-slate-300 rounded text-xs font-mono"
                      />
                    ) : (
                      <span className="font-mono font-bold text-slate-900">
                        {employee.bankIfsc || employee.ifscCode || 'SBIN0004567'}
                      </span>
                    )}
                  </div>

                  <div className="flex justify-between items-center py-1 border-b border-slate-100">
                    <span className="text-slate-500">PAN No:</span>
                    {isEditing && isAdminView ? (
                      <input
                        type="text"
                        value={formData.panNumber || ''}
                        onChange={(e) => setFormData({ ...formData, panNumber: e.target.value })}
                        className="px-2 py-1 border border-slate-300 rounded text-xs font-mono"
                      />
                    ) : (
                      <span className="font-mono font-bold text-slate-900">{employee.panNumber || 'BNZPD4567K'}</span>
                    )}
                  </div>

                  <div className="flex justify-between items-center py-1 border-b border-slate-100">
                    <span className="text-slate-500">UAN NO (Universal Account No):</span>
                    {isEditing && isAdminView ? (
                      <input
                        type="text"
                        value={formData.uanNumber || ''}
                        onChange={(e) => setFormData({ ...formData, uanNumber: e.target.value })}
                        className="px-2 py-1 border border-slate-300 rounded text-xs font-mono"
                      />
                    ) : (
                      <span className="font-mono font-bold text-slate-900">{employee.uanNumber || '100987654321'}</span>
                    )}
                  </div>

                  <div className="flex justify-between items-center py-1">
                    <span className="text-slate-500">Emp Code / ID:</span>
                    <span className="font-mono font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded">
                      {employee.employeeId}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= SALARY INFO TAB (Matching Mockup Image 1 Exact Layout) ================= */}
        {activeTab === 'salary' && (
          <div className="space-y-6">
            {/* Header Alert matching Image 1 Note */}
            <div className="p-4 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-500/20 border border-brand-500/30 flex items-center justify-center text-brand-400 shrink-0">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">Salary Information & Component Architecture</h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {isAdminView
                      ? 'Admin full compensation management & automatic Indian formula generator'
                      : 'Read-only salary structure & breakdown (Admin Managed)'}
                  </p>
                </div>
              </div>

              {isAdminView && (
                <Button
                  size="sm"
                  variant="success"
                  onClick={handleSaveSalary}
                  isLoading={isLoading}
                  leftIcon={<Save className="w-3.5 h-3.5" />}
                >
                  Save Salary Config
                </Button>
              )}
            </div>

            {/* TOP ROW: Month Wage | Yearly Wage | Working Days | Break Time */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-5 rounded-2xl bg-slate-50 border border-slate-200">
              {/* Month Wage */}
              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  Month Wage
                </label>
                <div className="flex items-center gap-2">
                  {isAdminView ? (
                    <input
                      type="number"
                      min="1000"
                      step="1000"
                      value={monthWage}
                      onChange={(e) => setMonthWage(Math.max(0, Number(e.target.value)))}
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm font-bold font-mono focus:border-brand-500"
                    />
                  ) : (
                    <span className="text-lg font-black font-mono text-slate-900">
                      {formatCurrency(currentWage)}
                    </span>
                  )}
                  <span className="text-xs text-slate-500 font-semibold">/ Month</span>
                </div>
              </div>

              {/* Yearly Wage */}
              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Yearly Wage (CTC)
                </label>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-lg font-black font-mono text-slate-900">
                    {formatCurrency(currentWage * 12)}
                  </span>
                  <span className="text-xs text-slate-400 font-semibold">/ Yearly</span>
                </div>
              </div>

              {/* No of working days in a week */}
              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  No of working days in a week
                </label>
                <div className="flex items-center gap-2">
                  {isAdminView ? (
                    <input
                      type="number"
                      min="1"
                      max="7"
                      value={workingDays}
                      onChange={(e) => setWorkingDays(Number(e.target.value))}
                      className="w-20 px-3 py-1.5 border border-slate-300 rounded-lg text-sm font-bold font-mono"
                    />
                  ) : (
                    <span className="text-base font-bold text-slate-900 font-mono">{workingDays} Days</span>
                  )}
                  <span className="text-xs text-slate-500 font-semibold">/ Week</span>
                </div>
              </div>

              {/* Break Time */}
              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  Break Time
                </label>
                <div className="flex items-center gap-2">
                  {isAdminView ? (
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={breakHours}
                      onChange={(e) => setBreakHours(Number(e.target.value))}
                      className="w-20 px-3 py-1.5 border border-slate-300 rounded-lg text-sm font-bold font-mono"
                    />
                  ) : (
                    <span className="text-base font-bold text-slate-900 font-mono">{breakHours}</span>
                  )}
                  <span className="text-xs text-slate-500 font-semibold">/ hrs</span>
                </div>
              </div>
            </div>

            {/* TWO COLUMN GRID: Left = Salary Components (Earnings) | Right = PF Contributions & Tax Deductions */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* LEFT COLUMN: Salary Components (7 Cols) */}
              <div className="lg:col-span-7 space-y-4">
                <div className="border-b border-slate-200 pb-2 flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                    Salary Components
                  </h4>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                    Total Gross: {formatCurrency(currentWage)}
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  {/* Basic Salary */}
                  <div className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-brand-300 transition-colors space-y-1">
                    <div className="flex items-center justify-between font-bold text-slate-900">
                      <span className="text-sm">Basic Salary</span>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm">{formatCurrency(basicSalary)} / month</span>
                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-mono text-[11px]">
                          50.00 %
                        </span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Define Basic salary from company cost compute it based on monthly wages
                    </p>
                  </div>

                  {/* House Rent Allowance (HRA) */}
                  <div className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-brand-300 transition-colors space-y-1">
                    <div className="flex items-center justify-between font-bold text-slate-900">
                      <span className="text-sm">House Rent Allowance</span>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm">{formatCurrency(hra)} / month</span>
                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-mono text-[11px]">
                          50.00 %
                        </span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      HRA provided to employees 50% of the basic salary
                    </p>
                  </div>

                  {/* Standard Allowance */}
                  <div className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-brand-300 transition-colors space-y-1">
                    <div className="flex items-center justify-between font-bold text-slate-900">
                      <span className="text-sm">Standard Allowance</span>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm">{formatCurrency(standardAllowance)} / month</span>
                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-mono text-[11px]">
                          16.67 %
                        </span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      A standard allowance is a predetermined, fixed amount provided to employee as part of their salary
                    </p>
                  </div>

                  {/* Performance Bonus */}
                  <div className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-brand-300 transition-colors space-y-1">
                    <div className="flex items-center justify-between font-bold text-slate-900">
                      <span className="text-sm">Performance Bonus</span>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm">{formatCurrency(performanceBonus)} / month</span>
                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-mono text-[11px]">
                          8.33 %
                        </span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Variable amount paid during payroll. The value defined by the company and calculated as % of the basic salary
                    </p>
                  </div>

                  {/* Leave Travel Allowance */}
                  <div className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-brand-300 transition-colors space-y-1">
                    <div className="flex items-center justify-between font-bold text-slate-900">
                      <span className="text-sm">Leave Travel Allowance</span>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm">{formatCurrency(lta)} / month</span>
                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-mono text-[11px]">
                          8.33 %
                        </span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      LTA is paid by the company to employees to cover their travel expenses and calculated as % of the basic salary
                    </p>
                  </div>

                  {/* Fixed Allowance */}
                  <div className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-brand-300 transition-colors space-y-1">
                    <div className="flex items-center justify-between font-bold text-slate-900">
                      <span className="text-sm">Fixed Allowance</span>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm">{formatCurrency(fixedAllowance)} / month</span>
                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-mono text-[11px]">
                          11.67 %
                        </span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Fixed allowance portion of wages is determined after calculating all salary components
                    </p>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: Provident Fund & Tax Deductions (5 Cols) */}
              <div className="lg:col-span-5 space-y-6">
                {/* Provident Fund (PF) Contribution */}
                <div className="space-y-4">
                  <div className="border-b border-slate-200 pb-2">
                    <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                      Provident Fund (PF) Contribution
                    </h4>
                  </div>

                  <div className="space-y-3 text-xs">
                    {/* Employee PF */}
                    <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1">
                      <div className="flex items-center justify-between font-bold text-slate-900">
                        <span>Employee</span>
                        <div className="flex items-center gap-2 font-mono">
                          <span className="text-rose-600">-{formatCurrency(employeePF)}</span>
                          <span className="text-slate-400">/ month</span>
                          <span className="bg-slate-200 px-1.5 py-0.5 rounded text-[10px]">12.00 %</span>
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-500">PF is calculated based on the basic salary</p>
                    </div>

                    {/* Employer PF */}
                    <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1">
                      <div className="flex items-center justify-between font-bold text-slate-900">
                        <span>Employer</span>
                        <div className="flex items-center gap-2 font-mono">
                          <span className="text-slate-800">{formatCurrency(employerPF)}</span>
                          <span className="text-slate-400">/ month</span>
                          <span className="bg-slate-200 px-1.5 py-0.5 rounded text-[10px]">12.00 %</span>
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-500">PF is calculated based on the basic salary</p>
                    </div>
                  </div>
                </div>

                {/* Tax Deductions */}
                <div className="space-y-4">
                  <div className="border-b border-slate-200 pb-2">
                    <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                      Tax Deductions
                    </h4>
                  </div>

                  <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1 text-xs">
                    <div className="flex items-center justify-between font-bold text-slate-900">
                      <span>Professional Tax</span>
                      <div className="flex items-center gap-2 font-mono">
                        <span className="text-rose-600">-{formatCurrency(professionalTax)}</span>
                        <span className="text-slate-400">/ month</span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Professional Tax deducted from the Gross salary
                    </p>
                  </div>
                </div>

                {/* Net Take-Home Highlight Summary */}
                <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-md space-y-2">
                  <div className="flex justify-between items-baseline">
                    <span className="text-xs uppercase font-bold text-emerald-100">
                      Net Monthly Take-Home
                    </span>
                    <span className="text-2xl font-black font-mono">
                      {formatCurrency(currentWage - employeePF - professionalTax)}
                    </span>
                  </div>
                  <p className="text-[11px] text-emerald-100/90 leading-tight">
                    Gross Wage ({formatCurrency(currentWage)}) minus statutory Employee PF (-{formatCurrency(employeePF)}) and Professional Tax (-{formatCurrency(professionalTax)}).
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= SECURITY TAB ================= */}
        {activeTab === 'security' && (
          <div className="max-w-lg space-y-6">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">Account Security & Credentials</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Change your system password and manage authentication credentials
              </p>
            </div>

            <form onSubmit={handleChangePasswordSubmit} className="space-y-4">
              <Input
                label="Current Password"
                type="password"
                required
                placeholder="Enter current password"
                value={currentPass}
                onChange={(e) => setCurrentPass(e.target.value)}
                leftIcon={<KeyRound className="w-4 h-4 text-slate-400" />}
              />

              <Input
                label="New Password"
                type="password"
                required
                placeholder="At least 6 characters"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                leftIcon={<Lock className="w-4 h-4 text-slate-400" />}
              />

              <Input
                label="Confirm New Password"
                type="password"
                required
                placeholder="Repeat new password"
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                leftIcon={<Lock className="w-4 h-4 text-slate-400" />}
              />

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  isLoading={isPassLoading}
                  leftIcon={<Shield className="w-4 h-4" />}
                >
                  Update Password
                </Button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
