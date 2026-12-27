import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/api/client';
import { OrderStatusTimeline } from '@/components/common/OrderStatusTimeline';
import { TEST_IDS } from '@/constants/test-ids';
import { OrderDetailPage } from '@/features/orders/OrderDetailPage';
import { ShipmentTrackingPage } from '@/features/shipments/ShipmentTrackingPage';
import type { Order } from '@/types/api';

const SAMPLE_ORDER: Order = {
  id: 'ord_119',
  code: 'DH-2026-0119',
  customerId: 'cust_1',
  customerEmail: 'customer@example.com',
  recipientName: 'Nguyen Van Nhan',
  recipientPhone: '0912345678',
  deliveryAddress: '123 Le Loi, Quan 1',
  status: 'DELIVERING',
  createdAt: '2026-12-20T08:00:00Z',
  items: [{ id: 'item_1', productId: 'prd_1', productName: 'Tai nghe', quantity: 1 }],
  shipment: {
    id: 'shp_119',
    trackingNumber: 'VD-2026-0119',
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
      changedByName: 'Tran Thi Khach',
      changedByEmail: 'customer@example.com',
      changedAt: '2026-12-20T08:00:00Z',
    },
    {
      id: 'h2',
      oldStatus: 'PENDING_CONFIRMATION',
      newStatus: 'WAITING_PICKUP',
      changedBy: 'adm_1',
      changedByName: 'Store Administrator',
      changedByEmail: 'admin@store.vn',
      changedAt: '2026-12-20T09:00:00Z',
    },
    {
      id: 'h3',
      oldStatus: 'WAITING_PICKUP',
      newStatus: 'DELIVERING',
      changedBy: 'shp_1',
      changedByName: 'Nguyen Van Shipper',
      changedByEmail: 'shipper@store.vn',
      changedAt: '2026-12-20T10:00:00Z',
    },
  ],
};

describe('Order status timeline actor visibility by role', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    apiClient.clearToken();
  });

  // SRS: FR-27
  it('hides actor row when hideActor is true and shows actor row by default', () => {
    const { rerender } = render(<OrderStatusTimeline entries={SAMPLE_ORDER.history} hideActor />);
    expect(screen.getAllByTestId(TEST_IDS.ORDER.TIMELINE_ENTRY)).toHaveLength(3);
    expect(screen.queryAllByTestId(TEST_IDS.ORDER.TIMELINE_ENTRY_ACTOR)).toHaveLength(0);
    expect(screen.queryByText(/admin@store\.vn/i)).toBeNull();
    expect(screen.queryByText(/shipper@store\.vn/i)).toBeNull();

    rerender(<OrderStatusTimeline entries={SAMPLE_ORDER.history} />);
    const actors = screen.getAllByTestId(TEST_IDS.ORDER.TIMELINE_ENTRY_ACTOR);
    expect(actors).toHaveLength(3);
    expect(actors[1]).toHaveTextContent('Store Administrator (admin@store.vn)');
    expect(actors[2]).toHaveTextContent('Nguyen Van Shipper (shipper@store.vn)');
  });

  // SRS: FR-27
  it('hides actor details in OrderDetailPage timeline for Customer but keeps them for Admin', async () => {
    const user = userEvent.setup();
    vi.spyOn(apiClient, 'getOrderDetail').mockResolvedValue(SAMPLE_ORDER);
    apiClient.setUser({
      id: 'cust_1',
      email: 'customer@example.com',
      fullName: 'Tran Thi Khach',
      role: 'Customer',
    });

    const customerView = render(
      <MemoryRouter initialEntries={['/orders/DH-2026-0119']}>
        <Routes>
          <Route path="/orders/:id" element={<OrderDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    await screen.findByTestId(TEST_IDS.ORDER.ORDER_DETAILS_CONTAINER);
    expect(screen.getAllByTestId(TEST_IDS.ORDER.TIMELINE_ENTRY)).toHaveLength(3);
    expect(screen.queryAllByTestId(TEST_IDS.ORDER.TIMELINE_ENTRY_ACTOR)).toHaveLength(0);

    await user.click(screen.getByTestId(TEST_IDS.ORDER.TAB_TRACKING));
    await screen.findByTestId(TEST_IDS.SHIPMENT.TIMELINE_CONTAINER);
    expect(screen.getAllByTestId(TEST_IDS.ORDER.TIMELINE_ENTRY)).toHaveLength(3);
    expect(screen.queryAllByTestId(TEST_IDS.ORDER.TIMELINE_ENTRY_ACTOR)).toHaveLength(0);
    customerView.unmount();

    apiClient.setUser({
      id: 'adm_1',
      email: 'admin@store.vn',
      fullName: 'Store Administrator',
      role: 'Admin',
    });

    render(
      <MemoryRouter initialEntries={['/orders/DH-2026-0119']}>
        <Routes>
          <Route path="/orders/:id" element={<OrderDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    await screen.findByTestId(TEST_IDS.ORDER.ORDER_DETAILS_CONTAINER);
    const actors = screen.getAllByTestId(TEST_IDS.ORDER.TIMELINE_ENTRY_ACTOR);
    expect(actors).toHaveLength(3);
    expect(actors[1]).toHaveTextContent('Store Administrator (admin@store.vn)');
  });

  // SRS: FR-27
  it('hides actor details in ShipmentTrackingPage timeline for Customer but keeps them for Admin', async () => {
    vi.spyOn(apiClient, 'getOrderDetail').mockResolvedValue(SAMPLE_ORDER);
    apiClient.setUser({
      id: 'cust_1',
      email: 'customer@example.com',
      fullName: 'Tran Thi Khach',
      role: 'Customer',
    });

    const customerView = render(
      <MemoryRouter initialEntries={['/orders/DH-2026-0119/tracking']}>
        <Routes>
          <Route path="/orders/:id/tracking" element={<ShipmentTrackingPage />} />
        </Routes>
      </MemoryRouter>
    );

    await screen.findByTestId(TEST_IDS.ORDER.ORDER_STATUS_TIMELINE);
    expect(screen.getAllByTestId(TEST_IDS.ORDER.TIMELINE_ENTRY)).toHaveLength(3);
    expect(screen.queryAllByTestId(TEST_IDS.ORDER.TIMELINE_ENTRY_ACTOR)).toHaveLength(0);
    customerView.unmount();

    apiClient.setUser({
      id: 'adm_1',
      email: 'admin@store.vn',
      fullName: 'Store Administrator',
      role: 'Admin',
    });

    render(
      <MemoryRouter initialEntries={['/orders/DH-2026-0119/tracking']}>
        <Routes>
          <Route path="/orders/:id/tracking" element={<ShipmentTrackingPage />} />
        </Routes>
      </MemoryRouter>
    );

    await screen.findByTestId(TEST_IDS.ORDER.ORDER_STATUS_TIMELINE);
    const actors = screen.getAllByTestId(TEST_IDS.ORDER.TIMELINE_ENTRY_ACTOR);
    expect(actors).toHaveLength(3);
    expect(actors[2]).toHaveTextContent('Nguyen Van Shipper (shipper@store.vn)');
  });
});
