import React from 'react';
import { Search } from 'lucide-react';
import DataTable from '../../components/DataTable';

export const AdminAuditTab = ({
  auditLogs,
  loading,
  search,
  setSearch,
  onFilter,
  pagination,
  onPageChange,
}) => {
  const auditColumns = [
    { header: 'Timestamp', accessor: 'formatted_timestamp' },
    {
      header: 'Actor',
      accessor: 'actor',
      render: (r) => (
        <div>
          <span className="font-semibold text-[#1F3A5F]">{r.actor}</span>
          <span className="text-xs text-[#777777] ml-2 font-mono">[{r.role}]</span>
        </div>
      ),
    },
    {
      header: 'Action',
      accessor: 'action',
      render: (r) => (
        <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#F6F5F1] text-[#222222] border border-[#E2E0D9]">
          {r.action}
        </span>
      ),
    },
    { header: 'Target', accessor: 'target' },
    { header: 'IP Address', accessor: 'ip', render: (r) => r.ip || '127.0.0.1' },
  ];

  return (
    <div>
      <div className="mb-6">
        <span className="text-xs uppercase font-semibold text-[#555555] tracking-wider">
          Security & Integrity
        </span>
        <h1 className="font-heading text-2xl font-bold text-[#1F3A5F] mt-1">
          System Audit Logs
        </h1>
        <div className="w-12 h-0.5 bg-[#E08A1E] mt-2"></div>
      </div>

      <div className="card-clean p-4 mb-6 bg-white flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#777777] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search audit trail by actor email, action, or target entity..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-[#E2E0D9] rounded-[4px] focus:outline-none focus:border-[#1F3A5F]"
          />
        </div>
        <button
          onClick={() => onFilter(1)}
          className="btn-primary text-xs py-2 px-4"
        >
          Filter
        </button>
      </div>

      <DataTable
        columns={auditColumns}
        data={auditLogs}
        isLoading={loading}
        emptyMessage="No audit log entries found."
        pagination={pagination}
        onPageChange={onPageChange}
      />
    </div>
  );
};

export default AdminAuditTab;

