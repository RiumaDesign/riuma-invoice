/**
 * Dashboard Component
 * Displays key metrics: Total Invoices, Paid, Unpaid, Overdue, and Recent Invoices table.
 */

import { store } from '../store.js';
import { formatRupiah, formatDate, generateWhatsAppMessage } from '../utils/currency.js';
import confetti from 'canvas-confetti';

export function renderDashboard(container, { onNavigateToCreate, onEditInvoice, onPrintInvoice }) {
  const invoices = store.getInvoices();
  const business = store.getBusiness();

  // Metrics calculations
  let totalCount = invoices.length;
  let totalAmount = 0;
  let paidAmount = 0;
  let paidCount = 0;
  let unpaidAmount = 0;
  let unpaidCount = 0;
  let overdueAmount = 0;
  let overdueCount = 0;

  invoices.forEach(inv => {
    const grand = inv.totals?.grandTotal || 0;
    totalAmount += grand;

    if (inv.status === 'PAID') {
      paidAmount += grand;
      paidCount++;
    } else if (inv.status === 'OVERDUE') {
      overdueAmount += grand;
      overdueCount++;
      unpaidAmount += grand;
      unpaidCount++;
    } else {
      // DRAFT or SENT
      unpaidAmount += grand;
      unpaidCount++;
    }
  });

  container.innerHTML = `
    <div class="dashboard-page">
      <!-- Top Welcome Banner -->
      <div class="dashboard-header">
        <div>
          <h2 class="page-title">Dashboard Ikhtisar</h2>
          <p class="page-subtitle">Selamat datang kembali! Kelola invoice dan pantau pembayaran bisnis Anda secara real-time.</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-primary" id="btn-quick-create">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Buat Invoice Baru
          </button>
        </div>
      </div>

      <!-- KPI Stat Cards -->
      <div class="kpi-grid">
        <div class="kpi-card total">
          <div class="kpi-header">
            <span class="kpi-label">Total Nilai Invoice</span>
            <div class="kpi-icon total-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
            </div>
          </div>
          <div class="kpi-value">${formatRupiah(totalAmount)}</div>
          <div class="kpi-footer">
            <span class="kpi-sub">${totalCount} invoice terdaftar</span>
          </div>
        </div>

        <div class="kpi-card paid">
          <div class="kpi-header">
            <span class="kpi-label">Lunas (Paid)</span>
            <div class="kpi-icon paid-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
            </div>
          </div>
          <div class="kpi-value text-green">${formatRupiah(paidAmount)}</div>
          <div class="kpi-footer">
            <span class="kpi-sub text-green">${paidCount} transaksi berhasil</span>
          </div>
        </div>

        <div class="kpi-card unpaid">
          <div class="kpi-header">
            <span class="kpi-label">Belum Lunas (Unpaid)</span>
            <div class="kpi-icon unpaid-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            </div>
          </div>
          <div class="kpi-value text-amber">${formatRupiah(unpaidAmount)}</div>
          <div class="kpi-footer">
            <span class="kpi-sub text-amber">${unpaidCount} invoice menunggu bayar</span>
          </div>
        </div>

        <div class="kpi-card overdue">
          <div class="kpi-header">
            <span class="kpi-label">Jatuh Tempo (Overdue)</span>
            <div class="kpi-icon overdue-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
            </div>
          </div>
          <div class="kpi-value text-red">${formatRupiah(overdueAmount)}</div>
          <div class="kpi-footer">
            <span class="kpi-sub text-red">${overdueCount} tagihan perlu follow-up</span>
          </div>
        </div>
      </div>

      <!-- Quick Action Ribbon -->
      <div class="quick-banner">
        <div class="banner-content">
          <div class="banner-title">Mau buat tagihan baru dalam 30 detik?</div>
          <div class="banner-desc">Cukup isi nama pelanggan & harga item, invoice instan siap dicetak atau dikirim via WhatsApp.</div>
        </div>
        <button class="btn btn-white" id="btn-banner-create">
          Mulai Sekarang →
        </button>
      </div>

      <!-- Recent Invoices Table -->
      <div class="card recent-invoices-card">
        <div class="card-header-bar">
          <div class="card-title-group">
            <h3 class="card-title">Daftar Invoice Terbaru</h3>
            <span class="badge badge-neutral">${invoices.length} Dokumen</span>
          </div>
          <div class="card-header-filters">
            <input type="text" class="input input-sm search-filter" id="recent-search" placeholder="Cari nomor / pelanggan..." />
            <select class="input input-sm select-filter" id="recent-status-filter">
              <option value="ALL">Semua Status</option>
              <option value="PAID">Lunas (Paid)</option>
              <option value="SENT">Terkirim (Sent)</option>
              <option value="DRAFT">Draft</option>
              <option value="OVERDUE">Jatuh Tempo (Overdue)</option>
            </select>
          </div>
        </div>

        <div class="table-responsive">
          <table class="data-table" id="table-recent">
            <thead>
              <tr>
                <th>No. Invoice</th>
                <th>Pelanggan</th>
                <th>Tanggal</th>
                <th>Jatuh Tempo</th>
                <th>Total</th>
                <th>Status</th>
                <th class="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody id="recent-tbody">
              <!-- Rendered via JS -->
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  // Attach event handlers
  document.getElementById('btn-quick-create')?.addEventListener('click', onNavigateToCreate);
  document.getElementById('btn-banner-create')?.addEventListener('click', onNavigateToCreate);

  const searchInput = document.getElementById('recent-search');
  const statusSelect = document.getElementById('recent-status-filter');

  function renderTableRows() {
    const tbody = document.getElementById('recent-tbody');
    if (!tbody) return;

    const query = (searchInput?.value || '').toLowerCase().trim();
    const statusVal = statusSelect?.value || 'ALL';

    const currentInvoices = store.getInvoices();
    const filtered = currentInvoices.filter(inv => {
      const matchQuery =
        inv.invoiceNumber.toLowerCase().includes(query) ||
        (inv.customer?.name || '').toLowerCase().includes(query);
      const matchStatus = statusVal === 'ALL' || inv.status === statusVal;
      return matchQuery && matchStatus;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center empty-state-cell">
            <div class="empty-state">
              <div class="empty-icon">📄</div>
              <p>Tidak ada invoice yang sesuai kriteria pencarian.</p>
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

      const statusLabel = {
        PAID: 'LUNAS',
        SENT: 'TERKIRIM',
        DRAFT: 'DRAFT',
        OVERDUE: 'OVERDUE'
      }[inv.status] || inv.status;

      return `
        <tr data-id="${inv.id}">
          <td class="font-mono font-bold text-primary">${inv.invoiceNumber}</td>
          <td>
            <div class="cust-cell-name">${inv.customer?.name || 'Umum'}</div>
            ${inv.customer?.phone ? `<small class="text-muted">${inv.customer.phone}</small>` : ''}
          </td>
          <td>${formatDate(inv.issueDate)}</td>
          <td>
            <span class="${inv.status === 'OVERDUE' ? 'text-red font-semibold' : ''}">
              ${formatDate(inv.dueDate)}
            </span>
          </td>
          <td class="font-semibold text-right">${formatRupiah(inv.totals?.grandTotal || 0)}</td>
          <td>
            <div class="status-dropdown-wrap">
              <select class="status-quick-select ${statusClass}" data-id="${inv.id}">
                <option value="DRAFT" ${inv.status === 'DRAFT' ? 'selected' : ''}>DRAFT</option>
                <option value="SENT" ${inv.status === 'SENT' ? 'selected' : ''}>SENT</option>
                <option value="PAID" ${inv.status === 'PAID' ? 'selected' : ''}>PAID</option>
                <option value="OVERDUE" ${inv.status === 'OVERDUE' ? 'selected' : ''}>OVERDUE</option>
              </select>
            </div>
          </td>
          <td class="text-right action-cell">
            <div class="btn-group-inline">
              <button class="btn-icon" title="Cetak / Unduh PDF" data-action="print" data-id="${inv.id}">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
              </button>
              <button class="btn-icon" title="Kirim WhatsApp" data-action="wa" data-id="${inv.id}">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
              </button>
              <button class="btn-icon" title="Edit Invoice" data-action="edit" data-id="${inv.id}">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    // Attach row listeners
    tbody.querySelectorAll('.status-quick-select').forEach(select => {
      select.addEventListener('change', (e) => {
        const id = e.target.getAttribute('data-id');
        const newStatus = e.target.value;
        store.updateInvoiceStatus(id, newStatus);
        if (newStatus === 'PAID') {
          confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
        }
        renderDashboard(container, { onNavigateToCreate, onEditInvoice, onPrintInvoice });
      });
    });

    tbody.querySelectorAll('[data-action="print"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const inv = store.getInvoiceById(id);
        if (inv) onPrintInvoice(inv);
      });
    });

    tbody.querySelectorAll('[data-action="edit"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const inv = store.getInvoiceById(id);
        if (inv) onEditInvoice(inv);
      });
    });

    tbody.querySelectorAll('[data-action="wa"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const inv = store.getInvoiceById(id);
        if (!inv) return;
        const phone = (inv.customer?.phone || '').replace(/[^0-9]/g, '');
        const text = encodeURIComponent(generateWhatsAppMessage(inv, business));
        const url = phone ? `https://wa.me/${phone.startsWith('0') ? '62' + phone.slice(1) : phone}?text=${text}` : `https://wa.me/?text=${text}`;
        window.open(url, '_blank');
      });
    });
  }

  searchInput?.addEventListener('input', renderTableRows);
  statusSelect?.addEventListener('change', renderTableRows);

  renderTableRows();
}
