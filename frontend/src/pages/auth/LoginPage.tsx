import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, UserCheck, Shield, Sparkles, AlertCircle, Info } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Button } from '../../components/common/Button';
import { DEMO_ACCOUNTS } from '../../utils/constants';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { success, error, info } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [loginId, setLoginId] = useState('admin@dayflow.com');
  const [password, setPassword] = useState('Admin@123456');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!loginId.trim()) {
      setValidationError('Please enter your Login ID or Email.');
      return;
    }
    if (!password) {
      setValidationError('Please enter your Password.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await login(loginId.trim(), password);
      success(`Welcome to Dayflow HRMS, logged in as ${res.role}.`);
      
      const destination = location.state?.from?.pathname || (res.role === 'ADMIN' ? '/admin/dashboard' : '/employee/dashboard');
      navigate(destination, { replace: true });
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Invalid credentials. Please verify your Login ID and password.';
      setValidationError(msg);
      error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectDemo = (account: typeof DEMO_ACCOUNTS[0]) => {
    setLoginId(account.loginId);
    setPassword(account.password);
    setValidationError(null);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center items-center p-4 sm:p-6 lg:p-8 relative">
      {/* Background ambient accents */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-brand-200/40 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-md w-full relative z-10">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-700 via-brand-600 to-emerald-400 text-white font-black text-2xl shadow-lg shadow-brand-500/25 mb-3">
            D
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Dayflow HRMS</h1>
          <p className="text-xs font-medium text-slate-500 mt-1">
            Human Resource Management & Attendance Portal
          </p>
        </div>

        {/* Authentication Card */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-8 sm:p-9 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-slate-900">Sign In to Your Account</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Enter your corporate email or generated Employee ID
            </p>
          </div>

          {validationError && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2.5 animate-slide-down">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{validationError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Login ID / Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 block">
                Login ID / Email Address <span className="text-rose-500">*</span>
              </label>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                <input
                  type="text"
                  required
                  placeholder="e.g. admin@dayflow.com or OIJO20230001"
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 shadow-xs"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">
                  Password <span className="text-rose-500">*</span>
                </label>
              </div>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 shadow-xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 text-slate-400 hover:text-slate-600 p-1"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              className="w-full shadow-md shadow-brand-600/20 mt-2"
            >
              Sign In to Dashboard &rarr;
            </Button>
          </form>

          {/* Account notice & Mockup SignUp link rule */}
          <div className="pt-2 text-center border-t border-slate-100">
            <p className="text-xs text-slate-500">
              Don't have an Account?{' '}
              <button
                type="button"
                onClick={() =>
                  info(
                    'Employee accounts are created by HR Administrators. Once provisioned, you will receive a system-generated Employee ID and password to sign in.'
                  )
                }
                className="font-semibold text-brand-600 hover:text-brand-700 underline underline-offset-2"
              >
                Sign Up / Account Policy
              </button>
            </p>
          </div>
        </div>

        {/* Quick Demo Credentials Switcher Card for instant pair-programming verification */}
        <div className="mt-6 bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200/80 p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>One-Click Demo Personas</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.loginId}
                type="button"
                onClick={() => handleSelectDemo(acc)}
                className={`text-left p-2 rounded-xl border text-xs transition-all ${
                  loginId === acc.loginId
                    ? 'border-brand-500 bg-brand-50/80 text-brand-900 font-semibold'
                    : 'border-slate-200 bg-slate-50/50 hover:bg-slate-100 text-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold truncate">{acc.name.split(' ')[0]}</span>
                  <span
                    className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                      acc.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {acc.role}
                  </span>
                </div>
                <div className="text-[10px] text-slate-400 truncate mt-0.5">{acc.loginId}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
