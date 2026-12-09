import React from 'react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="bg-white border-t border-[#E2E0D9] text-[#666666] text-xs py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Brand & System */}
          <div className="text-center md:text-left">
            <p className="font-heading font-bold text-sm text-[#1F3A5F]">APAAR Verify</p>
            <p className="text-[11px] text-[#777777] mt-0.5">
              Academic Record Verification Platform
            </p>
          </div>

          {/* Nav Links */}
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs">
            <a href="#about" className="hover:text-[#1F3A5F] transition-colors">
              About
            </a>
            <a href="#privacy" className="hover:text-[#1F3A5F] transition-colors">
              Privacy and data use
            </a>
            <a href="#help" className="hover:text-[#1F3A5F] transition-colors">
              Help / Contact
            </a>
            <a href="#terms" className="hover:text-[#1F3A5F] transition-colors">
              Terms
            </a>
            <Link
              to="/admin/login"
              className="text-slate-400 hover:text-slate-600 transition-colors"
              title="Restricted access for authorized personnel"
            >
              Official login
            </Link>
          </div>
        </div>

        <div className="border-t border-[#ECEAE4] mt-6 pt-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#888888]">
          <p>&copy; {new Date().getFullYear()} APAAR Verify. All rights reserved.</p>
          <p>Campus photo by Vasily Kolotilov on Unsplash</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

