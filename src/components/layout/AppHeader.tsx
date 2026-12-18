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

// Builds consistent styling for navigation links with an active bottom underline.
function navLinkClass(isActive: boolean): string {
  const base = 'px-2.5 py-2 text-[13px] border-b-2 transition-colors whitespace-nowrap';
  if (isActive) {
    return `${base} border-mint-tertiary text-mint-tertiary font-semibold`;
  }
  return `${base} border-transparent text-mint-secondary font-medium hover:text-mint-primary`;
}

export const AppHeader: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentUser = apiClient.getUser();
  const isOrderListActive =
    Boolean(matchPath(APP_PATHS.customerHome, location.pathname)) ||
    Boolean(matchPath(APP_PATHS.orderList, location.pathname));
  const isReturnListActive = Boolean(matchPath(APP_PATHS.returnList, location.pathname));
  const isShipperActive = Boolean(matchPath(APP_PATHS.shipperDeliveries, location.pathname));
  const showHeaderCreateOrder =
    !isOrderListActive && !matchPath(APP_PATHS.orderCreation, location.pathname);

  const handleLogout = async () => {
    await apiClient.logout();
    navigate(APP_PATHS.login, { replace: true });
  };

  const navigationBlock =
    currentUser?.role === 'Customer' ? (
      <nav aria-label="Điều hướng Customer" className="flex flex-wrap items-center gap-1">
        <Link
          to={APP_PATHS.orderList}
          data-testid={TEST_IDS.COMMON.NAV_ORDER_LIST_LINK}
          aria-current={isOrderListActive ? 'page' : undefined}
          className={navLinkClass(isOrderListActive)}
        >
          Đơn hàng
        </Link>
        <Link
          to={APP_PATHS.returnList}
          data-testid={TEST_IDS.COMMON.NAV_RETURN_LIST_LINK}
          aria-current={isReturnListActive ? 'page' : undefined}
          className={navLinkClass(isReturnListActive)}
        >
          Hoàn hàng
        </Link>
        {showHeaderCreateOrder && (
          <Link
            to={APP_PATHS.orderCreation}
            data-testid={TEST_IDS.ORDER.CREATE_BUTTON}
            className="px-2.5 py-2 text-[13px] border-b-2 border-transparent text-mint-tertiary font-semibold hover:text-mint-tertiary-hover transition-colors whitespace-nowrap"
          >
            Tạo đơn hàng
          </Link>
        )}
      </nav>
    ) : currentUser?.role === 'Shipper' ? (
      <nav aria-label="Điều hướng Shipper" className="flex flex-wrap items-center gap-1">
        <Link
          to={APP_PATHS.shipperDeliveries}
          data-testid={TEST_IDS.SHIPPER.NAV_ASSIGNED_LINK}
          aria-current={isShipperActive ? 'page' : undefined}
          className={navLinkClass(isShipperActive)}
        >
          Đơn được phân công
        </Link>
      </nav>
    ) : null;

  return (
    <header className="bg-white border-b border-neutral-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] px-4 sm:px-6 sticky top-0 z-30">
      <div className="w-full max-w-[1200px] mx-auto flex flex-wrap md:flex-nowrap items-center gap-x-3 md:gap-x-5 min-w-0">
        <Link
          to={APP_PATHS.login}
          className="order-1 py-2.5 md:py-3 hover:opacity-90 transition-opacity flex-shrink-0"
        >
          <AppLogo size="sm" showText={true} />
        </Link>

        {navigationBlock && (
          <div className="order-3 w-full border-t border-neutral-100 -mx-4 px-4 overflow-x-auto md:order-2 md:w-auto md:border-t-0 md:mx-0 md:px-0 md:overflow-visible">
            {navigationBlock}
          </div>
        )}

        <div className="order-2 ml-auto py-2 md:py-0 flex items-center gap-2 sm:gap-3 min-w-0 flex-shrink-0 md:order-3">
            {currentUser ? (
              <div className="flex items-center gap-2 sm:gap-3 sm:pl-3 sm:border-l sm:border-neutral-200 min-w-0">
                <div className="flex items-center gap-2 text-xs min-w-0">
                  <span className="hidden sm:inline-flex p-1 rounded-sm bg-neutral-100 border border-neutral-200 flex-shrink-0">
                    {renderRoleIcon(currentUser.role)}
                  </span>
                  <div className="text-left min-w-0">
                    <div
                      data-testid={TEST_IDS.COMMON.ACCOUNT_FULLNAME}
                      className="font-semibold text-mint-primary leading-tight truncate max-w-[92px] sm:max-w-[180px] lg:max-w-[240px]"
                    >
                      {currentUser.fullName}
                    </div>
                    <div className="hidden sm:flex flex-wrap items-center gap-x-2 text-[11px] text-mint-secondary">
                      <span
                        data-testid={TEST_IDS.COMMON.ACCOUNT_EMAIL}
                        className="truncate max-w-[200px] lg:max-w-[260px]"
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
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-sm border border-neutral-300 text-mint-primary bg-white hover:bg-neutral-100 transition-colors cursor-pointer whitespace-nowrap flex-shrink-0"
                  title="Đăng xuất khỏi hệ thống"
                >
                  <LogOut className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>Đăng xuất</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to={APP_PATHS.login}
                  className="px-3 py-1.5 text-xs font-semibold rounded-sm bg-mint-tertiary text-white hover:bg-mint-tertiary-hover transition-colors whitespace-nowrap"
                >
                  Đăng nhập
                </Link>
                <Link
                  to={APP_PATHS.register}
                  className="px-3 py-1.5 text-xs font-medium rounded-sm border border-neutral-300 text-mint-primary bg-white hover:bg-neutral-100 transition-colors whitespace-nowrap"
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
