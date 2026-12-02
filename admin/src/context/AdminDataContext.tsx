'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  writeBatch,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import {
  AdminProduct,
  AdminOrder,
  CustomEnquiry,
  PaymentGatewaySettings,
  PrinterMachine,
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  INITIAL_ENQUIRIES,
  INITIAL_PAYMENT_SETTINGS,
  INITIAL_PRINTERS
} from '@/lib/adminData';

interface AdminDataContextType {
  products: AdminProduct[];
  orders: AdminOrder[];
  enquiries: CustomEnquiry[];
  paymentSettings: PaymentGatewaySettings;
  printers: PrinterMachine[];
  firestoreConnected: boolean;
  addProduct: (product: Omit<AdminProduct, 'id' | 'salesCount'>) => void;
  updateProduct: (id: string, updates: Partial<AdminProduct>) => void;
  deleteProduct: (id: string) => void;
  toggleProductStock: (id: string) => void;
  updateOrderStatus: (orderId: string, status: AdminOrder['orderStatus'], printAssignedTo?: string) => void;
  updateEnquiryStatus: (enquiryId: string, status: CustomEnquiry['status'], quotedPrice?: number) => void;
  updatePaymentSettings: (updates: Partial<PaymentGatewaySettings>) => void;
  updatePrinterStatus: (printerId: string, updates: Partial<PrinterMachine>) => void;
}

const AdminDataContext = createContext<AdminDataContextType | undefined>(undefined);

export function AdminDataProvider({ children }: { children: React.ReactNode }) {
  const [firestoreConnected, setFirestoreConnected] = useState(false);

  const [products, setProducts] = useState<AdminProduct[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('n3d_admin_products');
      if (saved) {
        try { return JSON.parse(saved); } catch { /* fallback */ }
      }
    }
    return INITIAL_PRODUCTS;
  });

  const [orders, setOrders] = useState<AdminOrder[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('n3d_admin_orders');
      if (saved) {
        try {
          const parsed = JSON.parse(saved) as AdminOrder[];
          // Purge legacy demo orders if present
          const filtered = parsed.filter(o => !['ORD-N3D-948102', 'ORD-N3D-812049', 'ORD-N3D-761204', 'ORD-N3D-654921'].includes(o.id));
          return filtered;
        } catch { /* fallback */ }
      }
    }
    return INITIAL_ORDERS;
  });

  const [enquiries, setEnquiries] = useState<CustomEnquiry[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('n3d_admin_enquiries');
      if (saved) {
        try {
          const parsed = JSON.parse(saved) as CustomEnquiry[];
          const filtered = parsed.filter(e => !['ENQ-N3D-4019', 'ENQ-N3D-3982', 'ENQ-N3D-3940'].includes(e.id));
          return filtered;
        } catch { /* fallback */ }
      }
    }
    return INITIAL_ENQUIRIES;
  });

  const [paymentSettings, setPaymentSettings] = useState<PaymentGatewaySettings>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('n3d_admin_payment_settings');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed?.razorpay) delete parsed.razorpay.keySecret;
          if (parsed?.cashfree) delete parsed.cashfree.secretKey;
          return parsed;
        } catch { /* fallback */ }
      }
    }
    return INITIAL_PAYMENT_SETTINGS;
  });

  const [printers, setPrinters] = useState<PrinterMachine[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('n3d_admin_printers');
      if (saved) {
        try {
          const parsed = JSON.parse(saved) as PrinterMachine[];
          return parsed.filter(p => !['p-01', 'p-02', 'p-03', 'p-04', 'p-05', 'p-06'].includes(p.id));
        } catch { /* fallback */ }
      }
    }
    return INITIAL_PRINTERS;
  });

  // Subscribe to Firestore collections in real time when configured
  useEffect(() => {
    if (!db) return;
    const firestore = db;

    // Seed initial catalog products & store settings if Firestore products collection is empty
    getDocs(collection(firestore, 'products'))
      .then(async (snap) => {
        setFirestoreConnected(true);
        if (snap.empty) {
          const batch = writeBatch(firestore);
          INITIAL_PRODUCTS.forEach((p) => {
            batch.set(doc(firestore, 'products', p.id), { ...p, salesCount: 0, updatedAt: new Date().toISOString() });
          });
          batch.set(doc(firestore, 'settings', 'store'), INITIAL_PAYMENT_SETTINGS);
          await batch.commit().catch(() => null);
        }
      })
      .catch(() => setFirestoreConnected(false));

    const unsubProducts = onSnapshot(
      collection(firestore, 'products'),
      (snap) => {
        setFirestoreConnected(true);
        if (!snap.empty) {
          setProducts(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AdminProduct, 'id'>) })));
        }
      },
      () => setFirestoreConnected(false)
    );

    const unsubOrders = onSnapshot(
      collection(firestore, 'orders'),
      (snap) => {
        setOrders(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AdminOrder, 'id'>) })));
      },
      () => null
    );

    const unsubEnquiries = onSnapshot(
      collection(firestore, 'custom_enquiries'),
      (snap) => {
        setEnquiries(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CustomEnquiry, 'id'>) })));
      },
      () => null
    );

    const unsubPrinters = onSnapshot(
      collection(firestore, 'printers'),
      (snap) => {
        setPrinters(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PrinterMachine, 'id'>) })));
      },
      () => null
    );

    const unsubSettings = onSnapshot(
      doc(firestore, 'settings', 'store'),
      (snap) => {
        if (snap.exists()) {
          setPaymentSettings(snap.data() as PaymentGatewaySettings);
        }
      },
      () => null
    );

    return () => {
      unsubProducts();
      unsubOrders();
      unsubEnquiries();
      unsubPrinters();
      unsubSettings();
    };
  }, []);

  // LocalStorage cache sync
  useEffect(() => {
    if (typeof window !== 'undefined') localStorage.setItem('n3d_admin_products', JSON.stringify(products));
  }, [products]);
  useEffect(() => {
    if (typeof window !== 'undefined') localStorage.setItem('n3d_admin_orders', JSON.stringify(orders));
  }, [orders]);
  useEffect(() => {
    if (typeof window !== 'undefined') localStorage.setItem('n3d_admin_enquiries', JSON.stringify(enquiries));
  }, [enquiries]);
  useEffect(() => {
    if (typeof window !== 'undefined') localStorage.setItem('n3d_admin_payment_settings', JSON.stringify(paymentSettings));
  }, [paymentSettings]);
  useEffect(() => {
    if (typeof window !== 'undefined') localStorage.setItem('n3d_admin_printers', JSON.stringify(printers));
  }, [printers]);

  const addProduct = (newProd: Omit<AdminProduct, 'id' | 'salesCount'>) => {
    const id = `prod-${Date.now()}`;
    const product: AdminProduct = { ...newProd, id, salesCount: 0 };
    setProducts(prev => [product, ...prev]);
    if (db) {
      setDoc(doc(db, 'products', id), { ...product, updatedAt: new Date().toISOString() }).catch(() => null);
    }
  };

  const updateProduct = (id: string, updates: Partial<AdminProduct>) => {
    setProducts(prev => prev.map(p => (p.id === id ? { ...p, ...updates } : p)));
    if (db) {
      updateDoc(doc(db, 'products', id), { ...updates, updatedAt: new Date().toISOString() }).catch(() => null);
    }
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    if (db) {
      deleteDoc(doc(db, 'products', id)).catch(() => null);
    }
  };

  const toggleProductStock = (id: string) => {
    const current = products.find(p => p.id === id);
    const nextInStock = current ? !current.inStock : true;
    setProducts(prev => prev.map(p => (p.id === id ? { ...p, inStock: nextInStock } : p)));
    if (db) {
      updateDoc(doc(db, 'products', id), { inStock: nextInStock, updatedAt: new Date().toISOString() }).catch(() => null);
    }
  };

  const updateOrderStatus = (
    orderId: string,
    status: AdminOrder['orderStatus'],
    printAssignedTo?: string
  ) => {
    setOrders(prev =>
      prev.map(o =>
        o.id === orderId ? { ...o, orderStatus: status, ...(printAssignedTo ? { printAssignedTo } : {}) } : o
      )
    );
    if (db) {
      updateDoc(doc(db, 'orders', orderId), {
        orderStatus: status,
        ...(printAssignedTo ? { printAssignedTo } : {}),
        updatedAt: new Date().toISOString(),
      }).catch(() => null);
    }
  };

  const updateEnquiryStatus = (
    enquiryId: string,
    status: CustomEnquiry['status'],
    quotedPrice?: number
  ) => {
    setEnquiries(prev =>
      prev.map(e =>
        e.id === enquiryId ? { ...e, status, ...(quotedPrice !== undefined ? { quotedPrice } : {}) } : e
      )
    );
    if (db) {
      updateDoc(doc(db, 'custom_enquiries', enquiryId), {
        status,
        ...(quotedPrice !== undefined ? { quotedPrice } : {}),
        updatedAt: new Date().toISOString(),
      }).catch(() => null);
    }
  };

  const updatePaymentSettings = (updates: Partial<PaymentGatewaySettings>) => {
    const next = { ...paymentSettings, ...updates };
    setPaymentSettings(next);
    if (db) {
      setDoc(doc(db, 'settings', 'store'), next, { merge: true }).catch(() => null);
    }
  };

  const updatePrinterStatus = (printerId: string, updates: Partial<PrinterMachine>) => {
    setPrinters(prev => prev.map(p => (p.id === printerId ? { ...p, ...updates } : p)));
    if (db) {
      updateDoc(doc(db, 'printers', printerId), updates).catch(() => null);
    }
  };

  return (
    <AdminDataContext.Provider
      value={{
        products,
        orders,
        enquiries,
        paymentSettings,
        printers,
        firestoreConnected,
        addProduct,
        updateProduct,
        deleteProduct,
        toggleProductStock,
        updateOrderStatus,
        updateEnquiryStatus,
        updatePaymentSettings,
        updatePrinterStatus
      }}
    >
      {children}
    </AdminDataContext.Provider>
  );
}

export function useAdminData() {
  const context = useContext(AdminDataContext);
  if (!context) {
    throw new Error('useAdminData must be used within an AdminDataProvider');
  }
  return context;
}
