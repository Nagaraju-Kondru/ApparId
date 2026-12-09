import React from 'react';

export const StatCard = ({ title, value, subtitle, icon: Icon, valueColor = 'text-[#1F3A5F]' }) => {
  return (
    <div className="bg-white border border-[#E2E0D9] rounded-[6px] p-5 shadow-xs">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-[#555555] mb-1">{title}</p>
          <p className={`text-2xl font-bold tracking-tight ${valueColor}`}>{value}</p>
        </div>
        {Icon && (
          <div className="p-2 bg-[#F6F5F1] rounded-[6px] text-[#1F3A5F]">
            <Icon className="w-5 h-5 stroke-[1.75]" />
          </div>
        )}
      </div>
      {subtitle && (
        <p className="text-xs text-[#666666] mt-2 pt-2 border-t border-[#F0EFEB]">
          {subtitle}
        </p>
      )}
    </div>
  );
};

export default StatCard;

