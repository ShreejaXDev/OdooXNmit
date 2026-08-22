import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Edit,
  Save,
  X,
  Camera,
  Mail,
  Phone,
  Building2,
  Briefcase,
  Calendar,
  CreditCard,
  ShieldAlert,
  Plus,
  Trash2,
  Award,
  BookOpen,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Avatar } from '../../components/common/Avatar';
import { StatusIndicator } from '../../components/common/StatusIndicator';
import { Skeleton } from '../../components/common/Skeleton';
import { Input } from '../../components/common/Input';
import { employeeService } from '../../services/employeeService';
import { useToast } from '../../context/ToastContext';
import { Employee } from '../../types';
import { DEPARTMENTS } from '../../utils/constants';
import { formatDate, formatCurrency } from '../../utils/formatters';

export const AdminEmployeeDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { success, error } = useToast();

  const [employee, setEmployee] = useState<Employee | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'about' | 'skills' | 'private'>('overview');

  const [formData, setFormData] = useState<Partial<Employee>>({});
  const [newSkill, setNewSkill] = useState<string>('');
  const [newCert, setNewCert] = useState<string>('');

  const fetchEmployee = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const emp = await employeeService.getEmployeeById(id);
      setEmployee(emp);
      setFormData(emp);
    } catch (e) {
      error('Employee record not found.');
      navigate('/admin/employees');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployee();
  }, [id]);

  const handleSave = async () => {
    if (!employee) return;
    setIsLoading(true);
    try {
      const updated = await employeeService.updateEmployee(employee.id, formData);
      setEmployee(updated);
      setIsEditing(false);
      success('Employee profile updated successfully.');
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to update employee details.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!employee || !e.target.files || !e.target.files[0]) return;
    try {
      const res = await employeeService.uploadAvatar(employee.id, e.target.files[0]);
      setEmployee({ ...employee, avatarUrl: res.avatarUrl });
      setFormData({ ...formData, avatarUrl: res.avatarUrl });
      success('Profile picture updated.');
    } catch (err: any) {
      error('Failed to upload profile picture.');
    }
  };

  const handleAddSkill = () => {
    if (!newSkill.trim()) return;
    const current = formData.skills || [];
    setFormData({ ...formData, skills: [...current, newSkill.trim()] });
    setNewSkill('');
  };

  const handleRemoveSkill = (index: number) => {
    const current = formData.skills || [];
    setFormData({ ...formData, skills: current.filter((_, i) => i !== index) });
  };

  const handleAddCert = () => {
    if (!newCert.trim()) return;
    const current = formData.certifications || [];
    setFormData({ ...formData, certifications: [...current, newCert.trim()] });
    setNewCert('');
  };

  const handleRemoveCert = (index: number) => {
    const current = formData.certifications || [];
    setFormData({ ...formData, certifications: current.filter((_, i) => i !== index) });
  };

  if (isLoading && !employee) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (!employee) return null;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Navigation breadcrumb back button */}
      <div>
        <Link
          to="/admin/employees"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Employee Directory</span>
        </Link>
      </div>

      {/* Header Profile Hero Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-subtle relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-5">
            {/* Avatar with Camera Upload Icon */}
            <div className="relative group">
              <Avatar
                src={formData.avatarUrl || employee.avatarUrl}
                name={employee.fullName}
                size="2xl"
                status={employee.currentStatus}
                showStatusIndicator
              />
              <label className="absolute inset-0 bg-black/40 rounded-full flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                <Camera className="w-6 h-6" />
                <span className="text-[10px] font-semibold mt-1">Upload</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Core titles */}
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-black text-slate-900">{employee.fullName}</h1>
                <StatusIndicator status={employee.currentStatus} showLabel />
              </div>
              <p className="text-sm font-semibold text-slate-600 mt-1">
                {employee.designation} &bull; <span className="text-brand-600">{employee.department}</span>
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-slate-500">
                <span className="font-mono bg-slate-100 px-2 py-0.5 rounded font-bold text-slate-700">
                  ID: {employee.employeeId}
                </span>
                <span>Joined {formatDate(employee.joiningDate)}</span>
                <span>&bull;</span>
                <span>Base Wage: {formatCurrency(employee.baseWage)}/mo</span>
              </div>
            </div>
          </div>

          {/* Admin Edit / Save Buttons */}
          <div className="flex items-center gap-2.5 self-end sm:self-center">
            {isEditing ? (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setFormData(employee);
                    setIsEditing(false);
                  }}
                  leftIcon={<X className="w-4 h-4" />}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleSave}
                  leftIcon={<Save className="w-4 h-4" />}
                >
                  Save Changes
                </Button>
              </>
            ) : (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsEditing(true)}
                leftIcon={<Edit className="w-4 h-4" />}
              >
                Edit Employee Profile
              </Button>
            )}
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 mt-8 pt-4 border-t border-slate-100 overflow-x-auto">
          {[
            { id: 'overview', label: 'General Information' },
            { id: 'about', label: 'About & Bio' },
            { id: 'skills', label: 'Skills & Certifications' },
            { id: 'private', label: 'Private & Bank Details' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Panels */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-subtle">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              Employment & Contact Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">First Name</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.firstName || ''}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                ) : (
                  <p className="text-sm font-semibold text-slate-900">{employee.firstName}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Last Name</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.lastName || ''}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                ) : (
                  <p className="text-sm font-semibold text-slate-900">{employee.lastName}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Work Email</label>
                {isEditing ? (
                  <input
                    type="email"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                ) : (
                  <p className="text-sm font-semibold text-slate-900">{employee.email}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Phone Number</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.phone || ''}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                ) : (
                  <p className="text-sm font-semibold text-slate-900">{employee.phone || 'N/A'}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Department</label>
                {isEditing ? (
                  <select
                    value={formData.department || employee.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  >
                    {DEPARTMENTS.filter((d) => d !== 'All Departments').map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="text-sm font-semibold text-slate-900">{employee.department}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Designation</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.designation || ''}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                ) : (
                  <p className="text-sm font-semibold text-slate-900">{employee.designation}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Joining Date</label>
                {isEditing ? (
                  <input
                    type="date"
                    value={formData.joiningDate?.split('T')[0] || ''}
                    onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                ) : (
                  <p className="text-sm font-semibold text-slate-900">{formatDate(employee.joiningDate)}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Base Monthly Wage</label>
                {isEditing ? (
                  <input
                    type="number"
                    value={formData.baseWage || 0}
                    onChange={(e) => setFormData({ ...formData, baseWage: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono"
                  />
                ) : (
                  <p className="text-sm font-mono font-bold text-slate-900">{formatCurrency(employee.baseWage)}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'about' && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              About Employee & Professional Summary
            </h3>
            {isEditing ? (
              <textarea
                rows={5}
                value={formData.bio || ''}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                placeholder="Write a brief professional summary..."
                className="w-full p-3.5 border border-slate-200 rounded-xl text-sm leading-relaxed focus:border-brand-500 focus:outline-none"
              />
            ) : (
              <p className="text-sm text-slate-700 leading-relaxed">
                {employee.bio || 'No biography or description provided yet.'}
              </p>
            )}
          </div>
        )}

        {activeTab === 'skills' && (
          <div className="space-y-6">
            {/* Skills */}
            <div>
              <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4">
                Core Competencies & Skills
              </h3>

              <div className="flex flex-wrap gap-2 mb-4">
                {(isEditing ? formData.skills : employee.skills)?.map((skill, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-brand-50 text-brand-800 border border-brand-200/80"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-brand-600" />
                    <span>{skill}</span>
                    {isEditing && (
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(index)}
                        className="text-brand-400 hover:text-rose-600 ml-1"
                      >
                        &times;
                      </button>
                    )}
                  </span>
                ))}
              </div>

              {isEditing && (
                <div className="flex items-center gap-2 max-w-sm">
                  <input
                    type="text"
                    placeholder="Add skill (e.g. React, TypeScript)..."
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSkill();
                      }
                    }}
                    className="flex-1 px-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                  />
                  <Button size="sm" type="button" onClick={handleAddSkill}>
                    Add
                  </Button>
                </div>
              )}
            </div>

            {/* Certifications */}
            <div className="pt-6 border-t border-slate-100">
              <h3 className="text-base font-bold text-slate-900 pb-3 mb-4">
                Certifications & Accreditations
              </h3>

              <div className="flex flex-wrap gap-2 mb-4">
                {(isEditing ? formData.certifications : employee.certifications)?.map((cert, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-purple-50 text-purple-800 border border-purple-200/80"
                  >
                    <Award className="w-3.5 h-3.5 text-purple-600" />
                    <span>{cert}</span>
                    {isEditing && (
                      <button
                        type="button"
                        onClick={() => handleRemoveCert(index)}
                        className="text-purple-400 hover:text-rose-600 ml-1"
                      >
                        &times;
                      </button>
                    )}
                  </span>
                ))}
              </div>

              {isEditing && (
                <div className="flex items-center gap-2 max-w-sm">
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
                    className="flex-1 px-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                  />
                  <Button size="sm" type="button" onClick={handleAddCert}>
                    Add
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'private' && (
          <div className="space-y-6">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              Private Personal & Financial Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Residential Street</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.addressStreet || ''}
                    onChange={(e) => setFormData({ ...formData, addressStreet: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                ) : (
                  <p className="text-sm font-semibold text-slate-900">{employee.addressStreet || 'N/A'}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">City / State / Zip</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={`${formData.addressCity || ''}, ${formData.addressState || ''} ${formData.addressZip || ''}`}
                    onChange={(e) => {
                      const [city, stateZip] = e.target.value.split(',');
                      setFormData({ ...formData, addressCity: city?.trim() });
                    }}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                ) : (
                  <p className="text-sm font-semibold text-slate-900">
                    {employee.addressCity ? `${employee.addressCity}, ${employee.addressState} ${employee.addressZip}` : 'N/A'}
                  </p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Emergency Contact</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.emergencyContactName || ''}
                    onChange={(e) => setFormData({ ...formData, emergencyContactName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                ) : (
                  <p className="text-sm font-semibold text-slate-900">
                    {employee.emergencyContactName || 'N/A'} ({employee.emergencyContactPhone || 'N/A'})
                  </p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Bank Name</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.bankName || ''}
                    onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                ) : (
                  <p className="text-sm font-semibold text-slate-900">{employee.bankName || 'N/A'}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Bank Account Number</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.accountNumber || ''}
                    onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono"
                  />
                ) : (
                  <p className="text-sm font-mono font-semibold text-slate-900">
                    {employee.accountNumber ? `••••••••${employee.accountNumber.slice(-4)}` : 'N/A'}
                  </p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">IFSC Code / Routing</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.ifscCode || ''}
                    onChange={(e) => setFormData({ ...formData, ifscCode: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono"
                  />
                ) : (
                  <p className="text-sm font-mono font-semibold text-slate-900">{employee.ifscCode || 'N/A'}</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
