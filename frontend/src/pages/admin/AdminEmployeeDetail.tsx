import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Skeleton } from '../../components/common/Skeleton';
import { ProfileViewComponent } from '../../components/employee/ProfileViewComponent';
import { employeeService } from '../../services/employeeService';
import { useToast } from '../../context/ToastContext';
import { Employee } from '../../types';

export const AdminEmployeeDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { error } = useToast();

  const [employee, setEmployee] = useState<Employee | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchEmployee = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const emp = await employeeService.getEmployeeById(id);
      setEmployee(emp);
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

  if (isLoading && !employee) {
    return (
      <div className="space-y-6 animate-fade-in">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full rounded-3xl" />
        <Skeleton className="h-96 w-full rounded-3xl" />
      </div>
    );
  }

  if (!employee) return null;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Navigation breadcrumb */}
      <div>
        <Link
          to="/admin/employees"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Employee Directory</span>
        </Link>
      </div>

      {/* Main Profile & Salary Wireframe View */}
      <ProfileViewComponent
        employee={employee}
        isAdminView={true}
        onUpdateSuccess={(updated) => setEmployee(updated)}
      />
    </div>
  );
};
