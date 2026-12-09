import React from 'react';
import { Search } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import DataTable from '../../components/DataTable';

export const AdminCollegesTab = ({
  colleges,
  loading,
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  onFilter,
  onApprove,
  onOpenRejectModal,
  onViewDetail,
  pagination,
  onPageChange,
}) => {
  const collegeColumns = [
    {
      header: 'Institution Name',
      accessor: 'name',
      render: (r) => (
        <div>
          <span className="font-semibold text-[#1F3A5F]">{r.name}</span>
          <p className="text-xs text-[#666666]">{r.city}, {r.state}</p>
        </div>
      ),
    },
    { header: 'AICTE Code', accessor: 'aicte_code' },
    { header: 'Official Email', accessor: 'email' },
    {
      header: 'Approval Status',
      accessor: 'approval_status',
      render: (r) => <StatusBadge status={r.approval_status} />,
    },
    {
      header: 'Students Enrolled',
      align: 'center',
      render: (r) => (
        <span className="text-xs font-semibold text-[#1F3A5F]">
          {r.total_students} ({r.verified_students} verified)
        </span>
      ),
    },
    {
      header: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="flex items-center justify-end gap-2">
          {onViewDetail && (
            <button
              onClick={() => onViewDetail(r.id)}
              className="px-2.5 py-1 text-xs font-semibold rounded border border-[#E2E0D9] bg-white text-[#1F3A5F] hover:bg-slate-50 transition"
              title="View institution breakdown and enrolled students"
            >
              Details
            </button>
          )}
          {r.approval_status === 'PENDING_APPROVAL' && (
            <>
              <button
                onClick={() => onApprove(r.id)}
                className="px-2.5 py-1 text-xs font-medium rounded border border-[#BBF7D0] bg-[#F0FDF4] text-[#166534] hover:bg-[#DCFCE7]"
              >
                Approve
              </button>
              <button
                onClick={() => onOpenRejectModal(r)}
                className="px-2.5 py-1 text-xs font-medium rounded border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] hover:bg-[#FEE2E2]"
              >
                Reject
              </button>
            </>
          )}
          {r.approval_status === 'APPROVED' && (
            <span className="text-xs text-[#166534] font-medium">Approved</span>
          )}
          {r.approval_status === 'REJECTED' && (
            <span className="text-xs text-[#B91C1C] font-medium">Rejected</span>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="mb-6">
        <span className="text-xs uppercase font-semibold text-[#555555] tracking-wider">
          Institutions Directory
        </span>
        <h1 className="font-heading text-2xl font-bold text-[#1F3A5F] mt-1">
          AICTE College Approvals
        </h1>
        <div className="w-12 h-0.5 bg-[#E08A1E] mt-2"></div>
      </div>

      <div className="card-clean p-4 mb-6 bg-white flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-[#777777] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by college name, code, state, or city..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-[#E2E0D9] rounded-[4px] focus:outline-none focus:border-[#1F3A5F]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-xs border border-[#E2E0D9] rounded-[4px] focus:outline-none focus:border-[#1F3A5F] bg-white text-[#444444]"
        >
          <option value="">All Approval Statuses</option>
          <option value="PENDING_APPROVAL">Pending Approval</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
        <button
          onClick={() => onFilter(1)}
          className="btn-primary text-xs py-2 px-4 whitespace-nowrap"
        >
          Filter
        </button>
      </div>

      <DataTable
        columns={collegeColumns}
        data={colleges}
        isLoading={loading}
        emptyMessage="No colleges found."
        pagination={pagination}
        onPageChange={onPageChange}
      />
    </div>
  );
};

export default AdminCollegesTab;

