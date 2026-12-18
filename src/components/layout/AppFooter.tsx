import React from 'react';

// Displays a minimal footer at the end of authenticated layouts without dead links.
export const AppFooter: React.FC = () => {
  return (
    <footer className="mt-auto border-t border-neutral-200 bg-white px-4 sm:px-6 py-3">
      <div className="w-full max-w-[1200px] mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-mint-secondary">
        <span>Hệ thống Quản lý Dịch vụ Giao hàng Thương mại điện tử</span>
        <span>SE113 · Phiên bản vận hành</span>
      </div>
    </footer>
  );
};
