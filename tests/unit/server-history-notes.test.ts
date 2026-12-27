import { beforeEach, describe, expect, it } from 'vitest';
import { AppStorage } from '@/server/storage';

describe('Vietnamese labels in order status history notes', () => {
  let storage: AppStorage;

  beforeEach(() => {
    storage = new AppStorage();
  });

  // SRS: CO-2
  it('uses Vietnamese status label when shipper updates shipment status without custom notes', () => {
    const shipper = storage.findUserByEmail('shipper@store.vn');
    expect(shipper).toBeDefined();

    const updated = storage.updateShipmentStatus('shp_sum_2', 'START_DELIVERY', shipper!);
    const lastEntry = updated.history?.[updated.history.length - 1];

    expect(lastEntry?.notes).toBe('Cập nhật trạng thái sang Đang giao');
    expect(lastEntry?.notes).not.toContain('DELIVERING');
  });

  // SRS: CO-2
  it('uses Vietnamese issue type label when reporting a delivery issue', () => {
    const shipper = storage.findUserByEmail('shipper@store.vn');
    expect(shipper).toBeDefined();

    storage.reportIssue(
      'ord_3',
      { issueType: 'FAILED_DELIVERY', notes: 'Người nhận không nghe máy' },
      shipper!
    );
    const order = storage.findOrderById('ord_3');
    const lastEntry = order?.history?.[order.history.length - 1];

    expect(lastEntry?.notes).toBe('Báo cáo sự cố Giao không thành công: Người nhận không nghe máy');
    expect(lastEntry?.notes).not.toContain('FAILED_DELIVERY');
  });

  // SRS: CO-2
  it('omits trailing colon when reporting an issue without extra notes', () => {
    const shipper = storage.findUserByEmail('shipper@store.vn');
    expect(shipper).toBeDefined();

    storage.reportIssue('ord_3', { issueType: 'DAMAGED' }, shipper!);
    const order = storage.findOrderById('ord_3');
    const lastEntry = order?.history?.[order.history.length - 1];

    expect(lastEntry?.notes).toBe('Báo cáo sự cố Hàng hỏng');
  });

  // SRS: CO-2
  it('uses Vietnamese reason and target status labels when approving a return request', () => {
    const admin = storage.findUserByEmail('admin@store.vn');
    expect(admin).toBeDefined();

    const pendingReturns = storage.listReturns({ status: 'PENDING_APPROVAL' });
    const targetReturn = pendingReturns.find((item) => item.reason === 'DAMAGED_OR_DEFECTIVE');
    expect(targetReturn).toBeDefined();

    storage.reviewReturn(targetReturn!.id, { action: 'APPROVE' }, admin!);
    const order = storage.findOrderById(targetReturn!.orderId);
    const lastEntry = order?.history?.[order.history.length - 1];

    expect(lastEntry?.notes).toBe('Duyệt hoàn hàng lý do Hàng lỗi / hư hỏng, chuyển trạng thái sang Hư hỏng');
    expect(lastEntry?.notes).not.toContain('DAMAGED_OR_DEFECTIVE');
    expect(lastEntry?.notes).not.toContain('DAMAGED');
  });
});
