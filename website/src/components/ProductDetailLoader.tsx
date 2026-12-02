'use client';

import React from 'react';
import Link from 'next/link';
import { useFirestoreProducts } from '@/lib/useFirestoreProducts';
import { ProductDetailClient } from '@/components/ProductDetailClient';

export function ProductDetailLoader({ slug }: { slug: string }) {
  const liveProducts = useFirestoreProducts();
  const product = liveProducts.find(p => p.slug === slug || p.id === slug);

  if (!product) {
    return (
      <div style={{ maxWidth: '640px', margin: '80px auto', padding: '0 24px', textAlign: 'center' }}>
        <h1 style={{ fontSize: '26px', color: 'var(--navy)' }}>Product Not Found</h1>
        <p style={{ color: 'var(--slate)', marginBottom: '20px' }}>
          This product may have been removed or moved from the catalog.
        </p>
        <Link href="/shop" className="btn btn-lime">
          Browse Catalog &rarr;
        </Link>
      </div>
    );
  }

  const relatedProducts = liveProducts.filter(p => p.id !== product.id).slice(0, 3);
  return <ProductDetailClient product={product} relatedProducts={relatedProducts} />;
}
