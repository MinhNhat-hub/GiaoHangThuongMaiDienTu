import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/api/client';

describe('API client complete list query parameters', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  // SRS: FR-25, FR-29
  it('test_requests_all_orders_by_default_and_omits_all_when_pagination_is_specified', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
      new Response(JSON.stringify({ success: true, data: [], error: null, trace_id: 't1' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    await apiClient.listOrders();
    expect(String(fetchMock.mock.calls[0][0])).toContain('/orders?all=true');

    await apiClient.listOrders({ status: 'PENDING_CONFIRMATION' });
    expect(String(fetchMock.mock.calls[1][0])).toContain('all=true');
    expect(String(fetchMock.mock.calls[1][0])).toContain('status=PENDING_CONFIRMATION');

    await apiClient.listOrders({ page: 2, limit: 10 });
    expect(String(fetchMock.mock.calls[2][0])).not.toContain('all=true');
    expect(String(fetchMock.mock.calls[2][0])).toContain('page=2');
    expect(String(fetchMock.mock.calls[2][0])).toContain('limit=10');
  });

  // SRS: FR-44
  it('test_requests_all_issues_by_default_and_omits_all_when_pagination_is_specified', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
      new Response(JSON.stringify({ success: true, data: [], error: null, trace_id: 't2' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    await apiClient.listIssues();
    expect(String(fetchMock.mock.calls[0][0])).toContain('/issues?all=true');

    await apiClient.listIssues({ resolved: false });
    expect(String(fetchMock.mock.calls[1][0])).toContain('all=true');
    expect(String(fetchMock.mock.calls[1][0])).toContain('resolved=false');

    await apiClient.listIssues({ limit: 5 });
    expect(String(fetchMock.mock.calls[2][0])).not.toContain('all=true');
    expect(String(fetchMock.mock.calls[2][0])).toContain('limit=5');
  });
});
