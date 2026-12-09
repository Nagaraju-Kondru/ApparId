import React, { useState, useEffect } from 'react';
import { User, ShieldCheck, X, RotateCw, ExternalLink, History, AlertTriangle } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import adminApi from '../../api/adminApi';

export default function AdminStudentDetailModal({ isOpen, onClose, studentId, onStudentUpdated }) {
  if (!isOpen || !studentId) return null;

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchDetail = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.getStudentDetail(studentId);
      setStudent(res.data);
    } catch (err) {
      setError('Failed to load student record details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [studentId]);

  const handleVerifyNow = async () => {
    setVerifying(true);
    setError('');
    setSuccess('');
    try {
      const res = await adminApi.verifyStudentNow(studentId);
      setStudent(res.data.student);
      setSuccess(res.data.message || 'Verification completed successfully.');
      if (onStudentUpdated) onStudentUpdated();
    } catch (err) {
      setError(err.response?.data?.detail || 'Manual verification failed.');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-xl w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="bg-[#1F3A5F] text-white p-4 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2">
            <User className="w-5 h-5 text-[#E08A1E]" />
            <div>
              <h3 className="font-serif font-bold text-base">Student Identity &amp; Verification Audit</h3>
              <p className="text-xs text-slate-300">Unmasked Administrative Record &bull; National Depository</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs flex-1">
          {loading && (
            <div className="py-10 text-center text-slate-500">
              <RotateCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[#1F3A5F]" />
              <p>Fetching full depository record...</p>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800">
              {error}
            </div>
          )}

          {success && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800">
              {success}
            </div>
          )}

          {student && !loading && (
            <>
              {/* Profile Card */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="font-serif text-lg font-bold text-[#1F3A5F]">{student.full_name}</h2>
                    <div className="font-mono text-xs font-semibold text-slate-700 mt-0.5 tracking-wider">
                      APAAR ID: {student.formatted_apaar || student.apaar_id}
                    </div>
                  </div>
                  <StatusBadge status={student.status} />
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 text-slate-700">
                  <div>
                    <span className="text-slate-400">Date of Birth: </span>
                    <span className="font-semibold">{student.dob}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Phone: </span>
                    <span className="font-semibold font-mono">{student.phone}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-slate-400">Email: </span>
                    <span className="font-semibold">{student.email}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 text-slate-700">
                  <div>
                    <span className="text-slate-400">Program: </span>
                    <span className="font-semibold">{student.course} ({student.year})</span>
                  </div>
                  <div className="mt-1">
                    <span className="text-slate-400">Enrolled Institution: </span>
                    <span className="font-semibold text-[#1F3A5F]">{student.college_name}</span>{' '}
                    <span className="text-slate-400">({student.aicte_code}) &bull; {student.college_city}, {student.college_state}</span>
                  </div>
                </div>
              </div>

              {/* Certificate & Audit Highlights */}
              <div className="border border-slate-200 rounded-xl p-3.5 space-y-2 bg-white">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium">Certificate Number:</span>
                  <span className="font-mono font-bold text-[#1F3A5F]">
                    {student.certificate_no || 'Not Issued (Unverified)'}
                  </span>
                </div>
                {student.certificate_no && (
                  <div className="flex justify-end">
                    <a
                      href={`/verify/${student.certificate_no}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-emerald-700 hover:text-emerald-900 font-semibold flex items-center space-x-1"
                    >
                      <span>Open Public Verification Page</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
                <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                  <span className="text-slate-500">Resubmissions Count:</span>
                  <span className="font-semibold text-slate-800">{student.resubmission_count || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Created:</span>
                  <span className="text-slate-700">{new Date(student.created_at).toLocaleString()}</span>
                </div>
                {student.verified_at && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Verified At:</span>
                    <span className="text-emerald-700 font-semibold">{new Date(student.verified_at).toLocaleString()}</span>
                  </div>
                )}
              </div>

              {/* Current Rejection Reason (if any) */}
              {student.status === 'REJECTED' && student.rejection_reason && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-900">
                  <div className="font-bold text-red-900 flex items-center space-x-1.5 mb-1">
                    <AlertTriangle className="w-4 h-4 text-red-600" />
                    <span>Discrepancy Detail</span>
                  </div>
                  <p className="text-red-700">{student.rejection_reason}</p>
                </div>
              )}

              {/* Prior Rejection History */}
              {student.rejection_history && student.rejection_history.length > 0 && (
                <div>
                  <h4 className="font-bold text-slate-800 mb-2 flex items-center space-x-1.5">
                    <History className="w-4 h-4 text-slate-500" />
                    <span>Historical Discrepancy Log ({student.rejection_history.length})</span>
                  </h4>
                  <div className="border border-slate-200 rounded-lg divide-y divide-slate-100 max-h-36 overflow-y-auto">
                    {student.rejection_history.map((h, i) => (
                      <div key={i} className="p-2.5 text-[11px] bg-slate-50/50">
                        <div className="text-slate-400 mb-0.5">{new Date(h.timestamp).toLocaleString()}</div>
                        <div className="text-red-700 font-medium">{h.reason}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
          {student && student.status !== 'VERIFIED' ? (
            <button
              type="button"
              onClick={handleVerifyNow}
              disabled={verifying}
              className="px-4 py-2 rounded-lg bg-[#E08A1E] hover:bg-[#c97814] text-white font-semibold text-xs flex items-center space-x-1.5 shadow transition disabled:opacity-50"
            >
              <RotateCw className={`w-3.5 h-3.5 ${verifying ? 'animate-spin' : ''}`} />
              <span>{verifying ? 'Running Live Check...' : 'Verify Record Now'}</span>
            </button>
          ) : <div />}

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold transition text-xs"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

