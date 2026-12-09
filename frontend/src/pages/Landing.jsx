import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Building2,
  CheckCircle2,
  Info,
  ShieldCheck,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Award,
  Cpu,
  FileCheck,
  Mail,
  Clock
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import publicApi from '../api/publicApi';

export const Landing = () => {
  const [stats, setStats] = useState({
    colleges_registered: null,
    records_verified: null,
    loading: true,
  });
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    let isMounted = true;
    publicApi
      .getPublicStats()
      .then((res) => {
        if (isMounted && res.data) {
          setStats({
            colleges_registered: res.data.colleges_registered ?? 0,
            records_verified: res.data.records_verified ?? 0,
            loading: false,
          });
        }
      })
      .catch((err) => {
        console.error('Failed to load public stats:', err);
        if (isMounted) {
          setStats((prev) => ({ ...prev, loading: false }));
        }
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const faqs = [
    {
      q: 'What is the APAAR ID and why is it mandatory?',
      a: 'The Automated Permanent Academic Account Registry (APAAR) is a unique 12-digit lifelong digital identity for students in India, established under the National Education Policy (NEP). It acts as an umbrella identifier unifying student academic credits, transfer pathways, and authenticated credentials.',
    },
    {
      q: 'How do approved colleges submit and verify student data?',
      a: 'Accredited institutions log in with their AICTE permanent credentials to submit student records individually or via batch CSV upload. The platform cross-references each 12-digit APAAR ID and student metadata against the national registry in real time.',
    },
    {
      q: 'When does a student record enter "Pending" status?',
      a: 'Records are marked Pending when automated registry queries require institutional nodal officer verification, when academic credentials await final semester clearance, or during scheduled registry maintenance windows. Institutions can re-check Pending records anytime via the "Verify Now" feature.',
    },
    {
      q: 'How do employers or universities authenticate a student certificate?',
      a: 'Anyone can verify certificate authenticity by entering the unique Certificate Number on the public verification portal or scanning the secure QR code on the certificate. For privacy protection, the public verification only confirms the Student Name, Academic Course, and Verification Status.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F5F1]">
      <Navbar />

      {/* Hero Section */}
      <section className="relative bg-[#10253F] text-white overflow-hidden">
        {/* Background Campus Architecture */}
        <div
          className="absolute inset-0 bg-cover bg-center md:bg-right"
          style={{ backgroundImage: "url('/images/campus_new.jpg')" }}
        />
        {/* Directional High-Contrast Gradient: deep navy on left for pristine readability, gentle opening on right */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0C1B2E] via-[#10253F]/92 to-[#1F3A5F]/60" />
        <div className="absolute bottom-0 inset-x-0 h-[1px] bg-white/10" />

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
          <div className="max-w-2xl text-left">
            <span className="inline-block text-xs uppercase tracking-wider font-semibold text-[#E08A1E] mb-3">
              National Student Verification System
            </span>
            <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight tracking-tight mb-4 text-white">
              APAAR Verify
            </h1>
            <div className="w-16 h-1 bg-[#E08A1E] mb-6"></div>

            <p className="text-base sm:text-lg text-[#F6F5F1] leading-relaxed mb-8">
              An institutional data management and automated academic verification platform for
              approved institutions, enabling transparent 12-digit APAAR identity validation.
            </p>

            {/* 2: Hero action buttons */}
            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/student"
                className="btn-accent px-6 py-2.5 text-sm font-semibold shadow-xs"
              >
                <GraduationCap className="w-4 h-4" />
                <span>Student Login</span>
              </Link>

              <Link
                to="/college"
                className="btn-primary border border-white/20 px-6 py-2.5 text-sm font-semibold bg-white/10 hover:bg-white/20 text-white shadow-xs"
              >
                <Building2 className="w-4 h-4" />
                <span>College Login</span>
              </Link>

              <Link
                to="/verify-certificate"
                className="text-white/90 hover:text-white underline underline-offset-4 decoration-[#E08A1E] text-sm font-medium inline-flex items-center gap-1.5 transition-colors py-2 px-1"
              >
                <CheckCircle2 className="w-4 h-4 text-[#E08A1E]" />
                <span>Verify a certificate</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Official Registry Notice Line */}
      <div className="bg-[#EBF3FB] border-b border-[#D2E3F4] text-[#1F3A5F] px-4 py-3 text-xs sm:text-sm">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-center gap-2 text-center">
          <Info className="w-4 h-4 text-[#1F3A5F] shrink-0" />
          <span>
            APAAR IDs are created by students through ABC/DigiLocker. This platform verifies institution records against the registry.
          </span>
          <Link
            to="/create-apaar"
            className="font-bold text-[#E08A1E] hover:text-[#c97814] underline underline-offset-2 ml-1"
          >
            Create Your APAAR ID Here &rarr;
          </Link>
        </div>
      </div>

      {/* Live Numbers Strip */}
      <section className="bg-white border-b border-[#E2E0D9] py-5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 divide-y md:divide-y-0 md:divide-x divide-[#E2E0D9] text-center">
            <div className="px-4 py-1">
              <div className="font-heading text-xl sm:text-2xl font-bold text-[#1F3A5F]">
                {stats.loading ? (
                  <span className="inline-block w-10 h-6 bg-slate-100 animate-pulse rounded" />
                ) : (
                  (stats.colleges_registered ?? 0).toLocaleString('en-IN')
                )}
              </div>
              <div className="text-[11px] font-semibold text-[#666666] uppercase tracking-wider mt-0.5">
                Colleges Registered
              </div>
            </div>

            <div className="px-4 py-1">
              <div className="font-heading text-xl sm:text-2xl font-bold text-[#1F3A5F]">
                {stats.loading ? (
                  <span className="inline-block w-10 h-6 bg-slate-100 animate-pulse rounded" />
                ) : (
                  (stats.records_verified ?? 0).toLocaleString('en-IN')
                )}
              </div>
              <div className="text-[11px] font-semibold text-[#666666] uppercase tracking-wider mt-0.5">
                Records Verified
              </div>
            </div>

            <div className="px-4 py-1 pt-3 md:pt-1">
              <div className="font-heading text-xl sm:text-2xl font-bold text-[#1F3A5F]">
                100%
              </div>
              <div className="text-[11px] font-semibold text-[#666666] uppercase tracking-wider mt-0.5">
                Automated Verification
              </div>
            </div>

            <div className="px-4 py-1 pt-3 md:pt-1">
              <div className="font-heading text-xl sm:text-2xl font-bold text-[#059669]">
                Live
              </div>
              <div className="text-[11px] font-semibold text-[#666666] uppercase tracking-wider mt-0.5">
                National Registry Sync
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex-1 space-y-16">
        
        {/* Horizontal 3-Step Row */}
        <section id="how-it-works">
          <div className="text-left mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-[#E08A1E]">
              Operational Workflow
            </span>
            <h2 className="font-heading text-2xl font-bold text-[#1F3A5F] mt-1 mb-1">
              How The Platform Operates
            </h2>
            <div className="w-12 h-0.5 bg-[#E08A1E] mb-3"></div>
            <p className="text-xs sm:text-sm text-[#555555]">
              A continuous three-tier pipeline connecting colleges, national registries, and students.
            </p>
          </div>

          <div className="bg-white border border-[#E2E0D9] rounded-lg grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E2E0D9] overflow-hidden">
            {/* Step 1 */}
            <div className="p-6 flex flex-col justify-between">
              <div>
                <div className="w-8 h-8 rounded-[4px] bg-[#F6F5F1] text-[#1F3A5F] flex items-center justify-center mb-4 font-bold text-xs border border-[#E2E0D9]">
                  1
                </div>
                <h3 className="font-heading text-base font-bold text-[#1F3A5F] mb-2">
                  Institution Enrollment
                </h3>
                <p className="text-xs text-[#555555] leading-relaxed">
                  Colleges self-register and enroll students with their official 12-digit APAAR ID, academic program, and verified details.
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="p-6 flex flex-col justify-between">
              <div>
                <div className="w-8 h-8 rounded-[4px] bg-[#F6F5F1] text-[#1F3A5F] flex items-center justify-center mb-4 font-bold text-xs border border-[#E2E0D9]">
                  2
                </div>
                <h3 className="font-heading text-base font-bold text-[#1F3A5F] mb-2">
                  Automated Registry Check
                </h3>
                <p className="text-xs text-[#555555] leading-relaxed">
                  Each submission is automatically queried against the APAAR and DigiLocker registry. Valid records receive VERIFIED status.
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="p-6 flex flex-col justify-between">
              <div>
                <div className="w-8 h-8 rounded-[4px] bg-[#F6F5F1] text-[#1F3A5F] flex items-center justify-center mb-4 font-bold text-xs border border-[#E2E0D9]">
                  3
                </div>
                <h3 className="font-heading text-base font-bold text-[#1F3A5F] mb-2">
                  Student Access & Certificate
                </h3>
                <p className="text-xs text-[#555555] leading-relaxed">
                  Students securely log in using OTP authentication to view enrollment status and download verifiable digital certificates.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 4 Pillars of National Trust */}
        <section>
          <div className="text-left mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-[#E08A1E]">
              Core Architecture
            </span>
            <h2 className="font-heading text-2xl font-bold text-[#1F3A5F] mt-1 mb-1">
              National Depository Trust Standards
            </h2>
            <div className="w-12 h-0.5 bg-[#E08A1E] mb-3"></div>
            <p className="text-xs sm:text-sm text-[#555555]">
              Built in alignment with National Education Policy guidelines for transparent academic validation.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white border border-[#E2E0D9] rounded-lg p-5">
              <div className="w-10 h-10 rounded-[6px] bg-[#EBF3FB] text-[#1F3A5F] flex items-center justify-center mb-3">
                <Cpu className="w-5 h-5 text-[#1F3A5F]" />
              </div>
              <h4 className="font-heading text-sm font-bold text-[#1F3A5F] mb-1">
                Real-Time Validation
              </h4>
              <p className="text-xs text-[#555555] leading-relaxed">
                Direct cross-registry handshake verifying student identities, courses, and institution affiliations.
              </p>
            </div>

            <div className="bg-white border border-[#E2E0D9] rounded-lg p-5">
              <div className="w-10 h-10 rounded-[6px] bg-[#FEF3C7] text-[#B45309] flex items-center justify-center mb-3">
                <Award className="w-5 h-5 text-[#E08A1E]" />
              </div>
              <h4 className="font-heading text-sm font-bold text-[#1F3A5F] mb-1">
                Tamper-Proof Certificates
              </h4>
              <p className="text-xs text-[#555555] leading-relaxed">
                Generated PDF credentials feature unique serial identifiers and cryptographic QR verification.
              </p>
            </div>

            <div className="bg-white border border-[#E2E0D9] rounded-lg p-5">
              <div className="w-10 h-10 rounded-[6px] bg-[#F0FDF4] text-[#166534] flex items-center justify-center mb-3">
                <ShieldCheck className="w-5 h-5 text-[#166534]" />
              </div>
              <h4 className="font-heading text-sm font-bold text-[#1F3A5F] mb-1">
                Privacy By Design
              </h4>
              <p className="text-xs text-[#555555] leading-relaxed">
                Public lookups restrict exposed data to Student Name and Course. Phone and Aadhaar are never exposed.
              </p>
            </div>

            <div className="bg-white border border-[#E2E0D9] rounded-lg p-5">
              <div className="w-10 h-10 rounded-[6px] bg-[#F5F3FF] text-[#6D28D9] flex items-center justify-center mb-3">
                <FileCheck className="w-5 h-5 text-[#6D28D9]" />
              </div>
              <h4 className="font-heading text-sm font-bold text-[#1F3A5F] mb-1">
                Bulk Institution Ingestion
              </h4>
              <p className="text-xs text-[#555555] leading-relaxed">
                Colleges can onboard thousands of verified student records in seconds via validated CSV upload.
              </p>
            </div>
          </div>
        </section>

        {/* Frequently Asked Questions */}
        <section id="faq">
          <div className="text-left mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-[#E08A1E]">
              Clarifications & Help
            </span>
            <h2 className="font-heading text-2xl font-bold text-[#1F3A5F] mt-1 mb-1">
              Frequently Asked Questions
            </h2>
            <div className="w-12 h-0.5 bg-[#E08A1E] mb-3"></div>
            <p className="text-xs sm:text-sm text-[#555555]">
              Common queries regarding APAAR ID verification, institution onboarding, and certificates.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div
                  key={index}
                  className="bg-white border border-[#E2E0D9] rounded-lg overflow-hidden transition-all"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 font-heading text-sm font-bold text-[#1F3A5F] hover:bg-slate-50 transition"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#E08A1E] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-5 sm:px-5 sm:pb-5 text-xs text-[#555555] leading-relaxed border-t border-[#F0EFEB] pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Help & Support Contact Section */}
        <section id="help" className="pt-8 border-t border-[#E2E0D9]">
          <div className="bg-[#1F3A5F] text-white rounded-lg p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#E08A1E]">
                Support & Inquiries
              </span>
              <h3 className="font-heading text-lg sm:text-xl font-bold">
                Need Assistance With Academic Record Verification?
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Our central verification helpdesk assists registered institutions and students with account issues, APAAR synchronization, and credentials.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-slate-200">
                <span className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#E08A1E]" />
                  support@apaar.gov.in
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#E08A1E]" />
                  Mon – Fri, 09:30 AM – 06:00 PM IST
                </span>
              </div>
            </div>

            <div className="shrink-0 flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <Link
                to="/verify-certificate"
                className="btn-accent px-5 py-2.5 text-xs font-semibold text-center whitespace-nowrap"
              >
                Verify a Certificate
              </Link>
              <Link
                to="/college"
                className="px-5 py-2.5 rounded-[6px] text-xs font-semibold bg-white/10 hover:bg-white/20 border border-white/20 text-white text-center transition"
              >
                Institution Portal
              </Link>
            </div>
          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
};

export default Landing;
