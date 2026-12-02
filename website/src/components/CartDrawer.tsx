'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { X, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';

export interface CartItem {
  id: string;
  slug?: string;
  name: string;
  price: number;
  qty: number;
  meta?: string;
  variant?: string;
  imageGradient?: string;
  imageUrl?: string;
  iconName?: string;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  cart,
  onUpdateQty,
  onRemoveItem,
}: CartDrawerProps) {
  const router = useRouter();

  if (!isOpen) return null;

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryFee = subtotal >= 499 || subtotal === 0 ? 0 : 50;
  const finalTotal = subtotal + deliveryFee;

  const handleProceedToCheckout = () => {
    if (cart.length === 0) return;
    onClose();
    router.push('/checkout');
  };

  return (
    <div className="cart-drawer-overlay" onClick={onClose}>
      <div className="cart-drawer-window" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderBottom: '1px solid var(--line)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShoppingBag size={20} color="var(--green-ink)" />
            <h3 style={{ margin: 0, fontSize: '18px', color: 'var(--navy)' }}>
              Your Cart ({totalItems})
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--surface-alt)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--slate-dark)' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Cart Items List */}
        <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100% - 73px)' }}>
          {cart.length === 0 ? (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', textAlign: 'center' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--surface-alt)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--slate-light)', marginBottom: '16px' }}>
                <ShoppingBag size={32} />
              </div>
              <h4 style={{ margin: '0 0 6px', fontSize: '16px', color: 'var(--navy)' }}>Your cart is empty</h4>
              <p style={{ margin: '0 0 20px', fontSize: '13px', color: 'var(--slate)' }}>
                Explore our pre-printed catalog to add desk decor, lamps, or sacred idols.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="btn btn-lime"
                style={{ fontSize: '12px' }}
              >
                Browse Shop &rarr;
              </button>
            </div>
          ) : (
            <>
              <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>
                {cart.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '14px 0',
                      borderBottom: '1px solid var(--line)',
                      gap: '12px'
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <strong style={{ fontSize: '14px', color: 'var(--navy)', display: 'block', marginBottom: '2px' }}>
                        {item.name}
                      </strong>
                      {item.meta && (
                        <span style={{ fontSize: '11px', color: 'var(--slate)', display: 'block', marginBottom: '4px' }}>
                          {item.meta}
                        </span>
                      )}
                      <span style={{ fontSize: '13px', fontWeight: 800, color: 'var(--green-ink)' }}>
                        ₹{item.price * item.qty}
                        {item.qty > 1 && <span style={{ fontSize: '11px', color: 'var(--slate)', fontWeight: 500 }}> (₹{item.price} each)</span>}
                      </span>
                    </div>

                    {/* Quantity Controls */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--line)', borderRadius: '6px', background: 'var(--surface-alt)' }}>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, -1)}
                          style={{ padding: '4px 8px', fontSize: '14px', fontWeight: 800 }}
                        >
                          &minus;
                        </button>
                        <span style={{ padding: '0 8px', fontSize: '12px', fontWeight: 700 }}>
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, 1)}
                          style={{ padding: '4px 8px', fontSize: '14px', fontWeight: 800 }}
                        >
                          &#43;
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        style={{ color: '#EF4444', padding: '6px' }}
                        title="Remove item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer Subtotal & Full-Page Checkout Redirect */}
              <div style={{ padding: '20px 24px', background: 'var(--surface-alt)', borderTop: '1px solid var(--line)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '13px' }}>
                  <span style={{ color: 'var(--slate)' }}>Items Subtotal</span>
                  <strong style={{ color: 'var(--navy)' }}>₹{subtotal}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '14px', fontSize: '13px' }}>
                  <span style={{ color: 'var(--slate)' }}>Bangalore Delivery</span>
                  <strong style={{ color: deliveryFee === 0 ? 'var(--green-ink)' : 'var(--navy)' }}>
                    {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
                  </strong>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '18px', paddingTop: '10px', borderTop: '1px solid var(--line)', fontSize: '16px' }}>
                  <strong style={{ color: 'var(--navy)' }}>Estimated Total</strong>
                  <strong style={{ color: 'var(--navy)', fontSize: '18px' }}>₹{finalTotal}</strong>
                </div>

                <button
                  type="button"
                  onClick={handleProceedToCheckout}
                  className="btn btn-lime"
                  style={{ width: '100%', padding: '14px', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                >
                  Proceed to Billing &amp; Checkout <ArrowRight size={16} />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
