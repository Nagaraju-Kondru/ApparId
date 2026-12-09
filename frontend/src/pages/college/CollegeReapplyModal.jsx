import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import authApi from '../../api/authApi';

export default function CollegeReapplyModal({ isOpen, onClose, initialData = {} }) {
  if (!isOpen) return null;

  const [form, setForm] = useState({
    email: initialData.email || '',
    password: '',
    name: initialData.name || '',
    phone: initialData.phone || '',
    state: initialData.state || 'Maharashtra',
    city: initialData.city || '',
    reapplication_notes: initialData.reapplication_notes || '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const res = await authApi.collegeReapply(form);
      setSuccess(res.data.message || 'Reapplication submitted successfully. AICTE review is pending.');
    } catch (err) {
      const errData = err.response?.data;
      if (errData && typeof errData === 'object') {
        const first = Object.values(errData)[0];
        setError(Array.isArray(first) ? first[0] : String(first));
      } else {
        setError('Failed to submit reapplication. Please check credentials and input values.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="bg-[#1F3A5F] text-white p-4 flex items-center justify-between">
          <div>
            <h3 className="font-serif font-bold text-base">Edit Application &amp; Reapply to AICTE</h3>
            <p className="text-xs text-slate-300">Update institutional details and submit for re-evaluation</p>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-h-[80vh] overflow-y-auto">
          {initialData.rejection_reason && (
            <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Prior AICTE Feedback: </span>
                <span>{initialData.rejection_reason}</span>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success ? (
            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-center space-y-3">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <h4 className="font-bold text-sm">Reapplication Submitted!</h4>
              <p className="text-xs text-emerald-700">{success}</p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 px-5 py-2 text-xs font-semibold text-white bg-[#1F3A5F] rounded-lg hover:bg-[#162a45] transition"
              >
                Close &amp; Return to Login
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Institutional Email Address
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1F3A5F]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Account Password (to authenticate ownership)
                </label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                  placeholder="••••••••"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1F3A5F]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Updated Institution Name
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1F3A5F]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Official Phone</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1F3A5F]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1F3A5F]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">State / UT</label>
                <input
                  type="text"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1F3A5F]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Corrective Measures &amp; Reapplication Notes for AICTE Reviewers
                </label>
                <textarea
                  rows="3"
                  value={form.reapplication_notes}
                  onChange={(e) => setForm({ ...form, reapplication_notes: e.target.value })}
                  placeholder="Explain documentation updates, compliance rectifications, or land deed additions..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1F3A5F]"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 rounded-lg bg-[#E08A1E] hover:bg-[#c97814] text-white font-semibold shadow transition disabled:opacity-50"
                >
                  {loading ? 'Submitting...' : 'Submit Reapplication'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

