import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiClientError, apiClient } from '@/api/client';
import { APP_PATHS } from '@/constants/routes';
import { TEST_IDS } from '@/constants/test-ids';
import { CreateOrderPage } from '@/features/orders/CreateOrderPage';
import type { Product } from '@/types/api';

const SAMPLE_PRODUCTS: Product[] = [
  { id: 'prod_1', name: 'Tai nghe Bluetooth', sku: 'SKU-01' },
];

const EXPECTED_UNCERTAIN_MESSAGE =
  'Chưa xác nhận được kết quả. Vui lòng kiểm tra danh sách đơn trước khi đặt lại.';

async function submitValidOrderForm() {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={[APP_PATHS.orderCreation]}>
      <CreateOrderPage />
    </MemoryRouter>
  );

  await screen.findByTestId(TEST_IDS.ORDER.STEP_PRODUCT);
  await user.selectOptions(screen.getByTestId(TEST_IDS.ORDER.PRODUCT_SELECT), 'prod_1');
  await user.click(screen.getByTestId(TEST_IDS.ORDER.NEXT_STEP_BUTTON));

  await user.type(screen.getByTestId(TEST_IDS.ORDER.RECIPIENT_NAME_INPUT), 'Tran Minh');
  await user.type(screen.getByTestId(TEST_IDS.ORDER.RECIPIENT_PHONE_INPUT), '0987654321');
  await user.type(screen.getByTestId(TEST_IDS.ORDER.DELIVERY_ADDRESS_INPUT), '45 Nguyen Hue');
  await user.click(screen.getByTestId(TEST_IDS.ORDER.NEXT_STEP_BUTTON));

  await screen.findByTestId(TEST_IDS.ORDER.STEP_CONFIRM);
  await user.click(screen.getByTestId(TEST_IDS.ORDER.SUBMIT_ORDER_BUTTON));
}

describe('CreateOrderPage uncertain submission error handling', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  // SRS: FR-12
  it('shows uncertain-result guidance and order list link on NETWORK_DISCONNECTED', async () => {
    vi.spyOn(apiClient, 'getProducts').mockResolvedValue(SAMPLE_PRODUCTS);
    vi.spyOn(apiClient, 'createOrder').mockRejectedValue(
      new ApiClientError(
        'Không thể kết nối đến máy chủ. Vui lòng kiểm tra mạng.',
        'NETWORK_DISCONNECTED',
        undefined,
        0
      )
    );

    await submitValidOrderForm();

    const banner = await screen.findByTestId(TEST_IDS.COMMON.ERROR_BANNER);
    expect(banner).toBeVisible();
    expect(banner).toHaveTextContent(EXPECTED_UNCERTAIN_MESSAGE);
    const link = screen.getByRole('link', { name: /danh sách đơn/i });
    expect(link).toHaveAttribute('href', APP_PATHS.orderList);
  });

  // SRS: FR-12
  it('shows uncertain-result guidance and order list link on INVALID_RESPONSE_FORMAT', async () => {
    vi.spyOn(apiClient, 'getProducts').mockResolvedValue(SAMPLE_PRODUCTS);
    vi.spyOn(apiClient, 'createOrder').mockRejectedValue(
      new ApiClientError(
        'Dữ liệu phản hồi từ máy chủ không hợp lệ.',
        'INVALID_RESPONSE_FORMAT',
        undefined,
        201
      )
    );

    await submitValidOrderForm();

    const banner = await screen.findByTestId(TEST_IDS.COMMON.ERROR_BANNER);
    expect(banner).toBeVisible();
    expect(banner).toHaveTextContent(EXPECTED_UNCERTAIN_MESSAGE);
    const link = screen.getByRole('link', { name: /danh sách đơn/i });
    expect(link).toHaveAttribute('href', APP_PATHS.orderList);
  });

  // SRS: FR-14, 1.0.E2
  it('keeps server error message without order list link for confirmed storage failure', async () => {
    vi.spyOn(apiClient, 'getProducts').mockResolvedValue(SAMPLE_PRODUCTS);
    vi.spyOn(apiClient, 'createOrder').mockRejectedValue(
      new ApiClientError('Lỗi lưu trữ đơn hàng từ máy chủ', 'ORDER_STORAGE_FAILED', 'tr_500', 500)
    );

    await submitValidOrderForm();

    const banner = await screen.findByTestId(TEST_IDS.COMMON.ERROR_BANNER);
    expect(banner).toBeVisible();
    expect(banner).toHaveTextContent('Lỗi lưu trữ đơn hàng từ máy chủ');
    expect(banner).not.toHaveTextContent(EXPECTED_UNCERTAIN_MESSAGE);
    expect(screen.queryByRole('link', { name: /danh sách đơn/i })).toBeNull();
  });
});
