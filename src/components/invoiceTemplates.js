/**
 * Invoice Template Renderers
 * Generates HTML string for 3 distinctive styles: Modern, Minimal, Professional.
 */

import { formatRupiah, formatDate } from '../utils/currency.js';

export function renderInvoiceTemplate(invoice, business, qrUrl = '', templateType = 'modern') {
  switch (templateType) {
    case 'minimal':
      return renderMinimalTemplate(invoice, business, qrUrl);
    case 'professional':
      return renderProfessionalTemplate(invoice, business, qrUrl);
    case 'modern':
    default:
      return renderModernTemplate(invoice, business, qrUrl);
  }
}

function getStatusBadge(status) {
  const map = {
    PAID: { label: 'LUNAS (PAID)', class: 'status-paid' },
    SENT: { label: 'TERKIRIM (SENT)', class: 'status-sent' },
    DRAFT: { label: 'DRAFT', class: 'status-draft' },
    OVERDUE: { label: 'JATUH TEMPO (OVERDUE)', class: 'status-overdue' }
  };
  const s = map[status] || { label: status || 'DRAFT', class: 'status-draft' };
  return `<span class="invoice-badge ${s.class}">${s.label}</span>`;
}

function renderItemsRows(items = []) {
  if (!items || items.length === 0) {
    return `<tr><td colspan="5" class="empty-items-cell">Belum ada rincian item produk/jasa</td></tr>`;
  }

  return items.map((item, idx) => {
    const qty = Number(item.qty) || 1;
    const price = Number(item.price) || 0;
    const rawTotal = qty * price;
    let discountStr = '-';
    let discountAmount = 0;

    if (item.discountType === 'percentage' && item.discountVal > 0) {
      discountAmount = (rawTotal * Number(item.discountVal)) / 100;
      discountStr = `${item.discountVal}%`;
    } else if (item.discountType === 'nominal' && item.discountVal > 0) {
      discountAmount = Number(item.discountVal);
      discountStr = formatRupiah(discountAmount);
    }

    const rowTotal = Math.max(0, rawTotal - discountAmount);

    return `
      <tr>
        <td class="col-num text-center">${idx + 1}</td>
        <td class="col-desc">
          <div class="item-name">${item.name || 'Layanan / Produk'}</div>
          ${item.description ? `<div class="item-subdesc">${item.description}</div>` : ''}
        </td>
        <td class="col-qty text-center">${qty}</td>
        <td class="col-price text-right">${formatRupiah(price)}</td>
        <td class="col-disc text-right text-muted">${discountStr}</td>
        <td class="col-total text-right font-semibold">${formatRupiah(rowTotal)}</td>
      </tr>
    `;
  }).join('');
}

/**
 * 1. MODERN TEMPLATE
 * Vibrant accent, clean header, rounded cards, sleek layout
 */
function renderModernTemplate(invoice, business, qrUrl) {
  const totals = invoice.totals || {};
  const statusBadge = getStatusBadge(invoice.status);

  return `
    <div class="invoice-sheet modern-theme" id="invoice-render-target">
      <!-- Header Bar -->
      <div class="modern-header">
        <div class="modern-brand">
          ${business.logoUrl ? `<img src="${business.logoUrl}" class="business-logo" alt="Logo" />` : ''}
          <div>
            <h1 class="business-name">${business.name || 'Riuma Digital Agency'}</h1>
            <p class="business-tagline">${business.tagline || 'Creative & Tech Solutions'}</p>
          </div>
        </div>
        <div class="modern-inv-meta">
          <div class="inv-title-wrap">
            <span class="inv-label">INVOICE</span>
            <span class="inv-code">${invoice.invoiceNumber || 'INV-2026-001'}</span>
          </div>
          <div class="status-wrap">${statusBadge}</div>
        </div>
      </div>

      <div class="modern-divider"></div>

      <!-- Parties Section (Billing Info) -->
      <div class="modern-parties-grid">
        <div class="party-col">
          <span class="meta-caption">DARI / PENYEDIA:</span>
          <h4 class="party-title">${business.name || 'Nama Bisnis'}</h4>
          <p class="party-text">${business.address || '-'}</p>
          <div class="party-contact">
            ${business.phone ? `<span>📞 ${business.phone}</span>` : ''}
            ${business.email ? `<span>✉️ ${business.email}</span>` : ''}
          </div>
        </div>

        <div class="party-col">
          <span class="meta-caption">DITUJUKAN KEPADA:</span>
          <h4 class="party-title">${invoice.customer?.name || 'Nama Pelanggan'}</h4>
          ${invoice.customer?.contactPerson ? `<p class="party-contact-person">U.p: ${invoice.customer.contactPerson}</p>` : ''}
          <p class="party-text">${invoice.customer?.address || 'Alamat belum diisi'}</p>
          <div class="party-contact">
            ${invoice.customer?.phone ? `<span>📱 ${invoice.customer.phone}</span>` : ''}
            ${invoice.customer?.email ? `<span>✉️ ${invoice.customer.email}</span>` : ''}
          </div>
        </div>

        <div class="party-col dates-col">
          <div class="date-row">
            <span class="meta-caption">TANGGAL INVOICE</span>
            <span class="date-val">${formatDate(invoice.issueDate)}</span>
          </div>
          <div class="date-row">
            <span class="meta-caption">JATUH TEMPO</span>
            <span class="date-val highlight-due">${formatDate(invoice.dueDate)}</span>
          </div>
          ${invoice.status === 'PAID' && invoice.paidDate ? `
            <div class="date-row">
              <span class="meta-caption">TANGGAL LUNAS</span>
              <span class="date-val text-green">${formatDate(invoice.paidDate)}</span>
            </div>
          ` : ''}
        </div>
      </div>

      <!-- Items Table -->
      <div class="table-container">
        <table class="invoice-table">
          <thead>
            <tr>
              <th class="col-num text-center">No</th>
              <th class="col-desc">Deskripsi Produk / Jasa</th>
              <th class="col-qty text-center">Qty</th>
              <th class="col-price text-right">Harga Satuan</th>
              <th class="col-disc text-right">Diskon</th>
              <th class="col-total text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            ${renderItemsRows(invoice.items)}
          </tbody>
        </table>
      </div>

      <!-- Totals & Payment Section -->
      <div class="bottom-section">
        <!-- Left: Payment details & QR -->
        <div class="payment-info-box">
          <div class="payment-details-inner">
            <h5 class="box-heading">Instruksi Pembayaran</h5>
            <div class="bank-card">
              <div class="bank-name">${business.bankName || 'BCA (Bank Central Asia)'}</div>
              <div class="bank-account">${business.bankAccount || '882-019-3482'}</div>
              <div class="bank-holder">a.n. ${business.bankHolder || business.name}</div>
            </div>

            ${invoice.notes ? `
              <div class="notes-wrap">
                <span class="meta-caption">CATATAN & KETENTUAN:</span>
                <p class="notes-text">${invoice.notes}</p>
              </div>
            ` : ''}
          </div>

          ${(qrUrl || business.qrisImageUrl) ? `
            <div class="qr-block">
              <div class="qr-card">
                <img src="${business.qrisImageUrl || qrUrl}" alt="QRIS Payment" class="qr-image" />
                <span class="qr-label">Scan QRIS / Bayar</span>
              </div>
            </div>
          ` : ''}
        </div>

        <!-- Right: Calculations -->
        <div class="totals-summary-box">
          <div class="summary-line">
            <span class="summary-label">Subtotal</span>
            <span class="summary-val">${formatRupiah(totals.subtotal || 0)}</span>
          </div>

          ${totals.discountAmount > 0 ? `
            <div class="summary-line text-red">
              <span class="summary-label">Total Diskon</span>
              <span class="summary-val">- ${formatRupiah(totals.discountAmount)}</span>
            </div>
          ` : ''}

          ${(invoice.taxRate > 0 || totals.taxAmount > 0) ? `
            <div class="summary-line">
              <span class="summary-label">Pajak / PPN (${invoice.taxRate || 0}%)</span>
              <span class="summary-val">${formatRupiah(totals.taxAmount || 0)}</span>
            </div>
          ` : ''}

          <div class="summary-grand-total">
            <span class="grand-label">TOTAL TAGIHAN</span>
            <span class="grand-amount">${formatRupiah(totals.grandTotal || 0)}</span>
          </div>

          <div class="signature-box">
            <p class="signature-caption">Hormat Kami,</p>
            <div class="signature-space">
              ${business.name}
            </div>
            <p class="signature-person">${business.bankHolder || business.name}</p>
          </div>
        </div>
      </div>

      <!-- Modern Footer Note -->
      <div class="invoice-footer-bar">
        <span>Invoice ini sah dan diterbitkan secara digital oleh <strong>${business.name}</strong></span>
        <span>Generated with Riuma Invoice</span>
      </div>
    </div>
  `;
}

/**
 * 2. MINIMAL TEMPLATE
 * Monochrome Swiss style, clean whitespace, thin hairlines, high readability
 */
function renderMinimalTemplate(invoice, business, qrUrl) {
  const totals = invoice.totals || {};
  const statusBadge = getStatusBadge(invoice.status);

  return `
    <div class="invoice-sheet minimal-theme" id="invoice-render-target">
      <div class="minimal-top">
        <div class="minimal-left">
          <h1 class="minimal-logo-title">${business.name}</h1>
          <p class="minimal-sub">${business.tagline || ''}</p>
          <p class="minimal-contact">${business.address || ''} • ${business.phone || ''} • ${business.email || ''}</p>
        </div>
        <div class="minimal-right text-right">
          <div class="minimal-inv-title">INVOICE</div>
          <div class="minimal-inv-num">${invoice.invoiceNumber}</div>
          <div style="margin-top: 6px;">${statusBadge}</div>
        </div>
      </div>

      <div class="minimal-meta-strip">
        <div class="meta-item">
          <span class="meta-label">Ditujukan Kepada</span>
          <strong>${invoice.customer?.name || '-'}</strong>
          <div>${invoice.customer?.address || ''}</div>
          <div>${invoice.customer?.phone || ''}</div>
        </div>
        <div class="meta-item">
          <span class="meta-label">Tanggal Diterbitkan</span>
          <strong>${formatDate(invoice.issueDate)}</strong>
        </div>
        <div class="meta-item">
          <span class="meta-label">Jatuh Tempo</span>
          <strong class="highlight-due">${formatDate(invoice.dueDate)}</strong>
        </div>
      </div>

      <div class="table-container">
        <table class="invoice-table minimal-table">
          <thead>
            <tr>
              <th class="col-num text-center">No</th>
              <th class="col-desc">Deskripsi</th>
              <th class="col-qty text-center">Qty</th>
              <th class="col-price text-right">Harga</th>
              <th class="col-disc text-right">Diskon</th>
              <th class="col-total text-right">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            ${renderItemsRows(invoice.items)}
          </tbody>
        </table>
      </div>

      <div class="bottom-section minimal-bottom">
        <div class="payment-info-box minimal-pay">
          <h5>Metode Pembayaran:</h5>
          <p>Transfer Bank: <strong>${business.bankName}</strong><br>
          No. Rekening: <strong>${business.bankAccount}</strong><br>
          Atas Nama: <strong>${business.bankHolder}</strong></p>
          ${invoice.notes ? `<p class="minimal-notes"><em>${invoice.notes}</em></p>` : ''}
          ${(qrUrl || business.qrisImageUrl) ? `
            <div class="qr-block" style="margin-top: 12px;">
              <img src="${business.qrisImageUrl || qrUrl}" class="qr-image" style="max-width: 90px;" alt="QRIS" />
            </div>
          ` : ''}
        </div>

        <div class="totals-summary-box minimal-totals">
          <div class="summary-line">
            <span>Subtotal</span>
            <span>${formatRupiah(totals.subtotal || 0)}</span>
          </div>
          ${totals.discountAmount > 0 ? `
            <div class="summary-line text-red">
              <span>Diskon</span>
              <span>-${formatRupiah(totals.discountAmount)}</span>
            </div>
          ` : ''}
          ${invoice.taxRate > 0 ? `
            <div class="summary-line">
              <span>Pajak (${invoice.taxRate}%)</span>
              <span>${formatRupiah(totals.taxAmount || 0)}</span>
            </div>
          ` : ''}
          <div class="summary-grand-total minimal-grand">
            <span>Total Tagihan:</span>
            <span>${formatRupiah(totals.grandTotal || 0)}</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

/**
 * 3. PROFESSIONAL TEMPLATE
 * Corporate deep navy header bar, structured borders, formal legal appearance
 */
function renderProfessionalTemplate(invoice, business, qrUrl) {
  const totals = invoice.totals || {};
  const statusBadge = getStatusBadge(invoice.status);

  return `
    <div class="invoice-sheet professional-theme" id="invoice-render-target">
      <div class="pro-header-banner">
        <div class="pro-header-left">
          ${business.logoUrl ? `<img src="${business.logoUrl}" class="business-logo pro-logo" alt="Logo" />` : ''}
          <div>
            <h1 class="pro-title">${business.name}</h1>
            <p class="pro-tagline">${business.tagline || ''}</p>
          </div>
        </div>
        <div class="pro-header-right">
          <h2 class="pro-inv-tag">INVOICE RESMI</h2>
          <div class="pro-inv-num">${invoice.invoiceNumber}</div>
          <div style="margin-top: 4px;">${statusBadge}</div>
        </div>
      </div>

      <div class="pro-grid-info">
        <div class="pro-box">
          <div class="pro-box-header">INFORMASI PENGIRIM</div>
          <div class="pro-box-body">
            <strong>${business.name}</strong>
            <p>${business.address}</p>
            <p>Telp: ${business.phone} | Email: ${business.email}</p>
          </div>
        </div>
        <div class="pro-box">
          <div class="pro-box-header">TAGIHAN KEPADA</div>
          <div class="pro-box-body">
            <strong>${invoice.customer?.name || 'Pelanggan'}</strong>
            ${invoice.customer?.contactPerson ? `<p>U.p: ${invoice.customer.contactPerson}</p>` : ''}
            <p>${invoice.customer?.address || '-'}</p>
            <p>Kontak: ${invoice.customer?.phone || '-'} (${invoice.customer?.email || '-'})</p>
          </div>
        </div>
        <div class="pro-box">
          <div class="pro-box-header">RINCIAN TANGGAL</div>
          <div class="pro-box-body">
            <p>Tgl Terbit: <strong>${formatDate(invoice.issueDate)}</strong></p>
            <p>Jatuh Tempo: <strong class="highlight-due">${formatDate(invoice.dueDate)}</strong></p>
            <p>Status: <strong>${invoice.status}</strong></p>
          </div>
        </div>
      </div>

      <div class="table-container">
        <table class="invoice-table pro-table">
          <thead>
            <tr>
              <th class="col-num text-center">NO</th>
              <th class="col-desc">URAIAN PEKERJAAN / BARANG</th>
              <th class="col-qty text-center">JUMLAH</th>
              <th class="col-price text-right">HARGA SATUAN</th>
              <th class="col-disc text-right">POTONGAN</th>
              <th class="col-total text-right">TOTAL (IDR)</th>
            </tr>
          </thead>
          <tbody>
            ${renderItemsRows(invoice.items)}
          </tbody>
        </table>
      </div>

      <div class="bottom-section pro-bottom">
        <div class="payment-info-box pro-pay-box">
          <div class="pro-box-header">DATA REKENING TUJUAN</div>
          <div class="pro-box-body">
            <p>Nama Bank: <strong>${business.bankName}</strong></p>
            <p>Nomor Rekening: <strong>${business.bankAccount}</strong></p>
            <p>Atas Nama: <strong>${business.bankHolder}</strong></p>
            ${invoice.notes ? `<div class="pro-notes"><small>Catatan: ${invoice.notes}</small></div>` : ''}
          </div>
          ${(qrUrl || business.qrisImageUrl) ? `
            <div class="qr-block pro-qr">
              <img src="${business.qrisImageUrl || qrUrl}" class="qr-image" alt="QRIS" />
              <div class="qr-caption">Scan QRIS</div>
            </div>
          ` : ''}
        </div>

        <div class="totals-summary-box pro-totals">
          <div class="summary-line">
            <span>Subtotal</span>
            <span>${formatRupiah(totals.subtotal || 0)}</span>
          </div>
          ${totals.discountAmount > 0 ? `
            <div class="summary-line text-red">
              <span>Diskon</span>
              <span>-${formatRupiah(totals.discountAmount)}</span>
            </div>
          ` : ''}
          ${invoice.taxRate > 0 ? `
            <div class="summary-line">
              <span>PPN / Pajak (${invoice.taxRate}%)</span>
              <span>${formatRupiah(totals.taxAmount || 0)}</span>
            </div>
          ` : ''}
          <div class="summary-grand-total pro-grand">
            <span>JUMLAH TAGIHAN</span>
            <span>${formatRupiah(totals.grandTotal || 0)}</span>
          </div>

          <div class="pro-signature">
            <p>Disetujui Oleh,</p>
            <div class="pro-signature-space">[ Materai / TTD ]</div>
            <strong>${business.bankHolder || business.name}</strong>
          </div>
        </div>
      </div>
    </div>
  `;
}
