import React, { useState, useEffect } from 'react';
import { Download, CheckCircle2, Clock, XCircle, AlertCircle, Calendar, GraduationCap, Building2, Phone, Mail } from 'lucide-react';
import Navbar from '../../components/Navbar';
import StatusBadge from '../../components/StatusBadge';
import studentApi from '../../api/studentApi';

export const StudentDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [timeline, setTimeline] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStudentData();
  }, []);

  const fetchStudentData = async () => {
    setLoading(true);
    setError('');
    try {
      const [profRes, timeRes] = await Promise.all([
        studentApi.getProfile(),
        studentApi.getTimeline(),
      ]);
      setProfile(profRes.data);
      setTimeline(timeRes.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load student profile details.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCertificate = async () => {
    if (profile?.status !== 'VERIFIED') return;
    setDownloading(true);
    try {
      const res = await studentApi.downloadCertificate();
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `APAAR_Certificate_${profile.apaar_id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert("Error generating certificate: " + (err.response?.data?.detail || "Please try again later."));
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F5F1]">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <div className="inline-block w-8 h-8 border-2 border-[#1F3A5F] border-t-transparent rounded-full animate-spin mb-3"></div>
          <p className="text-sm text-[#555555]">Loading student credentials...</p>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-[#F6F5F1]">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-16">
          <div className="card-clean p-8 text-center bg-white">
            <AlertCircle className="w-10 h-10 text-[#B91C1C] mx-auto mb-3" />
            <h2 className="font-heading text-lg font-bold text-[#1F3A5F] mb-2">Error Loading Profile</h2>
            <p className="text-sm text-[#555555] mb-4">{error}</p>
            <button onClick={fetchStudentData} className="btn-primary text-xs">
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F5F1] flex flex-col">
      <Navbar />

      <main className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 flex-1">
        {/* Header with Title and Thin Saffron Line */}
        <div className="mb-6">
          <span className="text-xs uppercase font-semibold text-[#555555] tracking-wider">
            National Academic Registry
          </span>
          <h1 className="font-heading text-2xl font-bold text-[#1F3A5F] mt-1">
            Student Identity Profile
          </h1>
          <div className="w-12 h-0.5 bg-[#E08A1E] mt-2"></div>
        </div>

        {/* Profile Card */}
        <div className="card-clean p-6 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-[#E2E0D9] gap-4">
            <div>
              <h2 className="font-heading text-xl font-bold text-[#1F3A5F]">
                {profile.full_name}
              </h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-[#F6F5F1] text-[#1F3A5F] border border-[#E2E0D9]">
                  APAAR: {profile.formatted_apaar}
                </span>
                <span className="text-xs text-[#666666]">&bull;</span>
                <span className="text-xs text-[#555555]">{profile.course}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <StatusBadge status={profile.status} size="lg" />
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-6 text-xs">
            <div>
              <span className="text-[#666666] block mb-1">Academic Year</span>
              <p className="font-semibold text-[#222222]">{profile.year}</p>
            </div>
            <div>
              <span className="text-[#666666] block mb-1">Date of Birth</span>
              <p className="font-semibold text-[#222222]">{profile.dob}</p>
            </div>
            <div>
              <span className="text-[#666666] block mb-1">Enrolled Institution</span>
              <p className="font-semibold text-[#222222]">{profile.college?.name}</p>
              <span className="text-[11px] text-[#777777]">Code: {profile.college?.aicte_code}</span>
            </div>
            <div>
              <span className="text-[#666666] block mb-1">Registered Email</span>
              <p className="font-semibold text-[#222222]">{profile.email}</p>
            </div>
            <div>
              <span className="text-[#666666] block mb-1">Registered Mobile</span>
              <p className="font-semibold text-[#222222]">+91 {profile.phone}</p>
            </div>
            <div>
              <span className="text-[#666666] block mb-1">Location</span>
              <p className="font-semibold text-[#222222]">
                {profile.college?.city}, {profile.college?.state}
              </p>
            </div>
          </div>

          {/* Rejection Alert if REJECTED */}
          {profile.status === 'REJECTED' && (
            <div className="mt-6 p-4 rounded-[4px] bg-[#FEF2F2] border border-[#FECACA]">
              <div className="flex items-start gap-2.5">
                <XCircle className="w-4 h-4 text-[#B91C1C] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-[#B91C1C]">Verification Discrepancy Found</h4>
                  <p className="text-xs text-[#7F1D1D] mt-0.5 leading-relaxed">
                    {profile.rejection_reason || "Details mismatch identified during DigiLocker verification."}
                  </p>
                  <p className="text-[11px] text-[#7F1D1D] mt-2">
                    Action required: Please contact your college administration department to correct your records and resubmit.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 3-Step Verification Timeline */}
        <div className="card-clean p-6 mb-6">
          <h3 className="font-heading text-sm font-bold text-[#1F3A5F] mb-1">
            Verification Timeline
          </h3>
          <p className="text-xs text-[#666666] mb-6">
            Tracks real-time validation stages between your college, AICTE, and the national DigiLocker registry.
          </p>

          <div className="space-y-6">
            {timeline?.steps?.map((step, index) => {
              const isCompleted = step.status === 'completed';
              const isCurrent = step.status === 'in_progress';
              const isRejected = step.status === 'rejected';

              return (
                <div key={index} className="flex items-start gap-4">
                  {/* Step Icon */}
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 border ${
                        isCompleted
                          ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]'
                          : isRejected
                          ? 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
                          : isCurrent
                          ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#B45309]'
                          : 'bg-[#F6F5F1] border-[#E2E0D9] text-[#777777]'
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : isRejected ? (
                        <XCircle className="w-4 h-4" />
                      ) : isCurrent ? (
                        <Clock className="w-4 h-4" />
                      ) : (
                        index + 1
                      )}
                    </div>
                    {index < timeline.steps.length - 1 && (
                      <div className="w-0.5 h-8 bg-[#E2E0D9] my-1"></div>
                    )}
                  </div>

                  {/* Step Content */}
                  <div className="flex-1 pt-1">
                    <div className="flex items-center justify-between">
                      <h4
                        className={`text-sm font-semibold ${
                          isRejected ? 'text-[#B91C1C]' : 'text-[#1F3A5F]'
                        }`}
                      >
                        {step.title}
                      </h4>
                      {step.timestamp && (
                        <span className="text-[11px] text-[#777777]">{step.timestamp}</span>
                      )}
                    </div>
                    <p className="text-xs text-[#555555] mt-0.5">{step.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Certificate Download Card */}
        <div className="card-clean p-6 bg-white flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-heading text-sm font-bold text-[#1F3A5F]">
                Verified Academic Certificate
              </h3>
              {profile.certificate_no && (
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold">
                  {profile.certificate_no}
                </span>
              )}
            </div>
            <p className="text-xs text-[#555555] mt-1">
              {profile.status === 'VERIFIED'
                ? 'Your records have been authenticated against the National APAAR Registry. You may download your official certificate or verify it online.'
                : 'Certificate download will become accessible once your identity is VERIFIED.'}
            </p>
            {profile.certificate_no && (
              <a
                href={`/verify/${profile.certificate_no}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs text-emerald-700 font-semibold hover:underline mt-2"
              >
                <span>Verify Credential Authenticity Online &rarr;</span>
              </a>
            )}
          </div>

          <div className="relative group">
            <button
              onClick={handleDownloadCertificate}
              disabled={profile.status !== 'VERIFIED' || downloading}
              className={`btn-primary text-xs py-2 px-4 whitespace-nowrap ${
                profile.status !== 'VERIFIED' ? 'opacity-50 cursor-not-allowed bg-[#777777] hover:bg-[#777777]' : ''
              }`}
            >
              <Download className="w-4 h-4" />
              {downloading ? 'Generating PDF...' : 'Download Certificate (PDF)'}
            </button>

            {/* Tooltip if disabled */}
            {profile.status !== 'VERIFIED' && (
              <div className="absolute bottom-full right-0 mb-2 hidden group-hover:block w-48 p-2 bg-[#222222] text-white text-[11px] rounded shadow-md text-center">
                Available only for records with VERIFIED status.
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;

