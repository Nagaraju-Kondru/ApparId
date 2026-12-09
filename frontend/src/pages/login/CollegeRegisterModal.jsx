import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import Modal from '../../components/Modal';

export const CollegeRegisterModal = ({
  isOpen,
  onClose,
  onSubmit,
  form,
  setForm,
  error,
  success,
  loading,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Register AICTE Institution"
      maxWidth="max-w-md"
    >
      {success ? (
        <div className="text-center py-4">
          <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-[#F0FDF4] text-[#166534] flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h4 className="font-heading text-sm font-bold text-[#1F3A5F] mb-1">
            Registration Submitted
          </h4>
          <p className="text-xs text-[#555555] mb-4">{success}</p>
          <button
            onClick={onClose}
            className="btn-primary text-xs py-1.5 px-4"
          >
            Close
          </button>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-3">
          {error && (
            <div className="p-2.5 rounded bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">College Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. National Institute of Technology"
              className="w-full px-3 py-1.5 text-xs border border-[#E2E0D9] rounded-[4px] focus:outline-none focus:border-[#1F3A5F]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-[#444444] mb-1">AICTE Approval Code</label>
              <input
                type="text"
                required
                value={form.aicte_code}
                onChange={(e) => setForm({ ...form, aicte_code: e.target.value })}
                placeholder="e.g. 1-9876543210"
                className="w-full px-3 py-1.5 text-xs border border-[#E2E0D9] rounded-[4px] focus:outline-none focus:border-[#1F3A5F]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#444444] mb-1">State</label>
              <input
                type="text"
                required
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                placeholder="e.g. Telangana"
                className="w-full px-3 py-1.5 text-xs border border-[#E2E0D9] rounded-[4px] focus:outline-none focus:border-[#1F3A5F]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-[#444444] mb-1">City</label>
              <input
                type="text"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="e.g. Hyderabad"
                className="w-full px-3 py-1.5 text-xs border border-[#E2E0D9] rounded-[4px] focus:outline-none focus:border-[#1F3A5F]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#444444] mb-1">Phone</label>
              <input
                type="text"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="10-digit number"
                className="w-full px-3 py-1.5 text-xs border border-[#E2E0D9] rounded-[4px] focus:outline-none focus:border-[#1F3A5F]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">Official Institutional Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="principal@college.edu.in"
              className="w-full px-3 py-1.5 text-xs border border-[#E2E0D9] rounded-[4px] focus:outline-none focus:border-[#1F3A5F]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">Password</label>
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Minimum 6 characters"
              className="w-full px-3 py-1.5 text-xs border border-[#E2E0D9] rounded-[4px] focus:outline-none focus:border-[#1F3A5F]"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary text-xs py-1.5 px-3"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary text-xs py-1.5 px-4"
            >
              {loading ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};

export default CollegeRegisterModal;

