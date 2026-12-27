import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DeliveryProgressStepper } from '@/components/common/DeliveryProgressStepper';
import type { OrderStatusCode } from '@/constants/status-map';

describe('DeliveryProgressStepper', () => {
  // SRS: FR-26, CO-2
  it('renders the canonical Vietnamese label for failed delivery', () => {
    render(<DeliveryProgressStepper status="FAILED_DELIVERY" />);

    expect(screen.getByText('Giao không thành công')).toBeInTheDocument();
    expect(screen.queryByText('Giao thất bại')).not.toBeInTheDocument();
    expect(screen.queryByText('Đã giao')).not.toBeInTheDocument();
  });

  // SRS: FR-26, CO-2
  it('normalizes legacy delivery failed alias instead of showing delivered', () => {
    render(<DeliveryProgressStepper status={'DELIVERY_FAILED' as OrderStatusCode} />);

    expect(screen.getByText('Giao không thành công')).toBeInTheDocument();
    expect(screen.queryByText('Đã giao')).not.toBeInTheDocument();
  });

  // SRS: FR-26, CO-2
  it('renders delivered label for completed normal orders', () => {
    render(<DeliveryProgressStepper status="DELIVERED" />);

    expect(screen.getByText('Đã giao')).toBeInTheDocument();
  });

  // SRS: FR-26, CO-2
  it('renders terminal exception labels accurately', () => {
    const { rerender } = render(<DeliveryProgressStepper status="DAMAGED" />);
    expect(screen.getByText('Hư hỏng')).toBeInTheDocument();

    rerender(<DeliveryProgressStepper status="LOST" />);
    expect(screen.getByText('Thất lạc')).toBeInTheDocument();

    rerender(<DeliveryProgressStepper status="RETURNED_TO_SELLER" />);
    expect(screen.getByText('Đã hoàn về người bán')).toBeInTheDocument();
  });
});
