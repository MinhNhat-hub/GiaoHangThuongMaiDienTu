import React from 'react';
import { Clock, User } from 'lucide-react';
import { getOrderStatusMeta } from '@/constants/status-map';
import { TEST_IDS } from '@/constants/test-ids';
import type { StatusHistoryEntry } from '@/types/api';
import { formatDateTimeVi } from '@/utils/date';
import { sortStatusHistoryAsc } from '@/utils/order';

interface OrderStatusTimelineProps {
  entries?: StatusHistoryEntry[];
  className?: string;
}

// Displays an immutable, chronologically sorted timeline of order status transitions.
export const OrderStatusTimeline: React.FC<OrderStatusTimelineProps> = ({
  entries = [],
  className = '',
}) => {
  const sortedEntries = sortStatusHistoryAsc(entries);

  return (
    <div
      data-testid={TEST_IDS.ORDER.ORDER_STATUS_TIMELINE}
      className={`space-y-3 ${className}`}
    >
      {sortedEntries.length === 0 ? (
        <p className="text-xs text-mint-secondary">Chưa có lịch sử cập nhật trạng thái.</p>
      ) : (
        <ol className="relative border-l-2 border-neutral-200 ml-2 pl-5 space-y-4">
          {sortedEntries.map((entry, index) => {
            const isLatest = index === sortedEntries.length - 1;
            const oldLabel = entry.oldStatus
              ? getOrderStatusMeta(entry.oldStatus)?.labelVi ?? entry.oldStatus
              : '';
            const newMeta = getOrderStatusMeta(entry.newStatus);
            const actorText =
              entry.changedByName && entry.changedByEmail
                ? `${entry.changedByName} (${entry.changedByEmail})`
                : entry.changedByEmail || entry.changedByName || entry.changedBy;

            return (
              <li
                key={entry.id ?? `${entry.newStatus}-${entry.changedAt}-${index}`}
                data-testid={TEST_IDS.ORDER.TIMELINE_ENTRY}
                className="relative pb-3 border-b border-neutral-100 last:border-b-0 last:pb-0"
              >
                <span
                  aria-hidden="true"
                  className={`absolute top-1 rounded-full ring-4 ring-white ${
                    isLatest
                      ? '-left-[26px] w-3 h-3 bg-mint-tertiary'
                      : '-left-[25px] w-2.5 h-2.5 bg-neutral-300'
                  }`}
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div
                    className={`flex flex-wrap items-center gap-1.5 ${
                      isLatest
                        ? 'text-[14px] font-bold text-mint-primary'
                        : 'text-[13px] font-medium text-mint-secondary'
                    }`}
                  >
                    <span data-testid={TEST_IDS.ORDER.TIMELINE_ENTRY_OLD_STATUS}>{oldLabel}</span>
                    {oldLabel ? (
                      <span aria-hidden="true" className="text-neutral-400">
                        →
                      </span>
                    ) : null}
                    <span
                      data-testid={TEST_IDS.ORDER.TIMELINE_ENTRY_NEW_STATUS}
                      className={isLatest ? 'text-mint-tertiary' : 'text-mint-secondary-dark'}
                    >
                      {newMeta?.labelVi ?? entry.newStatus}
                    </span>
                    {isLatest && (
                      <span className="ml-1 px-1.5 py-0.5 text-[11px] font-semibold rounded-sm bg-mint-tertiary/10 text-mint-tertiary">
                        Mới nhất
                      </span>
                    )}
                  </div>
                  <div className="inline-flex items-center gap-1 text-xs font-mono text-neutral-500">
                    <Clock className="w-3.5 h-3.5" />
                    <span data-testid={TEST_IDS.ORDER.TIMELINE_ENTRY_TIME}>
                      {formatDateTimeVi(entry.changedAt)}
                    </span>
                  </div>
                </div>

                <div className="mt-1 flex items-center gap-1.5 text-xs text-neutral-600">
                  <User className="w-3.5 h-3.5 flex-shrink-0" />
                  <span data-testid={TEST_IDS.ORDER.TIMELINE_ENTRY_ACTOR}>{actorText}</span>
                </div>

                {entry.notes && (
                  <p className="mt-1.5 text-xs text-neutral-700 bg-neutral-50 border-l-2 border-neutral-300 px-2.5 py-1">
                    {entry.notes}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
};
