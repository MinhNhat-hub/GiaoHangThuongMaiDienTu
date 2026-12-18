import React, { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import type { UserProfile, UserRole } from '@/types/api';
import { AUTH_CHANGE_EVENT, apiClient } from '@/api/client';
import { APP_PATHS } from '@/constants/routes';
import { AppFooter } from '@/components/layout/AppFooter';
import { AppHeader } from '@/components/layout/AppHeader';
import { RealtimeNotificationBar } from '@/components/layout/RealtimeNotificationBar';
import { OfflineBanner } from '@/components/common/OfflineBanner';
import { realtimeClient, useConnectionStatus } from '@/realtime/event-client';

interface AuthSessionState {
  token: string | null;
  user: UserProfile | null;
}

// Subscribes to authentication state updates across the active window.
export function useAuthSession(): AuthSessionState {
  const [session, setSession] = useState<AuthSessionState>(() => ({
    token: apiClient.getToken(),
    user: apiClient.getUser(),
  }));

  useEffect(() => {
    const syncSession = () => {
      setSession({
        token: apiClient.getToken(),
        user: apiClient.getUser(),
      });
    };

    window.addEventListener(AUTH_CHANGE_EVENT, syncSession);
    window.addEventListener('storage', syncSession);
    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, syncSession);
      window.removeEventListener('storage', syncSession);
    };
  }, []);

  return session;
}

export const ProtectedLayout: React.FC = () => {
  const { token, user } = useAuthSession();
  const connectionStatus = useConnectionStatus();

  if (!token || !user) {
    return <Navigate to={APP_PATHS.login} replace />;
  }

  return (
    <div className="min-h-screen bg-canvas text-mint-primary flex flex-col overflow-x-hidden">
      <AppHeader />
      <OfflineBanner
        isOffline={connectionStatus.isOffline}
        isReconnecting={connectionStatus.isReconnecting}
        onReconnect={realtimeClient.reconnect}
      />
      <RealtimeNotificationBar token={token} user={user} />
      <main className="flex-1 w-full max-w-[1200px] mx-auto px-[clamp(16px,2.5vw,32px)] py-5 min-w-0">
        <Outlet />
      </main>
      <AppFooter />
    </div>
  );
};

interface RoleRouteProps {
  allowedRoles: UserRole[];
  userRole?: UserRole | null;
  redirectTo?: string;
}

export const ProtectedRoute: React.FC<{ redirectTo?: string }> = ({
  redirectTo = APP_PATHS.login,
}) => {
  const { token, user } = useAuthSession();
  if (!token || !user) {
    return <Navigate to={redirectTo} replace />;
  }
  return <Outlet />;
};

export const RoleRoute: React.FC<RoleRouteProps> = ({
  allowedRoles,
  userRole,
  redirectTo = APP_PATHS.login,
}) => {
  const { token, user } = useAuthSession();
  const effectiveRole = userRole || user?.role;

  if (!token || !effectiveRole) {
    return <Navigate to={redirectTo} replace />;
  }

  if (!allowedRoles.includes(effectiveRole)) {
    return (
      <div className="bg-card rounded-2xl border border-red-200 p-8 shadow-sm text-center space-y-2">
        <h1 className="text-xl font-bold text-red-700">Không có quyền truy cập</h1>
        <p className="text-xs text-mint-secondary">
          Tài khoản hiện tại không được phép truy cập màn hình này.
        </p>
      </div>
    );
  }

  return <Outlet />;
};
