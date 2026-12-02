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
import { onAuthStateChanged, sendEmailVerification, reload } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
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

export interface PosTransactionRecord {
  id: string;
  orderNumber?: number;
  timestamp?: string;
  totalAmount: number;
  paymentMethod: 'UPI' | 'CASH';
  customerPhone?: string;
  stallName?: string;
  items?: Array<{ id: string; name: string; price: number; qty: number }>;
  createdAt?: string;
}

interface AdminDataContextType {
  products: AdminProduct[];
  orders: AdminOrder[];
  posTransactions: PosTransactionRecord[];
  enquiries: CustomEnquiry[];
  paymentSettings: PaymentGatewaySettings;
  printers: PrinterMachine[];
  firestoreConnected: boolean;
  syncError: string | null;
  firebaseUserEmail: string | null;
  emailVerified: boolean;
  refreshAuth: () => Promise<void>;
  resendVerification: () => Promise<boolean>;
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
  const [syncError, setSyncError] = useState<string | null>(null);
  const [firebaseUserEmail, setFirebaseUserEmail] = useState<string | null>(null);
  const [emailVerified, setEmailVerified] = useState<boolean>(false);
  const [posTransactions, setPosTransactions] = useState<PosTransactionRecord[]>([]);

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
          return parsed.filter(o => !['ORD-N3D-948102', 'ORD-N3D-812049', 'ORD-N3D-761204', 'ORD-N3D-654921'].includes(o.id));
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
          return parsed.filter(e => !['ENQ-N3D-4019', 'ENQ-N3D-3982', 'ENQ-N3D-3940'].includes(e.id));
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

  // Track Firebase Auth state
  useEffect(() => {
    if (!auth) return;
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      setFirebaseUserEmail(user?.email ?? null);
      setEmailVerified(Boolean(user?.emailVerified));
    });
    return () => unsubAuth();
  }, []);

  // Subscribe to Firestore collections in real time
  useEffect(() => {
    if (!db) {
      setSyncError('Firebase config missing in .env.local');
      return;
    }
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
          await batch.commit().catch((err) => {
            setSyncError(`Seed blocked: ${err.message}`);
          });
        }
      })
      .catch((err) => {
        setFirestoreConnected(false);
        setSyncError(err.message);
      });

    const unsubProducts = onSnapshot(
      collection(firestore, 'products'),
      (snap) => {
        setFirestoreConnected(true);
        if (!snap.empty) {
          setProducts(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AdminProduct, 'id'>) })));
        }
      },
      (err) => {
        setFirestoreConnected(false);
        setSyncError(err.message);
      }
    );

    const unsubOrders = onSnapshot(
      collection(firestore, 'orders'),
      (snap) => {
        setOrders(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AdminOrder, 'id'>) })));
        setSyncError(null);
      },
      (err) => setSyncError(`Orders sync: ${err.message}`)
    );

    const unsubPosTx = onSnapshot(
      collection(firestore, 'pos_transactions'),
      (snap) => {
        setPosTransactions(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PosTransactionRecord, 'id'>) }))
        );
      },
      (err) => setSyncError(`POS sync: ${err.message}`)
    );

    const unsubEnquiries = onSnapshot(
      collection(firestore, 'custom_enquiries'),
      (snap) => {
        setEnquiries(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CustomEnquiry, 'id'>) })));
      },
      (err) => setSyncError(`Enquiries sync: ${err.message}`)
    );

    const unsubPrinters = onSnapshot(
      collection(firestore, 'printers'),
      (snap) => {
        setPrinters(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PrinterMachine, 'id'>) })));
      },
      (err) => setSyncError(`Printers sync: ${err.message}`)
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
      unsubPosTx();
      unsubEnquiries();
      unsubPrinters();
      unsubSettings();
    };
  }, [firebaseUserEmail, emailVerified]);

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

  const refreshAuth = async () => {
    if (!auth?.currentUser) return;
    await reload(auth.currentUser);
    await auth.currentUser.getIdToken(true);
    setFirebaseUserEmail(auth.currentUser.email ?? null);
    setEmailVerified(Boolean(auth.currentUser.emailVerified));
    setSyncError(null);
  };

  const resendVerification = async (): Promise<boolean> => {
    if (!auth?.currentUser) return false;
    try {
      await sendEmailVerification(auth.currentUser);
      return true;
    } catch {
      return false;
    }
  };

  const addProduct = (newProd: Omit<AdminProduct, 'id' | 'salesCount'>) => {
    const id = `prod-${Date.now()}`;
    const product: AdminProduct = { ...newProd, id, salesCount: 0 };
    setProducts(prev => [product, ...prev]);
    if (db) {
      setDoc(doc(db, 'products', id), { ...product, updatedAt: new Date().toISOString() })
        .catch((err) => setSyncError(`Save product failed: ${err.message}`));
    }
  };

  const updateProduct = (id: string, updates: Partial<AdminProduct>) => {
    setProducts(prev => prev.map(p => (p.id === id ? { ...p, ...updates } : p)));
    if (db) {
      updateDoc(doc(db, 'products', id), { ...updates, updatedAt: new Date().toISOString() })
        .catch((err) => setSyncError(`Update product failed: ${err.message}`));
    }
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    if (db) {
      deleteDoc(doc(db, 'products', id))
        .catch((err) => setSyncError(`Delete product failed: ${err.message}`));
    }
  };

  const toggleProductStock = (id: string) => {
    const current = products.find(p => p.id === id);
    const nextInStock = current ? !current.inStock : true;
    setProducts(prev => prev.map(p => (p.id === id ? { ...p, inStock: nextInStock } : p)));
    if (db) {
      updateDoc(doc(db, 'products', id), { inStock: nextInStock, updatedAt: new Date().toISOString() })
        .catch((err) => setSyncError(`Stock update failed: ${err.message}`));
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
      }).catch((err) => setSyncError(`Order update failed: ${err.message}`));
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
      }).catch((err) => setSyncError(`Enquiry update failed: ${err.message}`));
    }
  };

  const updatePaymentSettings = (updates: Partial<PaymentGatewaySettings>) => {
    const next = { ...paymentSettings, ...updates };
    setPaymentSettings(next);
    if (db) {
      setDoc(doc(db, 'settings', 'store'), next, { merge: true })
        .catch((err) => setSyncError(`Settings save failed: ${err.message}`));
    }
  };

  const updatePrinterStatus = (printerId: string, updates: Partial<PrinterMachine>) => {
    setPrinters(prev => prev.map(p => (p.id === printerId ? { ...p, ...updates } : p)));
    if (db) {
      updateDoc(doc(db, 'printers', printerId), updates)
        .catch((err) => setSyncError(`Printer update failed: ${err.message}`));
    }
  };

  return (
    <AdminDataContext.Provider
      value={{
        products,
        orders,
        posTransactions,
        enquiries,
        paymentSettings,
        printers,
        firestoreConnected,
        syncError,
        firebaseUserEmail,
        emailVerified,
        refreshAuth,
        resendVerification,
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
