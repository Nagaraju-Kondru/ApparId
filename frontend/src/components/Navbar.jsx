import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, ChevronDown, GraduationCap, Building2, Globe } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar = () => {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getRoleLabel = () => {
    if (role === 'ADMIN') return 'Administrator';
    if (role === 'COLLEGE') return 'Institution Portal';
    if (role === 'STUDENT') return 'Student Portal';
    return '';
  };

  const handleScrollTo = (id) => {
    if (location.pathname !== '/') {
      navigate(`/#${id}`);
      return;
    }
    const elem = document.getElementById(id);
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#E2E0D9] shadow-xs">
      {/* Tricolour Top Line */}
      <div className="h-1 w-full flex">
        <div className="flex-1 bg-[#FF9933]" />
        <div className="flex-1 bg-white" />
        <div className="flex-1 bg-[#138808]" />
      </div>

      {/* Thin Top Utility Strip */}
      <div className="bg-[#162B46] text-[#E2E0D9] text-[11px] py-1 px-4 sm:px-6 lg:px-8 border-b border-[#1F3A5F]">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <span>Government of India &bull; Ministry of Education &bull; National Academic Depository</span>
          <div className="flex items-center space-x-1 text-slate-300">
            <Globe className="w-3 h-3 text-[#E08A1E]" />
            <span>English</span>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-[4px] bg-[#1F3A5F] flex items-center justify-center text-white font-bold text-sm">
              AV
            </div>
            <div>
              <span className="font-heading text-xl font-bold tracking-tight text-[#1F3A5F] block leading-tight">
                APAAR Verify
              </span>
              <span className="text-[11px] text-[#666666] font-normal block leading-none">
                Student Record Verification
              </span>
            </div>
          </Link>

          {/* Center Navigation Links */}
          {role === 'ADMIN' || location.pathname.startsWith('/admin') ? (
            <div className="hidden md:flex items-center space-x-2 text-xs font-semibold">
              <span className="px-3 py-1 rounded-[4px] bg-[#EBF3FB] border border-[#BFDBFE] text-[#1F3A5F]">
                AICTE Central Administrative Console
              </span>
            </div>
          ) : (
            <nav className="hidden md:flex items-center space-x-6 text-xs font-semibold text-slate-600">
              <Link to="/" className="hover:text-[#1F3A5F] transition-colors">
                Home
              </Link>
              <Link to="/create-apaar" className="text-[#E08A1E] hover:text-[#c97814] font-bold transition-colors">
                Create APAAR ID
              </Link>
              <button
                type="button"
                onClick={() => handleScrollTo('how-it-works')}
                className="hover:text-[#1F3A5F] transition-colors"
              >
                How it works
              </button>
              <Link to="/verify-certificate" className="hover:text-[#1F3A5F] transition-colors">
                Verify certificate
              </Link>
              <button
                type="button"
                onClick={() => handleScrollTo('help')}
                className="hover:text-[#1F3A5F] transition-colors"
              >
                Help
              </button>
            </nav>
          )}

          {/* User details or Login Dropdown */}
          <div className="flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#F6F5F1] text-[#1F3A5F] border border-[#E2E0D9]">
                    {getRoleLabel()}
                  </span>
                  <p className="text-[11px] text-[#555555] mt-0.5">
                    {user.email || (user.apaar_id ? `APAAR: ${user.apaar_id}` : '')}
                  </p>
                </div>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-xs font-medium text-[#777777] hover:text-[#B91C1C] hover:bg-[#FEF2F2] border border-transparent hover:border-[#FECACA] transition-colors"
                  title="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            ) : location.pathname.startsWith('/admin') ? (
              <div className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-[4px] border border-slate-200">
                Official Admin Portal
              </div>
            ) : (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1F3A5F] hover:bg-[#162B46] rounded-[6px] transition-colors shadow-2xs"
                >
                  <span>Login</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-slate-200 py-1.5 z-50 text-xs animate-in fade-in zoom-in-95 duration-100">
                    <Link
                      to="/student"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-slate-700 hover:bg-slate-50 hover:text-[#1F3A5F] font-medium"
                    >
                      <GraduationCap className="w-4 h-4 text-[#E08A1E]" />
                      <span>Student Login</span>
                    </Link>
                    <Link
                      to="/college"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-slate-700 hover:bg-slate-50 hover:text-[#1F3A5F] font-medium"
                    >
                      <Building2 className="w-4 h-4 text-[#1F3A5F]" />
                      <span>College Login</span>
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
