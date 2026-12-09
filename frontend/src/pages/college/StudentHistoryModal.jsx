import React from 'react';
import { History, ShieldCheck, X, AlertTriangle, FileText, ExternalLink } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';

export default function StudentHistoryModal({ isOpen, onClose, student }) {
  if (!isOpen || !student) return null;

  const history = student.rejection_history || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="bg-[#1F3A5F] text-white p-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <History className="w-5 h-5 text-[#E08A1E]" />
            <div>
              <h3 className="font-serif font-bold text-base">Student Verification &amp; Rejection Audit</h3>
              <p className="text-xs text-slate-300">Detailed lifecycle history and resubmission tracking</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-h-[80vh] overflow-y-auto space-y-4 text-xs">
          {/* Header Card */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-sm text-slate-900">{student.full_name}</h4>
                <div className="font-mono text-xs text-slate-600 tracking-wider">
                  APAAR: {student.formatted_apaar || student.apaar_id}
                </div>
              </div>
              <StatusBadge status={student.status} />
            </div>
            <div className="text-slate-500 flex items-center justify-between pt-1 border-t border-slate-200/60">
              <span>{student.course} ({student.year})</span>
              <span className="font-semibold text-slate-700">Resubmissions: {student.resubmission_count || 0}</span>
            </div>
            {student.certificate_no && (
              <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between">
                <span className="text-slate-500 font-mono text-[11px]">Cert: {student.certificate_no}</span>
                <a
                  href={`/verify/${student.certificate_no}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center space-x-1 text-emerald-700 hover:text-emerald-900 font-semibold text-[11px]"
                >
                  <span>Public Verification</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}
          </div>

          {/* Current Rejection Reason (if any) */}
          {student.status === 'REJECTED' && student.rejection_reason && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-900">
              <div className="font-bold text-red-900 flex items-center space-x-1.5 mb-1">
                <AlertTriangle className="w-4 h-4 text-red-600" />
                <span>Current Rejection Discrepancy</span>
              </div>
              <p className="text-red-700 leading-relaxed">{student.rejection_reason}</p>
            </div>
          )}

          {/* Rejection History Timeline */}
          <div>
            <h5 className="font-bold text-slate-800 mb-2.5 flex items-center space-x-1.5">
              <History className="w-4 h-4 text-slate-500" />
              <span>Prior Rejections &amp; Discrepancy Log ({history.length} logged)</span>
            </h5>

            {history.length === 0 ? (
              <div className="border border-slate-200 rounded-lg p-6 text-center text-slate-500 bg-slate-50/50">
                <ShieldCheck className="w-8 h-8 text-emerald-600 mx-auto mb-1.5" />
                <p className="font-medium text-slate-700">No prior rejections recorded</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Record was validated cleanly or has not encountered errors.</p>
              </div>
            ) : (
              <div className="border border-slate-200 rounded-lg divide-y divide-slate-100 overflow-hidden">
                {history.map((item, idx) => (
                  <div key={idx} className="p-3 bg-white hover:bg-slate-50 transition">
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                      <span className="font-semibold text-slate-600">Incident #{history.length - idx}</span>
                      <span>
                        {item.timestamp ? new Date(item.timestamp).toLocaleString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        }) : 'Logged'}
                      </span>
                    </div>
                    <div className="text-red-700 font-medium">{item.reason}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

