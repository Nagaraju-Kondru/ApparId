import React from 'react';
import { Search } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import DataTable from '../../components/DataTable';

export const AdminStudentsTab = ({
  students,
  loading,
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  stateFilter,
  setStateFilter,
  onFilter,
  onSelectStudent,
  pagination,
  onPageChange,
}) => {
  const studentColumns = [
    {
      header: 'Student Name',
      accessor: 'full_name',
      render: (r) => (
        <div>
          <span className="font-semibold text-[#1F3A5F]">{r.full_name}</span>
          <p className="text-xs text-[#777777] font-mono">{r.email}</p>
        </div>
      ),
    },
    {
      header: '12-Digit APAAR ID',
      accessor: 'formatted_apaar',
      render: (r) => (
        <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-[#F6F5F1] text-[#1F3A5F] border border-[#E2E0D9]">
          {r.formatted_apaar}
        </span>
      ),
    },
    {
      header: 'Institution',
      accessor: 'college_name',
      render: (r) => (
        <div>
          <span>{r.college_name}</span>
          <span className="text-xs text-[#777777] block">{r.college_state}</span>
        </div>
      ),
    },
    { header: 'Course & Year', render: (r) => `${r.course} (${r.year})` },
    {
      header: 'Status',
      accessor: 'status',
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      header: 'Actions',
      align: 'right',
      render: (r) => (
        <button
          onClick={() => onSelectStudent && onSelectStudent(r.id)}
          className="px-2.5 py-1 text-xs font-semibold rounded border border-[#E2E0D9] bg-white text-[#1F3A5F] hover:bg-slate-50 transition shadow-2xs"
          title="View unmasked student profile, audit history, and live verify"
        >
          View Record
        </button>
      ),
    },
  ];

  return (
    <div>
      <div className="mb-6">
        <span className="text-xs uppercase font-semibold text-[#555555] tracking-wider">
          National Database
        </span>
        <h1 className="font-heading text-2xl font-bold text-[#1F3A5F] mt-1">
          Enrolled Students Directory
        </h1>
        <div className="w-12 h-0.5 bg-[#E08A1E] mt-2"></div>
      </div>

      <div className="card-clean p-4 mb-6 bg-white flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-[#777777] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student name, APAAR ID, college..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-[#E2E0D9] rounded-[4px] focus:outline-none focus:border-[#1F3A5F]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-xs border border-[#E2E0D9] rounded-[4px] focus:outline-none focus:border-[#1F3A5F] bg-white"
        >
          <option value="">All Statuses</option>
          <option value="VERIFIED">Verified</option>
          <option value="PENDING">Pending</option>
          <option value="REJECTED">Rejected</option>
        </select>
        <input
          type="text"
          value={stateFilter}
          onChange={(e) => setStateFilter(e.target.value)}
          placeholder="Filter by state..."
          className="px-3 py-2 text-xs border border-[#E2E0D9] rounded-[4px] focus:outline-none focus:border-[#1F3A5F] bg-white"
        />
        <button
          onClick={() => onFilter(1)}
          className="btn-primary text-xs py-2 px-4 whitespace-nowrap"
        >
          Filter
        </button>
      </div>

      <DataTable
        columns={studentColumns}
        data={students}
        isLoading={loading}
        emptyMessage="No student records match search criteria."
        pagination={pagination}
        onPageChange={onPageChange}
      />
    </div>
  );
};

export default AdminStudentsTab;

