import React, { useState, useRef, useEffect } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Users,
  CalendarCheck2,
  CalendarDays,
  CreditCard,
  User,
  LogOut,
  ChevronDown,
  KeyRound,
  LayoutDashboard,
  Menu,
  X,
  Sparkles,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Avatar } from '../common/Avatar';
import { DEMO_ACCOUNTS } from '../../utils/constants';

export const Navbar: React.FC = () => {
  const { user, employee, logout, switchUserRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [demoMenuOpen, setDemoMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const demoMenuRef = useRef<HTMLDivElement>(null);

  const isAdmin = user?.role === 'ADMIN';

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
      if (demoMenuRef.current && !demoMenuRef.current.contains(event.target as Node)) {
        setDemoMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setDropdownOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const navLinks = isAdmin
    ? [
        { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/admin/employees', label: 'Employees', icon: Users },
        { to: '/admin/attendance', label: 'Attendance', icon: CalendarCheck2 },
        { to: '/admin/time-off', label: 'Time Off', icon: CalendarDays },
        { to: '/admin/payroll', label: 'Payroll', icon: CreditCard },
      ]
    : [
        { to: '/employee/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/employee/attendance', label: 'Attendance', icon: CalendarCheck2 },
        { to: '/employee/time-off', label: 'Time Off', icon: CalendarDays },
        { to: '/employee/payroll', label: 'Salary Info', icon: CreditCard },
      ];

  const displayName = employee?.fullName || (isAdmin ? 'HR Administrator' : user?.email?.split('@')[0] || 'User');
  const userStatus = employee?.currentStatus || (isAdmin ? 'PRESENT' : 'PRESENT');

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left: Brand Logo & Navigation */}
          <div className="flex items-center gap-8">
            <Link
              to={isAdmin ? '/admin/dashboard' : '/employee/dashboard'}
              className="flex items-center gap-2.5 group focus:outline-none"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-700 via-brand-600 to-emerald-400 flex items-center justify-center text-white font-black text-lg shadow-sm shadow-brand-500/20 group-hover:scale-105 transition-transform">
                D
              </div>
              <div className="flex flex-col">
                <span className="text-base font-black tracking-tight text-slate-900 leading-none group-hover:text-brand-600 transition-colors">
                  Dayflow
                </span>
                <span className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                  HRMS Suite
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1.5">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname.startsWith(link.to);
                return (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    className={`relative flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                      isActive
                        ? 'text-brand-700 bg-brand-50/80 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-brand-600' : 'text-slate-400'}`} />
                    <span>{link.label}</span>
                    {isActive && (
                      <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-brand-600 rounded-full" />
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* Right: Role Switcher & User Avatar Profile */}
          <div className="flex items-center gap-3">
            {/* Quick Demo Switcher Tool (Helper for reviewing roles) */}
            <div className="relative hidden lg:block" ref={demoMenuRef}>
              <button
                onClick={() => setDemoMenuOpen(!demoMenuOpen)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100/80 hover:bg-slate-200/80 text-slate-700 border border-slate-200/70 transition-colors"
                title="Switch demo persona for testing"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Persona: {isAdmin ? 'Admin (HR)' : employee?.firstName || 'Employee'}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {demoMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-xl bg-white border border-slate-200 shadow-xl py-2 z-50 animate-slide-down">
                  <div className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Switch Test Account
                  </div>
                  {DEMO_ACCOUNTS.map((acc) => (
                    <button
                      key={acc.loginId}
                      onClick={async () => {
                        setDemoMenuOpen(false);
                        await switchUserRole(acc.loginId);
                        navigate(acc.role === 'ADMIN' ? '/admin/dashboard' : '/employee/dashboard');
                      }}
                      className="w-full text-left px-3 py-2 text-xs hover:bg-slate-50 flex items-center justify-between transition-colors"
                    >
                      <div>
                        <div className="font-semibold text-slate-800">{acc.name}</div>
                        <div className="text-[10px] text-slate-400">{acc.description}</div>
                      </div>
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                          acc.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {acc.role}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Role Badge */}
            <span
              className={`hidden sm:inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold tracking-wide uppercase ${
                isAdmin
                  ? 'bg-purple-50 text-purple-700 border border-purple-200/80'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200/80'
              }`}
            >
              {isAdmin ? 'Admin / HR' : 'Employee'}
            </span>

            {/* User Avatar & Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2.5 p-1 rounded-xl hover:bg-slate-100 transition-colors focus:outline-none"
                aria-expanded={dropdownOpen}
              >
                <Avatar
                  src={employee?.avatarUrl}
                  name={displayName}
                  size="sm"
                  status={userStatus}
                  showStatusIndicator
                />
                <div className="hidden xl:flex flex-col text-left">
                  <span className="text-xs font-bold text-slate-800 leading-tight truncate max-w-[120px]">
                    {displayName}
                  </span>
                  <span className="text-[10px] text-slate-400 leading-none">
                    {isAdmin ? 'HR Manager' : employee?.employeeId || 'Staff'}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
              </button>

              {/* Profile Dropdown Menu */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white border border-slate-200 shadow-xl py-1.5 z-50 animate-slide-down">
                  <div className="px-4 py-2.5 border-b border-slate-100">
                    <p className="text-xs font-bold text-slate-800 truncate">{displayName}</p>
                    <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
                    {employee?.employeeId && (
                      <p className="text-[10px] font-mono text-brand-700 mt-0.5 bg-brand-50 px-1.5 py-0.5 rounded inline-block">
                        ID: {employee.employeeId}
                      </p>
                    )}
                  </div>

                  <div className="py-1">
                    <Link
                      to={isAdmin ? '/admin/employees' : '/employee/profile'}
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                    >
                      <User className="w-4 h-4 text-slate-400" />
                      <span>{isAdmin ? 'Employee Directory' : 'My Profile'}</span>
                    </Link>

                    <Link
                      to="/change-password"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                    >
                      <KeyRound className="w-4 h-4 text-slate-400" />
                      <span>Change Password</span>
                    </Link>
                  </div>

                  <div className="border-t border-slate-100 pt-1">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors text-left"
                    >
                      <LogOut className="w-4 h-4 text-rose-500" />
                      <span>Log Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 focus:outline-none"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-4 space-y-1 animate-slide-down">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname.startsWith(link.to);
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                  isActive
                    ? 'text-brand-700 bg-brand-50 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{link.label}</span>
              </Link>
            );
          })}
          <div className="pt-2 border-t border-slate-100">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-rose-600 hover:bg-rose-50"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
