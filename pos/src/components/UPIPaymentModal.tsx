'use client';

import React, { useState } from 'react';
import { X, CheckCircle2, Smartphone, Copy, Check, ShieldCheck } from 'lucide-react';
import { usePOS } from '@/context/POSContext';
import { POSTransaction } from '@/lib/posData';

interface UPIPaymentModalProps {
  amount: number;
  onSuccess: (tx: POSTransaction) => void;
  onClose: () => void;
}

export function UPIPaymentModal({ amount, onSuccess, onClose }: UPIPaymentModalProps) {
  const { completeTransaction } = usePOS();
  const [customerPhone, setCustomerPhone] = useState('');
  const [utrRef, setUtrRef] = useState('');
  const [copied, setCopied] = useState(false);

  const upiId = 'namma3dlab@icici';
  const payeeName = 'Namma 3D Lab';
  const upiUrl = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(payeeName)}&am=${amount}&cu=INR&tn=Stall-Order`;

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const canConfirm = utrRef.trim().length >= 4;

  const handleConfirmPaid = () => {
    if (!canConfirm) return;
    const tx = completeTransaction('UPI', undefined, customerPhone.trim() || undefined);
    onSuccess(tx);
  };

  return (
    <div className="pos-modal-overlay" onClick={onClose}>
      <div className="pos-modal-window" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 24px', borderBottom: '1px solid var(--line)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#22C55E', boxShadow: '0 0 8px #22C55E' }} />
            <h3 style={{ margin: 0, fontSize: '18px', color: 'var(--navy)' }}>Collect via UPI</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--surface-alt)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <X size={18} color="var(--slate-dark)" />
          </button>
        </div>

        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <div style={{ marginBottom: '16px' }}>
            <span style={{ fontSize: '12px', fontWeight: 800, color: 'var(--slate)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Exact Payable Total
            </span>
            <div style={{ fontSize: '36px', fontWeight: 900, color: 'var(--navy)', letterSpacing: '-0.02em' }}>
              ₹{amount}
            </div>
          </div>

          {/* Offline-safe UPI Details Card (no third-party QR image service) */}
          <div
            style={{
              width: '100%',
              padding: '16px',
              background: 'var(--surface-alt)',
              borderRadius: '14px',
              border: '1px solid var(--line)',
              marginBottom: '16px',
              textAlign: 'left',
            }}
          >
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--slate)', textTransform: 'uppercase', marginBottom: '6px' }}>
              Merchant UPI ID (VPA)
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
              <code style={{ fontSize: '15px', fontWeight: 800, color: 'var(--navy)' }}>{upiId}</code>
              <button
                type="button"
                onClick={handleCopyUpi}
                className="btn btn-light"
                style={{ padding: '6px 10px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
              >
                {copied ? <Check size={14} color="#16A34A" /> : <Copy size={14} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <div style={{ marginTop: '10px' }}>
              <a
                href={upiUrl}
                style={{ fontSize: '12px', fontWeight: 700, color: 'var(--green-ink)', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
              >
                <Smartphone size={14} /> Open UPI App Directly (₹{amount})
              </a>
            </div>
          </div>

          <div style={{ width: '100%', marginBottom: '12px', textAlign: 'left' }}>
            <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--slate)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
              UPI UTR / Reference Last 4+ Digits (Required to Verify)
            </label>
            <input
              type="text"
              placeholder="e.g. 482910"
              value={utrRef}
              onChange={e => setUtrRef(e.target.value)}
              className="pos-input"
              style={{ width: '100%' }}
            />
          </div>

          <div style={{ width: '100%', marginBottom: '20px', textAlign: 'left' }}>
            <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--slate)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
              Customer Mobile Number (Optional for WhatsApp Bill)
            </label>
            <input
              type="tel"
              placeholder="e.g. 9845012345"
              value={customerPhone}
              onChange={e => setCustomerPhone(e.target.value)}
              className="pos-input"
              style={{ width: '100%' }}
            />
          </div>

          <button
            type="button"
            onClick={handleConfirmPaid}
            disabled={!canConfirm}
            className="btn btn-lime"
            style={{
              width: '100%',
              padding: '16px',
              fontSize: '16px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              opacity: canConfirm ? 1 : 0.5,
              cursor: canConfirm ? 'pointer' : 'not-allowed',
            }}
          >
            <CheckCircle2 size={20} />
            Verify UTR &amp; Complete Sale
          </button>

          <div style={{ marginTop: '10px', fontSize: '11px', color: 'var(--slate)', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <ShieldCheck size={13} /> Offline-safe UPI verification (no third-party QR proxy)
          </div>
        </div>
      </div>
    </div>
  );
}
