import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Building2, ShieldCheck, ArrowRight } from 'lucide-react';

export const Login = () => {
  return (
    <div className="min-h-screen bg-[#F6F5F1] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-block">
            <span className="font-heading text-3xl font-bold text-[#1F3A5F]">
              APAAR Verify
            </span>
          </Link>
          <div className="w-16 h-1 bg-[#E08A1E] mx-auto mt-2 mb-3"></div>
          <h2 className="text-base font-semibold text-[#333333]">
            Select Your Dedicated Access Portal
          </h2>
          <p className="text-xs text-[#666666] mt-1 max-w-md mx-auto">
            Choose your role to access your dedicated portal with role-specific verification and credentials.
          </p>
        </div>

        {/* 2 Public Portal Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
          {/* 1. Student Portal Card */}
          <Link
            to="/student"
            className="group card-clean p-6 bg-white hover:border-[#1F3A5F] hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="w-11 h-11 rounded-[6px] bg-[#EBF3FB] border border-[#BFDBFE] text-[#1F3A5F] flex items-center justify-center mb-4 group-hover:bg-[#1F3A5F] group-hover:text-white transition-colors">
                <GraduationCap className="w-6 h-6" />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#E08A1E]">
                Student Self-Service
              </span>
              <h3 className="font-heading text-lg font-bold text-[#1F3A5F] mt-1 mb-2">
                Student Portal
              </h3>
              <p className="text-xs text-[#666666] leading-relaxed">
                Log in via your 12-digit APAAR ID and mobile OTP to check your verification status and download your verified PDF certificate.
              </p>
            </div>

            <div className="pt-6 mt-4 border-t border-[#F0EFEB] flex items-center justify-between text-xs font-semibold text-[#1F3A5F] group-hover:text-[#E08A1E] transition-colors">
              <span>Go to Student Portal</span>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* 2. College Portal Card */}
          <Link
            to="/college"
            className="group card-clean p-6 bg-white hover:border-[#1F3A5F] hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="w-11 h-11 rounded-[6px] bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309] flex items-center justify-center mb-4 group-hover:bg-[#E08A1E] group-hover:text-white transition-colors">
                <Building2 className="w-6 h-6" />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#E08A1E]">
                AICTE Institutions
              </span>
              <h3 className="font-heading text-lg font-bold text-[#1F3A5F] mt-1 mb-2">
                College Portal
              </h3>
              <p className="text-xs text-[#666666] leading-relaxed">
                Self-register or sign in with your AICTE code to enroll students, perform real-time DigiLocker checks, and resolve rejected records.
              </p>
            </div>

            <div className="pt-6 mt-4 border-t border-[#F0EFEB] flex items-center justify-between text-xs font-semibold text-[#1F3A5F] group-hover:text-[#E08A1E] transition-colors">
              <span>Go to College Portal</span>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>

        {/* Footer Note */}
        <div className="text-center text-xs text-[#777777] mt-10">
          <p>Student Record Verification &bull; National Academic Registry</p>
          <Link to="/admin/login" className="text-slate-400 hover:text-slate-600 transition text-[11px] inline-block mt-2">
            Official login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
