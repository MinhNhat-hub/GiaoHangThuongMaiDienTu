import React from 'react';

interface AppLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
}

export const AppLogo: React.FC<AppLogoProps> = ({
  className = '',
  size = 'md',
  showText = true,
}) => {
  const dimensions = {
    sm: { height: 32, imgHeight: 'h-8', fontSize: 'text-sm', subSize: 'text-[10px]' },
    md: { height: 40, imgHeight: 'h-10', fontSize: 'text-base', subSize: 'text-xs' },
    lg: { height: 56, imgHeight: 'h-14', fontSize: 'text-xl', subSize: 'text-sm' },
    xl: { height: 72, imgHeight: 'h-18', fontSize: 'text-2xl', subSize: 'text-base' },
  }[size];

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <img
        src="/images/logo.svg"
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).src = '/images/app-logo.png';
        }}
        alt="Logo GHC - Giao Hàng TMĐT"
        className={`${dimensions.imgHeight} w-auto object-contain flex-shrink-0 block`}
      />

      {showText && (
        <div className="flex flex-col">
          <div className={`font-bold text-mint-primary tracking-tight leading-tight ${dimensions.fontSize}`}>
            Giao Hàng TMĐT
          </div>
          <div className={`text-mint-secondary font-normal leading-none mt-0.5 ${dimensions.subSize}`}>
            Quản lý Giao hàng & Vận chuyển
          </div>
        </div>
      )}
    </div>
  );
};
