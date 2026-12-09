import React, { useState, useEffect } from 'react';
import { Search, Plus, Filter, RotateCw, Edit, CheckCircle2, UserPlus, Users, FileCheck2, FileX2, Upload, Download, History, ExternalLink } from 'lucide-react';
import Navbar from '../../components/Navbar';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import DataTable from '../../components/DataTable';
import AddStudentModal from './AddStudentModal';
import EditStudentModal from './EditStudentModal';
import BulkUploadModal from './BulkUploadModal';
import StudentHistoryModal from './StudentHistoryModal';
import collegeApi from '../../api/collegeApi';

export const CollegeDashboard = () => {
  // Stats & List State
  const [dashboardData, setDashboardData] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, count: 0, hasNext: false, hasPrevious: false });

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Add Modal State
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [addForm, setAddForm] = useState({
    full_name: '',
    apaar_id: '',
    dob: '',
    course: 'B.Tech Computer Science & Engineering',
    year: '1st Year',
    email: '',
    phone: '',
  });
  const [addError, setAddError] = useState('');
  const [addLoading, setAddLoading] = useState(false);

  // Edit Modal State
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [editForm, setEditForm] = useState({
    full_name: '',
    dob: '',
    course: '',
    year: '',
    email: '',
    phone: '',
  });
  const [editError, setEditError] = useState('');
  const [editLoading, setEditLoading] = useState(false);

  // Bulk Upload & History Modals
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [selectedHistoryStudent, setSelectedHistoryStudent] = useState(null);

  // Quick Action Loaders
  const [verifyingId, setVerifyingId] = useState(null);
  const [verifyingPending, setVerifyingPending] = useState(false);
  const [exportingCsv, setExportingCsv] = useState(false);

  // Global Toast
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchDashboardMetrics();
    fetchStudents(1);
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchDashboardMetrics = async () => {
    try {
      const res = await collegeApi.getDashboard();
      setDashboardData(res.data);
    } catch (err) {
      console.error("Failed to load dashboard metrics", err);
    }
  };

  const fetchStudents = async (page = 1) => {
    setTableLoading(true);
    try {
      const params = { page };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;

      const res = await collegeApi.getStudents(params);
      setStudents(res.data.results || []);
      
      const count = res.data.count || 0;
      setPagination({
        currentPage: page,
        totalPages: Math.ceil(count / 10) || 1,
        count,
        hasNext: !!res.data.next,
        hasPrevious: !!res.data.previous,
      });
    } catch (err) {
      showToast("Failed to load students list.", "error");
    } finally {
      setLoading(false);
      setTableLoading(false);
    }
  };

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    fetchStudents(1);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setAddError('');
    setAddLoading(true);
    try {
      const res = await collegeApi.addStudent(addForm);
      setIsAddOpen(false);
      setAddForm({
        full_name: '',
        apaar_id: '',
        dob: '',
        course: 'B.Tech Computer Science & Engineering',
        year: '1st Year',
        email: '',
        phone: '',
      });
      showToast(`Student added. Verification result: ${res.data.status}`);
      fetchDashboardMetrics();
      fetchStudents(1);
    } catch (err) {
      const errData = err.response?.data;
      if (errData && typeof errData === 'object') {
        const firstErr = Object.values(errData)[0];
        setAddError(Array.isArray(firstErr) ? firstErr[0] : String(firstErr));
      } else {
        setAddError("Failed to add student. Please check input formats.");
      }
    } finally {
      setAddLoading(false);
    }
  };

  const openEditModal = (student) => {
    setEditingStudent(student);
    setEditForm({
      full_name: student.full_name,
      dob: student.dob,
      course: student.course,
      year: student.year,
      email: student.email,
      phone: student.phone,
    });
    setEditError('');
    setIsEditOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditError('');
    setEditLoading(true);
    try {
      const res = await collegeApi.updateStudent(editingStudent.id, editForm);
      setIsEditOpen(false);
      showToast(`Record updated. Verification result: ${res.data.status}`);
      fetchDashboardMetrics();
      fetchStudents(pagination.currentPage);
    } catch (err) {
      const errData = err.response?.data;
      if (errData && typeof errData === 'object') {
        const firstErr = Object.values(errData)[0];
        setEditError(Array.isArray(firstErr) ? firstErr[0] : String(firstErr));
      } else {
        setEditError("Failed to update student. Please check input formats.");
      }
    } finally {
      setEditLoading(false);
    }
  };

  const handleResubmitDirect = async (student) => {
    try {
      const res = await collegeApi.resubmitStudent(student.id);
      showToast(`Verification re-run: ${res.data.student.status}`);
      fetchDashboardMetrics();
      fetchStudents(pagination.currentPage);
    } catch (err) {
      showToast("Failed to re-verify student.", "error");
    }
  };

  const handleVerifyNow = async (student) => {
    setVerifyingId(student.id);
    try {
      const res = await collegeApi.verifyNow(student.id);
      showToast(`Verification completed: ${res.data.student.status}`);
      fetchDashboardMetrics();
      fetchStudents(pagination.currentPage);
    } catch (err) {
      showToast(err.response?.data?.detail || "Manual verification failed.", "error");
    } finally {
      setVerifyingId(null);
    }
  };

  const handleVerifyAllPending = async () => {
    setVerifyingPending(true);
    try {
      const res = await collegeApi.verifyPending();
      showToast(res.data.message);
      fetchDashboardMetrics();
      fetchStudents(1);
    } catch (err) {
      showToast("Batch verification failed.", "error");
    } finally {
      setVerifyingPending(false);
    }
  };

  const handleExportCsv = async () => {
    setExportingCsv(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      const res = await collegeApi.exportStudentsCsv(params);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${dashboardData?.college?.aicte_code || 'college'}_students.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      showToast("College student records exported to CSV.");
    } catch (err) {
      showToast("Failed to export students CSV.", "error");
    } finally {
      setExportingCsv(false);
    }
  };

  const columns = [
    {
      header: 'Student Name',
      accessor: 'full_name',
      render: (row) => (
        <div>
          <span className="font-semibold text-[#1F3A5F]">{row.full_name}</span>
          <p className="text-xs text-[#777777]">{row.email}</p>
        </div>
      ),
    },
    {
      header: '12-Digit APAAR ID',
      accessor: 'apaar_id',
      render: (row) => (
        <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-[#F6F5F1] text-[#1F3A5F] border border-[#E2E0D9]">
          {row.formatted_apaar}
        </span>
      ),
    },
    {
      header: 'Course & Year',
      accessor: 'course',
      render: (row) => (
        <div>
          <span>{row.course}</span>
          <span className="text-xs text-[#666666] block">{row.year}</span>
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (row) => (
        <div>
          <StatusBadge status={row.status} />
          {row.status === 'VERIFIED' && row.certificate_no && (
            <a
              href={`/verify/${row.certificate_no}`}
              target="_blank"
              rel="noreferrer"
              className="text-[10px] text-emerald-700 font-mono font-medium hover:underline flex items-center gap-1 mt-1"
            >
              <span>{row.certificate_no}</span>
              <ExternalLink className="w-2.5 h-2.5" />
            </a>
          )}
          {row.status === 'REJECTED' && row.rejection_reason && (
            <p className="text-[11px] text-[#B91C1C] mt-1 max-w-xs truncate" title={row.rejection_reason}>
              {row.rejection_reason}
            </p>
          )}
          {row.status === 'PENDING' && (
            <p className="text-[10px] text-amber-700 mt-0.5">
              Syncing with gateway...
            </p>
          )}
        </div>
      ),
    },
    {
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          {row.status === 'REJECTED' && (
            <button
              onClick={() => openEditModal(row)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded border border-[#E08A1E] text-[#E08A1E] hover:bg-[#FFFBEB] transition-colors"
              title="Fix details and re-verify"
            >
              <Edit className="w-3.5 h-3.5" />
              Edit &amp; Resubmit
            </button>
          )}
          {row.status === 'PENDING' && (
            <button
              onClick={() => handleVerifyNow(row)}
              disabled={verifyingId === row.id}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded bg-[#E08A1E] hover:bg-[#c97814] text-white shadow-xs transition"
              title="Verify now with live DigiLocker/APAAR query"
            >
              <RotateCw className={`w-3.5 h-3.5 ${verifyingId === row.id ? 'animate-spin' : ''}`} />
              <span>{verifyingId === row.id ? 'Verifying...' : 'Verify now'}</span>
            </button>
          )}
          {row.status === 'VERIFIED' && (
            <span className="text-xs text-[#166534] font-medium flex items-center gap-1 px-2 py-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Verified
            </span>
          )}
          <button
            onClick={() => {
              setSelectedHistoryStudent(row);
              setIsHistoryOpen(true);
            }}
            className="p-1.5 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition"
            title="View Audit &amp; Rejection History"
          >
            <History className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[#F6F5F1] flex flex-col">
      <Navbar />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
        {toast && (
          <div
            className={`mb-6 p-4 rounded-[6px] border text-xs flex items-center justify-between ${
              toast.type === 'error'
                ? 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
                : 'bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]'
            }`}
          >
            <span>{toast.message}</span>
            <button onClick={() => setToast(null)} className="font-bold ml-4">
              &times;
            </button>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
          <div>
            <span className="text-xs uppercase font-semibold text-[#555555] tracking-wider">
              {dashboardData?.college?.name} &bull; Code: {dashboardData?.college?.aicte_code}
            </span>
            <h1 className="font-heading text-2xl font-bold text-[#1F3A5F] mt-1">
              Institution Student Management
            </h1>
            <div className="w-12 h-0.5 bg-[#E08A1E] mt-2"></div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {dashboardData?.metrics?.pending > 0 && (
              <button
                onClick={handleVerifyAllPending}
                disabled={verifyingPending}
                className="px-3.5 py-2 text-xs font-semibold rounded-[4px] bg-amber-50 border border-amber-300 text-amber-900 hover:bg-amber-100 flex items-center gap-1.5 transition"
                title="Verify all pending student records"
              >
                <RotateCw className={`w-3.5 h-3.5 ${verifyingPending ? 'animate-spin' : ''}`} />
                <span>{verifyingPending ? 'Verifying...' : `Verify Pending (${dashboardData.metrics.pending})`}</span>
              </button>
            )}

            <button
              onClick={handleExportCsv}
              disabled={exportingCsv}
              className="px-3.5 py-2 text-xs font-semibold rounded-[4px] bg-white border border-[#E2E0D9] text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 transition shadow-xs"
              title="Export all student records to CSV"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>{exportingCsv ? 'Exporting...' : 'Export CSV'}</span>
            </button>

            <button
              onClick={() => setIsBulkOpen(true)}
              className="px-3.5 py-2 text-xs font-semibold rounded-[4px] bg-[#1F3A5F] text-white hover:bg-[#162B46] flex items-center gap-1.5 transition shadow-xs"
              title="Bulk import students via CSV"
            >
              <Upload className="w-3.5 h-3.5 text-[#E08A1E]" />
              <span>Bulk Upload (CSV)</span>
            </button>

            <button
              onClick={() => {
                setAddError('');
                setIsAddOpen(true);
              }}
              className="btn-primary text-xs py-2 px-4 shadow-xs"
            >
              <UserPlus className="w-4 h-4" />
              + Add Student
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard
            title="Total Students"
            value={dashboardData?.metrics?.total ?? '—'}
            subtitle="Enrolled in institution"
            icon={Users}
          />
          <StatCard
            title="Verified Records"
            value={dashboardData?.metrics?.verified ?? '—'}
            subtitle="DigiLocker validated"
            valueColor="text-[#166534]"
            icon={FileCheck2}
          />
          <StatCard
            title="Pending Verification"
            value={dashboardData?.metrics?.pending ?? '—'}
            subtitle="Awaiting automated check"
            valueColor="text-[#B45309]"
            icon={RotateCw}
          />
          <StatCard
            title="Rejected Records"
            value={dashboardData?.metrics?.rejected ?? '—'}
            subtitle="Discrepancies to resolve"
            valueColor="text-[#B91C1C]"
            icon={FileX2}
          />
        </div>

        <div className="card-clean p-4 mb-6 bg-white">
          <form onSubmit={handleFilterSubmit} className="flex flex-col md:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-[#777777] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by student name, APAAR ID, or course..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-[#E2E0D9] rounded-[4px] focus:outline-none focus:border-[#1F3A5F]"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 text-xs border border-[#E2E0D9] rounded-[4px] focus:outline-none focus:border-[#1F3A5F] bg-white text-[#444444]"
              >
                <option value="">All Verification Statuses</option>
                <option value="VERIFIED">Verified</option>
                <option value="PENDING">Pending</option>
                <option value="REJECTED">Rejected</option>
              </select>

              <button type="submit" className="btn-secondary text-xs py-2 px-4 whitespace-nowrap">
                <Filter className="w-3.5 h-3.5" />
                Apply Filter
              </button>

              {(search || statusFilter) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('');
                    setTimeout(() => fetchStudents(1), 0);
                  }}
                  className="text-xs text-[#777777] hover:text-[#222222] px-2 py-1"
                >
                  Clear
                </button>
              )}
            </div>
          </form>
        </div>

        <DataTable
          columns={columns}
          data={students}
          isLoading={tableLoading}
          emptyMessage="No student records found in your institution matching criteria."
          pagination={pagination}
          onPageChange={(newPage) => fetchStudents(newPage)}
        />
      </main>

      <AddStudentModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSubmit={handleAddSubmit}
        form={addForm}
        setForm={setAddForm}
        error={addError}
        loading={addLoading}
      />

      <EditStudentModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onSubmit={handleEditSubmit}
        student={editingStudent}
        form={editForm}
        setForm={setEditForm}
        error={editError}
        loading={editLoading}
      />

      <BulkUploadModal
        isOpen={isBulkOpen}
        onClose={() => setIsBulkOpen(false)}
        onSuccess={() => {
          fetchDashboardMetrics();
          fetchStudents(1);
        }}
      />

      <StudentHistoryModal
        isOpen={isHistoryOpen}
        onClose={() => {
          setIsHistoryOpen(false);
          setSelectedHistoryStudent(null);
        }}
        student={selectedHistoryStudent}
      />
    </div>
  );
};

export default CollegeDashboard;
