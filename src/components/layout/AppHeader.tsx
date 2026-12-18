import React from 'react';
import { matchPath, useLocation, useNavigate, Link } from 'react-router-dom';
import { LogOut, Shield, Truck, User } from 'lucide-react';
import { apiClient } from '@/api/client';
import { APP_PATHS } from '@/constants/routes';
import { TEST_IDS } from '@/constants/test-ids';
import { AppLogo } from '@/components/common/AppLogo';
import type { UserRole } from '@/types/api';

function renderRoleIcon(role?: UserRole): React.ReactNode {
  switch (role) {
    case 'Admin':
      return <Shield className="w-3.5 h-3.5 text-mint-primary" />;
    case 'Shipper':
      return <Truck className="w-3.5 h-3.5 text-mint-primary" />;
    default:
      return <User className="w-3.5 h-3.5 text-mint-primary" />;
  }
}

export const AppHeader: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentUser = apiClient.getUser();
  const showHeaderCreateOrder =
    !matchPath(APP_PATHS.customerHome, location.pathname) &&
    !matchPath(APP_PATHS.orderList, location.pathname) &&
    !matchPath(APP_PATHS.orderCreation, location.pathname);

  const handleLogout = async () => {
    await apiClient.logout();
    navigate(APP_PATHS.login, { replace: true });
  };

  return (
    <header className="bg-white border-b border-neutral-200 px-4 sm:px-6 min-h-14 py-2 lg:py-0 flex items-center sticky top-0 z-30">
      <div className="w-full max-w-[1200px] mx-auto flex flex-wrap lg:flex-nowrap items-center justify-between gap-x-4 gap-y-2 min-w-0">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 min-w-0 w-full lg:w-auto">
          <Link to={APP_PATHS.login} className="hover:opacity-90 transition-opacity flex-shrink-0">
            <AppLogo size="sm" showText={true} />
          </Link>

          {currentUser?.role === 'Customer' && (
            <nav aria-label="Điều hướng Customer" className="flex flex-wrap items-center gap-1 text-[13px] font-medium">
              <Link
                to={APP_PATHS.orderList}
                data-testid={TEST_IDS.COMMON.NAV_ORDER_LIST_LINK}
                className="px-3 py-1.5 rounded text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900 transition-colors"
              >
                Đơn hàng
              </Link>
              <Link
                to={APP_PATHS.returnList}
                data-testid={TEST_IDS.COMMON.NAV_RETURN_LIST_LINK}
                className="px-3 py-1.5 rounded text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900 transition-colors"
              >
                Hoàn hàng
              </Link>
              {showHeaderCreateOrder && (
                <Link
                  to={APP_PATHS.orderCreation}
                  data-testid={TEST_IDS.ORDER.CREATE_BUTTON}
                  className="px-3 py-1.5 rounded text-mint-tertiary hover:bg-neutral-100 font-semibold transition-colors"
                >
                  Tạo đơn hàng
                </Link>
              )}
            </nav>
          )}

          {currentUser?.role === 'Shipper' && (
            <nav aria-label="Điều hướng Shipper" className="flex flex-wrap items-center gap-1 text-[13px] font-medium">
              <Link
                to={APP_PATHS.shipperDeliveries}
                data-testid={TEST_IDS.SHIPPER.NAV_ASSIGNED_LINK}
                className="px-3 py-1.5 rounded text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900 transition-colors"
              >
                Đơn được phân công
              </Link>
            </nav>
          )}
        </div>

        <div className="flex items-center gap-3 w-full lg:w-auto lg:flex-shrink-0 min-w-0 border-t border-neutral-100 pt-2 lg:border-t-0 lg:pt-0">
          {currentUser ? (
            <div className="flex items-center justify-between lg:justify-start gap-3 w-full lg:w-auto lg:pl-3 lg:border-l lg:border-neutral-200 min-w-0">
              <div className="flex items-center gap-2 text-xs min-w-0 flex-1 lg:flex-initial">
                <span className="p-1 rounded bg-neutral-100 border border-neutral-200 flex-shrink-0">
                  {renderRoleIcon(currentUser.role)}
                </span>
                <div className="text-left min-w-0">
                  <div
                    data-testid={TEST_IDS.COMMON.ACCOUNT_FULLNAME}
                    className="font-semibold text-neutral-900 leading-tight break-words lg:truncate lg:max-w-[220px]"
                  >
                    {currentUser.fullName}
                  </div>
                  <div className="text-[11px] text-neutral-500 flex flex-wrap items-center gap-x-2 min-w-0">
                    <span
                      data-testid={TEST_IDS.COMMON.ACCOUNT_EMAIL}
                      className="break-all lg:truncate lg:max-w-[240px]"
                    >
                      {currentUser.email}
                    </span>
                    {currentUser.phoneNumber && (
                      <span data-testid={TEST_IDS.COMMON.ACCOUNT_PHONE} className="whitespace-nowrap">
                        {currentUser.phoneNumber}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                data-testid={TEST_IDS.AUTH.LOGOUT_BUTTON}
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border border-neutral-300 text-neutral-800 bg-white hover:bg-neutral-100 transition-colors cursor-pointer whitespace-nowrap flex-shrink-0"
                title="Đăng xuất khỏi hệ thống"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Đăng xuất</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to={APP_PATHS.login}
                className="px-3 py-1.5 text-xs font-semibold rounded bg-mint-tertiary text-white hover:bg-mint-tertiary-hover transition-colors"
              >
                Đăng nhập
              </Link>
              <Link
                to={APP_PATHS.register}
                className="px-3 py-1.5 text-xs font-medium rounded border border-neutral-300 text-neutral-800 bg-white hover:bg-neutral-100 transition-colors"
              >
                Đăng ký
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
