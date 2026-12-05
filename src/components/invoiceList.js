/**
 * Invoice List / History Component
 * Full table view with status filtering, search, quick actions, duplicate & delete.
 */

import { store } from '../store.js';
import { formatRupiah, formatDate, generateWhatsAppMessage } from '../utils/currency.js';
import confetti from 'canvas-confetti';

export function renderInvoiceList(container, { onNavigateToCreate, onEditInvoice, onPrintInvoice }) {
  const business = store.getBusiness();
  const invoices = store.getInvoices();

  container.innerHTML = `
    <div class="list-page">
      <div class="dashboard-header">
        <div>
          <h2 class="page-title">Riwayat & Daftar Invoice</h2>
          <p class="page-subtitle">Pantau seluruh invoice yang pernah dibuat, filter berdasarkan status, dan cetak ulang kapan saja.</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-primary" id="btn-list-create">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Buat Invoice Baru
          </button>
        </div>
      </div>

      <!-- Filter Bar -->
      <div class="card" style="margin-bottom: 20px; padding: 14px 20px;">
        <div class="filter-controls-row">
          <div class="search-input-wrap">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input type="text" id="list-search-input" class="input input-sm search-field" placeholder="Cari nomor invoice, nama pelanggan, atau nominal..." />
          </div>

          <div class="status-tab-filter" id="status-tab-filter">
            <button class="status-tab active" data-status="ALL">Semua (${invoices.length})</button>
            <button class="status-tab" data-status="PAID">Lunas</button>
            <button class="status-tab" data-status="SENT">Terkirim</button>
            <button class="status-tab" data-status="DRAFT">Draft</button>
            <button class="status-tab" data-status="OVERDUE">Jatuh Tempo</button>
          </div>
        </div>
      </div>

      <!-- Table Card -->
      <div class="card">
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>No. Invoice</th>
                <th>Pelanggan</th>
                <th>Tanggal Terbit</th>
                <th>Jatuh Tempo</th>
                <th>Total</th>
                <th>Status Pembayaran</th>
                <th class="text-right">Aksi & Pilihan</th>
              </tr>
            </thead>
            <tbody id="invoice-list-tbody">
              <!-- Rendered via JS -->
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  document.getElementById('btn-list-create')?.addEventListener('click', onNavigateToCreate);

  let activeStatus = 'ALL';
  const searchInput = document.getElementById('list-search-input');

  function renderListRows() {
    const tbody = document.getElementById('invoice-list-tbody');
    if (!tbody) return;

    const currentInvoices = store.getInvoices();
    const query = (searchInput?.value || '').toLowerCase().trim();

    const filtered = currentInvoices.filter(inv => {
      const matchStatus = activeStatus === 'ALL' || inv.status === activeStatus;
      const matchQuery =
        inv.invoiceNumber.toLowerCase().includes(query) ||
        (inv.customer?.name || '').toLowerCase().includes(query) ||
        String(inv.totals?.grandTotal || '').includes(query);
      return matchStatus && matchQuery;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center empty-state-cell">
            <div class="empty-state">
              <div class="empty-icon">📁</div>
              <p>Tidak ada invoice yang ditemukan.</p>
            </div>
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = filtered.map(inv => {
      const statusClass = {
        PAID: 'status-tag status-tag-paid',
        SENT: 'status-tag status-tag-sent',
        DRAFT: 'status-tag status-tag-draft',
        OVERDUE: 'status-tag status-tag-overdue'
      }[inv.status] || 'status-tag';

      return `
        <tr data-id="${inv.id}">
          <td>
            <div class="font-mono font-bold text-primary">${inv.invoiceNumber}</div>
            <span class="badge-template">${inv.template || 'modern'}</span>
          </td>
          <td>
            <div class="cust-cell-name font-medium">${inv.customer?.name || 'Pelanggan Umum'}</div>
            <small class="text-muted">${inv.customer?.email || inv.customer?.phone || '-'}</small>
          </td>
          <td>${formatDate(inv.issueDate)}</td>
          <td>
            <span class="${inv.status === 'OVERDUE' ? 'text-red font-semibold' : ''}">
              ${formatDate(inv.dueDate)}
            </span>
          </td>
          <td class="font-semibold font-mono text-right">${formatRupiah(inv.totals?.grandTotal || 0)}</td>
          <td>
            <select class="status-quick-select ${statusClass}" data-id="${inv.id}">
              <option value="DRAFT" ${inv.status === 'DRAFT' ? 'selected' : ''}>DRAFT</option>
              <option value="SENT" ${inv.status === 'SENT' ? 'selected' : ''}>SENT</option>
              <option value="PAID" ${inv.status === 'PAID' ? 'selected' : ''}>PAID</option>
              <option value="OVERDUE" ${inv.status === 'OVERDUE' ? 'selected' : ''}>OVERDUE</option>
            </select>
          </td>
          <td class="text-right action-cell">
            <div class="btn-group-inline">
              <button class="btn-icon" title="Cetak / Preview PDF" data-action="print" data-id="${inv.id}">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
              </button>
              <button class="btn-icon" title="Share WhatsApp" data-action="wa" data-id="${inv.id}">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
              </button>
              <button class="btn-icon" title="Edit" data-action="edit" data-id="${inv.id}">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
              </button>
              <button class="btn-icon" title="Duplikasi Invoice" data-action="duplicate" data-id="${inv.id}">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
              </button>
              <button class="btn-icon text-red" title="Hapus" data-action="delete" data-id="${inv.id}">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    // Attach row events
    tbody.querySelectorAll('.status-quick-select').forEach(sel => {
      sel.addEventListener('change', (e) => {
        const id = e.target.getAttribute('data-id');
        const val = e.target.value;
        store.updateInvoiceStatus(id, val);
        if (val === 'PAID') confetti({ particleCount: 50, spread: 60 });
        renderListRows();
      });
    });

    tbody.querySelectorAll('[data-action="print"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const inv = store.getInvoiceById(btn.getAttribute('data-id'));
        if (inv) onPrintInvoice(inv);
      });
    });

    tbody.querySelectorAll('[data-action="edit"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const inv = store.getInvoiceById(btn.getAttribute('data-id'));
        if (inv) onEditInvoice(inv);
      });
    });

    tbody.querySelectorAll('[data-action="wa"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const inv = store.getInvoiceById(btn.getAttribute('data-id'));
        if (!inv) return;
        const phone = (inv.customer?.phone || '').replace(/[^0-9]/g, '');
        const text = encodeURIComponent(generateWhatsAppMessage(inv, business));
        const url = phone ? `https://wa.me/${phone.startsWith('0') ? '62' + phone.slice(1) : phone}?text=${text}` : `https://wa.me/?text=${text}`;
        window.open(url, '_blank');
      });
    });

    tbody.querySelectorAll('[data-action="duplicate"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const inv = store.getInvoiceById(btn.getAttribute('data-id'));
        if (!inv) return;
        const dup = JSON.parse(JSON.stringify(inv));
        dup.id = 'inv-' + Date.now();
        dup.invoiceNumber = store.getNextInvoiceNumber();
        dup.status = 'DRAFT';
        store.saveInvoice(dup);
        alert(`Invoice berhasil diduplikasi menjadi ${dup.invoiceNumber}`);
        renderListRows();
      });
    });

    tbody.querySelectorAll('[data-action="delete"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const inv = store.getInvoiceById(id);
        if (confirm(`Yakin ingin menghapus invoice ${inv?.invoiceNumber}? Tindakan ini tidak dapat dibatalkan.`)) {
          store.deleteInvoice(id);
          renderListRows();
        }
      });
    });
  }

  // Filter tabs
  document.querySelectorAll('#status-tab-filter .status-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#status-tab-filter .status-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeStatus = tab.getAttribute('data-status');
      renderListRows();
    });
  });

  searchInput?.addEventListener('input', renderListRows);

  renderListRows();
}
