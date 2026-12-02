'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Search, Plus, Bell, ShieldCheck, Menu, AlertTriangle, RefreshCw } from 'lucide-react';
import { useAdminData } from '@/context/AdminDataContext';
import { AddProductModal } from './AddProductModal';

interface AdminHeaderProps {
  onToggleSidebar?: () => void;
}

export function AdminHeader({ onToggleSidebar }: AdminHeaderProps) {
  const {
    orders,
    enquiries,
    firestoreConnected,
    syncError,
    firebaseUserEmail,
    emailVerified,
    refreshAuth,
    resendVerification,
  } = useAdminData();
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);

  const pendingOrders = orders.filter(o => o.orderStatus === 'Pending' || o.orderStatus === 'Slicing').length;
  const newEnquiries = enquiries.filter(e => e.status === 'New Quote').length;
  const totalAlerts = pendingOrders + newEnquiries;

  return (
    <>
      <header className="admin-header">
        {/* Left: Mobile Menu Toggle + Quick Search */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, maxWidth: '480px' }}>
          {onToggleSidebar && (
            <button
              type="button"
              onClick={onToggleSidebar}
              className="admin-hamburger-btn"
              aria-label="Open navigation menu"
              style={{
                background: 'var(--surface-alt)',
                border: '1px solid var(--line)',
                borderRadius: '8px',
                color: 'var(--navy)',
                padding: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <Menu size={18} />
            </button>
          )}

          <div style={{ position: 'relative', width: '100%' }}>
            <Search
              size={15}
              color="var(--slate-light)"
              style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="text"
              placeholder="Search products, orders, STL files..."
              className="form-input"
              style={{ width: '100%', paddingLeft: '36px', fontSize: '13px', borderRadius: '10px', height: '38px' }}
            />
          </div>
        </div>

        {/* Right: Sync Status, Actions & Admin Profile */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Live Firestore Sync Indicator */}
          {firestoreConnected && !syncError && firebaseUserEmail && emailVerified ? (
            <span
              className="hide-on-mobile"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 10px',
                borderRadius: '999px',
                background: '#ECFDF3',
                color: '#065F46',
                fontSize: '11.5px',
                fontWeight: 700,
              }}
            >
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#10B981' }} />
              Live DB Synced
            </span>
          ) : (
            <Link
              href="/login"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 10px',
                borderRadius: '999px',
                background: '#FEF3C7',
                color: '#92400E',
                fontSize: '11.5px',
                fontWeight: 700,
                textDecoration: 'none',
              }}
              title={syncError || 'Sign in with Firebase Auth to enable live writes'}
            >
              <AlertTriangle size={13} />
              <span>{!firebaseUserEmail ? 'Sign in for DB Sync' : !emailVerified ? 'Verify Email' : 'DB Sync Issue'}</span>
            </Link>
          )}
          
          {/* Quick Add Product Button */}
          <button
            type="button"
            onClick={() => setIsAddProductOpen(true)}
            className="btn btn-lime"
            style={{ fontSize: '12.5px', padding: '8px 14px', whiteSpace: 'nowrap' }}
          >
            <Plus size={15} />
            <span className="hide-on-mobile">Add New Product</span>
            <span className="show-on-mobile-inline">Add</span>
          </button>

          {/* Notifications Indicator */}
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              border: '1px solid var(--line)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--slate-dark)',
              position: 'relative',
              cursor: 'pointer',
              flexShrink: 0
            }}
            title={`${totalAlerts} pending tasks`}
          >
            <Bell size={17} />
            {totalAlerts > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '6px',
                  right: '6px',
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  background: '#EF4444',
                  boxShadow: '0 0 6px #EF4444'
                }}
              />
            )}
          </div>

          {/* Profile Badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingLeft: '6px', borderLeft: '1px solid var(--line)' }}>
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                background: 'var(--navy)',
                color: 'var(--lime)',
                fontWeight: 800,
                fontSize: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              AK
            </div>
            <div className="hide-on-mobile">
              <strong style={{ fontSize: '12.5px', color: 'var(--navy)', display: 'block', lineHeight: 1.2 }}>
                Akshay Kumar
              </strong>
              <span style={{ fontSize: '10px', color: 'var(--slate)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                <ShieldCheck size={11} color="var(--green-ink)" /> Admin
              </span>
            </div>
          </div>

        </div>
      </header>

      {/* Live Auth / Sync Diagnostic Banner if needed */}
      {((firebaseUserEmail && !emailVerified) || syncError) && (
        <div
          style={{
            background: '#FFFBEB',
            borderBottom: '1px solid #FDE68A',
            padding: '10px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '10px',
            fontSize: '12.5px',
            color: '#92400E',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertTriangle size={15} />
            {firebaseUserEmail && !emailVerified ? (
              <span>
                <strong>Email verification required:</strong> Check <code>{firebaseUserEmail}</code> for the Firebase verification link so Firestore writes are authorized.
              </span>
            ) : (
              <span>
                <strong>Firestore Sync Notice:</strong> {syncError}
              </span>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {firebaseUserEmail && !emailVerified && (
              <>
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await resendVerification();
                    if (ok) setVerificationSent(true);
                  }}
                  className="btn btn-light btn-sm"
                  style={{ fontSize: '11.5px', padding: '4px 10px' }}
                >
                  {verificationSent ? 'Verification Sent ✓' : 'Resend Verification'}
                </button>
                <button
                  type="button"
                  onClick={() => refreshAuth()}
                  className="btn btn-lime btn-sm"
                  style={{ fontSize: '11.5px', padding: '4px 10px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                >
                  <RefreshCw size={12} /> I&apos;ve Verified
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {isAddProductOpen && (
        <AddProductModal onClose={() => setIsAddProductOpen(false)} />
      )}
    </>
  );
}
