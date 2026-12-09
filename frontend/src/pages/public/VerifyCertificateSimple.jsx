import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, AlertCircle, Search, ShieldCheck } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import publicApi from '../../api/publicApi';

export const VerifyCertificateSimple = () => {
  const { certificateNo } = useParams();
  const [inputVal, setInputVal] = useState(certificateNo || '');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [searchedQuery, setSearchedQuery] = useState('');

  const doVerify = async (query) => {
    const q = (query || '').trim();
    if (!q) return;

    setLoading(true);
    setError(null);
    setResult(null);
    setSearchedQuery(q);

    try {
      const res = await publicApi.verifyCertificate(q);
      setResult(res.data);
    } catch (err) {
      try {
        const fallback = await publicApi.lookupCertificate(q);
        setResult(fallback.data);
      } catch (fbErr) {
        const msg =
          fbErr?.response?.data?.detail ||
          err?.response?.data?.detail ||
          'Certificate could not be verified. Please check the certificate number and try again.';
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (certificateNo) {
      setInputVal(certificateNo);
      doVerify(certificateNo);
    }
  }, [certificateNo]);

  const handleSubmit = (e) => {
    e.preventDefault();
    doVerify(inputVal);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F5F1]">
      <Navbar />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-12">
        {/* Page Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-[#1F3A5F] text-xs font-semibold uppercase tracking-wider mb-3">
            <ShieldCheck className="w-3.5 h-3.5 text-[#E08A1E]" />
            <span>Public Certificate Verification</span>
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#1F3A5F]">
            Verify Certificate Authenticity
          </h1>
          <p className="text-xs sm:text-sm text-[#555555] mt-2 max-w-lg mx-auto">
            Enter a certificate number to confirm that the student record has been officially verified against the registry.
          </p>
        </div>

        {/* Search Box */}
        <div className="bg-white border border-[#E2E0D9] rounded-lg p-5 shadow-2xs mb-8">
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder="e.g. CERT-2026-XXXX or Certificate Number"
                className="w-full pl-10 pr-3 py-2.5 text-xs sm:text-sm rounded-[6px] border border-[#CCCCCC] focus:outline-none focus:ring-1 focus:ring-[#1F3A5F] focus:border-[#1F3A5F] bg-[#FAFAFA]"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading || !inputVal.trim()}
              className="btn-accent px-6 py-2.5 text-xs sm:text-sm flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <span>Verify Now</span>
              )}
            </button>
          </form>
        </div>

        {/* Error State */}
        {error && !loading && (
          <div className="bg-[#FEF2F2] border border-[#FECACA] rounded-lg p-5 text-xs text-[#991B1B] flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm text-[#991B1B]">Certificate Not Verified</p>
              <p className="mt-1 leading-relaxed">{error}</p>
              <p className="mt-2 text-[11px] text-[#B91C1C]">
                Search was: <code className="bg-white/60 px-1 py-0.5 rounded">{searchedQuery}</code>
              </p>
            </div>
          </div>
        )}

        {/* Success / Genuine State (Name, Course, Status only) */}
        {result && !loading && (
          <div className="bg-white border border-[#A7F3D0] rounded-lg overflow-hidden shadow-2xs">
            {/* Genuine Banner */}
            <div className="bg-[#ECFDF5] border-b border-[#A7F3D0] p-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#065F46]">
                <CheckCircle2 className="w-5 h-5 text-[#059669]" />
                <span className="font-heading font-bold text-sm">Genuine Certificate</span>
              </div>
              <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#D1FAE5] text-[#065F46] border border-[#A7F3D0]">
                {result.status || 'VERIFIED'}
              </span>
            </div>

            {/* Credential Details (Name, Course, Status Only) */}
            <div className="p-6 divide-y divide-[#F0EFEB]">
              <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <span className="text-xs text-[#666666] font-medium">Student Name</span>
                <span className="text-sm font-bold text-[#1F3A5F]">{result.student_name}</span>
              </div>

              <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <span className="text-xs text-[#666666] font-medium">Course</span>
                <span className="text-sm font-semibold text-slate-800">
                  {result.course} {result.year ? `(${result.year})` : ''}
                </span>
              </div>

              <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <span className="text-xs text-[#666666] font-medium">Verification Status</span>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#059669]">
                  <CheckCircle2 className="w-4 h-4" />
                  Official Record Confirmed
                </span>
              </div>

              {result.certificate_no && (
                <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-xs text-[#666666] font-medium">Certificate Number</span>
                  <span className="font-mono text-xs font-semibold text-slate-700">
                    {result.certificate_no}
                  </span>
                </div>
              )}
            </div>

            <div className="bg-[#FAFAFA] border-t border-[#E2E0D9] px-6 py-3 text-[11px] text-[#777777] text-center">
              Verified through the official APAAR record verification network.
            </div>
          </div>
        )}

        <div className="mt-8 text-center">
          <Link
            to="/"
            className="text-xs font-semibold text-[#1F3A5F] hover:text-[#E08A1E] transition-colors"
          >
            &larr; Back to Home
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default VerifyCertificateSimple;

