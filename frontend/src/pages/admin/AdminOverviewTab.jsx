import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import StatCard from '../../components/StatCard';

export const AdminOverviewTab = ({
  metrics,
  chartStateData,
  chartStatusData,
  startDate = '',
  setStartDate,
  endDate = '',
  setEndDate,
  onApplyDateFilter,
  onResetDateFilter,
}) => {
  return (
    <div>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-xs uppercase font-semibold text-[#555555] tracking-wider">
            AICTE Central Authority
          </span>
          <h1 className="font-heading text-2xl font-bold text-[#1F3A5F] mt-1">
            National Verification Overview
          </h1>
          <div className="w-12 h-0.5 bg-[#E08A1E] mt-2"></div>
        </div>

        {/* Date Filter Toolbar */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-600 hidden md:inline">Date Filter:</span>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate && setStartDate(e.target.value)}
            className="px-2.5 py-1.5 border border-[#E2E0D9] rounded text-xs text-slate-800 bg-white focus:outline-none focus:border-[#1F3A5F]"
            title="Start Date"
          />
          <span className="text-slate-400">to</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate && setEndDate(e.target.value)}
            className="px-2.5 py-1.5 border border-[#E2E0D9] rounded text-xs text-slate-800 bg-white focus:outline-none focus:border-[#1F3A5F]"
            title="End Date"
          />
          <button
            type="button"
            onClick={onApplyDateFilter}
            className="px-3 py-1.5 bg-[#1F3A5F] hover:bg-[#162a45] text-white font-semibold rounded transition text-xs shadow-2xs"
          >
            Apply
          </button>
          {(startDate || endDate) && (
            <button
              type="button"
              onClick={onResetDateFilter}
              className="px-2.5 py-1.5 text-slate-500 hover:text-slate-800 border border-slate-300 rounded text-xs bg-white"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* 5 Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-8">
        <StatCard
          title="Total Colleges"
          value={metrics?.colleges ?? '—'}
          subtitle={`${metrics?.colleges_approved ?? 0} approved`}
        />
        <StatCard
          title="Total Students"
          value={metrics?.students ?? '—'}
          subtitle="National enrollments"
        />
        <StatCard
          title="Verified Students"
          value={metrics?.verified ?? '—'}
          valueColor="text-[#166534]"
          subtitle="Valid DigiLocker match"
        />
        <StatCard
          title="Pending Students"
          value={metrics?.pending ?? '—'}
          valueColor="text-[#B45309]"
          subtitle="Awaiting automated check"
        />
        <StatCard
          title="Rejected Students"
          value={metrics?.rejected ?? '—'}
          valueColor="text-[#B91C1C]"
          subtitle="Discrepancies identified"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Bar Chart: Students by State */}
        <div className="card-clean p-6 bg-white">
          <h3 className="font-heading text-sm font-bold text-[#1F3A5F] mb-1">
            Student Enrollments by State
          </h3>
          <p className="text-xs text-[#666666] mb-4">
            Geographic distribution across AICTE registered institutions
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartStateData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <XAxis dataKey="state" tick={{ fontSize: 11 }} angle={-15} textAnchor="end" />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 4 }} />
                <Bar dataKey="verified" name="Verified" fill="#166534" stackId="a" />
                <Bar dataKey="pending" name="Pending" fill="#D97706" stackId="a" />
                <Bar dataKey="rejected" name="Rejected" fill="#DC2626" stackId="a" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Donut Chart: Verification Status */}
        <div className="card-clean p-6 bg-white">
          <h3 className="font-heading text-sm font-bold text-[#1F3A5F] mb-1">
            National Verification Breakdown
          </h3>
          <p className="text-xs text-[#666666] mb-4">
            Proportion of verified, pending, and rejected APAAR records
          </p>
          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartStatusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {chartStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 4 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOverviewTab;

