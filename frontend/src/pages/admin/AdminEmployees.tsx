import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  LayoutGrid,
  List,
  Building2,
  Phone,
  Mail,
  ChevronRight,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { EmployeeCard } from '../../components/employee/EmployeeCard';
import { CreateEmployeeModal } from '../../components/admin/CreateEmployeeModal';
import { Avatar } from '../../components/common/Avatar';
import { StatusIndicator } from '../../components/common/StatusIndicator';
import { Skeleton } from '../../components/common/Skeleton';
import { EmptyState } from '../../components/common/EmptyState';
import { employeeService } from '../../services/employeeService';
import { Employee } from '../../types';
import { DEPARTMENTS } from '../../utils/constants';

export const AdminEmployees: React.FC = () => {
  const navigate = useNavigate();

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedDept, setSelectedDept] = useState<string>('All Departments');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);

  const fetchEmployees = async () => {
    setIsLoading(true);
    try {
      const res = await employeeService.getEmployees({
        search: searchQuery || undefined,
        department: selectedDept,
        status: selectedStatus,
      });
      setEmployees(res.employees);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [selectedDept, selectedStatus]);

  // Debounced search
  useEffect(() => {
    const handler = setTimeout(() => {
      fetchEmployees();
    }, 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Employee Directory"
        subtitle="Manage company staff, onboard new hires, and review employee profile details."
        actions={
          <Button
            variant="primary"
            onClick={() => setIsCreateModalOpen(true)}
            leftIcon={<UserPlus className="w-4 h-4" />}
          >
            Add New Employee
          </Button>
        }
      />

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, employee ID, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-sm placeholder:text-slate-400 focus:bg-white focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
        </div>

        {/* Filters and View Toggle */}
        <div className="flex items-center flex-wrap gap-2.5">
          {/* Department Filter */}
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:border-brand-500 focus:outline-none"
          >
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:border-brand-500 focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="PRESENT">Present (Green Dot)</option>
            <option value="LEAVE">On Leave (Airplane)</option>
            <option value="ABSENT">Absent (Yellow Dot)</option>
          </select>

          {/* View Toggle (Grid / Table) */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'grid' ? 'bg-white shadow-xs text-brand-600' : 'text-slate-500 hover:text-slate-700'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'table' ? 'bg-white shadow-xs text-brand-600' : 'text-slate-500 hover:text-slate-700'
              }`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Content Render */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : employees.length === 0 ? (
        <EmptyState
          title="No employees found"
          description="No employee records matched your active search query or department filter."
          actionText="Clear Filters"
          onAction={() => {
            setSearchQuery('');
            setSelectedDept('All Departments');
            setSelectedStatus('All');
          }}
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {employees.map((emp) => (
            <EmployeeCard
              key={emp.id}
              employee={emp}
              onClick={(e) => navigate(`/admin/employees/${e.employeeId}`)}
            />
          ))}
        </div>
      ) : (
        /* Table View */
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-subtle">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="p-4 font-bold">Employee</th>
                  <th className="p-4 font-bold">Employee ID</th>
                  <th className="p-4 font-bold">Department</th>
                  <th className="p-4 font-bold">Designation</th>
                  <th className="p-4 font-bold">Attendance Status</th>
                  <th className="p-4 font-bold">Email</th>
                  <th className="p-4 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {employees.map((emp) => (
                  <tr
                    key={emp.id}
                    onClick={() => navigate(`/admin/employees/${emp.employeeId}`)}
                    className="hover:bg-slate-50/70 transition-colors cursor-pointer"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <Avatar
                          src={emp.avatarUrl}
                          name={emp.fullName}
                          size="sm"
                          status={emp.currentStatus}
                          showStatusIndicator
                        />
                        <span className="font-bold text-slate-900">{emp.fullName}</span>
                      </div>
                    </td>
                    <td className="p-4 font-mono font-semibold text-slate-600">{emp.employeeId}</td>
                    <td className="p-4 font-medium text-slate-700">{emp.department}</td>
                    <td className="p-4 text-slate-600">{emp.designation}</td>
                    <td className="p-4">
                      <StatusIndicator status={emp.currentStatus} showLabel />
                    </td>
                    <td className="p-4 text-slate-500">{emp.email}</td>
                    <td className="p-4 text-right">
                      <span className="text-brand-600 font-semibold inline-flex items-center gap-1 hover:underline">
                        View <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Employee Modal */}
      <CreateEmployeeModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={() => fetchEmployees()}
      />
    </div>
  );
};
