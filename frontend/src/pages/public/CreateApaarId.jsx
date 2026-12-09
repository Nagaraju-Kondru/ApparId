import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  CreditCard,
  CheckCircle2,
  Copy,
  Check,
  ArrowRight,
  User,
  Calendar,
  Phone,
  MapPin,
  Building2,
  FileCheck2,
  QrCode,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import publicApi from '../../api/publicApi';

export const CreateApaarId = () => {
  const [formData, setFormData] = useState({
    full_name: '',
    dob: '',
    gender: 'M',
    phone: '',
    father_name: '',
    state: 'Telangana',
    aadhaar: '',
    custom_apaar_id: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  const indianStates = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
    'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh',
    'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra',
    'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha',
    'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
    'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
  ];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await publicApi.createApaarId({
        full_name: formData.full_name.trim(),
        dob: formData.dob,
        gender: formData.gender,
        phone: formData.phone.trim(),
        father_name: formData.father_name.trim(),
        state: formData.state,
        aadhaar: formData.aadhaar.trim(),
        custom_apaar_id: formData.custom_apaar_id.trim(),
      });
      setResult(res.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Failed to generate APAAR ID. Please check the entered information.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopyId = () => {
    if (result?.apaar_id) {
      navigator.clipboard.writeText(result.apaar_id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F5F1]">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF3FB] border border-[#BFDBFE] text-xs font-semibold text-[#1F3A5F] mb-3">
            <ShieldCheck className="w-3.5 h-3.5 text-[#E08A1E]" />
            <span>Academic Bank of Credits &bull; National APAAR Registry</span>
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#1F3A5F]">
            Create Student 12-Digit APAAR ID
          </h1>
          <p className="text-xs sm:text-sm text-[#555555] mt-2 max-w-xl mx-auto">
            Generate your official permanent academic account registry identifier. Once generated, provide this 12-digit number to your institution for academic verification.
          </p>
        </div>

        {!result ? (
          /* Generation Form */
          <div className="bg-white border border-[#E2E0D9] rounded-lg shadow-sm p-6 sm:p-8 max-w-2xl mx-auto">
            <div className="flex items-center gap-2 mb-6 pb-4 border-b border-[#F0EFEB]">
              <div className="w-8 h-8 rounded-[4px] bg-[#EBF3FB] text-[#1F3A5F] flex items-center justify-center font-bold text-sm">
                <CreditCard className="w-4 h-4 text-[#E08A1E]" />
              </div>
              <div>
                <h2 className="font-heading text-base font-bold text-[#1F3A5F]">
                  Student Demographic Enrollment
                </h2>
                <p className="text-[11px] text-[#777777]">
                  All inputs are saved locally into your central registry database.
                </p>
              </div>
            </div>

            {error && (
              <div className="mb-5 p-3.5 bg-[#FEF2F2] border border-[#FECACA] rounded-[6px] text-xs text-[#991B1B] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleGenerate} className="space-y-4">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-[#333333] mb-1">
                  Student Full Name <span className="text-[#B91C1C]">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleChange}
                    placeholder="e.g. Raju Kondru"
                    required
                    className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border border-[#E2E0D9] rounded-[6px] focus:outline-none focus:border-[#1F3A5F]"
                  />
                </div>
              </div>

              {/* DOB & Gender */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1">
                    Date of Birth <span className="text-[#B91C1C]">*</span>
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="date"
                      name="dob"
                      value={formData.dob}
                      onChange={handleChange}
                      required
                      className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border border-[#E2E0D9] rounded-[6px] focus:outline-none focus:border-[#1F3A5F]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1">
                    Gender <span className="text-[#B91C1C]">*</span>
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="w-full px-3 py-2 text-xs sm:text-sm border border-[#E2E0D9] rounded-[6px] focus:outline-none focus:border-[#1F3A5F] bg-white"
                  >
                    <option value="M">Male</option>
                    <option value="F">Female</option>
                    <option value="O">Other</option>
                  </select>
                </div>
              </div>

              {/* Mobile & State */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1">
                    Mobile Number (10 Digits) <span className="text-[#B91C1C]">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="9876543210"
                      maxLength={10}
                      required
                      className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border border-[#E2E0D9] rounded-[6px] focus:outline-none focus:border-[#1F3A5F]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1">
                    State of Residence <span className="text-[#B91C1C]">*</span>
                  </label>
                  <select
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    className="w-full px-3 py-2 text-xs sm:text-sm border border-[#E2E0D9] rounded-[6px] focus:outline-none focus:border-[#1F3A5F] bg-white"
                  >
                    {indianStates.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Father / Guardian Name */}
              <div>
                <label className="block text-xs font-semibold text-[#333333] mb-1">
                  Father / Guardian Name
                </label>
                <input
                  type="text"
                  name="father_name"
                  value={formData.father_name}
                  onChange={handleChange}
                  placeholder="e.g. Ramesh Kondru"
                  className="w-full px-3 py-2 text-xs sm:text-sm border border-[#E2E0D9] rounded-[6px] focus:outline-none focus:border-[#1F3A5F]"
                />
              </div>

              {/* Optional Custom APAAR ID */}
              <div className="pt-2">
                <div className="p-3 bg-[#F8F9FA] border border-[#E2E0D9] rounded-[6px]">
                  <label className="block text-[11px] font-bold text-[#1F3A5F] mb-1">
                    Custom 12-Digit APAAR ID (Optional)
                  </label>
                  <p className="text-[11px] text-[#666666] mb-2 leading-relaxed">
                    Leave blank to automatically generate a unique 12-digit number, or specify a particular 12-digit number (e.g. <code>9090 9089 8980</code>) to register it into the database registry.
                  </p>
                  <input
                    type="text"
                    name="custom_apaar_id"
                    value={formData.custom_apaar_id}
                    onChange={handleChange}
                    placeholder="Leave blank or enter 12 digits (e.g. 9090 9089 8980)"
                    maxLength={14}
                    className="w-full px-3 py-1.5 text-xs font-mono border border-[#CCCCCC] rounded-[4px] bg-white focus:outline-none focus:border-[#1F3A5F]"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full btn-accent py-2.5 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 mt-4 shadow-xs"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Registering with National Registry...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate & Register APAAR ID</span>
                  </>
                )}
              </button>
            </form>
          </div>
        ) : (
          /* APAAR Identity Card Result */
          <div className="max-w-xl mx-auto space-y-6">
            <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-lg p-4 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0" />
              <div>
                <p className="text-xs font-bold text-[#065F46]">
                  APAAR ID Successfully Created & Registered!
                </p>
                <p className="text-[11px] text-[#047857] mt-0.5">
                  This identity is now permanently active in your local MySQL central registry.
                </p>
              </div>
            </div>

            {/* Official APAAR Identity Card */}
            <div className="bg-gradient-to-br from-[#1F3A5F] via-[#162B46] to-[#0F1E33] text-white rounded-xl shadow-lg overflow-hidden border-2 border-[#E08A1E]/40 relative">
              {/* Tricolour Accent Line */}
              <div className="h-1 w-full flex">
                <div className="flex-1 bg-[#FF9933]" />
                <div className="flex-1 bg-white" />
                <div className="flex-1 bg-[#138808]" />
              </div>

              {/* Card Header */}
              <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#E08A1E] block">
                    Government of India &bull; Ministry of Education
                  </span>
                  <h3 className="font-heading font-bold text-base sm:text-lg text-white">
                    APAAR / ABC Identity Card
                  </h3>
                  <span className="text-[10px] text-slate-300">
                    Automated Permanent Academic Account Registry
                  </span>
                </div>
                <div className="w-10 h-10 rounded-full bg-white/10 border border-white/20 flex items-center justify-center font-serif font-bold text-sm text-[#E08A1E]">
                  AP
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 sm:p-6 space-y-5">
                {/* 12-Digit Number Box */}
                <div className="bg-white/10 border border-white/20 rounded-lg p-3 text-center">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-300 block mb-1">
                    12-Digit Permanent APAAR Identifier
                  </span>
                  <div className="font-mono text-xl sm:text-2xl font-bold text-[#E08A1E] tracking-widest">
                    {result.apaar_id}
                  </div>
                </div>

                {/* Student Info */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Student Name</span>
                    <span className="font-bold text-white text-sm">{result.record.full_name}</span>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 block">Date of Birth</span>
                    <span className="font-medium text-slate-200">{result.record.dob}</span>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 block">Gender</span>
                    <span className="font-medium text-slate-200">{result.record.gender === 'M' ? 'Male' : result.record.gender === 'F' ? 'Female' : 'Other'}</span>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 block">State</span>
                    <span className="font-medium text-slate-200">{result.record.state || 'India'}</span>
                  </div>
                </div>

                {/* Footer of Card */}
                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-400">
                  <span>Digitally Validated Record</span>
                  <span className="flex items-center gap-1 text-emerald-400">
                    <CheckCircle2 className="w-3 h-3" /> Active in National Registry
                  </span>
                </div>
              </div>
            </div>

            {/* Next Steps Guidance */}
            <div className="bg-white border border-[#E2E0D9] rounded-lg p-5 shadow-2xs space-y-4">
              <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-[#1F3A5F]">
                What to do next:
              </h4>

              <div className="space-y-2 text-xs text-[#555555] leading-relaxed">
                <p className="flex items-start gap-2">
                  <span className="font-bold text-[#E08A1E] shrink-0">1.</span>
                  <span>
                    Copy your 12-digit APAAR ID: <strong className="text-[#1F3A5F]">{result.apaar_id}</strong>
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="font-bold text-[#E08A1E] shrink-0">2.</span>
                  <span>
                    Provide this APAAR ID, your name (<strong>{result.record.full_name}</strong>), and DOB (<strong>{result.record.dob}</strong>) to your college.
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="font-bold text-[#E08A1E] shrink-0">3.</span>
                  <span>
                    When your college submits your record in the <strong>College Portal</strong>, the platform will automatically verify it as genuine!
                  </span>
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleCopyId}
                  className="btn-accent px-4 py-2 text-xs font-semibold flex items-center gap-1.5"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied to Clipboard!' : 'Copy APAAR ID'}</span>
                </button>

                <Link
                  to="/college"
                  className="btn-primary px-4 py-2 text-xs font-semibold flex items-center gap-1.5"
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Go to College Portal</span>
                </Link>

                <button
                  type="button"
                  onClick={() => setResult(null)}
                  className="btn-secondary px-3 py-2 text-xs"
                >
                  Create Another ID
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default CreateApaarId;
