import React from 'react';
import { CheckCircle2, Clock, XCircle, AlertCircle } from 'lucide-react';

export const StatusBadge = ({ status, size = 'sm' }) => {
  if (!status) return null;

  const normalized = String(status).toUpperCase();

  const configs = {
    VERIFIED: {
      label: 'Verified',
      bg: 'bg-[#F0FDF4]',
      text: 'text-[#166534]',
      border: 'border-[#BBF7D0]',
      icon: CheckCircle2,
    },
    APPROVED: {
      label: 'Approved',
      bg: 'bg-[#F0FDF4]',
      text: 'text-[#166534]',
      border: 'border-[#BBF7D0]',
      icon: CheckCircle2,
    },
    PENDING: {
      label: 'Pending',
      bg: 'bg-[#FFFBEB]',
      text: 'text-[#B45309]',
      border: 'border-[#FDE68A]',
      icon: Clock,
    },
    PENDING_APPROVAL: {
      label: 'Pending Approval',
      bg: 'bg-[#FFFBEB]',
      text: 'text-[#B45309]',
      border: 'border-[#FDE68A]',
      icon: Clock,
    },
    REJECTED: {
      label: 'Rejected',
      bg: 'bg-[#FEF2F2]',
      text: 'text-[#B91C1C]',
      border: 'border-[#FECACA]',
      icon: XCircle,
    },
  };

  const current = configs[normalized] || {
    label: status,
    bg: 'bg-[#F3F4F6]',
    text: 'text-[#374151]',
    border: 'border-[#E5E7EB]',
    icon: AlertCircle,
  };

  const IconComponent = current.icon;

  const sizeClasses = size === 'lg' 
    ? 'px-3 py-1.5 text-sm font-semibold' 
    : 'px-2.5 py-0.5 text-xs font-medium';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border ${current.bg} ${current.text} ${current.border} ${sizeClasses}`}
    >
      <IconComponent className={size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5'} />
      {current.label}
    </span>
  );
};

export default StatusBadge;

