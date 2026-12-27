import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/api/client';
import { TEST_IDS } from '@/constants/test-ids';
import { OrderDetailPage } from '@/features/orders/OrderDetailPage';
import { ShipmentTrackingPage } from '@/features/shipments/ShipmentTrackingPage';
import type { Order } from '@/types/api';

const SAMPLE_ORDER: Order = {
  id: 'ord_125',
  code: 'DH-2026-0125',
  customerId: 'cust_1',
  customerEmail: 'customer@example.com',
  recipientName: 'Nguyen Van Nhan',
  recipientPhone: '0912345678',
  deliveryAddress: '123 Le Loi, Quan 1',
  status: 'DELIVERING',
  createdAt: '2026-12-20T08:00:00Z',
  items: [{ id: 'item_1', productId: 'prd_1', productName: 'Tai nghe', quantity: 1 }],
  shipment: {
    id: 'shp_125',
    trackingNumber: 'VD-2026-0125',
    shipperId: 'shp_1',
    shipperName: 'Nguyen Van Shipper',
    shipperEmail: 'shipper@store.vn',
    assignedAt: '2026-12-20T09:00:00Z',
    failedAttempts: 0,
  },
  history: [
    {
      id: 'h1',
      oldStatus: null,
      newStatus: 'PENDING_CONFIRMATION',
      changedBy: 'cust_1',
      changedAt: '2026-12-20T08:00:00Z',
    },
  ],
};

describe('Assigned shipper email visibility by role', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    apiClient.clearToken();
  });

  // SRS: FR-28
  it('shows only shipper name for Customer and keeps shipper email for Admin in OrderDetailPage', async () => {
    const user = userEvent.setup();
    vi.spyOn(apiClient, 'getOrderDetail').mockResolvedValue(SAMPLE_ORDER);
    apiClient.setUser({
      id: 'cust_1',
      email: 'customer@example.com',
      fullName: 'Tran Thi Khach',
      role: 'Customer',
    });

    const customerView = render(
      <MemoryRouter initialEntries={['/orders/DH-2026-0125']}>
        <Routes>
          <Route path="/orders/:id" element={<OrderDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    await screen.findByTestId(TEST_IDS.ORDER.ORDER_DETAILS_CONTAINER);
    await user.click(screen.getByTestId(TEST_IDS.ORDER.TAB_TRACKING));
    const customerShipper = await screen.findByTestId(TEST_IDS.SHIPMENT.SHIPPER);
    expect(customerShipper).toHaveTextContent('Nguyen Van Shipper');
    expect(customerShipper).not.toHaveTextContent('shipper@store.vn');
    customerView.unmount();

    apiClient.setUser({
      id: 'adm_1',
      email: 'admin@store.vn',
      fullName: 'Store Administrator',
      role: 'Admin',
    });

    render(
      <MemoryRouter initialEntries={['/orders/DH-2026-0125']}>
        <Routes>
          <Route path="/orders/:id" element={<OrderDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    await screen.findByTestId(TEST_IDS.ORDER.ORDER_DETAILS_CONTAINER);
    await user.click(screen.getByTestId(TEST_IDS.ORDER.TAB_TRACKING));
    const adminShipper = await screen.findByTestId(TEST_IDS.SHIPMENT.SHIPPER);
    expect(adminShipper).toHaveTextContent('Nguyen Van Shipper (shipper@store.vn)');
  });

  // SRS: FR-28
  it('shows only shipper name for Customer and keeps shipper email for Admin in ShipmentTrackingPage', async () => {
    vi.spyOn(apiClient, 'getOrderDetail').mockResolvedValue(SAMPLE_ORDER);
    apiClient.setUser({
      id: 'cust_1',
      email: 'customer@example.com',
      fullName: 'Tran Thi Khach',
      role: 'Customer',
    });

    const customerView = render(
      <MemoryRouter initialEntries={['/orders/DH-2026-0125/tracking']}>
        <Routes>
          <Route path="/orders/:id/tracking" element={<ShipmentTrackingPage />} />
        </Routes>
      </MemoryRouter>
    );

    const customerShipper = await screen.findByTestId(TEST_IDS.SHIPMENT.SHIPPER);
    expect(customerShipper).toHaveTextContent('Nguyen Van Shipper');
    expect(customerShipper).not.toHaveTextContent('shipper@store.vn');
    customerView.unmount();

    apiClient.setUser({
      id: 'adm_1',
      email: 'admin@store.vn',
      fullName: 'Store Administrator',
      role: 'Admin',
    });

    render(
      <MemoryRouter initialEntries={['/orders/DH-2026-0125/tracking']}>
        <Routes>
          <Route path="/orders/:id/tracking" element={<ShipmentTrackingPage />} />
        </Routes>
      </MemoryRouter>
    );

    const adminShipper = await screen.findByTestId(TEST_IDS.SHIPMENT.SHIPPER);
    expect(adminShipper).toHaveTextContent('Nguyen Van Shipper (shipper@store.vn)');
  });
});
