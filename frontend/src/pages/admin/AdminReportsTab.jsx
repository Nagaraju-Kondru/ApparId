import React from 'react';
import { Download } from 'lucide-react';

export const AdminReportsTab = ({
  state,
  setState,
  status,
  setStatus,
  startDate = '',
  setStartDate,
  endDate = '',
  setEndDate,
  onExport,
  exporting,
}) => {
  return (
    <div>
      <div className="mb-6">
        <span className="text-xs uppercase font-semibold text-[#555555] tracking-wider">
          Audit & Compliance
        </span>
        <h1 className="font-heading text-2xl font-bold text-[#1F3A5F] mt-1">
          Export Verification Reports
        </h1>
        <div className="w-12 h-0.5 bg-[#E08A1E] mt-2"></div>
      </div>

      <div className="card-clean p-6 bg-white max-w-xl">
        <h3 className="font-heading text-sm font-bold text-[#1F3A5F] mb-1">
          Generate CSV Report
        </h3>
        <p className="text-xs text-[#555555] mb-6">
          Download a comprehensive official CSV export containing student identity credentials, institutional approval codes, and verification audit timestamps.
        </p>

        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">
              Filter by State (Optional)
            </label>
            <input
              type="text"
              value={state}
              onChange={(e) => setState(e.target.value)}
              placeholder="e.g. Telangana, Maharashtra, Tamil Nadu..."
              className="w-full px-3 py-2 text-xs border border-[#E2E0D9] rounded-[4px] focus:outline-none focus:border-[#1F3A5F]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#444444] mb-1">
                From Date (Optional)
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate && setStartDate(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#E2E0D9] rounded-[4px] focus:outline-none focus:border-[#1F3A5F] bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#444444] mb-1">
                To Date (Optional)
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate && setEndDate(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#E2E0D9] rounded-[4px] focus:outline-none focus:border-[#1F3A5F] bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#444444] mb-1">
              Filter by Status (Optional)
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-[#E2E0D9] rounded-[4px] focus:outline-none focus:border-[#1F3A5F] bg-white"
            >
              <option value="">All Statuses (Verified, Pending, Rejected)</option>
              <option value="VERIFIED">Verified Only</option>
              <option value="PENDING">Pending Only</option>
              <option value="REJECTED">Rejected Only</option>
            </select>
          </div>
        </div>

        <button
          onClick={onExport}
          disabled={exporting}
          className="btn-primary text-xs py-2 px-5 flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          {exporting ? 'Generating CSV...' : 'Download CSV Report'}
        </button>
      </div>
    </div>
  );
};

export default AdminReportsTab;

