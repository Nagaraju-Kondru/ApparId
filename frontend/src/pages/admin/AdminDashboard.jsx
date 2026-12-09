import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Building2,
  Users,
  FileSpreadsheet,
  History,
} from 'lucide-react';

import Navbar from '../../components/Navbar';
import Modal from '../../components/Modal';
import AdminOverviewTab from './AdminOverviewTab';
import AdminCollegesTab from './AdminCollegesTab';
import AdminStudentsTab from './AdminStudentsTab';
import AdminReportsTab from './AdminReportsTab';
import AdminAuditTab from './AdminAuditTab';
import AdminCollegeDetailModal from './AdminCollegeDetailModal';
import AdminStudentDetailModal from './AdminStudentDetailModal';
import adminApi from '../../api/adminApi';

export const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');

  // Overview Data & Date Range Filters
  const [metrics, setMetrics] = useState(null);
  const [chartStateData, setChartStateData] = useState([]);
  const [chartStatusData, setChartStatusData] = useState([]);
  const [overviewStartDate, setOverviewStartDate] = useState('');
  const [overviewEndDate, setOverviewEndDate] = useState('');

  // Colleges Tab Data
  const [colleges, setColleges] = useState([]);
  const [collegeStatusFilter, setCollegeStatusFilter] = useState('');
  const [collegeSearch, setCollegeSearch] = useState('');
  const [collegesLoading, setCollegesLoading] = useState(false);
  const [collegePagination, setCollegePagination] = useState({ currentPage: 1, totalPages: 1, count: 0 });

  // Detail Modals
  const [detailCollegeId, setDetailCollegeId] = useState(null);
  const [isCollegeDetailOpen, setIsCollegeDetailOpen] = useState(false);
  const [detailStudentId, setDetailStudentId] = useState(null);
  const [isStudentDetailOpen, setIsStudentDetailOpen] = useState(false);

  // Students Tab Data
  const [students, setStudents] = useState([]);
  const [studentStatusFilter, setStudentStatusFilter] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [studentStateFilter, setStudentStateFilter] = useState('');
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [studentPagination, setStudentPagination] = useState({ currentPage: 1, totalPages: 1, count: 0 });

  // Reports Tab Data & Date Filters
  const [reportState, setReportState] = useState('');
  const [reportStatus, setReportStatus] = useState('');
  const [reportStartDate, setReportStartDate] = useState('');
  const [reportEndDate, setReportEndDate] = useState('');
  const [exporting, setExporting] = useState(false);

  // Audit Logs Tab Data
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditSearch, setAuditSearch] = useState('');
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditPagination, setAuditPagination] = useState({ currentPage: 1, totalPages: 1, count: 0 });

  // Toast
  const [toast, setToast] = useState(null);

  // Reject Modal
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    fetchOverviewData();
  }, []);

  useEffect(() => {
    if (activeTab === 'colleges') fetchColleges(1);
    if (activeTab === 'students') fetchStudents(1);
    if (activeTab === 'audit') fetchAuditLogs(1);
  }, [activeTab]);

  const fetchOverviewData = async (start = overviewStartDate, end = overviewEndDate) => {
    try {
      const params = {};
      if (start) params.start_date = start;
      if (end) params.end_date = end;

      const [dashRes, stateRes, statusRes] = await Promise.all([
        adminApi.getDashboard(),
        adminApi.getChartStudentsByState(params),
        adminApi.getChartVerificationStatus(params),
      ]);
      setMetrics(dashRes.data.metrics);
      setChartStateData(stateRes.data);
      setChartStatusData(statusRes.data);
    } catch (err) {
      console.error("Failed to load admin overview metrics", err);
    }
  };

  const fetchColleges = async (page = 1) => {
    setCollegesLoading(true);
    try {
      const params = { page };
      if (collegeStatusFilter) params.approval_status = collegeStatusFilter;
      if (collegeSearch) params.search = collegeSearch;

      const res = await adminApi.getColleges(params);
      setColleges(res.data.results || []);
      const count = res.data.count || 0;
      setCollegePagination({
        currentPage: page,
        totalPages: Math.ceil(count / 15) || 1,
        count,
        hasNext: !!res.data.next,
        hasPrevious: !!res.data.previous,
      });
    } catch (err) {
      showToast("Failed to load colleges", "error");
    } finally {
      setCollegesLoading(false);
    }
  };

  const handleApproveCollege = async (collegeId) => {
    try {
      await adminApi.approveCollege(collegeId);
      showToast("Institution approved successfully.");
      fetchColleges(collegePagination.currentPage);
      fetchOverviewData();
    } catch (err) {
      showToast("Failed to approve college.", "error");
    }
  };

  const handleRejectCollege = async () => {
    if (!selectedCollege) return;
    try {
      await adminApi.rejectCollege(selectedCollege.id, rejectReason);
      setRejectModalOpen(false);
      setRejectReason('');
      showToast("Institution application rejected.");
      fetchColleges(collegePagination.currentPage);
      fetchOverviewData();
    } catch (err) {
      showToast("Failed to reject college.", "error");
    }
  };

  const fetchStudents = async (page = 1) => {
    setStudentsLoading(true);
    try {
      const params = { page };
      if (studentStatusFilter) params.status = studentStatusFilter;
      if (studentSearch) params.search = studentSearch;
      if (studentStateFilter) params.state = studentStateFilter;

      const res = await adminApi.getStudents(params);
      setStudents(res.data.results || []);
      const count = res.data.count || 0;
      setStudentPagination({
        currentPage: page,
        totalPages: Math.ceil(count / 15) || 1,
        count,
        hasNext: !!res.data.next,
        hasPrevious: !!res.data.previous,
      });
    } catch (err) {
      showToast("Failed to load students", "error");
    } finally {
      setStudentsLoading(false);
    }
  };

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const params = {};
      if (reportState) params.state = reportState;
      if (reportStatus) params.status = reportStatus;
      if (reportStartDate) params.start_date = reportStartDate;
      if (reportEndDate) params.end_date = reportEndDate;

      const res = await adminApi.exportReportCsv(params);
      const blob = new Blob([res.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `APAAR_Admin_Report_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
      showToast("CSV report exported successfully.");
    } catch (err) {
      showToast("Failed to export report CSV.", "error");
    } finally {
      setExporting(false);
    }
  };

  const fetchAuditLogs = async (page = 1) => {
    setAuditLoading(true);
    try {
      const params = { page };
      if (auditSearch) params.search = auditSearch;
      const res = await adminApi.getAuditLogs(params);
      setAuditLogs(res.data.results || []);
      const count = res.data.count || 0;
      setAuditPagination({
        currentPage: page,
        totalPages: Math.ceil(count / 15) || 1,
        count,
        hasNext: !!res.data.next,
        hasPrevious: !!res.data.previous,
      });
    } catch (err) {
      showToast("Failed to load audit logs", "error");
    } finally {
      setAuditLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F5F1] flex flex-col">
      <Navbar />

      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 flex flex-col md:flex-row gap-8">
        <aside className="w-full md:w-56 shrink-0">
          <div className="card-clean p-2 bg-white sticky top-24">
            <nav className="space-y-1">
              <button
                onClick={() => setActiveTab('overview')}
                className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-[4px] flex items-center gap-2.5 transition-colors ${
                  activeTab === 'overview'
                    ? 'bg-[#1F3A5F] text-white'
                    : 'text-[#555555] hover:bg-[#F6F5F1] hover:text-[#222222]'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                Dashboard Overview
              </button>

              <button
                onClick={() => setActiveTab('colleges')}
                className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-[4px] flex items-center gap-2.5 transition-colors ${
                  activeTab === 'colleges'
                    ? 'bg-[#1F3A5F] text-white'
                    : 'text-[#555555] hover:bg-[#F6F5F1] hover:text-[#222222]'
                }`}
              >
                <Building2 className="w-4 h-4" />
                Colleges Management
              </button>

              <button
                onClick={() => setActiveTab('students')}
                className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-[4px] flex items-center gap-2.5 transition-colors ${
                  activeTab === 'students'
                    ? 'bg-[#1F3A5F] text-white'
                    : 'text-[#555555] hover:bg-[#F6F5F1] hover:text-[#222222]'
                }`}
              >
                <Users className="w-4 h-4" />
                All Students
              </button>

              <button
                onClick={() => setActiveTab('reports')}
                className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-[4px] flex items-center gap-2.5 transition-colors ${
                  activeTab === 'reports'
                    ? 'bg-[#1F3A5F] text-white'
                    : 'text-[#555555] hover:bg-[#F6F5F1] hover:text-[#222222]'
                }`}
              >
                <FileSpreadsheet className="w-4 h-4" />
                Reports & Export
              </button>

              <button
                onClick={() => setActiveTab('audit')}
                className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-[4px] flex items-center gap-2.5 transition-colors ${
                  activeTab === 'audit'
                    ? 'bg-[#1F3A5F] text-white'
                    : 'text-[#555555] hover:bg-[#F6F5F1] hover:text-[#222222]'
                }`}
              >
                <History className="w-4 h-4" />
                System Audit Logs
              </button>
            </nav>
          </div>
        </aside>

        <main className="flex-1 min-w-0">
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

          {activeTab === 'overview' && (
            <AdminOverviewTab
              metrics={metrics}
              chartStateData={chartStateData}
              chartStatusData={chartStatusData}
              startDate={overviewStartDate}
              setStartDate={setOverviewStartDate}
              endDate={overviewEndDate}
              setEndDate={setOverviewEndDate}
              onApplyDateFilter={() => fetchOverviewData(overviewStartDate, overviewEndDate)}
              onResetDateFilter={() => {
                setOverviewStartDate('');
                setOverviewEndDate('');
                fetchOverviewData('', '');
              }}
            />
          )}

          {activeTab === 'colleges' && (
            <AdminCollegesTab
              colleges={colleges}
              loading={collegesLoading}
              search={collegeSearch}
              setSearch={setCollegeSearch}
              statusFilter={collegeStatusFilter}
              setStatusFilter={setCollegeStatusFilter}
              onFilter={fetchColleges}
              onApprove={handleApproveCollege}
              onOpenRejectModal={(col) => {
                setSelectedCollege(col);
                setRejectReason('');
                setRejectModalOpen(true);
              }}
              onViewDetail={(id) => {
                setDetailCollegeId(id);
                setIsCollegeDetailOpen(true);
              }}
              pagination={collegePagination}
              onPageChange={fetchColleges}
            />
          )}

          {activeTab === 'students' && (
            <AdminStudentsTab
              students={students}
              loading={studentsLoading}
              search={studentSearch}
              setSearch={setStudentSearch}
              statusFilter={studentStatusFilter}
              setStatusFilter={setStudentStatusFilter}
              stateFilter={studentStateFilter}
              setStateFilter={setStudentStateFilter}
              onFilter={fetchStudents}
              onSelectStudent={(id) => {
                setDetailStudentId(id);
                setIsStudentDetailOpen(true);
              }}
              pagination={studentPagination}
              onPageChange={fetchStudents}
            />
          )}

          {activeTab === 'reports' && (
            <AdminReportsTab
              state={reportState}
              setState={setReportState}
              status={reportStatus}
              setStatus={setReportStatus}
              startDate={reportStartDate}
              setStartDate={setReportStartDate}
              endDate={reportEndDate}
              setEndDate={setReportEndDate}
              onExport={handleExportCsv}
              exporting={exporting}
            />
          )}

          {activeTab === 'audit' && (
            <AdminAuditTab
              auditLogs={auditLogs}
              loading={auditLoading}
              search={auditSearch}
              setSearch={setAuditSearch}
              onFilter={fetchAuditLogs}
              pagination={auditPagination}
              onPageChange={fetchAuditLogs}
            />
          )}
        </main>
      </div>

      <AdminCollegeDetailModal
        isOpen={isCollegeDetailOpen}
        onClose={() => {
          setIsCollegeDetailOpen(false);
          setDetailCollegeId(null);
        }}
        collegeId={detailCollegeId}
        onSelectStudent={(stId) => {
          setDetailStudentId(stId);
          setIsStudentDetailOpen(true);
        }}
      />

      <AdminStudentDetailModal
        isOpen={isStudentDetailOpen}
        onClose={() => {
          setIsStudentDetailOpen(false);
          setDetailStudentId(null);
        }}
        studentId={detailStudentId}
        onStudentUpdated={() => {
          fetchStudents(studentPagination.currentPage);
          fetchOverviewData();
        }}
      />

      <Modal
        isOpen={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title="Reject College Application"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-xs text-[#555555]">
            Please enter an administrative reason for rejecting{' '}
            <b>{selectedCollege?.name}</b>:
          </p>

          <textarea
            rows={3}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="e.g. Incomplete institutional documentation or mismatched AICTE approval code."
            className="w-full px-3 py-2 text-xs border border-[#E2E0D9] rounded-[4px] focus:outline-none focus:border-[#1F3A5F]"
          />

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setRejectModalOpen(false)}
              className="btn-secondary text-xs py-1.5 px-3"
            >
              Cancel
            </button>
            <button
              onClick={handleRejectCollege}
              className="btn-primary text-xs py-1.5 px-4 bg-[#B91C1C] hover:bg-[#991B1B]"
            >
              Confirm Rejection
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminDashboard;
