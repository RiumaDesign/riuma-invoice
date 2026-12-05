/**
 * Persistent Data Store for Riuma Invoice
 * Uses LocalStorage with fallbacks and sample seed data.
 */

import { getTodayDateString } from './utils/currency.js';

const STORAGE_KEYS = {
  BUSINESS: 'riuma_invoice_business',
  INVOICES: 'riuma_invoice_invoices',
  CUSTOMERS: 'riuma_invoice_customers',
  SETTINGS: 'riuma_invoice_settings'
};

const DEFAULT_BUSINESS = {
  name: 'Riuma Digital Agency',
  tagline: 'Creative & Tech Solutions',
  email: 'hello@riuma.studio',
  phone: '+62 812-0000-0000',
  address: 'Kawasan Bisnis Contoh Jl. Jenderal Sudirman No. 1, Jakarta (Demo)',
  bankName: 'BCA (Bank Central Asia)',
  bankAccount: '000-000-0000',
  bankHolder: 'PT RIUMA DIGITAL KREATIF (DEMO)',
  qrisImageUrl: '', // base64 or URL
  logoUrl: '',
  notesDefault: 'Pembayaran dapat ditransfer ke rekening di atas. Harap sertakan nomor invoice pada berita transfer. Terima kasih telah mempercayai layanan kami.'
};

const DEFAULT_SETTINGS = {
  currencyPrefix: 'Rp',
  invoicePrefix: 'INV',
  defaultDueDays: 14,
  defaultTaxRate: 11, // PPN 11%
  activeTemplate: 'modern' // modern, minimal, professional
};

const SEED_CUSTOMERS = [
  {
    id: 'cust-1',
    name: 'PT Nusantara Jaya Makmur (Demo)',
    contactPerson: 'Budi Santoso (Demo)',
    email: 'finance@nusantarajaya.example',
    phone: '+62 812-0000-0001',
    address: 'Gedung Contoh Lt. 5, Jl. MT Haryono No. 16, Jakarta'
  },
  {
    id: 'cust-2',
    name: 'CV Kreatif Visual Mandiri (Demo)',
    contactPerson: 'Siti Rahma (Demo)',
    email: 'siti@kreatifmandiri.example',
    phone: '+62 812-0000-0002',
    address: 'Jl. Contoh Kreatif No. 45, Bandung'
  },
  {
    id: 'cust-3',
    name: 'Klien Freelance Demo',
    contactPerson: 'Klien Demo 3',
    email: 'klien.demo@client.example',
    phone: '+62 812-0000-0003',
    address: 'Cluster Demo No. 12, Bekasi'
  }
];

const SEED_INVOICES = [
  {
    id: 'inv-seed-001',
    invoiceNumber: 'INV-2026-001',
    status: 'PAID', // DRAFT, SENT, PAID, OVERDUE
    issueDate: getTodayDateString(-12),
    dueDate: getTodayDateString(-2),
    paidDate: getTodayDateString(-3),
    template: 'modern',
    customer: {
      name: 'PT Nusantara Jaya Makmur (Demo)',
      contactPerson: 'Budi Santoso (Demo)',
      email: 'finance@nusantarajaya.example',
      phone: '+62 812-0000-0001',
      address: 'Gedung Contoh Lt. 5, Jl. MT Haryono No. 16, Jakarta'
    },
    items: [
      {
        id: 'item-1',
        name: 'UI/UX Redesign Web Portal & Mobile App',
        description: 'Termasuk Design System Figma, Interactive Prototype, & User Research 5 persona',
        qty: 1,
        price: 8500000,
        discountType: 'percentage',
        discountVal: 0
      },
      {
        id: 'item-2',
        name: 'Frontend Development (Vite + Tailwind)',
        description: 'Komponen responsif, SEO-optimized, dan integrasi API payment gateway',
        qty: 1,
        price: 6000000,
        discountType: 'nominal',
        discountVal: 500000
      }
    ],
    taxRate: 11, // 11%
    globalDiscount: 0,
    notes: 'Terima kasih atas kerja samanya. Pembayaran telah lunas diterima.',
    totals: {
      subtotal: 14000000,
      taxAmount: 1540000,
      discountAmount: 500000,
      grandTotal: 15040000
    }
  },
  {
    id: 'inv-seed-002',
    invoiceNumber: 'INV-2026-002',
    status: 'SENT',
    issueDate: getTodayDateString(-4),
    dueDate: getTodayDateString(10),
    template: 'professional',
    customer: {
      name: 'CV Kreatif Visual Mandiri (Demo)',
      contactPerson: 'Siti Rahma (Demo)',
      email: 'siti@kreatifmandiri.example',
      phone: '+62 812-0000-0002',
      address: 'Jl. Contoh Kreatif No. 45, Bandung'
    },
    items: [
      {
        id: 'item-3',
        name: 'Brand Identity & Marketing Collateral Pack',
        description: 'Logo vektor, manual guide, invoice template kustom, dan flyer promosi digital',
        qty: 1,
        price: 4500000,
        discountType: 'percentage',
        discountVal: 10
      }
    ],
    taxRate: 0,
    globalDiscount: 0,
    notes: 'Pembayaran DP 50% telah diterima. Invoice ini untuk pelunasan sebelum serah terima aset final.',
    totals: {
      subtotal: 4050000,
      taxAmount: 0,
      discountAmount: 450000,
      grandTotal: 4050000
    }
  },
  {
    id: 'inv-seed-003',
    invoiceNumber: 'INV-2026-003',
    status: 'OVERDUE',
    issueDate: getTodayDateString(-25),
    dueDate: getTodayDateString(-5),
    template: 'minimal',
    customer: {
      name: 'Klien Freelance Demo',
      contactPerson: 'Klien Demo 3',
      email: 'klien.demo@client.example',
      phone: '+62 812-0000-0003',
      address: 'Cluster Demo No. 12, Bekasi'
    },
    items: [
      {
        id: 'item-4',
        name: 'Pembuatan Landing Page Kampanye Produk',
        description: 'Single-page responsive design + setup domain & hosting high speed',
        qty: 1,
        price: 2800000,
        discountType: 'percentage',
        discountVal: 0
      },
      {
        id: 'item-5',
        name: 'Integrasi WhatsApp CRM & Chatbot Auto-Reply',
        description: 'Konfigurasi webhook dan template balasan otomatis',
        qty: 1,
        price: 1200000,
        discountType: 'percentage',
        discountVal: 0
      }
    ],
    taxRate: 11,
    globalDiscount: 0,
    notes: 'Invoice ini telah melewati tanggal jatuh tempo. Mohon segera melakukan konfirmasi pembayaran.',
    totals: {
      subtotal: 4000000,
      taxAmount: 440000,
      discountAmount: 0,
      grandTotal: 4440000
    }
  }
];

class Store {
  constructor() {
    this.init();
  }

  init() {
    if (!localStorage.getItem(STORAGE_KEYS.BUSINESS)) {
      localStorage.setItem(STORAGE_KEYS.BUSINESS, JSON.stringify(DEFAULT_BUSINESS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.CUSTOMERS)) {
      localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(SEED_CUSTOMERS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.INVOICES)) {
      localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(SEED_INVOICES));
    }
  }

  // --- Business Profile ---
  getBusiness() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.BUSINESS);
      return data ? { ...DEFAULT_BUSINESS, ...JSON.parse(data) } : DEFAULT_BUSINESS;
    } catch {
      return DEFAULT_BUSINESS;
    }
  }

  saveBusiness(bizData) {
    localStorage.setItem(STORAGE_KEYS.BUSINESS, JSON.stringify(bizData));
    this.triggerChange('business', bizData);
  }

  // --- Settings ---
  getSettings() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  }

  saveSettings(settings) {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    this.triggerChange('settings', settings);
  }

  // --- Invoices ---
  getInvoices() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.INVOICES);
      const invoices = data ? JSON.parse(data) : [];
      // Auto-update OVERDUE status if dueDate is past and status is not PAID
      const today = new Date().toISOString().split('T')[0];
      let updated = false;
      const checkedInvoices = invoices.map(inv => {
        if (inv.status === 'SENT' && inv.dueDate && inv.dueDate < today) {
          updated = true;
          return { ...inv, status: 'OVERDUE' };
        }
        return inv;
      });
      if (updated) {
        this.saveInvoicesList(checkedInvoices);
      }
      return checkedInvoices;
    } catch {
      return [];
    }
  }

  getInvoiceById(id) {
    return this.getInvoices().find(inv => inv.id === id);
  }

  saveInvoice(invoice) {
    const invoices = this.getInvoices();
    const index = invoices.findIndex(i => i.id === invoice.id);
    if (index >= 0) {
      invoices[index] = invoice;
    } else {
      invoices.unshift(invoice);
    }
    this.saveInvoicesList(invoices);
    this.triggerChange('invoices', invoices);
    return invoice;
  }

  deleteInvoice(id) {
    let invoices = this.getInvoices();
    invoices = invoices.filter(inv => inv.id !== id);
    this.saveInvoicesList(invoices);
    this.triggerChange('invoices', invoices);
  }

  updateInvoiceStatus(id, newStatus) {
    const invoices = this.getInvoices();
    const invoice = invoices.find(i => i.id === id);
    if (invoice) {
      invoice.status = newStatus;
      if (newStatus === 'PAID') {
        invoice.paidDate = new Date().toISOString().split('T')[0];
      }
      this.saveInvoicesList(invoices);
      this.triggerChange('invoices', invoices);
    }
  }

  saveInvoicesList(list) {
    localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(list));
  }

  getNextInvoiceNumber() {
    const invoices = this.getInvoices();
    const currentYear = new Date().getFullYear();
    const prefix = `INV-${currentYear}-`;
    let highest = 0;

    invoices.forEach(inv => {
      if (inv.invoiceNumber && inv.invoiceNumber.startsWith(prefix)) {
        const numPart = parseInt(inv.invoiceNumber.replace(prefix, ''), 10);
        if (!isNaN(numPart) && numPart > highest) {
          highest = numPart;
        }
      }
    });

    const nextNum = String(highest + 1).padStart(3, '0');
    return `${prefix}${nextNum}`;
  }

  // --- Customers ---
  getCustomers() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CUSTOMERS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  saveCustomer(customer) {
    const customers = this.getCustomers();
    if (!customer.id) {
      customer.id = 'cust-' + Date.now();
      customers.push(customer);
    } else {
      const index = customers.findIndex(c => c.id === customer.id);
      if (index >= 0) {
        customers[index] = customer;
      } else {
        customers.push(customer);
      }
    }
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
    this.triggerChange('customers', customers);
    return customer;
  }

  deleteCustomer(id) {
    let customers = this.getCustomers().filter(c => c.id !== id);
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
    this.triggerChange('customers', customers);
  }

  // --- Event Dispatcher ---
  triggerChange(key, value) {
    window.dispatchEvent(new CustomEvent('riuma_store_change', {
      detail: { key, value }
    }));
  }
}

export const store = new Store();
