import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { Skeleton } from '../../components/common/Skeleton';
import { ProfileViewComponent } from '../../components/employee/ProfileViewComponent';
import { MOCK_EMPLOYEES } from '../../services/mockData';
import { Employee } from '../../types';

export const EmployeeProfile: React.FC = () => {
  const { employee, user, refreshUserData } = useAuth();
  const [profileData, setProfileData] = useState<Employee | null>(null);

  useEffect(() => {
    if (employee) {
      setProfileData(employee);
    } else if (user) {
      // Fallback to active mock employee or mock user profile
      const found = MOCK_EMPLOYEES.find((e) => e.email === user.email) || MOCK_EMPLOYEES[0];
      setProfileData(found);
    }
  }, [employee, user]);

  if (!profileData) {
    return (
      <div className="space-y-6 animate-fade-in">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full rounded-3xl" />
        <Skeleton className="h-96 w-full rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="My Profile"
        subtitle="Manage your personal resume, Indian banking details, skills, certifications, and security settings."
      />

      {/* Main Profile View matching Wireframe */}
      <ProfileViewComponent
        employee={profileData}
        isAdminView={false}
        onUpdateSuccess={(updated) => {
          setProfileData(updated);
          refreshUserData?.();
        }}
      />
    </div>
  );
};
