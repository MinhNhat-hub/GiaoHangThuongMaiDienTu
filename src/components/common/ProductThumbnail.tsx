import React, { useState } from 'react';
import { Package } from 'lucide-react';

const PRODUCT_IMAGE_BY_KEY: Record<string, string> = {
  prod_1: '/images/products/as-2-tshirt.jpg',
  'as-2': '/images/products/as-2-tshirt.jpg',
  prod_2: '/images/products/as-3-jeans.jpg',
  'as-3': '/images/products/as-3-jeans.jpg',
  prod_3: '/images/products/as-4-jacket.jpg',
  'as-4': '/images/products/as-4-jacket.jpg',
  prod_4: '/images/products/as-5-sneakers.jpg',
  'as-5': '/images/products/as-5-sneakers.jpg',
};

interface ProductThumbnailProps {
  productId?: string;
  sku?: string;
  name: string;
  size?: 'sm' | 'md';
}

// Resolves a product studio photo from known SKU or product ID with icon fallback.
function resolveProductImage(productId?: string, sku?: string, name?: string): string | null {
  const byId = productId ? PRODUCT_IMAGE_BY_KEY[productId.toLowerCase()] : undefined;
  if (byId) return byId;
  const bySku = sku ? PRODUCT_IMAGE_BY_KEY[sku.toLowerCase()] : undefined;
  if (bySku) return bySku;
  const normalizedName = (name || '').toLowerCase();
  if (normalizedName.includes('áo thun')) return '/images/products/as-2-tshirt.jpg';
  if (normalizedName.includes('quần jean')) return '/images/products/as-3-jeans.jpg';
  if (normalizedName.includes('áo khoác')) return '/images/products/as-4-jacket.jpg';
  if (normalizedName.includes('giày')) return '/images/products/as-5-sneakers.jpg';
  return null;
}

export const ProductThumbnail: React.FC<ProductThumbnailProps> = ({
  productId,
  sku,
  name,
  size = 'md',
}) => {
  const [failed, setFailed] = useState(false);
  const src = resolveProductImage(productId, sku, name);
  const dimClass = size === 'sm' ? 'w-9 h-9' : 'w-11 h-11';

  return (
    <div
      className={`${dimClass} rounded border border-neutral-200 bg-neutral-100 flex-shrink-0 flex items-center justify-center overflow-hidden`}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={name}
          onError={() => setFailed(true)}
          className="w-full h-full object-cover block"
        />
      ) : (
        <Package className="w-4 h-4 text-neutral-500" aria-hidden="true" />
      )}
    </div>
  );
};
