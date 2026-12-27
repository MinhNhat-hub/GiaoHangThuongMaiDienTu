import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/api/client';
import { APP_PATHS } from '@/constants/routes';
import { TEST_IDS } from '@/constants/test-ids';
import { OrderDetailPage } from '@/features/orders/OrderDetailPage';
import { realtimeClient } from '@/realtime/event-client';
import { useAuthSession } from '@/routes/guards';
import type { Order, UserRole } from '@/types/api';

vi.mock('@/routes/guards', () => ({
  useAuthSession: vi.fn(),
}));

const sampleOrder: Order = {
  id: 'ord_1',
  code: 'ORD-20261219-0001',
  customerId: 'cust_1',
  customerEmail: 'cust@example.com',
  recipientName: 'Le Thi Khach',
  recipientPhone: '0934567890',
  deliveryAddress: '123 Nguyen Hue',
  status: 'DELIVERING',
  createdAt: '2026-12-19T00:00:00.000Z',
  updatedAt: '2026-12-19T01:00:00.000Z',
  items: [{ productId: 'prod_1', productName: 'Ao thun', quantity: 1 }],
  history: [],
};

describe('OrderDetailPage back-to-list link test id', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  // SRS: UI-1
  it.each<Array<UserRole | string>>([
    ['Admin', APP_PATHS.adminDashboard],
    ['Shipper', APP_PATHS.shipperDeliveries],
    ['Customer', APP_PATHS.orderList],
  ])('renders order-detail-back-link pointing to the %s list route', async (role, expectedHref) => {
    vi.mocked(useAuthSession).mockReturnValue({
      user: {
        id: `usr_${role.toLowerCase()}`,
        email: `${role.toLowerCase()}@store.vn`,
        fullName: `${role} User`,
        phoneNumber: '0901234567',
        role: role as UserRole,
      },
      token: 'tok_test',
    });
    vi.spyOn(apiClient, 'getOrderDetail').mockResolvedValue(sampleOrder);
    vi.spyOn(realtimeClient, 'subscribe').mockReturnValue(() => {});

    render(
      <MemoryRouter initialEntries={['/orders/ORD-20261219-0001']}>
        <Routes>
          <Route path="/orders/:id" element={<OrderDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    const backLink = await screen.findByTestId(TEST_IDS.ORDER.BACK_TO_LIST_LINK);
    expect(backLink).toHaveAttribute('href', expectedHref);
  });
});
