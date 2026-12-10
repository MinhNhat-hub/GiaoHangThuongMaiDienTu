import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Package, RotateCcw, Truck } from 'lucide-react';
import { ApiClientError, apiClient } from '@/api/client';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { CopyButton } from '@/components/common/CopyButton';
import { ErrorBanner } from '@/components/common/ErrorBanner';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { OrderStatusTimeline } from '@/components/common/OrderStatusTimeline';
import { ProductThumbnail } from '@/components/common/ProductThumbnail';
import { StatusBadge } from '@/components/common/StatusBadge';
import { MESSAGES, getMessage } from '@/constants/messages';
import { APP_PATHS, SCREEN_NAMES } from '@/constants/routes';
import { TEST_IDS } from '@/constants/test-ids';
import { realtimeClient } from '@/realtime/event-client';
import { useAuthSession } from '@/routes/guards';
import type { Order } from '@/types/api';
import { formatDateTimeVi } from '@/utils/date';
import { getOrderCode, rememberOrder } from '@/utils/order';

type DetailTab = 'details' | 'tracking';
type PendingAdminAction = 'lost' | 'returned' | null;

// Displays order items, recipient information, status timeline, and role actions.
export const OrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthSession();
  const [order, setOrder] = useState<Order | null>(null);
  const [activeTab, setActiveTab] = useState<DetailTab>('details');
  const [loading, setLoading] = useState(true);
  const [submittingAction, setSubmittingAction] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAdminAction>(null);
  const [error, setError] = useState<{ message: string; code?: string; traceId?: string } | null>(
    null
  );

  const loadOrder = useCallback(async () => {
    if (!id) {
      setError({ message: 'Không tìm thấy mã đơn hàng.' });
      setLoading(false);
      return;
    }
    setError(null);
    try {
      const data = await apiClient.getOrderDetail(id);
      rememberOrder(data);
      setOrder(data);
    } catch (err) {
      setOrder(null);
      if (err instanceof ApiClientError) {
        setError({ message: err.message, code: err.code, traceId: err.traceId });
      } else {
        setError({ message: 'Không thể tải chi tiết đơn hàng.' });
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadOrder();
  }, [loadOrder]);

  useEffect(() => {
    if (!id) {
      return;
    }

    const unsubscribeStatus = realtimeClient.subscribe('order.status_changed', (payload) => {
      setOrder((prev) => {
        if (!prev) {
          return prev;
        }
        const matchesId = prev.id === payload.orderId;
        const matchesCode = payload.orderCode ? getOrderCode(prev) === payload.orderCode : false;
        if (!matchesId && !matchesCode) {
          return prev;
        }

        const existingHistory = prev.history ?? [];
        const duplicateEntry = existingHistory.some(
          (entry) => entry.newStatus === payload.newStatus && entry.changedAt === payload.changedAt
        );
        const nextHistory = duplicateEntry
          ? existingHistory
          : [
              ...existingHistory,
              {
                oldStatus: payload.oldStatus,
                newStatus: payload.newStatus,
                changedBy: payload.changedBy ?? '',
                changedByName: payload.changedByName,
                changedByEmail: payload.changedByEmail,
                changedAt: payload.changedAt,
                notes: payload.notes,
              },
            ];

        return {
          ...prev,
          status: payload.newStatus,
          updatedAt: payload.changedAt,
          shipment: payload.shipment ?? prev.shipment,
          history: nextHistory,
        };
      });
    });

    const unsubscribeReconnect = realtimeClient.subscribe('realtime:reconnected', () => {
      void loadOrder();
    });

    return () => {
      unsubscribeStatus();
      unsubscribeReconnect();
    };
  }, [id, loadOrder]);

  const handleConfirmLost = async () => {
    if (!order || submittingAction) {
      return;
    }
    setError(null);
    setSubmittingAction(true);
    try {
      await apiClient.reportIssue(order.id, {
        issueType: 'LOST',
        notes: getMessage(MESSAGES.ISSUE.ADMIN_CONFIRMED_LOST_NOTE),
      });
      await loadOrder();
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError({ message: err.message, code: err.code, traceId: err.traceId });
      } else {
        setError({ message: 'Không thể xác nhận thất lạc cho đơn hàng.' });
      }
    } finally {
      setSubmittingAction(false);
      setPendingAction(null);
    }
  };

  const handleConfirmReturned = async () => {
    if (!order || submittingAction) {
      return;
    }
    setError(null);
    setSubmittingAction(true);
    try {
      const cachedShipmentId = order.shipment?.id?.trim();
      const shipmentId =
        cachedShipmentId || (await apiClient.getOrderDetail(order.id)).shipment?.id?.trim();
      if (!shipmentId) {
        setError({
          message: 'Đơn hàng chưa có thông tin vận đơn nên không thể xác nhận đã nhận lại hàng hoàn.',
        });
        return;
      }
      await apiClient.confirmReturnReceived(shipmentId);
      await loadOrder();
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError({ message: err.message, code: err.code, traceId: err.traceId });
      } else {
        setError({ message: 'Không thể xác nhận đã nhận lại hàng hoàn.' });
      }
    } finally {
      setSubmittingAction(false);
      setPendingAction(null);
    }
  };

  const orderCode = order ? getOrderCode(order) : id ?? '';
  const deliverySteps = [
    { key: 'PENDING_CONFIRMATION', label: 'Chờ xác nhận' },
    { key: 'WAITING_PICKUP', label: 'Chờ lấy hàng' },
    { key: 'DELIVERING', label: 'Đang giao' },
    { key: 'DELIVERED', label: 'Đã giao' },
  ] as const;
  const activeStepIndex = order
    ? order.status === 'PENDING_CONFIRMATION'
      ? 0
      : order.status === 'WAITING_PICKUP'
        ? 1
        : order.status === 'DELIVERING' || order.status === 'FAILED_DELIVERY'
          ? 2
          : 3
    : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1
            data-testid={TEST_IDS.COMMON.SCREEN_TITLE}
            className="text-lg font-bold text-mint-primary"
          >
            {SCREEN_NAMES.ORDER_DETAILS}
          </h1>
          <p className="text-xs text-mint-secondary mt-0.5">
            Theo dõi thông tin đơn hàng, vận đơn và lịch sử chuyển trạng thái.
          </p>
        </div>

        <Link
          to={
            user?.role === 'Admin'
              ? APP_PATHS.adminDashboard
              : user?.role === 'Shipper'
                ? APP_PATHS.shipperDeliveries
                : APP_PATHS.orderList
          }
          className="px-3 py-1.5 text-xs font-medium rounded border border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-100 transition-colors"
        >
          Quay lại danh sách
        </Link>
      </div>

      {error && (
        <ErrorBanner
          message={error.message}
          code={error.code}
          traceId={error.traceId}
          onDismiss={() => setError(null)}
        />
      )}

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : !order ? null : (
        <div
          data-testid={TEST_IDS.ORDER.ORDER_DETAILS_CONTAINER}
          className="bg-white rounded border border-neutral-200 p-5 space-y-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-neutral-200 pb-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  data-testid={TEST_IDS.ORDER.DETAILS_CODE}
                  className="text-base font-bold font-mono text-mint-primary"
                >
                  {orderCode}
                </span>
                <CopyButton text={orderCode} />
                <StatusBadge status={order.status} />
              </div>
              <div className="text-xs text-neutral-500 font-mono">
                Ngày tạo: {formatDateTimeVi(order.createdAt)}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {user?.role === 'Customer' && (
                <button
                  type="button"
                  data-testid={TEST_IDS.ORDER.REQUEST_RETURN_BUTTON}
                  onClick={() => navigate(APP_PATHS.returnRequest(orderCode))}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border border-neutral-300 text-neutral-800 bg-white hover:bg-neutral-100 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Yêu cầu hoàn hàng</span>
                </button>
              )}

              {user?.role === 'Admin' && order.status === 'DELIVERING' && (
                <button
                  type="button"
                  data-testid={TEST_IDS.ADMIN.CONFIRM_LOST_BUTTON}
                  disabled={submittingAction}
                  onClick={() => setPendingAction('lost')}
                  className="px-3 py-1.5 text-xs font-medium rounded border border-red-300 bg-white text-red-700 hover:bg-red-50 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  Xác nhận thất lạc
                </button>
              )}

              {user?.role === 'Admin' && order.status === 'RETURNING' && (
                <button
                  type="button"
                  data-testid={TEST_IDS.ADMIN.CONFIRM_RETURNED_BUTTON}
                  disabled={submittingAction}
                  onClick={() => setPendingAction('returned')}
                  className="px-3 py-1.5 text-xs font-semibold rounded bg-mint-tertiary text-white hover:bg-mint-tertiary-hover transition-colors disabled:opacity-50 cursor-pointer"
                >
                  Xác nhận đã nhận lại hàng hoàn
                </button>
              )}
            </div>
          </div>

          <div className="py-2 border-b border-neutral-200" aria-label="Tiến trình giao hàng">
            <div className="grid grid-cols-4">
              {deliverySteps.map((step, index) => {
                const isDone = index < activeStepIndex || (index === 3 && order.status === 'DELIVERED');
                const isCurrent = index === activeStepIndex && !isDone;
                return (
                  <div key={step.key} className="relative flex flex-col items-center text-center">
                    {index > 0 && (
                      <span
                        aria-hidden="true"
                        className={`absolute top-3 left-0 w-1/2 h-0.5 ${
                          index <= activeStepIndex ? 'bg-mint-tertiary' : 'bg-neutral-200'
                        }`}
                      />
                    )}
                    {index < deliverySteps.length - 1 && (
                      <span
                        aria-hidden="true"
                        className={`absolute top-3 right-0 w-1/2 h-0.5 ${
                          index < activeStepIndex ? 'bg-mint-tertiary' : 'bg-neutral-200'
                        }`}
                      />
                    )}
                    <span
                      className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-semibold border-2 ${
                        isDone
                          ? 'bg-mint-tertiary border-mint-tertiary text-white'
                          : isCurrent
                            ? 'bg-white border-[#0B57D0] text-[#0B57D0]'
                            : 'bg-white border-neutral-300 text-neutral-400'
                      }`}
                    >
                      {index + 1}
                    </span>
                    <span className="mt-1.5 text-[11.5px] font-medium text-neutral-800">{step.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <div className="bg-neutral-50 rounded p-3.5 border border-neutral-200 space-y-1">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
                Khách hàng đặt đơn
              </div>
              <div
                data-testid={TEST_IDS.ORDER.DETAILS_CUSTOMER}
                className="font-medium text-mint-primary text-[13px]"
              >
                {order.customerName && order.customerEmail
                  ? `${order.customerName} (${order.customerEmail})`
                  : order.customerEmail || order.customerName || order.customerId}
              </div>
            </div>

            <div className="bg-neutral-50 rounded p-3.5 border border-neutral-200 space-y-1">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
                Thông tin người nhận
              </div>
              <div className="font-semibold text-mint-primary text-[13px]">{order.recipientName}</div>
              <div className="text-xs font-mono text-neutral-600">{order.recipientPhone}</div>
              <div className="text-xs text-neutral-600 break-words">{order.deliveryAddress}</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1 border-b border-neutral-200">
            <button
              type="button"
              data-testid={TEST_IDS.ORDER.TAB_DETAILS}
              onClick={() => setActiveTab('details')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 -mb-px transition-colors cursor-pointer ${
                activeTab === 'details'
                  ? 'border-mint-tertiary text-mint-tertiary'
                  : 'border-transparent text-neutral-600 hover:text-neutral-900'
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>Chi tiết đơn hàng</span>
            </button>
            <button
              type="button"
              data-testid={TEST_IDS.ORDER.TAB_TRACKING}
              onClick={() => {
                setActiveTab('tracking');
                if (order && !order.shipment && order.status !== 'PENDING_CONFIRMATION') {
                  void loadOrder();
                }
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 -mb-px transition-colors cursor-pointer ${
                activeTab === 'tracking'
                  ? 'border-mint-tertiary text-mint-tertiary'
                  : 'border-transparent text-neutral-600 hover:text-neutral-900'
              }`}
            >
              <Truck className="w-3.5 h-3.5" />
              <span>Theo dõi vận chuyển</span>
            </button>
          </div>

          {activeTab === 'details' ? (
            <div className="space-y-5">
              <div className="space-y-2">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Sản phẩm trong đơn</h2>
                <ul className="divide-y divide-neutral-200 border border-neutral-200 rounded">
                  {order.items.map((item, idx) => (
                    <li
                      key={item.id ?? `${item.productId}-${idx}`}
                      data-testid={TEST_IDS.ORDER.DETAILS_LINE}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm bg-white"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <ProductThumbnail
                          productId={item.productId}
                          name={item.productName ?? item.productId}
                          size="sm"
                        />
                        <span className="font-medium text-mint-primary text-[13px] truncate">
                          {item.productName ?? item.productId}
                        </span>
                      </div>
                      <span className="font-mono text-xs text-neutral-600 flex-shrink-0">
                        Số lượng: {item.quantity}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <h2 className="text-sm font-bold text-mint-primary">Lịch sử trạng thái</h2>
                <OrderStatusTimeline entries={order.history} />
              </div>
            </div>
          ) : (
            <div data-testid={TEST_IDS.SHIPMENT.TIMELINE_CONTAINER} className="space-y-5">
              {order.shipment ? (
                <div className="bg-mint-neutral/40 rounded-xl p-4 border border-mint-secondary/15 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                  <div>
                    <div className="text-xs text-mint-secondary">Mã vận đơn</div>
                    <div
                      data-testid={TEST_IDS.SHIPMENT.CODE}
                      className="font-bold font-mono text-mint-primary"
                    >
                      {order.shipment.trackingNumber}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-mint-secondary">Shipper phụ trách</div>
                    <div
                      data-testid={TEST_IDS.SHIPMENT.SHIPPER}
                      className="font-medium text-mint-primary"
                    >
                      {order.shipment.shipperName && order.shipment.shipperEmail
                        ? `${order.shipment.shipperName} (${order.shipment.shipperEmail})`
                        : order.shipment.shipperEmail ||
                          order.shipment.shipperName ||
                          order.shipment.shipperId}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-mint-secondary">Thời điểm phân công</div>
                    <div
                      data-testid={TEST_IDS.SHIPMENT.CREATED_AT}
                      className="font-mono text-mint-primary"
                    >
                      {formatDateTimeVi(order.shipment.assignedAt)}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-mint-secondary bg-mint-neutral/50 rounded-lg p-3.5">
                  Đơn hàng chưa có thông tin vận đơn.
                </p>
              )}

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-mint-primary">Lộ trình trạng thái</h2>
                  {(user?.role === 'Customer' || user?.role === 'Admin') && (
                    <Link
                      to={APP_PATHS.tracking(orderCode)}
                      className="text-xs font-semibold text-mint-tertiary hover:underline"
                    >
                      Mở trang theo dõi độc lập
                    </Link>
                  )}
                </div>
                <OrderStatusTimeline entries={order.history} />
              </div>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        isOpen={pendingAction === 'lost'}
        title="Xác nhận kiện hàng thất lạc"
        message={`Xác nhận đơn hàng ${orderCode} bị thất lạc? Đơn sẽ chuyển sang "Thất lạc" và không đổi lại được.`}
        confirmLabel="Xác nhận thất lạc"
        cancelLabel="Hủy"
        variant="danger"
        isLoading={submittingAction}
        onConfirm={handleConfirmLost}
        onCancel={() => setPendingAction(null)}
      />

      <ConfirmDialog
        isOpen={pendingAction === 'returned'}
        title="Xác nhận đã nhận lại hàng hoàn"
        message={`Xác nhận đã nhận lại hàng của đơn ${orderCode}? Đơn sẽ chuyển sang "Đã hoàn về người bán" và không đổi lại được.`}
        confirmLabel="Xác nhận đã nhận lại"
        cancelLabel="Hủy"
        isLoading={submittingAction}
        onConfirm={handleConfirmReturned}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
};
