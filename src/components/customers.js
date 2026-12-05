/**
 * Customer Management Component
 * Directory of saved clients with quick-create invoice action.
 */

import { store } from '../store.js';

export function renderCustomers(container, { onCreateInvoiceForCustomer }) {
  let customers = store.getCustomers();

  container.innerHTML = `
    <div class="customers-page">
      <div class="dashboard-header">
        <div>
          <h2 class="page-title">Database Pelanggan</h2>
          <p class="page-subtitle">Simpan kontak pelanggan untuk mempercepat pembuatan invoice otomatis tanpa ketik ulang.</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-primary" id="btn-add-customer">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Tambah Pelanggan Baru
          </button>
        </div>
      </div>

      <!-- Search & Add Card -->
      <div class="card" style="margin-bottom: 20px; padding: 14px 20px;">
        <div class="search-input-wrap">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input type="text" id="cust-search-input" class="input input-sm search-field" placeholder="Cari nama perusahaan, kontak, telepon, atau email..." />
        </div>
      </div>

      <!-- Customer Cards Grid -->
      <div class="cust-cards-grid" id="cust-grid">
        <!-- Rendered via JS -->
      </div>

      <!-- Modal Add / Edit Customer -->
      <div class="modal-overlay hidden" id="cust-modal">
        <div class="modal-card">
          <div class="modal-header">
            <h3 id="modal-cust-title">Tambah Pelanggan</h3>
            <button class="btn-close-modal" id="btn-close-cust-modal">&times;</button>
          </div>
          <form id="form-customer-modal" class="modal-body">
            <input type="hidden" id="modal-cust-id" />
            <div class="form-group">
              <label class="form-label" for="modal-cust-name">Nama Perusahaan / Pelanggan *</label>
              <input type="text" id="modal-cust-name" class="input" required placeholder="Contoh: PT Harapan Jaya atau John Doe" />
            </div>
            <div class="form-group">
              <label class="form-label" for="modal-cust-person">Nama Kontak / U.p (Person in Charge)</label>
              <input type="text" id="modal-cust-person" class="input" placeholder="Contoh: Budi Santoso (Finance Dept)" />
            </div>
            <div class="form-row-2">
              <div class="form-group">
                <label class="form-label" for="modal-cust-phone">WhatsApp / Telepon</label>
                <input type="text" id="modal-cust-phone" class="input" placeholder="08123456789" />
              </div>
              <div class="form-group">
                <label class="form-label" for="modal-cust-email">Email</label>
                <input type="email" id="modal-cust-email" class="input" placeholder="finance@customer.com" />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label" for="modal-cust-address">Alamat Lengkap</label>
              <textarea id="modal-cust-address" class="input input-textarea" rows="2" placeholder="Gedung, jalan, kota, kode pos..."></textarea>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" id="btn-cancel-cust-modal">Batal</button>
              <button type="submit" class="btn btn-primary">Simpan Pelanggan</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;

  const grid = document.getElementById('cust-grid');
  const searchInput = document.getElementById('cust-search-input');
  const modal = document.getElementById('cust-modal');
  const formModal = document.getElementById('form-customer-modal');

  function openCustomerModal(cust = null) {
    document.getElementById('modal-cust-title').textContent = cust ? 'Edit Pelanggan' : 'Tambah Pelanggan Baru';
    document.getElementById('modal-cust-id').value = cust ? cust.id : '';
    document.getElementById('modal-cust-name').value = cust ? cust.name : '';
    document.getElementById('modal-cust-person').value = cust ? (cust.contactPerson || '') : '';
    document.getElementById('modal-cust-phone').value = cust ? (cust.phone || '') : '';
    document.getElementById('modal-cust-email').value = cust ? (cust.email || '') : '';
    document.getElementById('modal-cust-address').value = cust ? (cust.address || '') : '';
    modal.classList.remove('hidden');
    document.getElementById('modal-cust-name').focus();
  }

  function closeCustomerModal() {
    modal.classList.add('hidden');
    formModal.reset();
  }

  document.getElementById('btn-add-customer')?.addEventListener('click', () => openCustomerModal());
  document.getElementById('btn-close-cust-modal')?.addEventListener('click', closeCustomerModal);
  document.getElementById('btn-cancel-cust-modal')?.addEventListener('click', closeCustomerModal);

  formModal?.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('modal-cust-id').value;
    const name = document.getElementById('modal-cust-name').value.trim();
    if (!name) return;

    const custData = {
      id: id || undefined,
      name,
      contactPerson: document.getElementById('modal-cust-person').value.trim(),
      phone: document.getElementById('modal-cust-phone').value.trim(),
      email: document.getElementById('modal-cust-email').value.trim(),
      address: document.getElementById('modal-cust-address').value.trim()
    };

    store.saveCustomer(custData);
    closeCustomerModal();
    renderCustomerCards();
  });

  function renderCustomerCards() {
    if (!grid) return;
    customers = store.getCustomers();
    const query = (searchInput?.value || '').toLowerCase().trim();

    const filtered = customers.filter(c => {
      return (
        c.name.toLowerCase().includes(query) ||
        (c.contactPerson || '').toLowerCase().includes(query) ||
        (c.phone || '').includes(query) ||
        (c.email || '').toLowerCase().includes(query)
      );
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="empty-state-card col-span-all">
          <div class="empty-icon">👥</div>
          <p>Belum ada data pelanggan yang cocok.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.map(c => {
      return `
        <div class="customer-card">
          <div class="cust-card-top">
            <div class="cust-avatar">${(c.name || 'C').charAt(0).toUpperCase()}</div>
            <div class="cust-meta">
              <h4 class="cust-name-title">${c.name}</h4>
              ${c.contactPerson ? `<p class="cust-subperson">U.p: ${c.contactPerson}</p>` : ''}
            </div>
          </div>

          <div class="cust-details-list">
            ${c.phone ? `<div class="cust-detail-item"><span>📱</span> ${c.phone}</div>` : ''}
            ${c.email ? `<div class="cust-detail-item"><span>✉️</span> ${c.email}</div>` : ''}
            ${c.address ? `<div class="cust-detail-item"><span>📍</span> ${c.address}</div>` : ''}
          </div>

          <div class="cust-card-actions">
            <button class="btn btn-primary btn-sm" data-action="create-invoice" data-id="${c.id}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              Buat Invoice
            </button>
            <div class="cust-action-buttons">
              <button class="btn-icon" title="Edit" data-action="edit-cust" data-id="${c.id}">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
              </button>
              <button class="btn-icon text-red" title="Hapus" data-action="delete-cust" data-id="${c.id}">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Attach card buttons
    grid.querySelectorAll('[data-action="create-invoice"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const c = customers.find(item => item.id === btn.getAttribute('data-id'));
        if (c) onCreateInvoiceForCustomer(c);
      });
    });

    grid.querySelectorAll('[data-action="edit-cust"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const c = customers.find(item => item.id === btn.getAttribute('data-id'));
        if (c) openCustomerModal(c);
      });
    });

    grid.querySelectorAll('[data-action="delete-cust"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const c = customers.find(item => item.id === btn.getAttribute('data-id'));
        if (confirm(`Hapus pelanggan ${c?.name}?`)) {
          store.deleteCustomer(c.id);
          renderCustomerCards();
        }
      });
    });
  }

  searchInput?.addEventListener('input', renderCustomerCards);
  renderCustomerCards();
}
