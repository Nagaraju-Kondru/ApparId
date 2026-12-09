import React, { useState, useEffect } from 'react';
import { Building2, X, Users, CheckCircle2, RotateCw, AlertTriangle, FileSpreadsheet } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import adminApi from '../../api/adminApi';

export default function AdminCollegeDetailModal({ isOpen, onClose, collegeId, onSelectStudent }) {
  if (!isOpen || !collegeId) return null;

  const [college, setCollege] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDetail = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await adminApi.getCollegeDetail(collegeId);
        setCollege(res.data);
      } catch (err) {
        setError('Failed to load institution details.');
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [collegeId]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-4xl w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="bg-[#1F3A5F] text-white p-4 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2.5">
            <Building2 className="w-5 h-5 text-[#E08A1E]" />
            <div>
              <h3 className="font-serif font-bold text-base">Institution Detail &amp; Enrolled Students</h3>
              <p className="text-xs text-slate-300">National AICTE Accreditation &amp; Depository Record</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs flex-1">
          {loading && (
            <div className="py-12 text-center text-slate-500">
              <RotateCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[#1F3A5F]" />
              <p>Loading institution and student registry data...</p>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800">
              {error}
            </div>
          )}

          {college && !loading && (
            <>
              {/* Institution Bio Card */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="font-serif text-lg font-bold text-[#1F3A5F]">{college.name}</h2>
                    <div className="text-slate-500 font-mono text-xs mt-0.5">
                      AICTE Permanent ID: <span className="font-bold text-slate-800">{college.aicte_code}</span> &bull; {college.city}, {college.state}
                    </div>
                  </div>
                  <div>
                    <StatusBadge status={college.approval_status} />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-200 text-slate-600">
                  <div>
                    <span className="font-semibold text-slate-700">Official Email: </span>
                    <span>{college.email}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-700">Phone: </span>
                    <span>{college.phone || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-700">Registered: </span>
                    <span>{new Date(college.created_at).toLocaleDateString()}</span>
                  </div>
                </div>

                {college.reapplication_notes && (
                  <div className="mt-2 p-2.5 rounded bg-amber-50 border border-amber-200 text-amber-900">
                    <span className="font-bold">Latest Reapplication Notes: </span>
                    <span>{college.reapplication_notes}</span>
                  </div>
                )}
              </div>

              {/* Status Breakdown Metrics */}
              {college.status_breakdown && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-white border border-slate-200 rounded-lg p-3 text-center shadow-xs">
                    <div className="text-slate-500 font-medium">Total Enrolled</div>
                    <div className="font-bold text-xl text-slate-900 mt-1">{college.status_breakdown.total}</div>
                  </div>
                  <div className="bg-white border border-emerald-200 rounded-lg p-3 text-center shadow-xs">
                    <div className="text-emerald-700 font-medium">Verified</div>
                    <div className="font-bold text-xl text-emerald-800 mt-1">{college.status_breakdown.verified}</div>
                  </div>
                  <div className="bg-white border border-amber-200 rounded-lg p-3 text-center shadow-xs">
                    <div className="text-amber-700 font-medium">Pending</div>
                    <div className="font-bold text-xl text-amber-800 mt-1">{college.status_breakdown.pending}</div>
                  </div>
                  <div className="bg-white border border-red-200 rounded-lg p-3 text-center shadow-xs">
                    <div className="text-red-700 font-medium">Rejected</div>
                    <div className="font-bold text-xl text-red-800 mt-1">{college.status_breakdown.rejected}</div>
                  </div>
                </div>
              )}

              {/* Enrolled Students Table */}
              <div>
                <h4 className="font-serif font-bold text-sm text-[#1F3A5F] mb-2 flex items-center justify-between">
                  <span>Enrolled Student Records ({college.students?.length || 0})</span>
                  <span className="text-[11px] font-normal text-slate-400">Personal details masked for privacy</span>
                </h4>

                {(!college.students || college.students.length === 0) ? (
                  <div className="border border-slate-200 rounded-lg p-8 text-center text-slate-500 bg-slate-50">
                    No student records enrolled under this institution yet.
                  </div>
                ) : (
                  <div className="border border-slate-200 rounded-lg overflow-hidden max-h-60 overflow-y-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-left">
                      <thead className="bg-slate-50 text-slate-500 font-semibold sticky top-0">
                        <tr>
                          <th className="py-2 px-3">Student Name</th>
                          <th className="py-2 px-3">APAAR ID</th>
                          <th className="py-2 px-3">Course / Year</th>
                          <th className="py-2 px-3">Status</th>
                          <th className="py-2 px-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {college.students.map((st) => (
                          <tr key={st.id} className="hover:bg-slate-50/80 transition">
                            <td className="py-2 px-3">
                              <span className="font-semibold text-slate-900">{st.full_name}</span>
                              <div className="text-[11px] text-slate-400">{st.email}</div>
                            </td>
                            <td className="py-2 px-3 font-mono font-medium text-slate-700">
                              {st.formatted_apaar || st.apaar_id}
                            </td>
                            <td className="py-2 px-3 text-slate-600">
                              {st.course} <span className="text-slate-400">({st.year})</span>
                            </td>
                            <td className="py-2 px-3">
                              <StatusBadge status={st.status} />
                            </td>
                            <td className="py-2 px-3 text-right">
                              {onSelectStudent && (
                                <button
                                  type="button"
                                  onClick={() => onSelectStudent(st.id)}
                                  className="text-xs text-[#1F3A5F] hover:underline font-semibold"
                                >
                                  View
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end shrink-0">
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

