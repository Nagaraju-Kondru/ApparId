import React from 'react';
import Modal from '../../components/Modal';

export const AddStudentModal = ({
  isOpen,
  onClose,
  onSubmit,
  form,
  setForm,
  error,
  loading,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Student Record"
      maxWidth="max-w-lg"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-[4px] bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-[#444444] mb-1">Full Name</label>
          <input
            type="text"
            required
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            placeholder="e.g. Aarav Sharma"
            className="w-full px-3 py-2 text-xs border border-[#E2E0D9] rounded-[4px] focus:outline-none focus:border-[#1F3A5F]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">12-Digit APAAR ID</label>
            <input
              type="text"
              required
              value={form.apaar_id}
              onChange={(e) => setForm({ ...form, apaar_id: e.target.value })}
              placeholder="1000 2000 3001"
              className="w-full px-3 py-2 text-xs border border-[#E2E0D9] rounded-[4px] focus:outline-none focus:border-[#1F3A5F]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">Date of Birth</label>
            <input
              type="date"
              required
              value={form.dob}
              onChange={(e) => setForm({ ...form, dob: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-[#E2E0D9] rounded-[4px] focus:outline-none focus:border-[#1F3A5F]"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">Course</label>
            <input
              type="text"
              required
              value={form.course}
              onChange={(e) => setForm({ ...form, course: e.target.value })}
              placeholder="e.g. B.Tech Computer Science"
              className="w-full px-3 py-2 text-xs border border-[#E2E0D9] rounded-[4px] focus:outline-none focus:border-[#1F3A5F]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">Academic Year</label>
            <select
              value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-[#E2E0D9] rounded-[4px] focus:outline-none focus:border-[#1F3A5F] bg-white"
            >
              <option value="1st Year">1st Year</option>
              <option value="2nd Year">2nd Year</option>
              <option value="3rd Year">3rd Year</option>
              <option value="4th Year">4th Year</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="student@example.ac.in"
              className="w-full px-3 py-2 text-xs border border-[#E2E0D9] rounded-[4px] focus:outline-none focus:border-[#1F3A5F]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">Mobile Number</label>
            <input
              type="text"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="10-digit number"
              className="w-full px-3 py-2 text-xs border border-[#E2E0D9] rounded-[4px] focus:outline-none focus:border-[#1F3A5F]"
            />
          </div>
        </div>

        <p className="text-[11px] text-[#666666] pt-1">
          * Upon saving, the system will immediately run automatic verification against the national DigiLocker/APAAR registry.
        </p>

        <div className="pt-3 flex justify-end gap-2 border-t border-[#F0EFEB]">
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
            {loading ? 'Saving & Verifying...' : 'Save & Verify Record'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default AddStudentModal;

