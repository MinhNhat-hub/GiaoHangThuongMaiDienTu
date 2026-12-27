import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiClientError, apiClient } from '@/api/client';
import { TEST_IDS } from '@/constants/test-ids';
import { AdminDashboardPage } from '@/features/admin/AdminDashboardPage';
import type { Order, UserProfile } from '@/types/api';

const pendingOrder: Order = {
  id: 'ord_1',
  code: 'ORD-20261218-0001',
  customerId: 'cust_1',
  customerName: 'Le Thi Khach',
  recipientName: 'Le Thi Khach',
  recipientPhone: '0934567890',
  deliveryAddress: '123 Nguyen Hue',
  status: 'PENDING_CONFIRMATION',
  items: [{ productId: 'prod_1', productName: 'Ao thun', quantity: 1 }],
  createdAt: '2026-12-18T00:00:00.000Z',
  updatedAt: '2026-12-18T00:00:00.000Z',
  history: [],
};

const shipper: UserProfile = {
  id: 'shp_1',
  email: 'shipper@store.vn',
  fullName: 'Nguyen Van Shipper',
  phoneNumber: '0912345678',
  role: 'Shipper',
};

describe('AdminDashboardPage error banner preservation', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  // SRS: 2.0.E1
  it('keeps the error banner visible after reloading orders when shipment assignment fails', async () => {
    const user = userEvent.setup();
    vi.spyOn(apiClient, 'listOrders').mockResolvedValue([pendingOrder]);
    vi.spyOn(apiClient, 'listShippers').mockResolvedValue([shipper]);
    vi.spyOn(apiClient, 'createShipment').mockRejectedValue(
      new ApiClientError('Đơn hàng không còn ở trạng thái Chờ xác nhận', 'INVALID_TRANSITION', 'trace-1')
    );

    render(
      <MemoryRouter>
        <AdminDashboardPage />
      </MemoryRouter>
    );

    const assignButton = await screen.findByTestId(TEST_IDS.ADMIN.ASSIGN_BUTTON);
    await user.click(assignButton);
    const select = await screen.findByTestId(TEST_IDS.ADMIN.SHIPPER_SELECT);
    await user.selectOptions(select, shipper.id);
    await user.click(screen.getByTestId(TEST_IDS.ADMIN.CONFIRM_ASSIGN_BUTTON));

    await waitFor(() => {
      expect(screen.getByTestId(TEST_IDS.COMMON.ERROR_BANNER)).toBeInTheDocument();
    });
    expect(screen.getByTestId(TEST_IDS.COMMON.ERROR_BANNER)).toHaveTextContent(
      'Đơn hàng không còn ở trạng thái Chờ xác nhận'
    );
  });
});
