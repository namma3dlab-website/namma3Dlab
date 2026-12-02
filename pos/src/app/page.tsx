'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  QrCode,
  Banknote,
  TrendingUp,
  MapPin,
  Search,
  LogOut,
  X
} from 'lucide-react';
import { usePOS } from '@/context/POSContext';
import { POSTransaction } from '@/lib/posData';
import { UPIPaymentModal } from '@/components/UPIPaymentModal';
import { CashPaymentModal } from '@/components/CashPaymentModal';
import { ReceiptModal } from '@/components/ReceiptModal';
import { ShiftSummaryModal } from '@/components/ShiftSummaryModal';

export default function POSTerminalPage() {
  const router = useRouter();
  const {
    products,
    cart,
    transactions,
    shift,
    firestoreConnected,
    syncError,
    addToCart,
    updateQty,
    clearCart,
    addCustomItem,
    subtotal,
    totalItemsCount,
    updateShift
  } = usePOS();

  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCustomBar, setShowCustomBar] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customPrice, setCustomPrice] = useState<number | ''>('');

  const [isUPIOpen, setIsUPIOpen] = useState(false);
  const [isCashOpen, setIsCashOpen] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState<POSTransaction | null>(null);
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [isEditingVenue, setIsEditingVenue] = useState(false);
  const [venueInput, setVenueInput] = useState(shift.stallName);
  const [mobileTab, setMobileTab] = useState<'catalog' | 'bill'>('catalog');

  const filteredProducts = products.filter(p => {
    const matchesCat = selectedCat === 'all' || p.category === selectedCat;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const totalDayRevenue = transactions.reduce((sum, tx) => sum + tx.totalAmount, 0);

  const handlePaymentSuccess = (tx: POSTransaction) => {
    setIsUPIOpen(false);
    setIsCashOpen(false);
    setActiveReceipt(tx);
    setMobileTab('catalog');
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (customPrice && Number(customPrice) > 0) {
      addCustomItem(customName.trim() || 'Custom Item', Number(customPrice));
      setCustomName('');
      setCustomPrice('');
      setShowCustomBar(false);
    }
  };

  const handleSaveVenue = (e: React.FormEvent) => {
    e.preventDefault();
    if (venueInput.trim()) {
      updateShift({ stallName: venueInput.trim() });
    }
    setIsEditingVenue(false);
  };

  const handleLogout = async () => {
    if (auth) await signOut(auth).catch(() => null);
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => null);
    router.push('/login');
    router.refresh();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100dvh', overflow: 'hidden', background: '#F1F5F9' }}>
      
      {/* Compact Employee Utility Header (No Branding) */}
      <header
        style={{
          background: '#0F172A',
          color: '#FFFFFF',
          padding: '10px 14px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '8px',
          flexShrink: 0,
          borderBottom: '1px solid #1E293B'
        }}
      >
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#E2E8F0', fontWeight: 700 }}>
            <MapPin size={13} color="var(--lime)" style={{ flexShrink: 0 }} />
            {isEditingVenue ? (
              <form onSubmit={handleSaveVenue} style={{ display: 'inline-flex', gap: '4px', flex: 1 }}>
                <input
                  type="text"
                  value={venueInput}
                  onChange={e => setVenueInput(e.target.value)}
                  className="pos-input"
                  style={{ padding: '3px 8px', fontSize: '12px', height: '26px', width: '100%', maxWidth: '180px' }}
                  autoFocus
                />
                <button type="submit" className="btn btn-lime btn-sm" style={{ padding: '2px 8px', height: '26px', fontSize: '11px' }}>
                  OK
                </button>
              </form>
            ) : (
              <span
                onClick={() => setIsEditingVenue(true)}
                style={{ cursor: 'pointer', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                title="Tap to rename counter/location"
              >
                {shift.stallName}
              </span>
            )}
          </div>
          <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>Shift: <strong style={{ color: 'var(--lime)' }}>₹{totalDayRevenue}</strong> &bull; {transactions.length} bills</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: firestoreConnected && !syncError ? '#4ADE80' : '#FBBF24' }} title={syncError || 'Firestore Live'}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: firestoreConnected && !syncError ? '#4ADE80' : '#FBBF24' }} />
              {firestoreConnected && !syncError ? 'Live' : 'Offline'}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
          <button
            type="button"
            onClick={() => setIsSummaryOpen(true)}
            className="btn btn-sm"
            style={{ background: 'rgba(255, 255, 255, 0.1)', color: '#FFFFFF', padding: '7px 10px', fontSize: '12px' }}
          >
            <TrendingUp size={14} color="var(--lime)" />
            <span>Shift</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-sm"
            title="Lock Terminal"
            style={{ background: 'rgba(255, 255, 255, 0.08)', color: '#CBD5E1', padding: '7px 9px' }}
          >
            <LogOut size={14} />
          </button>
        </div>
      </header>

      {/* Phone Tab Switcher */}
      <div
        className="pos-mobile-only"
        style={{
          background: '#1E293B',
          padding: '6px 12px',
          gap: '8px',
          flexShrink: 0
        }}
      >
        <button
          type="button"
          onClick={() => setMobileTab('catalog')}
          style={{
            flex: 1,
            padding: '10px 12px',
            borderRadius: '8px',
            border: 'none',
            fontSize: '13px',
            fontWeight: 800,
            cursor: 'pointer',
            background: mobileTab === 'catalog' ? 'var(--lime)' : 'rgba(255, 255, 255, 0.08)',
            color: mobileTab === 'catalog' ? '#0A0D14' : '#CBD5E1'
          }}
        >
          Items ({filteredProducts.length})
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('bill')}
          style={{
            flex: 1,
            padding: '10px 12px',
            borderRadius: '8px',
            border: 'none',
            fontSize: '13px',
            fontWeight: 800,
            cursor: 'pointer',
            background: mobileTab === 'bill' ? 'var(--lime)' : 'rgba(255, 255, 255, 0.08)',
            color: mobileTab === 'bill' ? '#0A0D14' : '#CBD5E1'
          }}
        >
          Bill ({totalItemsCount}) &bull; ₹{subtotal}
        </button>
      </div>

      {/* Main Workspace */}
      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        
        {/* Catalog Column */}
        <div
          className={`pos-catalog-col ${mobileTab === 'catalog' ? 'active-mobile-col' : ''}`}
          style={{
            flex: '1 1 62%',
            display: 'flex',
            flexDirection: 'column',
            borderRight: '1px solid var(--line)',
            background: '#F8FAFC',
            minWidth: 0
          }}
        >
          {/* Search + Custom Item Toggle + Category Chips */}
          <div style={{ padding: '10px 12px', background: '#FFFFFF', borderBottom: '1px solid var(--line)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <div style={{ position: 'relative', flex: 1 }}>
                <Search size={15} color="var(--slate)" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="text"
                  placeholder="Search item..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="pos-input"
                  style={{ width: '100%', paddingLeft: '32px', fontSize: '13px', height: '38px' }}
                />
              </div>
              <button
                type="button"
                onClick={() => setShowCustomBar(v => !v)}
                className={showCustomBar ? 'btn btn-dark btn-sm' : 'btn btn-light btn-sm'}
                style={{ height: '38px', padding: '0 12px', fontSize: '12px' }}
              >
                {showCustomBar ? <X size={14} /> : <Plus size={14} />}
                <span>Custom ₹</span>
              </button>
            </div>

            {showCustomBar && (
              <form
                onSubmit={handleAddCustom}
                style={{ display: 'flex', gap: '6px', paddingTop: '4px' }}
              >
                <input
                  type="text"
                  placeholder="Item label (optional)"
                  value={customName}
                  onChange={e => setCustomName(e.target.value)}
                  className="pos-input"
                  style={{ flex: 1, fontSize: '13px', height: '38px' }}
                />
                <input
                  type="number"
                  inputMode="numeric"
                  placeholder="₹ Price"
                  value={customPrice}
                  onChange={e => setCustomPrice(e.target.value === '' ? '' : Number(e.target.value))}
                  className="pos-input"
                  style={{ width: '92px', fontSize: '13px', height: '38px', fontWeight: 800 }}
                  required
                />
                <button type="submit" className="btn btn-lime btn-sm" style={{ height: '38px', padding: '0 14px' }}>
                  Add
                </button>
              </form>
            )}

            <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '2px' }}>
              {[
                { id: 'all', label: 'All' },
                { id: 'edc', label: '₹99 Keychains' },
                { id: 'tech', label: 'Desk' },
                { id: 'decor', label: 'Decor' },
                { id: 'sacred', label: 'Idols' }
              ].map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCat(cat.id)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '999px',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    border: selectedCat === cat.id ? '1px solid var(--navy)' : '1px solid var(--line)',
                    background: selectedCat === cat.id ? 'var(--navy)' : '#FFFFFF',
                    color: selectedCat === cat.id ? '#FFFFFF' : 'var(--slate-dark)'
                  }}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Phone-Friendly Item Grid */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(148px, 1fr))', gap: '10px' }}>
              {filteredProducts.map(product => {
                const inCart = cart.find(ci => ci.id === product.id);
                return (
                  <div
                    key={product.id}
                    onClick={() => addToCart(product)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') addToCart(product); }}
                    style={{
                      background: '#FFFFFF',
                      border: inCart ? '2px solid var(--lime-dark)' : '1px solid var(--line)',
                      borderRadius: '12px',
                      padding: '10px',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '8px',
                      position: 'relative',
                      minHeight: '104px',
                      boxShadow: '0 1px 4px rgba(10, 13, 20, 0.04)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '6px' }}>
                      <strong style={{ fontSize: '13px', color: 'var(--navy)', lineHeight: 1.25 }}>
                        {product.name}
                      </strong>
                      {inCart && (
                        <span
                          style={{
                            background: 'var(--lime)',
                            color: '#0A0D14',
                            fontWeight: 900,
                            fontSize: '12px',
                            minWidth: '24px',
                            height: '24px',
                            padding: '0 6px',
                            borderRadius: '999px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}
                        >
                          {inCart.qty}
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                      <div>
                        <strong style={{ fontSize: '16px', color: 'var(--navy)' }}>₹{product.price}</strong>
                        <span style={{ display: 'block', fontSize: '10px', color: 'var(--slate)' }}>
                          {product.stockQty} left
                        </span>
                      </div>

                      {inCart ? (
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            updateQty(product.id, -1);
                          }}
                          aria-label={`Remove one ${product.name}`}
                          style={{
                            width: '34px',
                            height: '34px',
                            borderRadius: '8px',
                            border: '1px solid var(--line)',
                            background: '#F8FAFC',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer'
                          }}
                        >
                          <Minus size={15} color="var(--navy)" />
                        </button>
                      ) : (
                        <span
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '8px',
                            background: '#F1F5F9',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'var(--navy)'
                          }}
                        >
                          <Plus size={15} />
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sticky Mobile Bottom Checkout Bar */}
          {cart.length > 0 && (
            <div className="pos-mobile-only" style={{ padding: '10px 12px', background: '#FFFFFF', borderTop: '1px solid var(--line)', flexShrink: 0 }}>
              <button
                type="button"
                onClick={() => setMobileTab('bill')}
                className="btn btn-lime"
                style={{ width: '100%', padding: '14px 16px', fontSize: '15px', fontWeight: 800, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <span>{totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'}</span>
                <span>Bill ₹{subtotal} &rarr;</span>
              </button>
            </div>
          )}
        </div>

        {/* Active Bill Column */}
        <div
          className={`pos-bill-col ${mobileTab === 'bill' ? 'active-mobile-col' : ''}`}
          style={{ flex: '0 0 38%', display: 'flex', flexDirection: 'column', background: '#FFFFFF', minWidth: '320px' }}
        >
          {/* Bill Header */}
          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <strong style={{ fontSize: '15px', color: 'var(--navy)', display: 'block' }}>
                Bill #{String(transactions.length + 1).padStart(3, '0')}
              </strong>
              <span style={{ fontSize: '11px', color: 'var(--slate)' }}>
                {totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'}
              </span>
            </div>

            {cart.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '8px', padding: '6px 10px', color: '#DC2626', fontSize: '12px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                <Trash2 size={13} /> Clear
              </button>
            )}
          </div>

          {/* Cart Items */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px' }}>
            {cart.length === 0 ? (
              <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--slate-light)', textAlign: 'center', padding: '20px' }}>
                <ShoppingBag size={38} strokeWidth={1.5} style={{ marginBottom: '10px' }} />
                <strong style={{ fontSize: '14px', color: 'var(--navy)' }}>No Items Added</strong>
                <p style={{ fontSize: '12px', color: 'var(--slate)', margin: '4px 0 12px' }}>
                  Tap items from the catalog to start billing.
                </p>
                <button
                  type="button"
                  onClick={() => setMobileTab('catalog')}
                  className="btn btn-dark btn-sm pos-mobile-only"
                >
                  Browse Items
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {cart.map(item => (
                  <div
                    key={item.id}
                    style={{
                      borderBottom: '1px solid var(--line)',
                      paddingBottom: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px'
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <strong style={{ fontSize: '13.5px', color: 'var(--navy)', display: 'block', lineHeight: 1.25 }}>
                        {item.name}
                      </strong>
                      <span style={{ fontSize: '12px', color: 'var(--slate)' }}>
                        ₹{item.price} each
                      </span>
                    </div>

                    {/* Thumb-Friendly Stepper */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--line)', borderRadius: '8px', background: '#F8FAFC' }}>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, -1)}
                          style={{ width: '38px', height: '38px', border: 'none', background: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--navy)' }}
                        >
                          <Minus size={15} />
                        </button>
                        <span style={{ minWidth: '28px', textAlign: 'center', fontSize: '14px', fontWeight: 800 }}>
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, 1)}
                          style={{ width: '38px', height: '38px', border: 'none', background: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--navy)' }}
                        >
                          <Plus size={15} />
                        </button>
                      </div>

                      <strong style={{ fontSize: '15px', color: 'var(--navy)', minWidth: '52px', textAlign: 'right' }}>
                        ₹{item.price * item.qty}
                      </strong>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Bottom Payment Actions */}
          <div style={{ padding: '14px 16px', borderTop: '2px solid var(--line)', background: '#F8FAFC', flexShrink: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '12px' }}>
              <span style={{ fontSize: '12px', fontWeight: 800, color: 'var(--slate)', textTransform: 'uppercase' }}>
                Total Payable
              </span>
              <strong style={{ fontSize: '30px', fontWeight: 900, color: 'var(--navy)', letterSpacing: '-0.02em' }}>
                ₹{subtotal}
              </strong>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <button
                type="button"
                disabled={cart.length === 0}
                onClick={() => setIsUPIOpen(true)}
                className="btn btn-lime"
                style={{
                  padding: '15px 12px',
                  fontSize: '15px',
                  fontWeight: 800,
                  borderRadius: '12px',
                  opacity: cart.length === 0 ? 0.4 : 1,
                  cursor: cart.length === 0 ? 'not-allowed' : 'pointer'
                }}
              >
                <QrCode size={18} />
                UPI
              </button>

              <button
                type="button"
                disabled={cart.length === 0}
                onClick={() => setIsCashOpen(true)}
                className="btn btn-dark"
                style={{
                  padding: '15px 12px',
                  fontSize: '15px',
                  fontWeight: 800,
                  borderRadius: '12px',
                  opacity: cart.length === 0 ? 0.4 : 1,
                  cursor: cart.length === 0 ? 'not-allowed' : 'pointer'
                }}
              >
                <Banknote size={18} color="var(--lime)" />
                Cash
              </button>
            </div>
          </div>
        </div>
      </div>

      {isUPIOpen && (
        <UPIPaymentModal
          amount={subtotal}
          onSuccess={handlePaymentSuccess}
          onClose={() => setIsUPIOpen(false)}
        />
      )}

      {isCashOpen && (
        <CashPaymentModal
          amount={subtotal}
          onSuccess={handlePaymentSuccess}
          onClose={() => setIsCashOpen(false)}
        />
      )}

      {activeReceipt && (
        <ReceiptModal
          transaction={activeReceipt}
          onNextCustomer={() => setActiveReceipt(null)}
        />
      )}

      {isSummaryOpen && (
        <ShiftSummaryModal onClose={() => setIsSummaryOpen(false)} />
      )}
    </div>
  );
}
