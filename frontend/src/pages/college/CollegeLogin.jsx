import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, ShieldCheck, CheckCircle2, AlertCircle, ArrowRight, UserPlus, FileSpreadsheet } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import authApi from '../../api/authApi';
import CollegeRegisterModal from '../login/CollegeRegisterModal';
import CollegeReapplyModal from './CollegeReapplyModal';

export const CollegeLogin = () => {
  const { login, isAuthenticated, role } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (isAuthenticated && role === 'COLLEGE') {
      navigate('/college/dashboard', { replace: true });
    }
  }, [isAuthenticated, role, navigate]);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Rejected college reapplication state
  const [rejectedData, setRejectedData] = useState(null);
  const [isReapplyOpen, setIsReapplyOpen] = useState(false);

  // College Register Modal
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [regForm, setRegForm] = useState({
    name: '',
    aicte_code: '',
    state: 'Telangana',
    city: '',
    email: '',
    phone: '',
    password: '',
  });
  const [regSuccess, setRegSuccess] = useState('');
  const [regError, setRegError] = useState('');
  const [regLoading, setRegLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setRejectedData(null);
    setLoading(true);
    try {
      const res = await authApi.collegeLogin({ email, password });
      login(res.data.tokens, res.data.user);
      navigate('/college/dashboard');
    } catch (err) {
      const data = err.response?.data;
      const statusVal = data?.approval_status || (Array.isArray(data?.approval_status) ? data.approval_status[0] : null);
      if (statusVal === 'REJECTED') {
        const reasonVal = data.rejection_reason || (Array.isArray(data.rejection_reason) ? data.rejection_reason[0] : '') || data.detail;
        setRejectedData({
          email: data.email || email,
          name: data.name || '',
          phone: data.phone || '',
          city: data.city || '',
          state: data.state || '',
          rejection_reason: reasonVal,
          reapplication_notes: data.reapplication_notes || '',
        });
      }
      setError(
        data?.detail ||
        (Array.isArray(data?.detail) ? data.detail[0] : null) ||
        "Login failed. Please verify your institution credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setRegError('');
    setRegSuccess('');
    setRegLoading(true);
    try {
      const res = await authApi.collegeRegister(regForm);
      setRegSuccess(res.data.message);
      setRegForm({
        name: '',
        aicte_code: '',
        state: 'Telangana',
        city: '',
        email: '',
        phone: '',
        password: '',
      });
    } catch (err) {
      const errData = err.response?.data;
      if (errData && typeof errData === 'object') {
        const firstErr = Object.values(errData)[0];
        setRegError(Array.isArray(firstErr) ? firstErr[0] : String(firstErr));
      } else {
        setRegError("Registration failed. Please review inputs.");
      }
    } finally {
      setRegLoading(false);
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
                AICTE Institution Portal
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3 text-xs">
            <span className="text-[#666666] hidden md:inline">Other Portals:</span>
            <Link to="/student" className="text-[#1F3A5F] font-semibold hover:underline">
              Student Portal
            </Link>
            <span className="text-[#CCCCCC]">&bull;</span>
            <Link to="/admin" className="text-[#1F3A5F] font-semibold hover:underline">
              AICTE Admin
            </Link>
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <div className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Left Side: Institution Requirements & Guidance */}
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#EBF3FB] border border-[#BFDBFE] text-xs font-semibold text-[#1F3A5F]">
            <Building2 className="w-4 h-4 text-[#E08A1E]" />
            AICTE Approved Institutions Gateway
          </div>

          <div>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#1F3A5F] leading-tight">
              Institutional Student Enrollment & Data Validation
            </h1>
            <div className="w-16 h-1 bg-[#E08A1E] mt-3 mb-4"></div>
            <p className="text-sm sm:text-base text-[#555555] leading-relaxed">
              Approved technical colleges can securely enroll students, run instant automated verification
              against the national DigiLocker registry, and manage verified academic records under AICTE guidelines.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <div className="card-clean p-3.5 bg-white flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-[#1F3A5F] text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                1
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#1F3A5F]">Institute Self-Registration</h4>
                <p className="text-[12px] text-[#666666]">
                  Colleges register with their official AICTE approval code and institutional email for central verification.
                </p>
              </div>
            </div>

            <div className="card-clean p-3.5 bg-white flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-[#1F3A5F] text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                2
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#1F3A5F]">Automated Registry Verification</h4>
                <p className="text-[12px] text-[#666666]">
                  Every student record uploaded is instantly cross-referenced for 12-digit APAAR validity, name match, and DOB.
                </p>
              </div>
            </div>

            <div className="card-clean p-3.5 bg-white flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-[#1F3A5F] text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                3
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#1F3A5F]">Discrepancy Resolution (Edit & Resubmit)</h4>
                <p className="text-[12px] text-[#666666]">
                  Any mismatch returns a specific error explanation, enabling the college to amend records and re-verify immediately.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Dedicated College Login Card */}
        <div className="lg:col-span-5">
          <div className="bg-white border border-[#E2E0D9] rounded-[8px] shadow-sm p-6 sm:p-8">
            <div className="mb-6">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#E08A1E]">
                Institutional Portal
              </span>
              <h2 className="font-heading text-xl font-bold text-[#1F3A5F] mt-0.5">
                College Administration Sign In
              </h2>
              <p className="text-xs text-[#666666] mt-1">
                Enter your institutional login credentials to access student records.
              </p>
            </div>

            {rejectedData && (
              <div className="mb-4 p-4 rounded-lg bg-amber-50 border border-amber-300 text-xs text-amber-950 space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-amber-900 text-sm">Application Rejected by AICTE Committee</h4>
                    <p className="text-amber-800 mt-0.5 leading-relaxed">{rejectedData.rejection_reason}</p>
                  </div>
                </div>
                <div className="pt-2 border-t border-amber-200 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setIsReapplyOpen(true)}
                    className="px-3 py-1.5 rounded-md bg-[#1F3A5F] text-white font-semibold hover:bg-[#162a45] transition text-xs shadow-sm flex items-center space-x-1"
                  >
                    <span>Edit Application &amp; Reapply</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {error && !rejectedData && (
              <div className="mb-4 p-3 rounded bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#333333] mb-1.5">
                  Institutional Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="cbit@aicte.edu.in"
                  required
                  className="w-full px-3.5 py-2 text-sm border border-[#E2E0D9] rounded-[6px] focus:outline-none focus:border-[#1F3A5F]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#333333] mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-3.5 py-2 text-sm border border-[#E2E0D9] rounded-[6px] focus:outline-none focus:border-[#1F3A5F]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary py-2.5 text-xs font-semibold"
              >
                {loading ? 'Authenticating...' : 'Sign In to Institution Portal'}
              </button>

              <div className="pt-2 flex items-center justify-between text-xs text-[#555555]">
                <span>New AICTE institution?</span>
                <button
                  type="button"
                  onClick={() => {
                    setRegSuccess('');
                    setRegError('');
                    setIsRegisterOpen(true);
                  }}
                  className="font-semibold text-[#1F3A5F] hover:underline"
                >
                  Register your college
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <CollegeRegisterModal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        onSubmit={handleRegisterSubmit}
        form={regForm}
        setForm={setRegForm}
        error={regError}
        success={regSuccess}
        loading={regLoading}
      />

      <CollegeReapplyModal
        isOpen={isReapplyOpen}
        onClose={() => setIsReapplyOpen(false)}
        initialData={rejectedData || {}}
      />

      <footer className="bg-white border-t border-[#E2E0D9] py-4 px-4 text-center text-xs text-[#666666]">
        All India Council for Technical Education (AICTE) &bull; Ministry of Education, Government of India
      </footer>
    </div>
  );
};

export default CollegeLogin;

