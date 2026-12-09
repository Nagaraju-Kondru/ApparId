import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { publicApi } from '../../api/publicApi';

export default function PublicCertificateVerify() {
  const { certificateNo } = useParams();
  const [searchInput, setSearchInput] = useState(certificateNo || '');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const fetchVerification = async (target) => {
    if (!target || !target.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await publicApi.verifyCertificate(target.trim());
      setResult(res.data);
    } catch (err) {
      // If error, try lookup endpoint if query contains spaces or digits
      try {
        const fallbackRes = await publicApi.lookupCertificate(target.trim());
        setResult(fallbackRes.data);
      } catch (fallbackErr) {
        setError(
          fallbackErr.response?.data?.detail ||
          err.response?.data?.detail ||
          'Certificate could not be verified. Please check the certificate number or APAAR ID.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (certificateNo) {
      fetchVerification(certificateNo);
    }
  }, [certificateNo]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (searchInput.trim()) {
      fetchVerification(searchInput.trim());
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F5F1] text-slate-800 flex flex-col justify-between">
      {/* Top Navigation */}
      <header className="bg-[#1F3A5F] text-white py-3 px-6 shadow-md border-b-4 border-[#E08A1E]">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-3 text-white no-underline">
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center font-serif font-bold text-lg border border-white/30 text-[#E08A1E]">
              AP
            </div>
            <div>
              <div className="font-serif font-bold text-lg leading-tight tracking-wide">APAAR VERIFY</div>
              <div className="text-xs text-slate-200">National Academic Depository &bull; AICTE Verification Portal</div>
            </div>
          </Link>
          <div className="flex items-center space-x-3 text-xs">
            <Link to="/student" className="px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-white border border-white/20 transition">
              Student Portal
            </Link>
            <Link to="/college" className="px-3 py-1.5 rounded bg-[#E08A1E] hover:bg-[#c97814] text-white font-medium transition shadow-sm">
              Institution Portal
            </Link>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="max-w-4xl mx-auto w-full px-4 py-8 flex-1">
        <div className="text-center mb-8">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-sky-100 text-[#1F3A5F] text-xs font-semibold uppercase tracking-wider mb-3">
            <span>🛡️ Official Credential Verification</span>
          </div>
          <h1 className="font-serif text-2xl md:text-3xl font-bold text-[#1F3A5F]">
            Verify APAAR Academic Certificate Authenticity
          </h1>
          <p className="text-slate-600 text-sm mt-2 max-w-2xl mx-auto">
            Scan QR code from issued certificate or enter the unique Certificate Number / 12-digit APAAR ID below to authenticate enrollment status directly against national registry databases.
          </p>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 md:p-6 mb-8 max-w-2xl mx-auto">
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="e.g. CERT-GJ001-A1B2 or 12-digit APAAR ID"
              className="flex-1 px-4 py-2.5 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1F3A5F] focus:border-transparent text-sm"
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-lg bg-[#1F3A5F] hover:bg-[#162a45] text-white font-semibold text-sm transition shadow flex items-center justify-center space-x-2 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  <span>Verifying...</span>
                </>
              ) : (
                <span>Verify Credential</span>
              )}
            </button>
          </form>
        </div>

        {/* Verification Loading Skeleton */}
        {loading && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 text-center max-w-2xl mx-auto">
            <div className="inline-block animate-pulse text-4xl mb-4">🏛️</div>
            <p className="text-slate-600 font-medium">Contacting National APAAR / DigiLocker Verification Registry...</p>
            <p className="text-xs text-slate-400 mt-1">Cross-referencing institutional accreditation and cryptographic hash</p>
          </div>
        )}

        {/* Error Alert */}
        {error && !loading && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 max-w-2xl mx-auto shadow-sm">
            <div className="flex items-start space-x-3">
              <div className="text-2xl text-red-500">❌</div>
              <div>
                <h3 className="text-red-900 font-bold text-base">Certificate Authentication Failed</h3>
                <p className="text-red-700 text-sm mt-1">{error}</p>
                <div className="mt-4 pt-3 border-t border-red-200/60 text-xs text-red-600">
                  <p className="font-semibold">Possible causes:</p>
                  <ul className="list-disc pl-4 mt-1 space-y-0.5">
                    <li>The certificate number or APAAR ID was typed incorrectly.</li>
                    <li>The student record has not been approved or is currently pending AICTE verification.</li>
                    <li>The document may be counterfeit or revoked.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Genuine Verified Certificate Card */}
        {result && !loading && (
          <div className="bg-white rounded-2xl shadow-lg border-2 border-green-600/30 max-w-2xl mx-auto overflow-hidden">
            {/* Header Ribbon */}
            <div className="bg-gradient-to-r from-emerald-800 via-teal-900 to-[#1F3A5F] text-white p-5 flex items-center justify-between">
              <div>
                <div className="text-[11px] font-semibold text-emerald-300 uppercase tracking-widest">
                  National Academic Depository &bull; Official Verification
                </div>
                <div className="font-serif font-bold text-lg md:text-xl text-white mt-0.5">
                  Verified Academic Credential
                </div>
              </div>
              <div className="bg-emerald-500/20 border border-emerald-400/40 rounded-full px-3 py-1 flex items-center space-x-1.5 text-emerald-300 text-xs font-semibold shadow-inner">
                <span>✓</span>
                <span>AUTHENTIC</span>
              </div>
            </div>

            {/* Certificate Details */}
            <div className="p-6 md:p-8 space-y-6">
              {/* Status Banner */}
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center space-x-3 text-emerald-900">
                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-xl shrink-0">
                  🛡️
                </div>
                <div>
                  <div className="font-bold text-sm text-emerald-900">
                    Status: <span className="uppercase text-emerald-700 tracking-wide">VERIFIED & ACCREDITED</span>
                  </div>
                  <div className="text-xs text-emerald-700">
                    {result.message || 'Identity confirmed against the National APAAR Registry.'}
                  </div>
                </div>
              </div>

              {/* Data Table */}
              <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100 text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-3 p-3 bg-slate-50/70">
                  <span className="text-slate-500 font-medium">Certificate Number:</span>
                  <span className="sm:col-span-2 font-mono font-bold text-[#1F3A5F]">{result.certificate_no}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 p-3">
                  <span className="text-slate-500 font-medium">Student Full Name:</span>
                  <span className="sm:col-span-2 font-bold text-slate-800">{result.student_name}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 p-3 bg-slate-50/70">
                  <span className="text-slate-500 font-medium">APAAR ID (Masked):</span>
                  <span className="sm:col-span-2 font-mono font-semibold text-slate-700 tracking-wider">
                    {result.apaar_id_masked}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 p-3">
                  <span className="text-slate-500 font-medium">Academic Program:</span>
                  <span className="sm:col-span-2 text-slate-800 font-medium">{result.course} ({result.year})</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 p-3 bg-slate-50/70">
                  <span className="text-slate-500 font-medium">Approved Institution:</span>
                  <div className="sm:col-span-2">
                    <div className="font-semibold text-[#1F3A5F]">{result.college_name}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      AICTE Permanent ID: <span className="font-mono font-medium text-slate-700">{result.aicte_code}</span> &bull; {result.city}, {result.state}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 p-3">
                  <span className="text-slate-500 font-medium">Verification Date:</span>
                  <span className="sm:col-span-2 text-slate-700">
                    {result.verified_at ? new Date(result.verified_at).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    }) : 'Verified'}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 p-3 bg-slate-50/70">
                  <span className="text-slate-500 font-medium">Issuing Authority:</span>
                  <span className="sm:col-span-2 text-slate-700 font-medium">
                    {result.issuing_authority || 'All India Council for Technical Education (AICTE)'}
                  </span>
                </div>
              </div>

              {/* Digital Stamp Footer */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-center">
                <div className="text-xs text-slate-500 font-serif italic">
                  &ldquo;This digital record serves as verifiable proof of genuine student registration under National Academic Depository norms. Tampering with this verification record is prohibited under the Information Technology Act.&rdquo;
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#1F3A5F] text-slate-300 py-6 px-4 text-center text-xs border-t border-slate-700">
        <div className="max-w-4xl mx-auto space-y-1">
          <p className="font-semibold text-white">APAAR Verify &bull; National Academic Depository Portal</p>
          <p className="text-slate-400">All India Council for Technical Education (AICTE) &bull; Ministry of Education, Government of India</p>
        </div>
      </footer>
    </div>
  );
}

