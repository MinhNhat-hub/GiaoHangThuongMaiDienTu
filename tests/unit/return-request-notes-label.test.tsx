import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/api/client';
import { TEST_IDS } from '@/constants/test-ids';
import { ReturnRequestPage } from '@/features/returns/ReturnRequestPage';
import type { Order } from '@/types/api';

// Builds a delivered order fixture eligible for a return request.
function buildDeliveredOrder(): Order {
  const now = new Date().toISOString();
  return {
    id: 'ord_delivered_1',
    code: 'ORD-20261220-0001',
    customerId: 'cust_1',
    customerEmail: 'cust@example.com',
    recipientName: 'Le Thi Khach',
    recipientPhone: '0934567890',
    deliveryAddress: '123 Nguyen Hue',
    status: 'DELIVERED',
    createdAt: now,
    updatedAt: now,
    items: [{ productId: 'prod_1', productName: 'Ao thun', quantity: 1 }],
    history: [
      {
        id: 'hist_1',
        oldStatus: 'DELIVERING',
        newStatus: 'DELIVERED',
        changedBy: 'shp_1',
        changedAt: now,
      },
    ],
  };
}

describe('ReturnRequestPage notes label', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  // SRS: FR-32, BR-04
  it('displays the mandatory-for-other notes label and never marks notes as optional', async () => {
    vi.spyOn(apiClient, 'getOrderDetail').mockResolvedValue(buildDeliveredOrder());
    vi.spyOn(apiClient, 'listReturns').mockResolvedValue([]);

    render(
      <MemoryRouter initialEntries={['/orders/ORD-20261220-0001/return']}>
        <Routes>
          <Route path="/orders/:id/return" element={<ReturnRequestPage />} />
        </Routes>
      </MemoryRouter>
    );

    const textarea = await screen.findByTestId(TEST_IDS.RETURN.NOTES_INPUT);
    const label = screen.getByLabelText(
      'Mô tả chi tiết (bắt buộc khi chọn "Khác", tối đa 500 ký tự)'
    );
    expect(label).toBe(textarea);
    expect(screen.queryByText(/tùy chọn/i)).not.toBeInTheDocument();
  });

  // SRS: FR-32, BR-04, 5.0.E3
  it('shows a validation error when submitting reason OTHER with blank notes', async () => {
    vi.spyOn(apiClient, 'getOrderDetail').mockResolvedValue(buildDeliveredOrder());
    vi.spyOn(apiClient, 'listReturns').mockResolvedValue([]);
    const submitSpy = vi.spyOn(apiClient, 'submitReturn');

    render(
      <MemoryRouter initialEntries={['/orders/ORD-20261220-0001/return']}>
        <Routes>
          <Route path="/orders/:id/return" element={<ReturnRequestPage />} />
        </Routes>
      </MemoryRouter>
    );

    const reasonSelect = await screen.findByTestId(TEST_IDS.RETURN.REASON_SELECT);
    fireEvent.change(reasonSelect, { target: { value: 'OTHER' } });
    fireEvent.click(screen.getByTestId(TEST_IDS.RETURN.SUBMIT_BUTTON));

    expect(await screen.findByTestId(TEST_IDS.RETURN.NOTES_ERROR)).toBeVisible();
    expect(submitSpy).not.toHaveBeenCalled();
  });
});
