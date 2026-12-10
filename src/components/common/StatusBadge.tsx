import React from 'react';
import { getStatusMeta, type AnyStatusCode, type StatusTone } from '@/constants/status-map';
import { TEST_IDS } from '@/constants/test-ids';

interface StatusBadgeProps {
  status: AnyStatusCode;
  className?: string;
  showDot?: boolean;
}

const TONE_TEXT_CLASS: Record<StatusTone, string> = {
  default: 'text-[#555555]',
  info: 'text-[#0B57D0]',
  success: 'text-[#007A5A]',
  warning: 'text-[#C25E00]',
  danger: 'text-[#C5221F]',
};

// Renders plain typographic semantic status text without pastel boxes.
export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  className = '',
}) => {
  const meta = getStatusMeta(status);
  const toneClass = TONE_TEXT_CLASS[meta.tone] ?? TONE_TEXT_CLASS.default;

  return (
    <span
      data-testid={TEST_IDS.COMMON.STATUS_BADGE}
      data-status={meta.code}
      className={`inline-flex items-center text-[12.5px] font-semibold leading-snug whitespace-nowrap ${toneClass} ${className}`}
      title={meta.descriptionVi}
    >
      <span>{meta.labelVi}</span>
    </span>
  );
};

