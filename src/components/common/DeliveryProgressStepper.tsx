import React from 'react';
import {
  getOrderStatusMeta,
  normalizeOrderStatus,
  type OrderStatusCode,
} from '@/constants/status-map';

interface DeliveryProgressStepperProps {
  status: OrderStatusCode;
}

const EXCEPTION_DANGER_MAP: Partial<Record<OrderStatusCode, boolean>> = {
  FAILED_DELIVERY: false,
  RETURNING: false,
  RETURNED_TO_SELLER: false,
  DAMAGED: true,
  LOST: true,
};

// Displays a 4-stage horizontal delivery progress bar handling normal and exception states.
export const DeliveryProgressStepper: React.FC<DeliveryProgressStepperProps> = ({ status }) => {
  const normalizedStatus = normalizeOrderStatus(status);
  const isException = Object.prototype.hasOwnProperty.call(EXCEPTION_DANGER_MAP, normalizedStatus);
  const exceptionInfo = isException
    ? {
        label: getOrderStatusMeta(normalizedStatus).labelVi,
        isDanger: Boolean(EXCEPTION_DANGER_MAP[normalizedStatus]),
      }
    : undefined;
  const steps = [
    { key: 'PENDING_CONFIRMATION', label: getOrderStatusMeta('PENDING_CONFIRMATION').labelVi },
    { key: 'WAITING_PICKUP', label: getOrderStatusMeta('WAITING_PICKUP').labelVi },
    { key: 'DELIVERING', label: getOrderStatusMeta('DELIVERING').labelVi },
    { key: 'FINAL', label: exceptionInfo ? exceptionInfo.label : getOrderStatusMeta('DELIVERED').labelVi },
  ];

  const activeStepIndex =
    normalizedStatus === 'PENDING_CONFIRMATION'
      ? 0
      : normalizedStatus === 'WAITING_PICKUP'
        ? 1
        : normalizedStatus === 'DELIVERING' || normalizedStatus === 'FAILED_DELIVERY'
          ? 2
          : 3;

  return (
    <div className="py-2 border-b border-neutral-200" aria-label="Tiến trình giao hàng">
      <div className="grid grid-cols-4">
        {steps.map((step, index) => {
          const isFinalException = Boolean(exceptionInfo) && index === 3;
          const isDone =
            !isFinalException &&
            (index < activeStepIndex || (index === 3 && normalizedStatus === 'DELIVERED'));
          const isCurrent = index === activeStepIndex && !isDone;
          const isExceptionTerminal =
            isFinalException &&
            (normalizedStatus === 'RETURNED_TO_SELLER' ||
              normalizedStatus === 'DAMAGED' ||
              normalizedStatus === 'LOST' ||
              normalizedStatus === 'RETURNING');

          const circleClass = isExceptionTerminal
            ? exceptionInfo?.isDanger
              ? 'bg-[#C5221F] border-[#C5221F] text-white'
              : 'bg-[#C25E00] border-[#C25E00] text-white'
            : isDone
              ? 'bg-mint-tertiary border-mint-tertiary text-white'
              : isCurrent
                ? normalizedStatus === 'FAILED_DELIVERY'
                  ? 'bg-white border-[#C25E00] text-[#C25E00]'
                  : 'bg-white border-[#0B57D0] text-[#0B57D0]'
                : 'bg-white border-neutral-300 text-neutral-400';

          const leftBarActive = index <= activeStepIndex;
          const rightBarActive = index < activeStepIndex;
          const barColor = exceptionInfo && index >= 2 ? 'bg-[#C25E00]/70' : 'bg-mint-tertiary';

          return (
            <div key={step.key} className="relative flex flex-col items-center text-center">
              {index > 0 && (
                <span
                  aria-hidden="true"
                  className={`absolute top-3 left-0 w-1/2 h-0.5 ${
                    leftBarActive ? barColor : 'bg-neutral-200'
                  }`}
                />
              )}
              {index < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`absolute top-3 right-0 w-1/2 h-0.5 ${
                    rightBarActive ? barColor : 'bg-neutral-200'
                  }`}
                />
              )}
              <span
                className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-semibold border-2 ${circleClass}`}
              >
                {index + 1}
              </span>
              <span className="mt-1.5 text-[11.5px] font-medium text-neutral-800">{step.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
