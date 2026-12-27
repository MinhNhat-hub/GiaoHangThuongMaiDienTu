import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/api/client';
import { TEST_IDS } from '@/constants/test-ids';
import { CreateOrderPage } from '@/features/orders/CreateOrderPage';
import { validateOrderLines } from '@/utils/validation';

const SAMPLE_PRODUCTS = [
  { id: 'prod_1', sku: 'SKU-01', name: 'Tai nghe Bluetooth', price: 350000 },
  { id: 'prod_2', sku: 'SKU-02', name: 'Bàn phím cơ', price: 1200000 },
  { id: 'prod_3', sku: 'SKU-03', name: 'Chuột không dây', price: 450000 },
];

describe('Order duplicate product line validation and UI highlighting', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  // SRS: FR-1
  it('test_reports_exact_duplicate_line_numbers_for_two_matching_lines', () => {
    const result = validateOrderLines([
      { productId: 'prod_1', quantity: '1' },
      { productId: 'prod_1', quantity: '2' },
    ]);

    expect(result.productError).toContain('1, 2');
    expect(result.duplicateLineIndices).toEqual([0, 1]);
    expect(result.duplicateLineErrors).toEqual({
      0: 'Trùng sản phẩm với dòng 2.',
      1: 'Trùng sản phẩm với dòng 1.',
    });
  });

  // SRS: FR-1
  it('test_reports_all_groups_when_multiple_products_or_three_lines_are_duplicated', () => {
    const multiGroup = validateOrderLines([
      { productId: ' prod_1 ', quantity: '1' },
      { productId: 'prod_2', quantity: '1' },
      { productId: 'prod_1', quantity: '2' },
      { productId: 'prod_2', quantity: '3' },
    ]);

    expect(multiGroup.productError).toContain('1, 3');
    expect(multiGroup.productError).toContain('2, 4');
    expect(multiGroup.duplicateLineIndices).toEqual([0, 1, 2, 3]);
    expect(multiGroup.duplicateLineErrors).toEqual({
      0: 'Trùng sản phẩm với dòng 3.',
      1: 'Trùng sản phẩm với dòng 4.',
      2: 'Trùng sản phẩm với dòng 1.',
      3: 'Trùng sản phẩm với dòng 2.',
    });

    const tripleDuplicate = validateOrderLines([
      { productId: 'prod_1', quantity: '1' },
      { productId: 'prod_2', quantity: '1' },
      { productId: 'prod_1', quantity: '2' },
      { productId: 'prod_1', quantity: '3' },
    ]);

    expect(tripleDuplicate.productError).toContain('1, 3, 4');
    expect(tripleDuplicate.duplicateLineIndices).toEqual([0, 2, 3]);
    expect(tripleDuplicate.duplicateLineErrors).toEqual({
      0: 'Trùng sản phẩm với dòng 3, 4.',
      2: 'Trùng sản phẩm với dòng 1, 4.',
      3: 'Trùng sản phẩm với dòng 1, 3.',
    });
  });

  // SRS: FR-1, FR-6
  it('test_preserves_duplicate_line_markers_when_another_line_has_missing_product', () => {
    const result = validateOrderLines([
      { productId: 'prod_1', quantity: '1' },
      { productId: 'prod_1', quantity: '1' },
      { productId: '   ', quantity: '1' },
    ]);

    expect(result.productError).toContain('Vui lòng chọn sản phẩm');
    expect(result.productError).toContain('dòng 1, 2');
    expect(result.duplicateLineIndices).toEqual([0, 1]);
    expect(result.duplicateLineErrors).toEqual({
      0: 'Trùng sản phẩm với dòng 2.',
      1: 'Trùng sản phẩm với dòng 1.',
    });
  });

  // SRS: FR-1
  it('test_returns_empty_error_object_when_all_lines_are_unique_and_valid', () => {
    const result = validateOrderLines([
      { productId: 'prod_1', quantity: '1' },
      { productId: 'prod_2', quantity: '2' },
    ]);

    expect(result).toEqual({});
  });

  // SRS: FR-1, FR-2, FR-6, FR-7
  it('test_omits_duplicate_metadata_on_missing_only_and_keeps_quantity_error_on_combined_invalid_input', () => {
    const missingOnly = validateOrderLines([
      { productId: '', quantity: '1' },
      { productId: 'prod_1', quantity: '1' },
    ]);

    expect(missingOnly.productError).toBe('Vui lòng chọn sản phẩm cho tất cả các dòng.');
    expect(missingOnly.duplicateLineIndices).toBeUndefined();
    expect(missingOnly.duplicateLineErrors).toBeUndefined();

    const duplicateWithBadQty = validateOrderLines([
      { productId: 'prod_1', quantity: '1' },
      { productId: 'prod_1', quantity: '1.5' },
    ]);

    expect(duplicateWithBadQty.quantityError).toBeDefined();
    expect(duplicateWithBadQty.duplicateLineIndices).toEqual([0, 1]);
    expect(duplicateWithBadQty.duplicateLineErrors).toEqual({
      0: 'Trùng sản phẩm với dòng 2.',
      1: 'Trùng sản phẩm với dòng 1.',
    });
  });

  // SRS: FR-1
  it('test_highlights_only_duplicate_rows_and_clears_markers_after_removing_a_duplicate_row', async () => {
    const user = userEvent.setup();
    vi.spyOn(apiClient, 'getProducts').mockResolvedValue(SAMPLE_PRODUCTS);

    render(
      <MemoryRouter initialEntries={['/orders/new']}>
        <CreateOrderPage />
      </MemoryRouter>
    );

    await screen.findByTestId(TEST_IDS.ORDER.STEP_PRODUCT);
    await user.click(screen.getByTestId(TEST_IDS.ORDER.ADD_LINE_BUTTON));
    await user.click(screen.getByTestId(TEST_IDS.ORDER.ADD_LINE_BUTTON));

    const selects = screen.getAllByTestId(TEST_IDS.ORDER.PRODUCT_SELECT);
    await user.selectOptions(selects[0], 'prod_1');
    await user.selectOptions(selects[1], 'prod_2');
    await user.selectOptions(selects[2], 'prod_1');
    await user.click(screen.getByTestId(TEST_IDS.ORDER.NEXT_STEP_BUTTON));

    expect(screen.getByTestId(TEST_IDS.ORDER.PRODUCT_ERROR)).toHaveTextContent('1, 3');
    expect(selects[0]).toHaveAttribute('aria-invalid', 'true');
    expect(selects[1]).toHaveAttribute('aria-invalid', 'false');
    expect(selects[2]).toHaveAttribute('aria-invalid', 'true');

    await user.click(screen.getByRole('button', { name: 'Xóa dòng sản phẩm 3' }));
    expect(screen.queryByTestId(TEST_IDS.ORDER.PRODUCT_ERROR)).not.toBeInTheDocument();
    const remainingSelects = screen.getAllByTestId(TEST_IDS.ORDER.PRODUCT_SELECT);
    expect(remainingSelects[0]).toHaveAttribute('aria-invalid', 'false');
    expect(remainingSelects[1]).toHaveAttribute('aria-invalid', 'false');
  });

  // SRS: FR-1
  it('test_marks_duplicate_product_rows_and_clears_markers_after_changing_selection', async () => {
    const user = userEvent.setup();
    vi.spyOn(apiClient, 'getProducts').mockResolvedValue(SAMPLE_PRODUCTS);

    render(
      <MemoryRouter initialEntries={['/orders/new']}>
        <CreateOrderPage />
      </MemoryRouter>
    );

    await screen.findByTestId(TEST_IDS.ORDER.STEP_PRODUCT);
    await user.click(screen.getByTestId(TEST_IDS.ORDER.ADD_LINE_BUTTON));

    const selects = screen.getAllByTestId(TEST_IDS.ORDER.PRODUCT_SELECT);
    await user.selectOptions(selects[0], 'prod_1');
    await user.selectOptions(selects[1], 'prod_1');
    await user.click(screen.getByTestId(TEST_IDS.ORDER.NEXT_STEP_BUTTON));

    expect(screen.getByTestId(TEST_IDS.ORDER.PRODUCT_ERROR)).toHaveTextContent('1, 2');
    expect(selects[0]).toHaveAttribute('aria-invalid', 'true');
    expect(selects[1]).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Trùng sản phẩm với dòng 2.')).toBeVisible();
    expect(screen.getByText('Trùng sản phẩm với dòng 1.')).toBeVisible();

    await user.selectOptions(selects[1], 'prod_2');
    expect(selects[0]).toHaveAttribute('aria-invalid', 'false');
    expect(selects[1]).toHaveAttribute('aria-invalid', 'false');
    expect(screen.queryByText('Trùng sản phẩm với dòng 2.')).not.toBeInTheDocument();
  });
});
