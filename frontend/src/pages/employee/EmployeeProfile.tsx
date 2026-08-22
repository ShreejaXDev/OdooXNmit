import React, { useState, useEffect } from 'react';
import {
  User,
  Camera,
  Save,
  Edit,
  X,
  Phone,
  Mail,
  Building2,
  Briefcase,
  Calendar,
  Lock,
  Plus,
  Trash2,
  BookOpen,
  Award,
  ShieldCheck,
  CreditCard,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Avatar } from '../../components/common/Avatar';
import { StatusIndicator } from '../../components/common/StatusIndicator';
import { employeeService } from '../../services/employeeService';
import { Employee } from '../../types';
import { formatDate, formatCurrency } from '../../utils/formatters';

export const EmployeeProfile: React.FC = () => {
  const { employee, user, updateCurrentUserProfile } = useAuth();
  const { success, error } = useToast();

  const [activeTab, setActiveTab] = useState<'overview' | 'about' | 'skills' | 'private'>('overview');
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [formData, setFormData] = useState<Partial<Employee>>({});
  const [newSkill, setNewSkill] = useState<string>('');
  const [newCert, setNewCert] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    if (employee) {
      setFormData(employee);
    }
  }, [employee]);

  const handleSave = async () => {
    if (!employee) return;
    setIsLoading(true);
    try {
      await updateCurrentUserProfile(formData);
      setIsEditing(false);
      success('Your profile has been updated successfully.');
    } catch (err: any) {
      error('Failed to update profile.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!employee || !e.target.files || !e.target.files[0]) return;
    try {
      const res = await employeeService.uploadAvatar(employee.id, e.target.files[0]);
      await updateCurrentUserProfile({ avatarUrl: res.avatarUrl });
      setFormData((prev) => ({ ...prev, avatarUrl: res.avatarUrl }));
      success('Profile picture updated.');
    } catch (err: any) {
      error('Failed to upload picture.');
    }
  };

  const handleAddSkill = () => {
    if (!newSkill.trim()) return;
    const cur = formData.skills || [];
    setFormData({ ...formData, skills: [...cur, newSkill.trim()] });
    setNewSkill('');
  };

  const handleRemoveSkill = (idx: number) => {
    const cur = formData.skills || [];
    setFormData({ ...formData, skills: cur.filter((_, i) => i !== idx) });
  };

  const handleAddCert = () => {
    if (!newCert.trim()) return;
    const cur = formData.certifications || [];
    setFormData({ ...formData, certifications: [...cur, newCert.trim()] });
    setNewCert('');
  };

  const handleRemoveCert = (idx: number) => {
    const cur = formData.certifications || [];
    setFormData({ ...formData, certifications: cur.filter((_, i) => i !== idx) });
  };

  if (!employee) return null;

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="My Profile"
        subtitle="Manage your personal contact info, bio, skills, and emergency contacts."
      />

      {/* Hero Profile Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-subtle relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-5">
            {/* Avatar Upload */}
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
                <span className="text-[10px] font-semibold mt-1">Change</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Core Info */}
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
              </div>
            </div>
          </div>

          {/* Edit / Save Actions */}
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
                  isLoading={isLoading}
                  onClick={handleSave}
                  leftIcon={<Save className="w-4 h-4" />}
                >
                  Save Profile
                </Button>
              </>
            ) : (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsEditing(true)}
                leftIcon={<Edit className="w-4 h-4" />}
              >
                Edit Permitted Fields
              </Button>
            )}
          </div>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-2 mt-8 pt-4 border-t border-slate-100 overflow-x-auto">
          {[
            { id: 'overview', label: 'Basic Information' },
            { id: 'about', label: 'About Me' },
            { id: 'skills', label: 'Skills & Certifications' },
            { id: 'private', label: 'Personal & Address' },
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
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">Employment Details & Contact</h3>
              <span className="text-xs text-slate-400">
                Admin-controlled fields are marked with <Lock className="w-3 h-3 inline text-slate-400" />
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Editable: Phone */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Phone Number {isEditing && <span className="text-brand-600">(Editable)</span>}
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.phone || ''}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:border-brand-500"
                  />
                ) : (
                  <p className="text-sm font-semibold text-slate-900">{employee.phone || 'N/A'}</p>
                )}
              </div>

              {/* Admin Controlled: Email */}
              <div>
                <label className="text-xs font-semibold text-slate-400 flex items-center gap-1 mb-1">
                  <Lock className="w-3 h-3" /> Work Email (HR Managed)
                </label>
                <p className="text-sm font-medium text-slate-600 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200">
                  {employee.email}
                </p>
              </div>

              {/* Admin Controlled: Department */}
              <div>
                <label className="text-xs font-semibold text-slate-400 flex items-center gap-1 mb-1">
                  <Lock className="w-3 h-3" /> Department (HR Managed)
                </label>
                <p className="text-sm font-medium text-slate-600 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200">
                  {employee.department}
                </p>
              </div>

              {/* Admin Controlled: Designation */}
              <div>
                <label className="text-xs font-semibold text-slate-400 flex items-center gap-1 mb-1">
                  <Lock className="w-3 h-3" /> Designation (HR Managed)
                </label>
                <p className="text-sm font-medium text-slate-600 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200">
                  {employee.designation}
                </p>
              </div>

              {/* Admin Controlled: Joining Date */}
              <div>
                <label className="text-xs font-semibold text-slate-400 flex items-center gap-1 mb-1">
                  <Lock className="w-3 h-3" /> Joining Date (HR Managed)
                </label>
                <p className="text-sm font-medium text-slate-600 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200">
                  {formatDate(employee.joiningDate)}
                </p>
              </div>

              {/* Admin Controlled: Employee ID */}
              <div>
                <label className="text-xs font-semibold text-slate-400 flex items-center gap-1 mb-1">
                  <Lock className="w-3 h-3" /> Employee ID (System Generated)
                </label>
                <p className="text-sm font-mono font-bold text-slate-700 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200">
                  {employee.employeeId}
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'about' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">About Me</h3>
              {isEditing && <span className="text-xs text-brand-600 font-semibold">Editable</span>}
            </div>
            {isEditing ? (
              <textarea
                rows={5}
                value={formData.bio || ''}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                placeholder="Write a brief professional summary about yourself..."
                className="w-full p-3.5 border border-slate-300 rounded-xl text-sm leading-relaxed focus:border-brand-500 focus:outline-none"
              />
            ) : (
              <p className="text-sm text-slate-700 leading-relaxed">
                {employee.bio || 'No bio provided. Click "Edit Permitted Fields" to add a bio.'}
              </p>
            )}
          </div>
        )}

        {activeTab === 'skills' && (
          <div className="space-y-6">
            {/* Skills */}
            <div>
              <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4">
                My Skills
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
                    placeholder="Add skill..."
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
                Certifications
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
              Residential Address & Emergency Contacts
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Street Address {isEditing && <span className="text-brand-600">(Editable)</span>}
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.addressStreet || ''}
                    onChange={(e) => setFormData({ ...formData, addressStreet: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                ) : (
                  <p className="text-sm font-semibold text-slate-900">{employee.addressStreet || 'N/A'}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  City {isEditing && <span className="text-brand-600">(Editable)</span>}
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.addressCity || ''}
                    onChange={(e) => setFormData({ ...formData, addressCity: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                ) : (
                  <p className="text-sm font-semibold text-slate-900">{employee.addressCity || 'N/A'}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  State / Zip {isEditing && <span className="text-brand-600">(Editable)</span>}
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={`${formData.addressState || ''} ${formData.addressZip || ''}`}
                    onChange={(e) => {
                      const [st, zip] = e.target.value.split(' ');
                      setFormData({ ...formData, addressState: st, addressZip: zip });
                    }}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                ) : (
                  <p className="text-sm font-semibold text-slate-900">
                    {employee.addressState} {employee.addressZip}
                  </p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Emergency Contact Name {isEditing && <span className="text-brand-600">(Editable)</span>}
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.emergencyContactName || ''}
                    onChange={(e) => setFormData({ ...formData, emergencyContactName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                ) : (
                  <p className="text-sm font-semibold text-slate-900">{employee.emergencyContactName || 'N/A'}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Emergency Contact Phone {isEditing && <span className="text-brand-600">(Editable)</span>}
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.emergencyContactPhone || ''}
                    onChange={(e) => setFormData({ ...formData, emergencyContactPhone: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                ) : (
                  <p className="text-sm font-semibold text-slate-900">{employee.emergencyContactPhone || 'N/A'}</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
