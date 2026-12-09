import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, BarChart3, Building2, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import authApi from '../../api/authApi';

export const AdminLogin = () => {
  const { login, isAuthenticated, role } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (isAuthenticated && role === 'ADMIN') {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [isAuthenticated, role, navigate]);

  const [email, setEmail] = useState('admin@aicte.gov.in');
  const [password, setPassword] = useState('Admin@123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authApi.adminLogin({ email: email.trim(), password: password.trim() });
      login(res.data.tokens, res.data.user);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Authentication failed. Please verify AICTE administrator credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F5F1] flex flex-col">
      {/* Top Bar */}
      <header className="bg-white border-b border-[#E2E0D9] py-3.5 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[4px] bg-[#1F3A5F] flex items-center justify-center text-white font-bold text-sm">
              AV
            </div>
            <div>
              <span className="font-heading text-lg font-bold text-[#1F3A5F]">APAAR Verify</span>
              <span className="text-xs text-[#666666] ml-2 pl-2 border-l border-[#E2E0D9] hidden sm:inline">
                AICTE Central Administrative Authority
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[4px] bg-[#FEF2F2] border border-[#FECACA] text-[11px] font-semibold text-[#991B1B]">
              <Lock className="w-3 h-3 text-[#DC2626]" />
              Restricted Official Access
            </span>
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <div className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Left Side: Admin Authority Overview */}
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#EBF3FB] border border-[#BFDBFE] text-xs font-semibold text-[#1F3A5F]">
            <ShieldCheck className="w-4 h-4 text-[#E08A1E]" />
            National Academic Depository &bull; AICTE Central Governance
          </div>

          <div>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#1F3A5F] leading-tight">
              AICTE National Monitoring & Compliance Authority
            </h1>
            <div className="w-16 h-1 bg-[#E08A1E] mt-3 mb-4"></div>
            <p className="text-sm sm:text-base text-[#555555] leading-relaxed">
              Central regulatory dashboard for reviewing institution approvals, inspecting state-wide student
              verification trends, downloading compliance reports, and tracking audit logs.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="card-clean p-4 bg-white">
              <div className="w-8 h-8 rounded bg-[#EBF3FB] border border-[#BFDBFE] flex items-center justify-center text-[#1F3A5F] mb-2.5">
                <Building2 className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-bold text-[#1F3A5F] mb-1">Institutional Approvals</h3>
              <p className="text-[12px] text-[#666666] leading-normal">
                Approve or reject college registrations with formal administrative reasons.
              </p>
            </div>

            <div className="card-clean p-4 bg-white">
              <div className="w-8 h-8 rounded bg-[#F0FDF4] border border-[#BBF7D0] flex items-center justify-center text-[#166534] mb-2.5">
                <BarChart3 className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-bold text-[#1F3A5F] mb-1">National Analytics</h3>
              <p className="text-[12px] text-[#666666] leading-normal">
                State-by-state student counts and verification status distributions.
              </p>
            </div>
          </div>

          <div className="p-3 rounded bg-white border border-[#E2E0D9] text-xs text-[#555555] flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#E08A1E] shrink-0" />
            <span>Authorized AICTE administrative personnel only. All access attempts are logged with IP and timestamps.</span>
          </div>
        </div>

        {/* Right Side: Dedicated Admin Login Card */}
        <div className="lg:col-span-5">
          <div className="bg-white border border-[#E2E0D9] rounded-[8px] shadow-sm p-6 sm:p-8">
            <div className="mb-6">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#E08A1E]">
                Central Authority Portal
              </span>
              <h2 className="font-heading text-xl font-bold text-[#1F3A5F] mt-0.5">
                AICTE Admin Authentication
              </h2>
              <p className="text-xs text-[#666666] mt-1">
                Enter your administrative credentials to access the central oversight system.
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#333333] mb-1.5">
                  AICTE Admin Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@aicte.gov.in"
                  required
                  className="w-full px-3.5 py-2 text-sm border border-[#E2E0D9] rounded-[6px] focus:outline-none focus:border-[#1F3A5F]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#333333] mb-1.5">
                  Administrative Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full px-3.5 py-2 pr-10 text-sm border border-[#E2E0D9] rounded-[6px] focus:outline-none focus:border-[#1F3A5F]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary py-2.5 text-xs font-semibold"
              >
                {loading ? 'Authenticating...' : 'Sign In as AICTE Administrator'}
              </button>

              {/* Official Central Credentials */}
              <div className="pt-4 border-t border-[#F0EFEB]">
                <p className="text-[11px] font-bold text-[#555555] mb-2 uppercase tracking-wider">
                  Official Central Credentials:
                </p>
                <div className="p-3 rounded border border-[#E2E0D9] bg-[#FAFAF8] text-xs space-y-1.5">
                  <div className="flex items-center justify-between text-slate-700">
                    <span className="text-[11px] text-slate-500">Email:</span>
                    <span className="font-mono font-semibold text-[#1F3A5F]">admin@aicte.gov.in</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-700">
                    <span className="text-[11px] text-slate-500">Password:</span>
                    <span className="font-mono font-semibold text-[#1F3A5F]">Admin@123</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEmail('admin@aicte.gov.in');
                      setPassword('Admin@123');
                    }}
                    className="w-full mt-2 py-1 text-[11px] font-semibold text-[#1F3A5F] hover:text-[#E08A1E] border border-slate-300 hover:border-[#1F3A5F] rounded bg-white transition text-center"
                  >
                    Click to Auto-Fill Credentials
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>

      <footer className="bg-white border-t border-[#E2E0D9] py-4 px-4 text-center text-xs text-[#666666]">
        All India Council for Technical Education (AICTE) &bull; Ministry of Education, Government of India
      </footer>
    </div>
  );
};

export default AdminLogin;

