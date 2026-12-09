import React from 'react';
import { ChevronLeft, ChevronRight, Inbox } from 'lucide-react';

export const DataTable = ({
  columns,
  data,
  isLoading,
  emptyMessage = "No records found matching your criteria.",
  pagination,
  onPageChange,
}) => {
  if (isLoading) {
    return (
      <div className="bg-white border border-[#E2E0D9] rounded-[6px] p-12 text-center">
        <div className="inline-block w-7 h-7 border-2 border-[#1F3A5F] border-t-transparent rounded-full animate-spin mb-3"></div>
        <p className="text-sm text-[#555555]">Loading records...</p>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="bg-white border border-[#E2E0D9] rounded-[6px] p-12 text-center">
        <div className="w-10 h-10 mx-auto mb-3 bg-[#F6F5F1] rounded-full flex items-center justify-center text-[#777777]">
          <Inbox className="w-5 h-5" />
        </div>
        <h4 className="text-sm font-semibold text-[#333333] mb-1">No data available</h4>
        <p className="text-sm text-[#666666]">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#E2E0D9] rounded-[6px] overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse table-clean">
          <thead>
            <tr>
              {columns.map((col, index) => (
                <th
                  key={index}
                  className={`border-b border-[#E2E0D9] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#555555] bg-[#FAFAF8] ${
                    col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'
                  }`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE8E2]">
            {data.map((row, rowIndex) => (
              <tr key={row.id || rowIndex} className="hover:bg-[#FBFBFA] transition-colors">
                {columns.map((col, colIndex) => (
                  <td
                    key={colIndex}
                    className={`px-4 py-3.5 text-sm text-[#222222] ${
                      col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'
                    }`}
                  >
                    {col.render ? col.render(row) : row[col.accessor]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pagination && pagination.count > 0 && (
        <div className="px-4 py-3 border-t border-[#E2E0D9] bg-[#FAFAF8] flex items-center justify-between">
          <p className="text-xs text-[#555555]">
            Showing <span className="font-semibold">{data.length}</span> of <span className="font-semibold">{pagination.count}</span> total records
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onPageChange && onPageChange(pagination.currentPage - 1)}
              disabled={!pagination.hasPrevious}
              className="p-1.5 rounded border border-[#E2E0D9] bg-white text-[#555555] hover:bg-[#F6F5F1] disabled:opacity-40 disabled:cursor-not-allowed"
              title="Previous page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-medium text-[#333333] px-2">
              Page {pagination.currentPage} of {pagination.totalPages}
            </span>
            <button
              onClick={() => onPageChange && onPageChange(pagination.currentPage + 1)}
              disabled={!pagination.hasNext}
              className="p-1.5 rounded border border-[#E2E0D9] bg-white text-[#555555] hover:bg-[#F6F5F1] disabled:opacity-40 disabled:cursor-not-allowed"
              title="Next page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataTable;

