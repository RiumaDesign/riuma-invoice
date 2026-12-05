/**
 * Application Entry Point
 * Routing, View Management, and Event Coordinating.
 */

import { store } from './store.js';
import { renderDashboard } from './components/dashboard.js';
import { renderInvoiceBuilder } from './components/invoiceBuilder.js';
import { renderInvoiceList } from './components/invoiceList.js';
import { renderCustomers } from './components/customers.js';
import { renderSettings } from './components/settings.js';
import { openInvoicePreviewModal } from './components/previewModal.js';

let currentView = 'dashboard';
let editingInvoiceState = null;

const viewContainer = document.getElementById('app-view-container');
const navbarTitle = document.getElementById('navbar-title');
const sidebar = document.getElementById('app-sidebar');

// Update sidebar business badge
function updateSidebarBusinessInfo() {
  const biz = store.getBusiness();
  const nameEl = document.getElementById('sidebar-biz-name');
  const bankEl = document.getElementById('sidebar-biz-bank');
  const avatarEl = document.getElementById('sidebar-biz-avatar');

  if (nameEl) nameEl.textContent = biz.name || 'Bisnis Anda';
  if (bankEl) bankEl.textContent = `${biz.bankName || 'BCA'} • Aktif`;
  if (avatarEl) {
    if (biz.logoUrl) {
      avatarEl.innerHTML = `<img src="${biz.logoUrl}" style="width:100%; height:100%; object-fit:contain; border-radius:4px;" alt="Logo" />`;
    } else {
      avatarEl.textContent = (biz.name || 'R').charAt(0).toUpperCase();
    }
  }
}

// Router switcher
export function navigateTo(view, params = {}) {
  currentView = view;
  editingInvoiceState = params.editingInvoice || null;

  // Update nav item active states
  document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
    if (item.getAttribute('data-view') === view) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });

  // Close mobile sidebar if open
  sidebar?.classList.remove('open');

  // Render view
  switch (view) {
    case 'dashboard':
      if (navbarTitle) navbarTitle.textContent = 'Dashboard Ringkasan';
      renderDashboard(viewContainer, {
        onNavigateToCreate: () => navigateTo('create'),
        onEditInvoice: (inv) => navigateTo('create', { editingInvoice: inv }),
        onPrintInvoice: (inv) => openInvoicePreviewModal(inv)
      });
      break;

    case 'create':
      if (navbarTitle) navbarTitle.textContent = editingInvoiceState ? 'Edit Invoice' : 'Buat Invoice Baru';
      renderInvoiceBuilder(viewContainer, {
        editingInvoice: editingInvoiceState,
        onSaved: () => navigateTo('invoices'),
        onCancel: () => navigateTo('dashboard')
      });
      break;

    case 'invoices':
      if (navbarTitle) navbarTitle.textContent = 'Riwayat & Daftar Invoice';
      renderInvoiceList(viewContainer, {
        onNavigateToCreate: () => navigateTo('create'),
        onEditInvoice: (inv) => navigateTo('create', { editingInvoice: inv }),
        onPrintInvoice: (inv) => openInvoicePreviewModal(inv)
      });
      break;

    case 'customers':
      if (navbarTitle) navbarTitle.textContent = 'Database Pelanggan';
      renderCustomers(viewContainer, {
        onCreateInvoiceForCustomer: (customer) => {
          const newDraft = {
            id: 'inv-' + Date.now(),
            invoiceNumber: store.getNextInvoiceNumber(),
            status: 'DRAFT',
            customer: {
              name: customer.name,
              contactPerson: customer.contactPerson,
              phone: customer.phone,
              email: customer.email,
              address: customer.address
            }
          };
          navigateTo('create', { editingInvoice: newDraft });
        }
      });
      break;

    case 'settings':
      if (navbarTitle) navbarTitle.textContent = 'Pengaturan Profil & Sistem';
      renderSettings(viewContainer, {
        onSaved: () => {
          updateSidebarBusinessInfo();
        }
      });
      break;

    default:
      navigateTo('dashboard');
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Attach Navigation listeners
document.querySelectorAll('.sidebar-nav .nav-item').forEach(btn => {
  btn.addEventListener('click', () => {
    const targetView = btn.getAttribute('data-view');
    navigateTo(targetView);
  });
});

document.getElementById('btn-top-create')?.addEventListener('click', () => {
  navigateTo('create');
});

// Mobile menu hamburger toggle
document.getElementById('mobile-toggle')?.addEventListener('click', () => {
  sidebar?.classList.toggle('open');
});

// Sidebar footer click -> Settings
document.getElementById('sidebar-biz-card')?.addEventListener('click', () => {
  navigateTo('settings');
});

// Listen to store updates
window.addEventListener('riuma_store_change', () => {
  updateSidebarBusinessInfo();
});

// Initialize on page load
updateSidebarBusinessInfo();
navigateTo('dashboard');
