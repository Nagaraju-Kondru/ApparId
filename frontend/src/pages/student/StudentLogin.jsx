import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, ShieldCheck, CheckCircle2, ArrowRight, AlertCircle, FileText, Smartphone } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import authApi from '../../api/authApi';

export const StudentLogin = () => {
  const { login, isAuthenticated, role } = useAuth();
  const navigate = useNavigate();

  // If already authenticated as student, redirect to dashboard
  React.useEffect(() => {
    if (isAuthenticated && role === 'STUDENT') {
      navigate('/student/dashboard', { replace: true });
    }
  }, [isAuthenticated, role, navigate]);

  const [apaarId, setApaarId] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [demoOtp, setDemoOtp] = useState('');
  const [studentMessage, setStudentMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const formatApaarInput = (val) => {
    const raw = val.replace(/\D/g, '').slice(0, 12);
    const parts = [];
    for (let i = 0; i < raw.length; i += 4) {
      parts.push(raw.slice(i, i + 4));
    }
    return parts.join(' ');
  };

  const handleApaarChange = (e) => {
    setApaarId(formatApaarInput(e.target.value));
    setError('');
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authApi.studentSendOtp(apaarId);
      setOtpSent(true);
      setStudentMessage(res.data.message);
      if (res.data.demo_otp) {
        setDemoOtp(res.data.demo_otp);
        setOtp(res.data.demo_otp);
      }
    } catch (err) {
      setError(
        err.response?.data?.apaar_id?.[0] ||
        err.response?.data?.detail ||
        "No student record found. Please verify your 12-digit APAAR ID."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authApi.studentVerifyOtp(apaarId, otp);
      login(res.data.tokens, res.data.user);
      navigate('/student/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || "Invalid or expired OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F5F1] flex flex-col">
      {/* Top Header */}
      <header className="bg-white border-b border-[#E2E0D9] py-3.5 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[4px] bg-[#1F3A5F] flex items-center justify-center text-white font-bold text-sm">
              AV
            </div>
            <div>
              <span className="font-heading text-lg font-bold text-[#1F3A5F]">APAAR Verify</span>
              <span className="text-xs text-[#666666] ml-2 pl-2 border-l border-[#E2E0D9] hidden sm:inline">
                Student Self-Service Portal
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3 text-xs">
            <span className="text-[#666666] hidden md:inline">Institution or Admin?</span>
            <Link to="/college" className="text-[#1F3A5F] font-semibold hover:underline">
              College Portal
            </Link>
            <span className="text-[#CCCCCC]">&bull;</span>
            <Link to="/admin" className="text-[#1F3A5F] font-semibold hover:underline">
              AICTE Admin
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content: Split Hero Grid */}
      <div className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Left Side: Student Explanatory Content */}
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#EBF3FB] border border-[#BFDBFE] text-xs font-semibold text-[#1F3A5F]">
            <GraduationCap className="w-4 h-4 text-[#E08A1E]" />
            National Academic Depository &bull; DigiLocker Gateway
          </div>

          <div>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#1F3A5F] leading-tight">
              Access Your Verified Student Identity & Certificate
            </h1>
            <div className="w-16 h-1 bg-[#E08A1E] mt-3 mb-4"></div>
            <p className="text-sm sm:text-base text-[#555555] leading-relaxed">
              Your 12-digit <b>APAAR ID</b> (Automated Permanent Academic Account Registry) provides a single,
              digitally verified lifelong academic identity recognized across all AICTE-approved institutions in India.
            </p>
          </div>

          {/* 3 Student Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="card-clean p-4 bg-white">
              <div className="w-8 h-8 rounded bg-[#F0FDF4] border border-[#BBF7D0] flex items-center justify-center text-[#166534] mb-2.5">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-bold text-[#1F3A5F] mb-1">Instant Verification Status</h3>
              <p className="text-[12px] text-[#666666] leading-normal">
                Check whether your enrollment records submitted by your college match the National DigiLocker database.
              </p>
            </div>

            <div className="card-clean p-4 bg-white">
              <div className="w-8 h-8 rounded bg-[#FFFBEB] border border-[#FDE68A] flex items-center justify-center text-[#B45309] mb-2.5">
                <FileText className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-bold text-[#1F3A5F] mb-1">Official PDF Certificate</h3>
              <p className="text-[12px] text-[#666666] leading-normal">
                Download your digitally sealed APAAR Identity Certificate with verification timestamps and AICTE affiliation.
              </p>
            </div>
          </div>

          <div className="text-xs text-[#666666] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#166534]" />
            <span>Protected by Government of India DigiLocker OTP authentication protocols.</span>
          </div>
        </div>

        {/* Right Side: Dedicated Student Login Card */}
        <div className="lg:col-span-5">
          <div className="bg-white border border-[#E2E0D9] rounded-[8px] shadow-sm p-6 sm:p-8">
            <div className="mb-6">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#E08A1E]">
                Student Authentication
              </span>
              <h2 className="font-heading text-xl font-bold text-[#1F3A5F] mt-0.5">
                Sign In with APAAR ID
              </h2>
              <p className="text-xs text-[#666666] mt-1">
                Enter your 12-digit number to receive a secure one-time password.
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {!otpSent ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1.5">
                    12-Digit APAAR ID
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={apaarId}
                      onChange={handleApaarChange}
                      placeholder="1000 2000 3001"
                      maxLength={14}
                      required
                      className="w-full px-3.5 py-2.5 text-base font-mono tracking-wider border border-[#E2E0D9] rounded-[6px] focus:outline-none focus:border-[#1F3A5F] focus:ring-1 focus:ring-[#1F3A5F]"
                    />
                  </div>
                  <span className="text-[11px] text-[#777777] block mt-1">
                    Format: 4 digits &bull; 4 digits &bull; 4 digits
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={loading || apaarId.replace(/\s/g, '').length < 12}
                  className="w-full btn-primary py-2.5 text-xs font-semibold disabled:opacity-50"
                >
                  <Smartphone className="w-4 h-4" />
                  {loading ? 'Sending OTP...' : 'Send OTP to Mobile'}
                </button>

                {/* Link to generate APAAR ID */}
                <div className="pt-4 border-t border-[#F0EFEB] text-center">
                  <p className="text-xs text-[#666666]">
                    Don't have a 12-digit APAAR ID yet?{' '}
                    <Link to="/create-apaar" className="font-semibold text-[#1F3A5F] hover:text-[#E08A1E] underline">
                      Create APAAR ID
                    </Link>
                  </p>
                </div>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div className="p-3 bg-[#F0FDF4] border border-[#BBF7D0] rounded-[6px] text-xs text-[#166534]">
                  <p className="font-semibold">{studentMessage}</p>
                  {demoOtp && (
                    <div className="mt-2 p-2 bg-white rounded border border-[#BBF7D0] flex items-center justify-between">
                      <span className="text-[11px] text-[#555555]">Registered Mobile OTP:</span>
                      <span className="font-mono font-bold text-sm text-[#1F3A5F] tracking-widest">{demoOtp}</span>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1.5">
                    Enter 6-Digit OTP
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="123456"
                    required
                    className="w-full px-3 py-2.5 text-lg tracking-[0.4em] font-mono text-center border border-[#E2E0D9] rounded-[6px] focus:outline-none focus:border-[#1F3A5F]"
                  />
                  <span className="text-[11px] text-[#777777] block mt-1 text-center">
                    Expires in 5 minutes &bull; 3 attempts allowed
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={loading || otp.length < 6}
                  className="w-full btn-accent py-2.5 text-xs font-semibold"
                >
                  {loading ? 'Verifying Credentials...' : 'Verify OTP & Enter Portal'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setOtp('');
                    setError('');
                  }}
                  className="w-full text-center text-xs text-[#555555] hover:text-[#1F3A5F] underline pt-1"
                >
                  Change APAAR ID or request new OTP
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-[#E2E0D9] py-4 px-4 text-center text-xs text-[#666666]">
        All India Council for Technical Education (AICTE) &bull; Ministry of Education, Government of India
      </footer>
    </div>
  );
};

export default StudentLogin;

