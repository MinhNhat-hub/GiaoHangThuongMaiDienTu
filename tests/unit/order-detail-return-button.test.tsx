import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/api/client';
import type { OrderStatusCode } from '@/constants/status-map';
import { TEST_IDS } from '@/constants/test-ids';
import { OrderDetailPage } from '@/features/orders/OrderDetailPage';
import type { Order } from '@/types/api';

vi.mock('@/realtime/event-client', () => ({
  realtimeClient: {
    subscribe: () => () => undefined,
  },
}));

vi.mock('@/routes/guards', () => ({
  useAuthSession: () => ({
    user: {
      id: 'cust_1',
      email: 'cust@example.com',
      fullName: 'Le Thi Khach',
      phoneNumber: '0934567890',
      role: 'Customer' as const,
    },
    token: 'tok_customer',
  }),
}));

// Builds a minimal order fixture for the given status.
function buildOrder(status: OrderStatusCode): Order {
  return {
    id: `ord_${status.toLowerCase()}`,
    code: `ORD-20261218-${status}`,
    customerId: 'cust_1',
    customerEmail: 'cust@example.com',
    recipientName: 'Le Thi Khach',
    recipientPhone: '0934567890',
    deliveryAddress: '123 Nguyen Hue',
    status,
    createdAt: '2026-12-18T00:00:00.000Z',
    updatedAt: '2026-12-18T01:00:00.000Z',
    items: [{ productId: 'prod_1', productName: 'Ao thun', quantity: 1 }],
    history: [],
  };
}

describe('OrderDetailPage return request button visibility', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  // SRS: FR-30, BR-02, 5.0.E1
  it.each<OrderStatusCode>(['RETURNED_TO_SELLER', 'DAMAGED', 'LOST'])(
    'hides return request button for terminal status %s',
    async (status) => {
      vi.spyOn(apiClient, 'getOrderDetail').mockResolvedValue(buildOrder(status));

      render(
        <MemoryRouter initialEntries={[`/orders/ORD-20261218-${status}`]}>
          <Routes>
            <Route path="/orders/:id" element={<OrderDetailPage />} />
          </Routes>
        </MemoryRouter>
      );

      await screen.findByTestId(TEST_IDS.ORDER.ORDER_DETAILS_CONTAINER);
      expect(screen.queryByTestId(TEST_IDS.ORDER.REQUEST_RETURN_BUTTON)).not.toBeInTheDocument();
    }
  );

  // SRS: 5.0.E1
  it.each<OrderStatusCode>([
    'PENDING_CONFIRMATION',
    'WAITING_PICKUP',
    'DELIVERING',
    'DELIVERED',
    'FAILED_DELIVERY',
    'RETURNING',
    'DELIVERY_FAILED' as OrderStatusCode,
  ])('keeps return request button visible for non-terminal status %s', async (status) => {
    vi.spyOn(apiClient, 'getOrderDetail').mockResolvedValue(buildOrder(status));

    render(
      <MemoryRouter initialEntries={[`/orders/ORD-20261218-${status}`]}>
        <Routes>
          <Route path="/orders/:id" element={<OrderDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    await screen.findByTestId(TEST_IDS.ORDER.ORDER_DETAILS_CONTAINER);
    expect(screen.getByTestId(TEST_IDS.ORDER.REQUEST_RETURN_BUTTON)).toBeVisible();
  });
});
