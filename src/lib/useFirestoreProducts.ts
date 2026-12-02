'use client';

import { useState, useEffect } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { CATALOG_PRODUCTS, Product } from '@/lib/data';

export function useFirestoreProducts(): Product[] {
  const [items, setItems] = useState<Product[]>(CATALOG_PRODUCTS);

  useEffect(() => {
    if (!db) return;
    const unsub = onSnapshot(
      collection(db, 'products'),
      (snap) => {
        if (snap.empty) return;
        const mapped: Product[] = snap.docs
          .map((d) => {
            const data = d.data() as Record<string, unknown>;
            return {
              id: d.id,
              slug: String(data.slug || d.id),
              name: String(data.name || 'Product'),
              category: (data.category as Product['category']) || 'decor',
              price: Number(data.price || 0),
              originalPrice: data.originalPrice ? Number(data.originalPrice) : undefined,
              material: String(data.material || 'PLA+'),
              dimensions: String(data.dimensions || 'Custom'),
              leadTime: String(data.leadTime || '24–48 hrs'),
              description: String(data.description || ''),
              colorGradient: String(data.colorGradient || 'linear-gradient(135deg, #0F172A 0%, #334155 100%)'),
              iconName: String(data.iconName || 'Sparkles'),
              imageUrl: typeof data.imageUrl === 'string' ? data.imageUrl : undefined,
              colors: Array.isArray(data.colors) ? (data.colors as string[]) : ['Obsidian Black'],
              inStock: data.inStock !== false,
              badge: typeof data.badge === 'string' ? data.badge : undefined,
              rating: typeof data.rating === 'number' ? data.rating : 4.9,
              reviewsCount: typeof data.reviewsCount === 'number' ? data.reviewsCount : 12,
            };
          })
          .filter((p) => p.price > 0);
        if (mapped.length > 0) setItems(mapped);
      },
      () => null
    );
    return () => unsub();
  }, []);

  return items;
}
